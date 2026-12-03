#!/bin/sh
# Tests de bout en bout : pilote le Chromium installé sur les pages construites.
# Aucun outil tiers : chaque banc d'essai de tests/e2e/ est une page qui écrit PASS ou FAIL
# dans son <title>. À lancer après ./build.sh.
#
#   tests/e2e.sh                     site servi par aurora serve
#   E2E_SERVER=apache tests/e2e.sh   site servi par Apache avec deploy/apache.conf
#                                    (en-têtes de sécurité, CSP stricte, codes HTTP, maintenance)
set -eu
cd "$(dirname "$0")/.."
ROOT=$(pwd)

PORT=${E2E_PORT:-3987}
SERVER_KIND=${E2E_SERVER:-aurora}
AURORA=vendor/lunar-aurora/target/release/aurora
ORIGIN="http://127.0.0.1:$PORT"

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
SITE="$WORK/site"
mkdir "$SITE"
cp -R public/. "$SITE/"
mkdir "$SITE/__e2e__"
cp tests/e2e/* "$SITE/__e2e__/"

SERVER=
stop_server() {
    [ -n "$SERVER" ] && kill "$SERVER" 2>/dev/null || true
    SERVER=
    sleep 1
}
trap 'stop_server; rm -rf "$WORK"' EXIT

start_server() {
    case "$SERVER_KIND" in
    aurora)
        "$AURORA" serve "$SITE" --port "$PORT" >/dev/null 2>&1 &
        ;;
    apache)
        HTTPD=$(command -v httpd || command -v apache2 || true)
        [ -n "$HTTPD" ] || fail "Apache introuvable (httpd, apache2)"
        # Configuration minimale autour du fichier livré ; chemins des modules d'Arch Linux.
        cat > "$WORK/httpd.conf" <<EOF
ServerRoot "${E2E_APACHE_ROOT:-/etc/httpd}"
ServerName localhost
Listen 127.0.0.1:$PORT
PidFile "$WORK/httpd.pid"
ErrorLog "$WORK/error.log"
LoadModule mpm_event_module modules/mod_mpm_event.so
LoadModule unixd_module modules/mod_unixd.so
LoadModule authz_core_module modules/mod_authz_core.so
LoadModule dir_module modules/mod_dir.so
LoadModule mime_module modules/mod_mime.so
LoadModule headers_module modules/mod_headers.so
LoadModule rewrite_module modules/mod_rewrite.so
LoadModule alias_module modules/mod_alias.so
TypesConfig conf/mime.types
DocumentRoot "$SITE"
<Directory "$SITE">
    Require all granted
</Directory>
Include "$ROOT/deploy/apache.conf"
EOF
        "$HTTPD" -f "$WORK/httpd.conf" -DFOREGROUND >/dev/null 2>&1 &
        ;;
    *) fail "serveur inconnu : $SERVER_KIND (aurora ou apache)" ;;
    esac
    SERVER=$!
    sleep 1
    kill -0 "$SERVER" 2>/dev/null || fail "le serveur $SERVER_KIND n'a pas démarré"
}

# Affiche le DOM final d'une adresse ; les messages de la console vont dans $WORK/console.log.
# $1 : profil du navigateur, $2 : thème du système (light ou dark), $3 : adresse
dump() {
    # Le thème clair est celui par défaut : le réglage n'est passé que pour le sombre.
    emulation=
    [ "$2" = dark ] && emulation=--blink-settings=preferredColorScheme=0
    "$BROWSER" --headless --disable-gpu ${CI:+--no-sandbox} --user-data-dir="$1" \
        $emulation --enable-logging=stderr --v=0 \
        --dump-dom "$3" 2>"$WORK/console.log" || true
}

status=0
start_server

# --- Bancs d'essai, chacun dans un profil vierge ; celui du thème tourne sous les deux
# thèmes du système ---
for bench in tests/e2e/*.html; do
    name=$(basename "$bench" .html)
    schemes=light
    [ "$name" = theme ] && schemes="light dark"
    for scheme in $schemes; do
        dom=$(dump "$WORK/profile-$name-$scheme" "$scheme" \
            "$ORIGIN/__e2e__/$name.html?scheme=$scheme&server=$SERVER_KIND")
        if printf '%s' "$dom" | grep -q '<title>PASS</title>'; then
            echo "ok    $name ($scheme) : $(printf '%s' "$dom" | sed -n 's/.*<pre id="log">\([^<]*\).*/\1/p' | head -n 1)"
        else
            echo "ÉCHEC $name ($scheme)"
            printf '%s\n' "$dom" | sed -n '/<pre id="log">/,/<\/pre>/p' | sed 's/<[^>]*>//g'
            status=1
        fi
        # Une CSP stricte ne doit rien bloquer de ce que le site charge.
        if grep -i "content security policy" "$WORK/console.log" >/dev/null; then
            echo "ÉCHEC $name ($scheme) : ressource bloquée par la CSP"
            grep -i "content security policy" "$WORK/console.log" | head -n 5
            status=1
        fi
    done
done

# --- Maintenance : avec le fichier témoin, toute adresse répond par la page de maintenance ---
if [ "$SERVER_KIND" = apache ]; then
    touch "$SITE/.maintenance"
    dom=$(dump "$WORK/profile-maintenance" light "$ORIGIN/mentions-legales.html")
    rm "$SITE/.maintenance"
    if printf '%s' "$dom" | grep -q '<h1>Site en maintenance</h1>'; then
        echo "ok    maintenance : page servie à la place du site"
    else
        echo "ÉCHEC maintenance : la page de maintenance n'est pas servie"
        status=1
    fi
fi

# --- Hors-ligne : le service worker installé, puis le serveur arrêté ---
profile="$WORK/profile-offline"
dump "$profile" light "$ORIGIN/__e2e__/offline.html?scheme=light&server=$SERVER_KIND" >/dev/null
stop_server
dom=$(dump "$profile" light "$ORIGIN/une-page-jamais-visitee.html")
if printf '%s' "$dom" | grep -q '<h1>Vous êtes hors connexion</h1>'; then
    echo "ok    hors-ligne : page servie par le service worker, serveur arrêté"
else
    echo "ÉCHEC hors-ligne : la page hors-ligne n'est pas servie quand le serveur est arrêté"
    status=1
fi

exit "$status"
