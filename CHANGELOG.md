# Journal des modifications

## 0.1.0 — 2026-12-03 · « Socle »

- Site statique construit par l'outil `aurora` de Lunar Aurora 2.4.0, inclus en sous-module git (`vendor/lunar-aurora`) : aucun outil ni paquet tiers.
- `site/site.conf` : identité du site (nom, adresse, éditeur, hébergeur, contacts) dans un seul fichier.
- Gabarits `default` et `error`, fragments `head`, `header`, `footer` : lien d'évitement, zones de page, adresse canonique, Open Graph, `theme-color` par thème, thème clair et sombre selon le système, feuille d'impression.
- Pages : accueil, 404, mentions légales, confidentialité et cookies, déclaration d'accessibilité (état « non conforme » faute d'audit).
- `build.sh` : construction, copie du framework et des polices avec leurs licences, génération de `robots.txt`, `security.txt` et `manifest.webmanifest`, contrôle par `aurora check`, vérification des fichiers attendus ; `PRODUCTION=1` refuse les valeurs d'exemple.
- Favicon SVG adapté au thème, repli ICO, icônes PNG et image de partage d'exemple.
- `.editorconfig`, hook de pré-commit, CI GitHub Actions.
