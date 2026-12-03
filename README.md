# Boilerplate de site

Point de départ d'un site statique : rapide, accessible, sans traceur et sans aucune ressource tierce.
Version 0.1.0.

Aucun outil ni paquet tiers : le site est construit par [`aurora`](https://github.com/yrbane/lunar-aurora),
l'outil Rust (bibliothèque standard seule) du framework CSS Lunar Aurora, inclus en sous-module git.

## Prérequis

- `git`, un shell POSIX, et `cargo` (Rust 1.96 ou plus récent).

## Démarrer

```sh
git clone --recurse-submodules <adresse-du-dépôt> mon-site
cd mon-site
git config core.hooksPath hooks   # active le contrôle avant chaque commit
./build.sh                        # construit public/ et le contrôle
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
site/layouts/         gabarits (default : page courante ; error : page servie à toute adresse)
site/partials/        fragments partagés : head, header, footer
site/pages/           pages (.md, .html) et fichiers copiés tels quels (CSS, icônes, images)
vendor/lunar-aurora/  framework CSS et outil aurora (sous-module, épinglé sur une version)
build.sh              construction + contrôles
hooks/pre-commit      lance build.sh avant chaque commit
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

## Déploiement

`public/` est un site statique complet, à servir à la racine du domaine (ou dans le sous-dossier
indiqué par `base_path`). Le serveur doit renvoyer `404.html` avec le code 404 pour toute adresse
inconnue.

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

- bascule manuelle de thème (le thème suit aujourd'hui le réglage du système) ;
- pages 500, maintenance et hors-ligne ;
- en-têtes de sécurité (CSP, HSTS…) : ils dépendent de l'hébergeur, aucun fichier de configuration
  n'est fourni ;
- données structurées JSON-LD, fil d'Ariane ;
- briques de formulaire, façade pour contenus embarqués, bandeau de consentement (inutile tant qu'il
  n'y a pas de traceur) ;
- budgets de poids, contrôle des contrastes et tests E2E en CI ;
- environnement de préproduction non indexé.

L'accessibilité n'a fait l'objet d'aucun audit ni test au lecteur d'écran : la déclaration fournie
indique « non conforme », comme l'exige le RGAA en l'absence d'audit.
