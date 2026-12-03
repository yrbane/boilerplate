# Chantier 1 — L'outil Rust, partie CSS

Date : 2026-11-30 · Statut : validé par Seb le 2026-11-30

## Intention

Le boilerplate doit servir de base à n'importe quel site, avec le maximum de bonnes pratiques
(design, légal, sécurité, vie privée, performance) et **aucun outil ni paquet tiers**. Le back sera
en Rust ; le client est en HTML/CSS/JS natifs, WebAssembly seulement quand c'est nécessaire.

Le style repose sur [lunar-aurora](https://github.com/yrbane/lunar-aurora) (v1.2.2), dont le build
dépend aujourd'hui de Node (Vite, PostCSS, postcss-import, postcss-preset-env, cssnano). Ce chantier
remplace cette chaîne par un outil Rust écrit avec la seule bibliothèque standard. C'est la première
pierre : les chantiers suivants (lunar-aurora 2.0 modulaire, générateur de site, boilerplate)
s'appuient dessus.

## Décisions prises par Seb

- Aucun outil, paquet, lib ou plugin tiers. Pas de Node.
- Outillage en Rust, `std` uniquement (aucune crate).
- JavaScript natif autorisé côté client ; wasm seulement si nécessaire.
- lunar-aurora est le framework CSS, et peut être consolidé, modernisé, amélioré.
- L'outil vit dans le dépôt lunar-aurora ; le boilerplate consommera lunar-aurora en sous-module git.
- Ordre des chantiers : 1) outil CSS, 2) lunar-aurora 2.0, 3) outil site, 4) boilerplate.

## Objectifs

1. Une commande produit `dist/aurora.min.css` à partir de `src/aurora.css`, sans Node.
2. Le CSS produit a le même effet dans le navigateur que les sources chargées telles quelles.
3. Un serveur statique minimal permet d'ouvrir `examples/` sans Vite.
4. Vite, PostCSS et leurs plugins disparaissent du dépôt.

## Hors périmètre (chantiers suivants)

- Découpage modulaire, `light-dark()`, suppression de Google Fonts, composants natifs : chantier 2.
- Génération de pages, Markdown, rechargement à chaud, noms de fichiers hachés, commande `check` : chantier 3.
- Remplacement de VitePress : chantier 3. D'ici là, `package.json` ne garde que `vitepress` et `vue`,
  pour la documentation seulement.
- Bundle JavaScript : les scripts restent des modules ES servis tels quels.

## Anti-objectifs

- **Pas de transpilation.** Le nesting, OKLCH, `@property`, `@layer` restent natifs dans la sortie.
  On cible les navigateurs « Baseline » récents. C'est un changement par rapport à
  `postcss-preset-env`, qui aplatissait le nesting.
- **Pas de réécriture sémantique.** Le minifieur ne fusionne pas de règles, ne raccourcit pas les
  couleurs, ne retire pas d'unités. Il ne supprime que ce qui est sans effet.
- **Aucune crate**, même en `dev-dependencies`.

## Approches considérées

| Approche | Principe | Compromis |
|---|---|---|
| A. Texte brut | Supprimer commentaires et espaces par recherche de motifs | Très court à écrire, mais casse les chaînes, `url()`, `calc()` et les sélecteurs descendants |
| **B. Jetons (retenue)** | Découper le CSS en jetons selon la spécification CSS Syntax, puis réémettre sans les espaces inutiles | Sûr et vérifiable ; sortie un peu plus grosse que cssnano car aucune optimisation de valeurs |
| C. Arbre complet | Analyser règles, sélecteurs et valeurs en arbre typé | Permettrait les optimisations de cssnano, mais c'est dix fois plus de code à maintenir pour quelques pourcents |

B est retenue (choix de Claude, Seb ayant délégué le comment) : elle donne une propriété simple à
tester — la suite de jetons est identique avant et après, espaces et commentaires mis à part — et
le découpage en jetons resservira au chantier 3 (contrôle des contrastes, extraction des tokens).

## Conception

### Emplacement

Dans le dépôt lunar-aurora :

```
Cargo.toml              workspace
tools/aurora/           crate binaire + bibliothèque, edition 2024, aucune dépendance
  src/main.rs           analyse des arguments, codes de sortie
  src/css/tokenizer.rs  CSS → jetons
  src/css/bundler.rs    résolution des @import
  src/css/minifier.rs   jetons → CSS compact
  src/serve.rs          serveur statique
  tests/                tests d'intégration avec dossiers de fixtures
```

### Commandes

```
aurora css <entrée.css> -o <sortie.css> [--no-minify]
aurora serve <dossier> [--port 3001]
```

Code de sortie non nul et message `fichier:ligne:colonne: cause` sur toute erreur.

### Résolution des `@import`

- `@import url('./x.css') layer(nom);` devient `@layer nom { …contenu de x.css… }`.
- `@import` sans layer : contenu inséré tel quel.
- Conditions `supports(…)` et requêtes média : contenu enveloppé dans `@supports` / `@media`.
- Imports imbriqués résolus récursivement, chemins relatifs au fichier qui importe.
- La déclaration d'ordre `@layer a, b, c;` est conservée en tête.
- `@import` distant (`http(s)://`) : conservé, remonté en tête de sortie avec son layer, et signalé
  par un avertissement. Le dépôt n'en contient aucun aujourd'hui : la dépendance à Google est un
  `@font-face` dont le `src` pointe vers `fonts.gstatic.com` (`icons-font.css`), que le bundler
  laisse intact. Son remplacement par une police embarquée relève du chantier 2.
- Erreurs : fichier introuvable, cycle d'imports, `@import` placé après une règle.
- Ajouts issus de la relecture finale : un `@import` distant placé après du contenu local est une
  erreur (le remonter changerait l'ordre des layers) ; un fichier dont les blocs ne sont pas
  appariés, ou qui se termine dans une chaîne ou un commentaire, est refusé ; la sortie ne peut
  écraser ni l'entrée ni un fichier importé, même par lien physique.
- Serveur : aucun fichier caché n'est servi, et l'en-tête `Host` doit désigner la boucle locale.

### Minification

- Supprime les commentaires, sauf ceux commençant par `/*!` (licence).
- Supprime les espaces sans effet et le dernier `;` d'un bloc.
- Conserve les espaces significatifs : combinateur descendant, autour de `+` et `-` dans `calc()`,
  entre mots-clés et parenthèses des requêtes (`and (`), valeurs de propriétés personnalisées.
- Chaînes et `url()` inchangés.

### Serveur statique

Sert un dossier en HTTP/1.1 sur `127.0.0.1` : types MIME courants, `index.html` par défaut, refus
des chemins sortant de la racine, pas de cache. Il remplace l'alias `/src` de Vite : les exemples
passent à des chemins relatifs. Le rechargement à chaud viendra au chantier 3.

### Tests (écrits avant le code)

- Tokenizer : chaque type de jeton, chaînes, échappements, `url()` non quotée, entrée invalide.
- Bundler : layer, conditions, imbrication, cycle, fichier manquant, import distant.
- Minifieur, deux propriétés vérifiées sur tous les fichiers de `src/` :
  jetons(minifié) = jetons(source) hors espaces et commentaires ; minifier deux fois = minifier une fois.
- Serveur : types MIME, 404, tentative de sortie de la racine.
- Bout en bout : capture de chaque page d'`examples/` avec le Chromium installé
  (`chromium --headless --screenshot`), une fois avec les sources, une fois avec le bundle ; les deux
  captures doivent être identiques.

### Critères de réussite

- `cargo build`, `cargo test`, `cargo clippy -- -D warnings`, `cargo fmt --check` passent.
- `Cargo.lock` ne contient que le paquet `aurora`.
- `dist/aurora.min.css` pèse au plus 231 186 octets (taille actuelle).
- Les captures sources / bundle sont identiques sur toutes les pages d'exemple.
- `postcss.config.cjs` et `vite.config.js` sont supprimés ; README, GUIDELINES et ROADMAP sont à jour.

## État de départ

- La référence est `origin/main` sur GitHub : **v1.2.2**, commit `ead01d6`. Le clone local
  `/home/seb/Dev/lunar-aurora` est resté en v1.2.0 (`ef0ed10`) et doit être mis à jour avant de
  commencer. Il contient un `package-lock.json` non suivi qui bloquera le `git pull`.
- `dist/aurora.min.css` est versionné et consommé en direct par jsDelivr (`@main`) : trois pages
  d'exemple et le README pointent dessus. Dès le push, ces consommateurs reçoivent le bundle non
  transpilé (nesting et `@layer` natifs), avant même le tag.
- Liens CSS des exemples aujourd'hui : `index.html` → `/src/aurora.css` (alias Vite) ;
  `components.html` → `../dist/aurora.min.css` ; `docs.html`, `landing.html`,
  `getting-started.html` → jsDelivr `@main`. Toutes sauf `components.html` chargent Google Fonts ;
  `themes.css` référence des images Unsplash.
- Aucun workflow CI n'existe ; la branche `gh-pages` est alimentée à la main.

## Précisions issues de la relecture (choix de Claude)

- **Cibles de build** : seul `src/aurora.css` produit un fichier dans `dist/`.
  `aurora-admin.css` et `aurora-blog.css` servent de fixtures de test ; leur sort se décide au chantier 2.
- **Exemples** : seul `index.html` change (`../src/aurora.css`, `../src/aurora.js`). On sert la
  racine du dépôt (`aurora serve .`) et on ouvre `/examples/index.html`. Les liens jsDelivr et
  Google Fonts des autres pages sont nettoyés au chantier 2. La branche `gh-pages` n'est pas touchée.
- **Test de bout en bout par captures** : local uniquement, hors `cargo test` par défaut (test
  `#[ignore]`) et hors CI. Il compare `index.html` chargé avec les sources puis avec le bundle
  (lien remplacé dans une copie temporaire), réseau coupé dans Chromium pour un rendu reproductible.
- **CI** : fmt, clippy, tests, build, et vérification que `dist/aurora.min.css` versionné est à jour.

## Choix de Claude, à corriger si besoin

- Nom du binaire : `aurora`.
- Version publiée : **2.0.0** (décision de Seb) : le bundle n'est plus transpilé, c'est une rupture
  de compatibilité navigateur, notée au CHANGELOG. Le chantier 2 poursuivra en 2.x / 3.0 selon ses ruptures.
- Polices (décision de Seb, à réaliser au chantier 2) : Material Symbols est conservé mais
  auto-hébergé, sans aucun appel à Google ; une police de caractère soignée est embarquée pour les
  titres, ainsi que de quoi afficher icônes et émojis ; cette police doit exister aussi en version
  monospace. Le chantier 1 ne touche pas aux polices.
- Le serveur statique entre dans ce chantier, faute de quoi les exemples ne s'ouvrent plus sans Vite.
- Les noms de fichiers hachés, annoncés au chantier 1 dans la discussion, passent au chantier 3 :
  ils n'ont de sens que pour un site, pas pour le `dist/` d'un framework.
- CI GitHub Actions : seule l'action `actions/checkout` de GitHub est utilisée, avec la toolchain
  Rust déjà présente sur les runners.
- Messages de l'outil en anglais, commentaires et commits en français.
- Ce document reste dans le boilerplate (projet chapeau) : le dossier `docs/` de lunar-aurora est
  publié par VitePress jusqu'au chantier 3.

## Laissé au constructeur

- Structure interne des jetons et des erreurs.
- Format exact des avertissements.
- Méthode de comparaison des captures (octets identiques, ou repli à définir si le rendu de Chromium
  n'est pas déterministe).
- Liste des types MIME.
