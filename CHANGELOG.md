# Journal des modifications

## 0.6.1 — 2026-12-05 · « Lunar Aurora 2.8.0 »

- Lunar Aurora 2.8.0 : contrastes corrigés dans tous ses thèmes, au repos et au survol (lien survolé en thème sombre, texte atténué, badges).
- Les liens du contenu emploient la couleur de texte `--la-primary-text` au lieu de `--la-primary`.

## 0.6.0 — 2026-12-03 · « Contrastes »

- Banc d'essai `contrast` : mesure dans le navigateur le contraste de chaque texte de chaque page (plan du site et pages système), sous les thèmes clair et sombre, et exige le niveau AA des WCAG. Limites : état au repos seulement, texte seulement, et un texte sur image ou dégradé est refusé.
- Lunar Aurora 2.7.0, qui corrige les défauts trouvés par ce banc : liens à 4,1 pour 1 en thème clair, bouton de la page 404 à 4,1 pour 1 en clair et 3,2 pour 1 en sombre. En thème sombre, le bouton primaire porte désormais un texte noir.

## 0.5.0 — 2026-12-03 · « Budgets et préproduction »

- Budgets de poids contrôlés par `build.sh`, donc en CI : JavaScript ≤ 100 Ko compressé, page ≤ 1 Mo transféré (HTML, styles, scripts, polices ; images non comptées). Limites réglables par `BUDGET_JS` et `BUDGET_PAGE`.
- `SITE_ENV=staging ./build.sh` construit une préproduction non indexée : `robots.txt` interdit tout et `sitemap.xml` n'est pas publié.

## 0.4.0 — 2026-12-03 · « Référencement »

- Fil d'Ariane « Accueil / page » sur toutes les pages sauf l'accueil, visible et décrit en données structurées `BreadcrumbList`.
- Données structurées `WebSite` et `Organization` sur l'accueil, tirées de `site.conf` ; nouveau gabarit `home`.
- Banc d'essai `seo` (69 vérifications) : titres et descriptions uniques, adresses canoniques, Open Graph, fil d'Ariane, données structurées identiques à ce qui est affiché, pages système hors du plan du site.
- Lunar Aurora 2.6.0 (variable `site_url`, filtre `json`).

## 0.3.0 — 2026-12-03 · « Hors-ligne et production »

- Service worker `sw.js` : la page hors-ligne est servie quand le réseau manque. Il ne met en cache que cette page et ce qu'elle affiche, laisse toujours la priorité au réseau, et son cache est remplacé à chaque version du site.
- `deploy/apache.conf` : pages système servies avec leur code (404, 500, 503), mode maintenance par fichier témoin, en-têtes de sécurité (HSTS, CSP stricte sans `unsafe-inline`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP), fichiers cachés refusés, cache.
- Le lien d'évitement de la page 404 déplace le focus sans quitter l'adresse demandée.
- Lunar Aurora 2.5.0 : `aurora serve` répond par `404.html` aux adresses inconnues.
- Tests de bout en bout étendus : absence de flash mesurée par une sonde placée juste après le script du thème, thème joué sous un système clair puis sombre, page 404 et son code, service worker, puis page hors-ligne une fois le serveur arrêté. `E2E_SERVER=apache` rejoue le tout derrière Apache et échoue si la CSP bloque une ressource.
- Les bancs d'essai tournent en temps réel (plus de temps virtuel) et leurs scripts sont des fichiers séparés, compatibles avec la CSP.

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
