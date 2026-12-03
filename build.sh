#!/bin/sh
# Construit le site dans public/ puis le contrôle.
# Aucun outil tiers : un shell POSIX, cargo, et l'outil `aurora` du sous-module.
set -eu
cd "$(dirname "$0")"

AURORA_DIR=vendor/lunar-aurora
SRC=site
OUT=public

fail() {
    echo "error: $1" >&2
    exit 1
}

[ -f "$AURORA_DIR/Cargo.toml" ] || fail "sous-module absent : lancez « git submodule update --init »"

# Valeur d'une clé de site.conf.
conf() {
    sed -n "s/^$1:[[:space:]]*//p" "$SRC/site.conf" | head -n 1
}

cargo build --quiet --release --manifest-path "$AURORA_DIR/Cargo.toml"
AURORA="$AURORA_DIR/target/release/aurora"

# Le dossier de sortie est reconstruit entièrement : aucune page supprimée n'y survit.
rm -rf "$OUT"
"$AURORA" site "$SRC" -o "$OUT"

# --- Framework et polices : servis par le site lui-même, jamais par un tiers ---
mkdir -p "$OUT/vendor/lunar-aurora/dist" "$OUT/vendor/lunar-aurora/fonts"
cp "$AURORA_DIR/dist/aurora.min.css" "$OUT/vendor/lunar-aurora/dist/"
cp "$AURORA_DIR"/fonts/recursive-*.woff2 "$AURORA_DIR/fonts/material-symbols-outlined.woff2" \
    "$OUT/vendor/lunar-aurora/fonts/"
# Les licences accompagnent les polices qu'elles couvrent.
cp -r "$AURORA_DIR/fonts/licenses" "$OUT/vendor/lunar-aurora/fonts/"

# --- Fichiers dérivés de site.conf ---
url=$(conf url)
url=${url%/}

# Politique d'accès des robots : tout le site est public, robots d'IA compris.
# Ce fichier n'est pas une protection : ce qui ne doit pas être lu ne doit pas être publié.
case "${SITE_ENV:-production}" in
production)
    cat > "$OUT/robots.txt" <<EOF
User-agent: *
Allow: /

Sitemap: $url/sitemap.xml
EOF
    ;;
staging)
    # Préproduction : rien ne doit être indexé. Ce n'est qu'une consigne ; l'accès doit aussi
    # être fermé par le serveur (mot de passe ou réseau privé).
    cat > "$OUT/robots.txt" <<EOF
User-agent: *
Disallow: /
EOF
    rm -f "$OUT/sitemap.xml"
    ;;
*) fail "SITE_ENV inconnu : ${SITE_ENV} (production ou staging)" ;;
esac

# security.txt (RFC 9116) : valable un an à partir de la construction.
year=$(($(date -u +%Y) + 1))
day=$(date -u +%m-%d)
[ "$day" = "02-29" ] && day=02-28
mkdir -p "$OUT/.well-known"
cat > "$OUT/.well-known/security.txt" <<EOF
Contact: mailto:$(conf security_email)
Expires: $year-${day}T00:00:00Z
Preferred-Languages: $(conf lang)
Canonical: $url/.well-known/security.txt
EOF

# Manifeste : les valeurs de site.conf ne doivent contenir ni guillemet ni barre oblique inverse.
cat > "$OUT/manifest.webmanifest" <<EOF
{
  "name": "$(conf name)",
  "short_name": "$(conf short_name)",
  "lang": "$(conf lang)",
  "start_url": "$(conf base_path)",
  "display": "browser",
  "background_color": "$(conf theme_color_light)",
  "theme_color": "$(conf theme_color_light)",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
EOF

# Le cache du service worker porte la version du site : chaque version remplace le précédent.
sed "s/__VERSION__/$(conf version)/" "$SRC/pages/sw.js" > "$OUT/sw.js"

# --- Contrôles ---
"$AURORA" check "$OUT"

# Ce que tout site doit publier (docs/frontend-checklist.md).
for required in \
    index.html 404.html 500.html maintenance.html hors-ligne.html \
    mentions-legales.html confidentialite.html accessibilite.html js/theme-init.js js/theme.js js/offline.js js/skip-link.js sw.js \
    robots.txt .well-known/security.txt manifest.webmanifest \
    favicon.svg favicon.ico icons/apple-touch-icon.png icons/icon-192.png icons/icon-512.png \
    images/partage.png css/site.css \
    vendor/lunar-aurora/dist/aurora.min.css vendor/lunar-aurora/fonts/recursive-latin.woff2; do
    [ -f "$OUT/$required" ] || fail "fichier attendu absent : $OUT/$required"
done

[ "${SITE_ENV:-production}" = staging ] || [ -f "$OUT/sitemap.xml" ] ||
    fail "fichier attendu absent : $OUT/sitemap.xml"

# --- Budgets de poids (docs/frontend-checklist.md, section 7) ---
# Poids transféré : texte compressé par gzip, polices déjà compressées comptées telles quelles.
BUDGET_JS=${BUDGET_JS:-102400}
BUDGET_PAGE=${BUDGET_PAGE:-1048576}

# Taille compressée des fichiers donnés.
gz() {
    cat "$@" | gzip -9c | wc -c | tr -d ' '
}
# Taille brute d'un fichier.
raw() {
    wc -c < "$1" | tr -d ' '
}

js=$(gz "$OUT"/js/*.js "$OUT/sw.js")
[ "$js" -le "$BUDGET_JS" ] || fail "budget JavaScript dépassé : $js octets compressés (limite $BUDGET_JS)"

fonts_dir="$OUT/vendor/lunar-aurora/fonts"
shared=$(($(gz "$OUT/css/site.css" "$OUT/vendor/lunar-aurora/dist/aurora.min.css") + js))
# Un texte français peut demander les deux jeux latins de la police.
shared=$((shared + $(raw "$fonts_dir/recursive-latin.woff2") + $(raw "$fonts_dir/recursive-latin-ext.woff2")))
heaviest=0
for page in $(find "$OUT" -name '*.html'); do
    weight=$((shared + $(gz "$page")))
    # La police d'icônes n'est téléchargée que par les pages qui affichent une icône.
    if grep -q 'la-icon\|material-symbols' "$page"; then
        weight=$((weight + $(raw "$fonts_dir/material-symbols-outlined.woff2")))
    fi
    [ "$weight" -le "$BUDGET_PAGE" ] || fail "budget de page dépassé : $page pèse $weight octets (limite $BUDGET_PAGE)"
    [ "$weight" -gt "$heaviest" ] && heaviest=$weight
done
echo "$OUT : JavaScript $js octets, page la plus lourde $heaviest octets (hors images)"

# Aucune valeur d'exemple ne doit partir en production : PRODUCTION=1 ./build.sh
if [ "${PRODUCTION:-0}" = "1" ] && grep -rIl "À REMPLIR\|example\.org" "$OUT" --include='*.html' \
    --include='*.txt' --include='*.xml' --include='*.webmanifest' >/dev/null; then
    grep -rIl "À REMPLIR\|example\.org" "$OUT" --include='*.html' --include='*.txt' \
        --include='*.xml' --include='*.webmanifest' >&2
    fail "des valeurs d'exemple restent dans les fichiers ci-dessus : complétez $SRC/site.conf"
fi

echo "$OUT : site construit et contrôlé"
