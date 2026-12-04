#!/usr/bin/env python3
"""Prepara versões locais dos compiladores no macOS com Apple Silicon.

Use uma vez antes de scripts/mac.sh. Requer Python 3, Node 24.22.3
e rede; instala somente em tmp/tools, sem privilégios administrativos.
"""
import base64
import hashlib
import json
import os
from pathlib import Path
import platform
import shutil
import subprocess
import tarfile
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / "tmp" / "tools"


def download(url, destination, algorithm, expected):
    if destination.exists():
        actual = hashlib.new(algorithm, destination.read_bytes()).hexdigest()
        if actual == expected:
            return
    pending = destination.with_name(destination.name + ".download")
    with urllib.request.urlopen(url, timeout=30) as response, pending.open("wb") as output:
        shutil.copyfileobj(response, output)
    actual = hashlib.new(algorithm, pending.read_bytes()).hexdigest()
    if actual != expected:
        pending.unlink()
        raise RuntimeError("Integridade incorreta: " + destination.name)
    pending.replace(destination)


def extract_tar(archive_path, destination):
    destination.mkdir(parents=True, exist_ok=True)
    with tarfile.open(archive_path) as archive:
        for member in archive.getmembers():
            target = (destination / member.name).resolve()
            if not target.is_relative_to(destination.resolve()):
                raise RuntimeError("Caminho fora do destino no arquivo compactado")
            if member.issym() or member.islnk():
                linked = (target.parent / member.linkname).resolve()
                if not linked.is_relative_to(destination.resolve()):
                    raise RuntimeError("Link fora do destino no arquivo compactado")
        archive.extractall(destination)


def main():
    if platform.system() != "Darwin" or platform.machine() != "arm64":
        raise SystemExit("Este preparador atende macOS com Apple Silicon.")
    candidates = [shutil.which("node"), "/Applications/ChatGPT.app/Contents/Resources/node"]
    node = None
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            version = subprocess.run([candidate, "--version"], capture_output=True, text=True, check=True)
            if version.stdout.strip() == "v24.22.3":
                node = Path(candidate).resolve()
                break
    if node is None:
        raise SystemExit("Disponibilize Node 24.22.3 antes de preparar os compiladores.")
    TOOLS.mkdir(parents=True, exist_ok=True)
    binaries = TOOLS / "bin"
    binaries.mkdir(exist_ok=True)
    node_link = binaries / "node"
    if node_link.is_symlink():
        node_link.unlink()
    if not node_link.exists():
        node_link.symlink_to(node)

    pandoc_zip = TOOLS / "pandoc.zip"
    download("https://github.com/jgm/pandoc/releases/download/3.8.3/pandoc-3.8.3-arm64-macOS.zip",
             pandoc_zip, "sha256", "3eaeb3bd10982aecba5dd76158745a4f805afb39ab72a519bba2533c98ce002d")
    pandoc_root = TOOLS / "pandoc"
    pandoc_root.mkdir(exist_ok=True)
    with zipfile.ZipFile(pandoc_zip) as archive:
        for member in archive.namelist():
            if not (pandoc_root / member).resolve().is_relative_to(pandoc_root.resolve()):
                raise RuntimeError("Caminho fora do destino no ZIP")
        archive.extractall(pandoc_root)
    pandoc = pandoc_root / "pandoc-3.8.3-arm64/bin/pandoc"
    pandoc.chmod(0o755)

    tectonic_archive = TOOLS / "tectonic.tar.gz"
    download("https://github.com/tectonic-typesetting/tectonic/releases/download/tectonic%400.15.0/"
             "tectonic-0.15.0-aarch64-apple-darwin.tar.gz", tectonic_archive, "sha256",
             "24bd46566fa30d41101848405e9cbc4645edb92d8f857c9d21262174fb70cd33")
    extract_tar(tectonic_archive, TOOLS / "tectonic")

    npm_root = TOOLS / "npm"
    npm_root.mkdir(exist_ok=True)
    with urllib.request.urlopen("https://registry.npmjs.org/npm/11.7.0", timeout=30) as response:
        metadata = json.load(response)
    algorithm, digest = metadata["dist"]["integrity"].split("-", 1)
    if algorithm != "sha512":
        raise RuntimeError("Algoritmo de integridade inesperado para npm")
    download(metadata["dist"]["tarball"], npm_root / "npm.tar.gz",
             "sha512", base64.b64decode(digest).hex())
    extract_tar(npm_root / "npm.tar.gz", npm_root)
    for name, script in [("npm", "npm-cli.js"), ("npx", "npx-cli.js")]:
        entry = npm_root / "package/bin" / script
        entry.chmod(0o755)
        link = binaries / name
        if link.is_symlink():
            link.unlink()
        if not link.exists():
            link.symlink_to(os.path.relpath(entry, binaries))

    environment = dict(os.environ, PATH=str(binaries) + os.pathsep + os.environ.get("PATH", ""))
    subprocess.run([str(binaries / "npm"), "ci", "--ignore-scripts", "--no-audit", "--no-fund",
                    "--cache", str(ROOT / "tmp/npm-cache")], cwd=ROOT, env=environment, check=True)
    print("Mac preparado. Compile com: sh scripts/mac.sh run build", flush=True)


if __name__ == "__main__":
    main()
