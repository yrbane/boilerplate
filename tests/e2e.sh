#!/bin/sh
# Tests de bout en bout : pilote le Chromium installé sur les pages construites.
# Aucun outil tiers : chaque banc d'essai de tests/e2e/ est une page qui écrit PASS ou FAIL
# dans son <title>. À lancer après ./build.sh.
set -eu
cd "$(dirname "$0")/.."

PORT=${E2E_PORT:-3987}
AURORA=vendor/lunar-aurora/target/release/aurora

fail() {
    echo "error: $1" >&2
    exit 1
}

[ -f public/index.html ] && [ -x "$AURORA" ] || fail "site absent : lancez d'abord ./build.sh"

BROWSER=
for candidate in chromium chromium-browser google-chrome google-chrome-stable; do
    if command -v "$candidate" >/dev/null 2>&1; then
        BROWSER=$candidate
        break
    fi
done
[ -n "$BROWSER" ] || fail "aucun Chromium trouvé (chromium, chromium-browser, google-chrome)"

# Copie de travail : les bancs d'essai sont servis avec le site, sans jamais entrer dans public/.
WORK=$(mktemp -d)
cp -R public/. "$WORK/"
mkdir "$WORK/__e2e__"
cp tests/e2e/*.html "$WORK/__e2e__/"

"$AURORA" serve "$WORK" --port "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill "$SERVER" 2>/dev/null; rm -rf "$WORK"' EXIT
sleep 1

status=0
for bench in tests/e2e/*.html; do
    name=$(basename "$bench")
    # Profil vierge à chaque banc : aucun stockage ne passe de l'un à l'autre.
    dom=$("$BROWSER" --headless --disable-gpu ${CI:+--no-sandbox} --user-data-dir="$WORK/.profile-$name" \
        --virtual-time-budget=20000 --dump-dom "http://127.0.0.1:$PORT/__e2e__/$name" 2>/dev/null || true)
    if printf '%s' "$dom" | grep -q '<title>PASS</title>'; then
        echo "ok    $name : $(printf '%s' "$dom" | sed -n 's/.*<pre id="log">\([^<]*\).*/\1/p' | head -n 1)"
    else
        echo "ÉCHEC $name"
        printf '%s\n' "$dom" | sed -n '/<pre id="log">/,/<\/pre>/p' | sed 's/<[^>]*>//g'
        status=1
    fi
done
exit "$status"
