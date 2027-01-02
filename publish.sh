#!/bin/zsh
# Puts the page online:  ./publish.sh "What changed"
# Browsers keep files for ten minutes, so the page names the exact script and style it was made with. Otherwise a new page can meet an old script.
set -e; cd "${0:h}"; [ -n "$1" ] || { echo "Say what changed" >&2; exit 1; }
for f in theme.js play.js style.css shared/kofi.js shared/cast.js shared/banner.js bug.js play/games.js; do sed -i '' -E "s#\"(\.\./)?$f(\?v=[0-9a-f]*)?\"#\"\1$f?v=$(shasum $f | cut -c1-8)\"#" index.html guides/index.html play/index.html; done
node --check theme.js; node --check shared/cast.js; node --check shared/banner.js; node --check play.js; node --check bug.js; node --check play/games.js; node --check shared/kofi.js; git add -A; git commit -qm "$1"; git push -q; echo "Online in a minute or two"
