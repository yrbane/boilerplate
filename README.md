# Boilerplate de site

Point de départ d'un site statique : rapide, accessible, sans traceur et sans aucune ressource tierce.
Version 0.6.1.

Aucun outil ni paquet tiers : le site est construit par [`aurora`](https://github.com/yrbane/lunar-aurora),
l'outil Rust (bibliothèque standard seule) du framework CSS Lunar Aurora, inclus en sous-module git.

## Prérequis

- `git`, un shell POSIX, et `cargo` (Rust 1.96 ou plus récent).
- Chromium (ou Chrome) pour les tests de bout en bout.

## Démarrer

```sh
git clone --recurse-submodules <adresse-du-dépôt> mon-site
cd mon-site
git config core.hooksPath hooks   # active le contrôle avant chaque commit
./build.sh                        # construit public/ et le contrôle
tests/e2e.sh                      # tests de bout en bout dans Chromium
vendor/lunar-aurora/target/release/aurora serve public   # http://127.0.0.1:3000
```

Si le dépôt a été cloné sans ses sous-modules : `git submodule update --init`.

## Créer un nouveau site

1. Remplir [`site/site.conf`](site/site.conf) : nom, adresse, éditeur, hébergeur, contacts. C'est le
   seul fichier à modifier pour l'identité du site ; chaque clé est disponible partout sous la forme
   `{{ clé }}`.
2. Écrire les pages dans `site/pages/` (Markdown ou HTML).
3. Remplacer `site/pages/favicon.svg`, les icônes de `site/pages/icons/` et l'image de partage
   `site/pages/images/partage.png` (1200 × 630).
4. Relire les trois pages légales : elles décrivent un site **sans collecte de données ni cookie**.
   Dès qu'un formulaire, une mesure d'audience ou un contenu embarqué est ajouté, elles doivent être
   mises à jour.

## Organisation

```
site/site.conf        identité du site : un nouveau site = ce fichier
site/layouts/         gabarits : default (page courante), home (accueil), error (404), system (500, maintenance, hors-ligne)
site/partials/        fragments partagés : head, header, footer, breadcrumb, jsonld-site
site/pages/           pages (.md, .html) et fichiers copiés tels quels (CSS, JS, icônes, images)
vendor/lunar-aurora/  framework CSS et outil aurora (sous-module, épinglé sur une version)
build.sh              construction + contrôles
hooks/pre-commit      lance build.sh avant chaque commit
tests/e2e.sh          tests de bout en bout ; un banc d'essai par page de tests/e2e/
deploy/apache.conf    règles de production pour Apache : codes HTTP, en-têtes de sécurité, maintenance
public/               site construit (ignoré par git)
docs/                 référentiel et checklist dont le boilerplate découle
```

Dans l'en-tête d'une page (`clé: valeur` entre deux lignes `---`) :

| Clé | Rôle |
|---|---|
| `title` | Titre de la page (obligatoire en pratique : il compose le `<title>`) |
| `description` | Description pour les moteurs de recherche et le partage (obligatoire) |
| `template: true` | Autorise les `{{ variables }}` dans le corps d'une page Markdown |
| `layout` | Gabarit à utiliser (`default` par défaut ; `home` pour l'accueil) |
| `sitemap: false` | Exclut la page de `sitemap.xml` |

## Ce que `build.sh` produit et vérifie

- Les pages, avec adresse canonique, Open Graph, `theme-color` par thème, lien d'évitement.
- `sitemap.xml`, `robots.txt`, `.well-known/security.txt` (valable un an à partir de la construction)
  et `manifest.webmanifest`, dérivés de `site.conf`.
- La feuille de style et les polices de Lunar Aurora, copiées dans `public/vendor/` avec leurs
  licences : le site ne demande rien à un autre serveur.
- `aurora check` : liens et ancres cassés, ressources tierces, `lang`, `charset`, `viewport`,
  `<title>`, `alt` des images, identifiants en double.
- La présence de chaque fichier que tout site doit publier.
- Les budgets de poids : JavaScript ≤ 100 Ko compressé, page ≤ 1 Mo transféré. Le poids d'une page
  compte son HTML, les feuilles de style et les scripts compressés, les deux jeux latins de la
  police, et la police d'icônes si la page affiche une icône. **Les images ne sont pas comptées.**
  `BUDGET_JS` et `BUDGET_PAGE` (en octets) changent les limites.
- `PRODUCTION=1 ./build.sh` refuse en plus toute valeur d'exemple restante (`À REMPLIR`,
  `example.org`). **À utiliser pour toute mise en ligne.**

## Environnements

| Environnement | Commande | Particularité |
|---|---|---|
| Développement | `./build.sh` puis `aurora serve public` | valeurs d'exemple tolérées |
| Préproduction | `SITE_ENV=staging ./build.sh` | `robots.txt` interdit tout, pas de `sitemap.xml` |
| Production | `PRODUCTION=1 ./build.sh` | valeurs d'exemple refusées |

`robots.txt` n'est qu'une consigne : une préproduction doit aussi être fermée par le serveur (mot
de passe ou réseau privé).

## Référencement

- Chaque page porte un `<title>`, une description, une adresse canonique et les balises Open Graph ;
  le banc d'essai `seo` vérifie que titres et descriptions sont uniques.
- Le gabarit `default` affiche un fil d'Ariane « Accueil / page » et le décrit en données
  structurées (`BreadcrumbList`). Il n'a que deux niveaux : un site à rubriques devra l'étendre.
- Le gabarit `home` décrit le site et son éditeur (`WebSite`, `Organization`) à partir de
  `site.conf`.
- Dans un bloc JSON-LD, écrire les variables avec le filtre `json` : `"{{ title | json }}"`.

## Thème

Le thème suit le réglage du système. Le pied de page propose un choix « Système / Clair / Sombre » :

- `js/theme-init.js`, bloquant et minuscule, applique le choix avant le premier affichage (pas de
  flash) et ajuste la couleur de la barre du navigateur ;
- `js/theme.js` (module) gère le sélecteur, masqué tant que JavaScript n'est pas disponible ;
- le choix est gardé dans `localStorage` (clé `theme`) ; revenir à « Système » efface cette clé. C'est
  le seul stockage du site, et il ne quitte pas le navigateur.

## Pages système

| Page | Gabarit | À servir |
|---|---|---|
| `404.html` | `error` | avec le code 404, pour toute adresse inconnue |
| `500.html` | `system` | avec le code 500, en cas d'erreur du serveur |
| `maintenance.html` | `system` | avec le code 503 et un en-tête `Retry-After`, pendant une maintenance |
| `hors-ligne.html` | `system` | par le service worker `sw.js`, quand le réseau manque |

Ces pages sont servies à n'importe quelle adresse : elles contiennent `<base href>` réglé sur
`base_path`. Celles du gabarit `system` n'ont ni menu ni liens légaux, puisque le reste du site est
alors injoignable. Elles dépendent encore de la feuille de style du site ; si elle est injoignable
aussi, la page reste lisible, sans mise en forme.

Le lien d'évitement de la page 404 déplace le focus sans quitter l'adresse demandée
(`js/skip-link.js`) ; sans JavaScript, il mène au contenu de `404.html`.

`aurora serve` répond lui aussi par `404.html`, avec le code 404, aux adresses inconnues.

## Hors-ligne

`sw.js` est un service worker minimal, enregistré par `js/offline.js` :

- à l'installation, il met de côté la page hors-ligne et ce qu'elle affiche (feuilles de style,
  scripts du thème, police, favicon) — aucune page du site, rien de personnel ;
- le réseau reste toujours prioritaire ; le cache ne sert que si une requête échoue, et une
  navigation qui échoue reçoit la page hors-ligne ;
- le cache porte la version du site (`build.sh` l'inscrit dans `sw.js`) : chaque version supprime
  le cache de la précédente.

Le site ne devient pas consultable hors connexion : seule la page d'explication l'est.

## Tests

`tests/e2e.sh` sert une copie de `public/` et ouvre chaque banc d'essai de `tests/e2e/` dans le
Chromium installé. Un banc d'essai est une page HTML qui pilote le site dans un cadre et écrit
`PASS` ou `FAIL` dans son titre : aucun outil de test tiers.

| Banc | Ce qu'il vérifie |
|---|---|
| `theme` | choix du thème, mémorisation, autre onglet, absence de flash ; joué sous un système clair puis sombre |
| `pages` | pages système, page 404 à toute adresse et son code, lien d'évitement ; sous Apache, les en-têtes |
| `offline` | installation du service worker et contenu de son cache |
| `seo` | métadonnées uniques, adresses canoniques, fil d'Ariane, données structurées fidèles à l'affichage |
| `contrast` | contraste de chaque texte de chaque page, sous les deux thèmes : niveau AA des WCAG (4,5 pour 1 ; 3 pour 1 pour un grand texte) |

Le script arrête ensuite le serveur et vérifie que la page hors-ligne est bien servie.

Le banc `contrast` mesure les couleurs calculées par le navigateur, sur toutes les pages du plan
du site et les pages système : une page ajoutée est mesurée sans rien déclarer. Il ne voit que
l'état au repos (ni survol, ni focus, ni champ désactivé), ne mesure pas les bordures ni les
icônes, et refuse un texte posé sur une image ou un dégradé, faute de pouvoir le mesurer.

`E2E_SERVER=apache tests/e2e.sh` rejoue le tout derrière Apache avec `deploy/apache.conf` : il
échoue si la CSP bloque la moindre ressource, et vérifie le mode maintenance. Ce mode suppose les
chemins de modules d'Arch Linux (`E2E_APACHE_ROOT` pour un autre système) ; il ne tourne pas en CI.

Les bancs passent aussi dans Firefox, ouverts à la main :
`firefox http://127.0.0.1:3000/__e2e__/theme.html?scheme=light` sur une copie du site contenant
`tests/e2e/` sous `__e2e__/`. Le nombre de vérifications réussies s'affiche sous le cadre.

## Déploiement

`public/` est un site statique complet, à servir à la racine du domaine (ou dans le sous-dossier
indiqué par `base_path`). Le serveur doit renvoyer les pages système avec leur code (voir « Pages
système ») et les en-têtes de sécurité.

Pour Apache 2.4, [`deploy/apache.conf`](deploy/apache.conf) fait les deux : codes 404, 500 et 503,
HSTS, Content-Security-Policy stricte (`default-src 'self'`, sans `unsafe-inline`),
`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP, refus des fichiers
cachés, cache. Pour passer en maintenance, créer un fichier `.maintenance` à la racine du site ;
le supprimer pour en sortir. Pour un autre serveur, ce fichier sert de référence : rien d'autre
n'est fourni.

La CSP interdit tout script et tout style en ligne : le site n'en contient aucun, et les tests
sous Apache le garantissent.

`security.txt` expire un an après la construction : reconstruire et redéployer au moins une fois par an.

## Mettre à jour Lunar Aurora

```sh
git -C vendor/lunar-aurora fetch --tags
git -C vendor/lunar-aurora checkout vX.Y.Z
./build.sh && git add vendor/lunar-aurora
```

## État par rapport à la checklist

[`docs/frontend-checklist.md`](docs/frontend-checklist.md) liste tout ce que le socle doit contenir.
Cette version en pose la base ; le reste est à venir et **n'est pas encore fourni** :

- configuration pour d'autres serveurs qu'Apache (nginx, Caddy, hébergeurs statiques) ;
- briques de formulaire, façade pour contenus embarqués, bandeau de consentement (inutile tant qu'il
  n'y a pas de traceur) ;
- contraste des états de survol et de focus, et des éléments non textuels ;
- poids des images dans le budget de page.

Le site n'a pas été essayé dans un navigateur WebKit (Safari). L'accessibilité n'a fait l'objet
d'aucun audit ni test au lecteur d'écran : la déclaration fournie
indique « non conforme », comme l'exige le RGAA en l'absence d'audit.
