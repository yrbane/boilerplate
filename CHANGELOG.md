# Journal des modifications

## 0.2.0 — 2026-12-03 · « Thème et pages système »

- Choix du thème dans le pied de page : système, clair ou sombre. Le choix est appliqué avant le premier affichage (pas de flash), mémorisé dans `localStorage`, effacé au retour à « Système », suivi d'un onglet à l'autre, et la couleur de la barre du navigateur s'y accorde.
- Le sélecteur est masqué sans JavaScript ; le thème suit alors le réglage du système, comme avant.
- Pages système `500.html`, `maintenance.html` et `hors-ligne.html`, sur un nouveau gabarit `system` sans navigation, non indexées et absentes du plan du site.
- Tests de bout en bout sans outil tiers : `tests/e2e.sh` pilote le Chromium installé sur des bancs d'essai HTML (42 vérifications) ; ils tournent aussi en CI.

## 0.1.0 — 2026-12-03 · « Socle »

- Site statique construit par l'outil `aurora` de Lunar Aurora 2.4.0, inclus en sous-module git (`vendor/lunar-aurora`) : aucun outil ni paquet tiers.
- `site/site.conf` : identité du site (nom, adresse, éditeur, hébergeur, contacts) dans un seul fichier.
- Gabarits `default` et `error`, fragments `head`, `header`, `footer` : lien d'évitement, zones de page, adresse canonique, Open Graph, `theme-color` par thème, thème clair et sombre selon le système, feuille d'impression.
- Pages : accueil, 404, mentions légales, confidentialité et cookies, déclaration d'accessibilité (état « non conforme » faute d'audit).
- `build.sh` : construction, copie du framework et des polices avec leurs licences, génération de `robots.txt`, `security.txt` et `manifest.webmanifest`, contrôle par `aurora check`, vérification des fichiers attendus ; `PRODUCTION=1` refuse les valeurs d'exemple.
- Favicon SVG adapté au thème, repli ICO, icônes PNG et image de partage d'exemple.
- `.editorconfig`, hook de pré-commit, CI GitHub Actions.
