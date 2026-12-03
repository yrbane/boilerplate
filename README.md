# Boilerplate de site

Point de départ d'un site statique : rapide, accessible, sans traceur et sans aucune ressource tierce.
Version 0.2.0.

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
site/layouts/         gabarits : default (page courante), error (404), system (500, maintenance, hors-ligne)
site/partials/        fragments partagés : head, header, footer
site/pages/           pages (.md, .html) et fichiers copiés tels quels (CSS, JS, icônes, images)
vendor/lunar-aurora/  framework CSS et outil aurora (sous-module, épinglé sur une version)
build.sh              construction + contrôles
hooks/pre-commit      lance build.sh avant chaque commit
tests/e2e.sh          tests de bout en bout ; un banc d'essai par fichier de tests/e2e/
public/               site construit (ignoré par git)
docs/                 référentiel et checklist dont le boilerplate découle
```

Dans l'en-tête d'une page (`clé: valeur` entre deux lignes `---`) :

| Clé | Rôle |
|---|---|
| `title` | Titre de la page (obligatoire en pratique : il compose le `<title>`) |
| `description` | Description pour les moteurs de recherche et le partage (obligatoire) |
| `template: true` | Autorise les `{{ variables }}` dans le corps d'une page Markdown |
| `layout` | Gabarit à utiliser (`default` par défaut) |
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
- `PRODUCTION=1 ./build.sh` refuse en plus toute valeur d'exemple restante (`À REMPLIR`,
  `example.org`). **À utiliser pour toute mise en ligne.**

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
| `hors-ligne.html` | `system` | par un service worker (non fourni), quand le réseau manque |

Ces pages sont servies à n'importe quelle adresse : elles contiennent `<base href>` réglé sur
`base_path`. Celles du gabarit `system` n'ont ni menu ni liens légaux, puisque le reste du site est
alors injoignable. Elles dépendent encore de la feuille de style du site ; si elle est injoignable
aussi, la page reste lisible, sans mise en forme.

## Tests

`tests/e2e.sh` sert une copie de `public/` et ouvre chaque banc d'essai de `tests/e2e/` dans le
Chromium installé. Un banc d'essai est une page HTML qui pilote le site dans un cadre et écrit
`PASS` ou `FAIL` dans son titre : aucun outil de test tiers.

## Déploiement

`public/` est un site statique complet, à servir à la racine du domaine (ou dans le sous-dossier
indiqué par `base_path`). Le serveur doit être réglé pour renvoyer les pages système avec leur code
(voir « Pages système ») : ce réglage dépend de l'hébergeur et n'est pas fourni.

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

- service worker (la page hors-ligne existe, rien ne la sert encore) ;
- en-têtes de sécurité (CSP, HSTS…) : ils dépendent de l'hébergeur, aucun fichier de configuration
  n'est fourni ;
- données structurées JSON-LD, fil d'Ariane ;
- briques de formulaire, façade pour contenus embarqués, bandeau de consentement (inutile tant qu'il
  n'y a pas de traceur) ;
- budgets de poids et contrôle des contrastes en CI ;
- environnement de préproduction non indexé.

L'accessibilité n'a fait l'objet d'aucun audit ni test au lecteur d'écran : la déclaration fournie
indique « non conforme », comme l'exige le RGAA en l'absence d'audit.
