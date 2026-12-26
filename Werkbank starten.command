#!/bin/bash
# F-45: startet One Good auf diesem Mac und öffnet die Werkbank. Doppelklick genügt. Beenden: dieses Fenster schließen.
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.homebrew/bin"
if ! command -v npm >/dev/null; then
  for n in "$HOME"/.nvm/versions/node/*/bin; do [ -x "$n/npm" ] && export PATH="$n:$PATH"; done
fi
command -v npm >/dev/null || { echo "Node.js wurde nicht gefunden. Bitte schreib das Claude."; read -r; exit 1; }
SEITE="http://localhost:2914/werkbank.html"
if curl -s -o /dev/null "$SEITE"; then echo "Die Werkbank läuft schon."; open "$SEITE"; exit 0; fi
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules ]; then
  echo "Beim ersten Mal werden Bausteine geladen, das dauert etwa eine Minute …"
  npm ci --no-audit --no-fund || { echo "Laden hat nicht geklappt. Bitte schick Claude ein Bild von diesem Fenster."; read -r; exit 1; }
  touch node_modules
fi
( for _ in $(seq 60); do curl -s -o /dev/null "$SEITE" && { open "$SEITE"; break; }; sleep .5; done ) &
echo "Die Werkbank läuft. Dieses Fenster offen lassen, zum Beenden schließen."
npm run dev
