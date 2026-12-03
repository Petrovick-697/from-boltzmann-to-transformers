"""Verifica os destinos internos e entre os PDFs da edição compilada."""

import argparse
import json
from pathlib import Path

from pypdf import PdfReader


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("edition", type=Path, nargs="?", default=Path("dist"))
    edition = parser.parse_args().edition
    manifest = json.loads((edition / "build.json").read_text(encoding="utf-8"))
    readers = {
        name: PdfReader(edition / name)
        for name in manifest["outputs"]
        if name.endswith(".pdf")
    }
    destinations = {name: reader.named_destinations for name, reader in readers.items()}
    errors = []
    links = {"internos": 0, "entre_pdfs": 0}
    targets = manifest.get("targets")
    if targets is not None:
        for name in readers:
            for label in targets[name]:
                if label not in destinations[name]:
                    errors.append(f"{name}: rótulo LaTeX sem destino nomeado → {label}")

    for name, reader in readers.items():
        for number, page in enumerate(reader.pages, 1):
            for reference in page.get("/Annots", []):
                annotation = reference.get_object()
                action = annotation.get("/A", {})
                action_type = action.get("/S")
                destination = annotation.get("/Dest")
                target = name
                if action_type == "/GoTo":
                    destination = action.get("/D")
                if action_type == "/GoToR":
                    destination = action.get("/D")
                    target = str(action["/F"])
                    links["entre_pdfs"] += 1
                elif destination is not None or action_type == "/GoTo":
                    links["internos"] += 1
                else:
                    continue

                if (target not in readers or not isinstance(destination, str)
                        or destination not in destinations[target]):
                    errors.append(f"{name}, p. {number} → {target}#{destination}")

    if errors:
        raise SystemExit("Destinos PDF ausentes:\n" + "\n".join(errors))
    report = {"pdfs": len(readers), **links}
    if targets is not None:
        report["rotulos"] = sum(len(labels) for labels in targets.values())
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
