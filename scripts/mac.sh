#!/bin/sh
# Usa as ferramentas locais desta instalação; não altera o ambiente global.
set -e
project_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
export PATH="$project_root/tmp/tools/bin:$PATH"
if [ -z "$PANDOC" ]; then
  export PANDOC="$project_root/tmp/tools/pandoc/pandoc-3.8.3-arm64/bin/pandoc"
fi
if [ -z "$TECTONIC" ]; then
  export TECTONIC="$project_root/tmp/tools/tectonic/tectonic"
fi
if [ -z "$BROWSER_EXECUTABLE" ] && [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  export BROWSER_EXECUTABLE="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
fi
if ! command -v npm >/dev/null 2>&1 || [ ! -x "$PANDOC" ] || [ ! -x "$TECTONIC" ]; then
  echo "Ferramentas locais ausentes. Consulte docs/RETOMADA-MAC.md." >&2
  exit 1
fi
cd "$project_root"
exec npm "$@"
