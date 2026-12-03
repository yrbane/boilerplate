# Outil Rust `aurora`, partie CSS — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer la chaîne Node de lunar-aurora (Vite, PostCSS, cssnano) par un binaire Rust `aurora` sans aucune dépendance, qui assemble et minifie le CSS et sert les exemples.

**Architecture:** Un workspace Cargo dans le dépôt lunar-aurora, avec une crate `tools/aurora` (bibliothèque + binaire). Un tokenizer CSS sans perte sert de base au bundler (résolution des `@import`) et au minifieur (réémission sans espaces inutiles). Un petit serveur HTTP statique remplace le serveur de dev de Vite.

**Tech Stack:** Rust 1.96, edition 2024, bibliothèque standard uniquement. Chromium installé pour le test de bout en bout.

**Spec:** `/home/seb/Dev/boilerplate/docs/superpowers/specs/2026-11-30-outil-rust-css-design.md`

**Dépôt de travail:** `/home/seb/Dev/lunar-aurora` (à jour sur `origin/main`, v1.2.2, `ead01d6`). Tous les chemins ci-dessous sont relatifs à ce dépôt.

## Global Constraints

- Aucune crate, même en `dev-dependencies`. `Cargo.lock` ne contient que le paquet `aurora`.
- Aucun outil Node ajouté ; pas de transpilation ; pas de réécriture sémantique du CSS.
- Code et identifiants en anglais ; commentaires et messages de commit en français.
- Messages de commit sans aucune mention d'assistant (pas de `Co-Authored-By`).
- `git add` ciblé, jamais `-A`. Ne pas toucher aux fichiers non suivis existants : `.superpowers/`, `CLAUDE.md`, `package-lock.json.bak`, `public/`.
- Travail sur la branche `feat/outil-rust-css`, un commit par tâche. La branche est fusionnée en un seul commit sur `main` : c'est ce commit qui porte la version **2.0.0**.
- Chaque tâche se termine avec `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings` et `cargo test` au vert, lancés depuis la racine du dépôt.
- Erreurs au format `fichier:ligne:colonne: cause` ; lignes et colonnes comptées à partir de 1.
- `dist/aurora.min.css` final : au plus 231 186 octets.
- Ne pas modifier `docs/` (VitePress, chantier 3), la branche `gh-pages`, ni les exemples autres que `examples/index.html`.

## Review Focus

1. **Espace significatif supprimé à tort** : `a :hover`, `a *`, `calc(1px + 2px)`, `and (min-width:1px)` doivent garder leur espace. → tests de la tâche 2.
2. **CSS invalide ou tronqué** (chaîne non fermée, commentaire non fermé, accolade manquante) : l'outil ne doit ni paniquer ni perdre de texte. → tests des tâches 1 et 2.
3. **Fichier non UTF-8 ou commençant par un BOM** : erreur claire pour le premier, BOM ignoré pour le second. → tests de la tâche 3.
4. **Chemin de requête hostile** (`/../`, `%2e%2e`, lien symbolique sortant de la racine, octet nul) : réponse 404, jamais de fichier hors racine. → tests de la tâche 5.
5. **Fichier de sortie situé dans un dossier inexistant, ou identique au fichier d'entrée** : le dossier est créé ; l'écrasement de l'entrée est refusé. → tests de la tâche 4.

## Structure des fichiers

| Fichier | Rôle |
|---|---|
| `Cargo.toml` | Workspace, membre `tools/aurora` |
| `tools/aurora/Cargo.toml` | Paquet `aurora`, version `2.0.0`, edition `2024`, aucune dépendance |
| `tools/aurora/src/lib.rs` | Déclare `pub mod css; pub mod serve; pub mod cli;` |
| `tools/aurora/src/css/mod.rs` | Réexporte `tokenize`, `minify`, `bundle` et leurs types |
| `tools/aurora/src/css/tokenizer.rs` | CSS → jetons, sans perte |
| `tools/aurora/src/css/minifier.rs` | Jetons → CSS compact |
| `tools/aurora/src/css/bundler.rs` | Résolution des `@import`, erreurs `CssError` |
| `tools/aurora/src/serve.rs` | Serveur statique |
| `tools/aurora/src/cli.rs` | Analyse des arguments, exécution des commandes |
| `tools/aurora/src/main.rs` | Appelle `cli::run` et sort avec son code |
| `tools/aurora/tests/` | Tests d'intégration : `real_sources.rs`, `cli.rs`, `serve.rs`, `e2e_screenshots.rs` |

---

### Task 1: Workspace et tokenizer sans perte

**Files:**
- Create: `Cargo.toml`, `tools/aurora/Cargo.toml`, `tools/aurora/src/lib.rs`, `tools/aurora/src/main.rs`, `tools/aurora/src/css/mod.rs`, `tools/aurora/src/css/tokenizer.rs`
- Modify: `.gitignore` (ajouter `target/`)

**Interfaces:**
- Produces:

```rust
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TokenKind {
    Ident, Function, AtKeyword, Hash, String, BadString, Url, BadUrl,
    Number, Percentage, Dimension, Whitespace, Comment, Cdo, Cdc,
    Colon, Semicolon, Comma, LeftSquare, RightSquare,
    LeftParen, RightParen, LeftBrace, RightBrace, Delim,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Token<'a> {
    pub kind: TokenKind,
    pub text: &'a str, // tranche exacte de la source
    pub line: u32,     // à partir de 1
    pub column: u32,   // à partir de 1, en caractères
}

pub fn tokenize(source: &str) -> Vec<Token<'_>>;
```

Règles fixées :
- `tokenize` ne retourne jamais d'erreur et ne panique jamais : une entrée invalide donne `BadString`, `BadUrl` ou `Delim`.
- Sans perte : la concaténation des `text` redonne exactement `source`.
- Contrairement à la spécification CSS Syntax, les commentaires sont des jetons `Comment` (le minifieur doit reconnaître `/*!`). Un commentaire non fermé va jusqu'à la fin de l'entrée.
- `Function` inclut la parenthèse ouvrante (`calc(`). `url(` suivi d'un contenu non quoté donne un seul jeton `Url` ; `url("…")` donne `Function` puis `String`.
- Une suite d'espaces, tabulations et sauts de ligne donne un seul `Whitespace`.

- [ ] **Step 1: Créer le workspace**

`Cargo.toml` racine : `[workspace]`, `members = ["tools/aurora"]`, `resolver = "3"`. `tools/aurora/Cargo.toml` : `name = "aurora"`, `version = "2.0.0"`, `edition = "2024"`, `license = "MIT"`, aucune section de dépendances. `main.rs` provisoire vide (`fn main() {}`). Ajouter `target/` à `.gitignore`.

Run: `cargo build` — Expected: compilation réussie.

- [ ] **Step 2: Écrire les tests du tokenizer (ils échouent)**

Dans `tokenizer.rs`, module `tests`, avec un assistant `kinds(src) -> Vec<TokenKind>` :

```rust
#[test] fn lossless_on_valid_css() {
    let src = "@layer a, b;\n.x > .y:hover { color: oklch(50% 0.1 20 / .5); margin: -1.5e3px }";
    assert_eq!(tokenize(src).iter().map(|t| t.text).collect::<String>(), src);
}
#[test] fn classifies_basic_tokens() {
    use TokenKind::*;
    assert_eq!(kinds("a{b:1px 50% 2 #fff}"),
        [Ident, LeftBrace, Ident, Colon, Dimension, Whitespace, Percentage, Whitespace, Number, Whitespace, Hash, RightBrace]);
}
#[test] fn at_keyword_function_and_delims() {
    use TokenKind::*;
    assert_eq!(kinds("@media calc(1 + 2) > &"),
        [AtKeyword, Whitespace, Function, Number, Whitespace, Delim, Whitespace, Number, RightParen, Whitespace, Delim, Whitespace, Delim]);
}
#[test] fn strings_keep_escapes_and_quotes() {
    let t = tokenize(r#"a{content:"a\"b;}" 'c'}"#);
    assert_eq!(t[4].kind, TokenKind::String);
    assert_eq!(t[4].text, r#""a\"b;}""#);
}
#[test] fn unquoted_url_is_one_token_quoted_is_function() {
    assert_eq!(kinds("url(a/b.png)"), [TokenKind::Url]);
    assert_eq!(kinds("url('a b.png')"), [TokenKind::Function, TokenKind::String, TokenKind::RightParen]);
    assert_eq!(kinds("url(data:image/svg+xml,%3Csvg%3E)"), [TokenKind::Url]);
}
#[test] fn comments_are_tokens() {
    let t = tokenize("/*! keep */a/* drop */");
    assert_eq!(t[0].kind, TokenKind::Comment);
    assert_eq!(t[0].text, "/*! keep */");
    assert_eq!(t[2].kind, TokenKind::Comment);
}
#[test] fn custom_property_and_negative_idents() {
    assert_eq!(kinds("--la-x -moz-y"), [TokenKind::Ident, TokenKind::Whitespace, TokenKind::Ident]);
}
#[test] fn positions_are_one_based() {
    let t = tokenize("a\n  b");
    assert_eq!((t[0].line, t[0].column), (1, 1));
    assert_eq!((t[2].line, t[2].column), (2, 3));
}
#[test] fn invalid_input_never_panics_and_stays_lossless() {
    for src in ["\"unterminated", "/* unterminated", "url(a b", "a{b:'x\ny'}", "\\", "é{→:1}", ""] {
        assert_eq!(tokenize(src).iter().map(|t| t.text).collect::<String>(), src);
    }
    assert_eq!(kinds("\"abc\n")[0], TokenKind::BadString);
}
```

Run: `cargo test -p aurora tokenizer` — Expected: FAIL (fonction absente).

- [ ] **Step 3: Implémenter `tokenize`**

Suivre l'algorithme « consume a token » de CSS Syntax Level 3 (§4.3), avec les écarts listés dans Interfaces. Parcourir par `char_indices` pour rester sur des frontières UTF-8.

- [ ] **Step 4: Vérifier**

Run: `cargo test -p aurora tokenizer && cargo clippy --all-targets -- -D warnings && cargo fmt --check` — Expected: tout passe.

- [ ] **Step 5: Commit**

```bash
git checkout -b feat/outil-rust-css
git add Cargo.toml Cargo.lock .gitignore tools/aurora
git commit -m "feat(outil): workspace Cargo et tokenizer CSS sans perte"
```

---

### Task 2: Minifieur

**Files:**
- Create: `tools/aurora/src/css/minifier.rs`
- Modify: `tools/aurora/src/css/mod.rs`

**Interfaces:**
- Consumes: `tokenize`, `Token`, `TokenKind` (tâche 1).
- Produces: `pub fn minify(source: &str) -> String;`

Algorithme (le seul que la signature ne détermine pas) :

1. Supprimer tout `Comment`, sauf ceux dont le texte commence par `/*!`, émis tels quels.
2. Un `Whitespace` est **supprimé** si le jeton significatif précédent ou suivant (en sautant espaces et commentaires supprimés) remplit l'une de ces conditions ; sinon il est émis comme **un seul espace** :
   - précédent ou suivant absent (début ou fin de fichier) ;
   - précédent ou suivant ∈ `{` `}` `;` `,` ;
   - précédent ou suivant est le délimiteur `>` ou `~` ;
   - précédent ∈ `:` `(` `[` ou `Function` ;
   - suivant ∈ `)` `]` ;
   - suivant est le délimiteur `!`.
3. Un `Semicolon` dont le jeton significatif suivant est `}` est supprimé.
4. **Valeur de propriété personnalisée** : dans une déclaration dont le nom est un `Ident` commençant par `--`, depuis le `:` jusqu'au `;` ou `}` de même profondeur de parenthèses et d'accolades, le texte est recopié tel quel, privé seulement de ses espaces de début et de fin. Les règles 1 à 3 ne s'y appliquent pas.
5. Tout autre jeton est émis tel quel.

Conséquence voulue : les espaces autour de `+`, `-`, `*`, `/`, avant `:` et avant `(` sont conservés.

- [ ] **Step 1: Écrire les tests (ils échouent)**

```rust
#[test] fn strips_whitespace_and_comments() {
    assert_eq!(minify("/* c */ a , b {\n  color : red ;\n  margin: 0 auto;\n}\n"), "a,b{color :red;margin:0 auto}");
}
#[test] fn keeps_license_comments() {
    assert_eq!(minify("/*! MIT */\na{}"), "/*! MIT */a{}");
}
#[test] fn keeps_significant_whitespace() {
    assert_eq!(minify("a :hover{}"), "a :hover{}");
    assert_eq!(minify("a * b{}"), "a * b{}");
    assert_eq!(minify("a{width:calc( 1px + 2px * 3 )}"), "a{width:calc(1px + 2px * 3)}");
    assert_eq!(minify("@media screen and (min-width: 1px) {a{}}"), "@media screen and (min-width:1px){a{}}");
    assert_eq!(minify("a{margin:-1px -2px}"), "a{margin:-1px -2px}");
}
#[test] fn compacts_combinators_and_important() {
    assert_eq!(minify("a > b ~ c { color: red !important }"), "a>b~c{color:red!important}");
}
#[test] fn nesting_and_layers_survive() {
    assert_eq!(minify("@layer x {\n .a {\n  & .b { c: d; }\n  &:hover { e: f }\n }\n}"), "@layer x{.a{& .b{c:d}&:hover{e:f}}}");
}
#[test] fn strings_and_urls_untouched() {
    assert_eq!(minify("a{content:\"  /* x */  \";background:url( 'a b.png' )}"), "a{content:\"  /* x */  \";background:url('a b.png')}");
    let data = "a{b:url(\"data:image/svg+xml,%3Csvg viewBox='0 0 1 1'%3E  %3C/svg%3E\")}";
    assert_eq!(minify(data), data);
}
#[test] fn custom_property_values_kept_verbatim() {
    assert_eq!(minify(":root {\n  --a:  1px  +  2px ;\n  --b: { x : y } ;\n  --c: /* k */ red;\n}"), ":root{--a:1px  +  2px;--b:{ x : y };--c:/* k */ red}");
}
#[test] fn idempotent() {
    let once = minify(".a { b : c ; --d:  e  f ; } /*! l */ @media (x) { g > h { i: calc(1 + 2) } }");
    assert_eq!(minify(&once), once);
}
#[test] fn truncated_input_does_not_panic() {
    for src in ["a{b:c", "a{--x: (", "/* open", "a{b:\"open"] { let _ = minify(src); }
}
```

Run: `cargo test -p aurora minifier` — Expected: FAIL.

- [ ] **Step 2: Implémenter `minify`** selon l'algorithme ci-dessus.

- [ ] **Step 3: Vérifier**

Run: `cargo test -p aurora && cargo clippy --all-targets -- -D warnings && cargo fmt --check` — Expected: tout passe.

- [ ] **Step 4: Commit**

```bash
git add tools/aurora/src/css
git commit -m "feat(outil): minifieur CSS par jetons"
```

---

### Task 3: Bundler d'`@import`

**Files:**
- Create: `tools/aurora/src/css/bundler.rs`
- Modify: `tools/aurora/src/css/mod.rs`

**Interfaces:**
- Consumes: `tokenize`, `Token`, `TokenKind`.
- Produces:

```rust
#[derive(Debug, PartialEq, Eq)]
pub enum CssErrorKind {
    NotFound,          // "file not found"
    NotUtf8,           // "file is not valid UTF-8"
    Io(String),        // message du système
    ImportCycle,       // "import cycle"
    ImportAfterRule,   // "@import must come before any rule"
    InvalidImport,     // "invalid @import"
}

#[derive(Debug, PartialEq, Eq)]
pub struct CssError { pub path: PathBuf, pub line: u32, pub column: u32, pub kind: CssErrorKind }
// impl Display : "{path}:{line}:{column}: {message}" ; impl std::error::Error

pub struct Bundle { pub css: String, pub warnings: Vec<String> }

pub fn bundle(entry: &Path) -> Result<Bundle, CssError>;
```

Règles fixées :
- Forme reconnue : `@import <url(...) | "chaîne"> [layer | layer(<nom>)]? [supports(<cond>)]? [<requête média>]? ;`
- Remplacement, de l'extérieur vers l'intérieur : `@media <requête> { @supports (<cond>) { @layer <nom> { …contenu… } } }`, chaque enveloppe n'existant que si la partie correspondante est présente. `layer` seul donne `@layer { … }`. `supports(display: grid)` donne `@supports (display: grid)`.
- Chemins relatifs au fichier qui importe ; résolution récursive.
- Cycle : un fichier déjà présent dans la pile d'imports en cours → `ImportCycle`, positionné sur l'`@import` fautif. Le même fichier importé deux fois hors cycle est inclus deux fois.
- Avant un `@import`, seuls `@charset`, des `@layer …;` (forme instruction), des commentaires et des espaces sont admis ; sinon `ImportAfterRule`.
- Import distant (cible commençant par `http://`, `https://` ou `//`) : non résolu ; l'instruction est réémise en tête de la sortie, après les `@charset` et `@layer …;` de tête du fichier d'entrée, avec ses qualificatifs d'origine ; un avertissement `"{path}:{line}:{column}: remote @import kept: {url}"` est ajouté.
- Un BOM UTF-8 en tête de fichier est ignoré. Un fichier non UTF-8 → `NotUtf8` (ligne 1, colonne 1).
- Les `url()` relatives des fichiers importés ne sont pas réécrites ; si un fichier importé situé dans un autre dossier que l'entrée contient une `url()` relative (ni `data:`, ni schéma, ni `/`, ni `#`), ajouter un avertissement `"{path}:{line}:{column}: relative url() not rebased: {url}"`.
- La sortie n'est pas minifiée ; un saut de ligne sépare les contenus insérés.

- [ ] **Step 1: Écrire les tests (ils échouent)**

Assistant de test `fixture(files: &[(&str, &str)]) -> PathBuf` : crée un dossier unique sous `std::env::temp_dir()` (nom dérivé du PID et d'un compteur atomique), y écrit les fichiers, retourne le dossier. Les assertions comparent `minify(&bundle.css)` pour ignorer la mise en forme.

```rust
#[test] fn inlines_with_layer() {
    let d = fixture(&[("main.css", "@layer a, b;\n@import url('./a.css') layer(a);\n.m{x:y}"), ("a.css", ".a{c:d}")]);
    assert_eq!(minify(&bundle(&d.join("main.css")).unwrap().css), "@layer a,b;@layer a{.a{c:d}}.m{x:y}");
}
#[test] fn plain_string_import_without_layer() {
    let d = fixture(&[("main.css", "@import \"a.css\";"), ("a.css", ".a{c:d}")]);
    assert_eq!(minify(&bundle(&d.join("main.css")).unwrap().css), ".a{c:d}");
}
#[test] fn wraps_media_supports_layer_in_order() {
    let d = fixture(&[("main.css", "@import url(a.css) layer(l) supports(display: grid) screen and (min-width: 1px);"), ("a.css", ".a{c:d}")]);
    assert_eq!(minify(&bundle(&d.join("main.css")).unwrap().css),
        "@media screen and (min-width:1px){@supports (display:grid){@layer l{.a{c:d}}}}");
}
#[test] fn anonymous_layer() {
    let d = fixture(&[("main.css", "@import 'a.css' layer;"), ("a.css", ".a{c:d}")]);
    assert_eq!(minify(&bundle(&d.join("main.css")).unwrap().css), "@layer{.a{c:d}}");
}
#[test] fn nested_imports_resolve_relative_to_importer() {
    let d = fixture(&[("main.css", "@import 'sub/a.css';"), ("sub/a.css", "@import 'b.css';\n.a{}"), ("sub/b.css", ".b{}")]);
    assert_eq!(minify(&bundle(&d.join("main.css")).unwrap().css), ".b{}.a{}");
}
#[test] fn cycle_is_an_error_with_position() {
    let d = fixture(&[("main.css", "\n@import 'a.css';"), ("a.css", "@import 'main.css';")]);
    let e = bundle(&d.join("main.css")).unwrap_err();
    assert_eq!(e.kind, CssErrorKind::ImportCycle);
    assert!(e.path.ends_with("a.css"));
    assert_eq!((e.line, e.column), (1, 1));
}
#[test] fn missing_file_points_at_the_import() {
    let d = fixture(&[("main.css", "/* c */\n  @import 'nope.css';")]);
    let e = bundle(&d.join("main.css")).unwrap_err();
    assert_eq!(e.kind, CssErrorKind::NotFound);
    assert_eq!((e.line, e.column), (2, 3));
    assert!(e.to_string().ends_with("main.css:2:3: file not found"));
}
#[test] fn import_after_rule_is_an_error() {
    let d = fixture(&[("main.css", ".a{}\n@import 'a.css';"), ("a.css", "")]);
    assert_eq!(bundle(&d.join("main.css")).unwrap_err().kind, CssErrorKind::ImportAfterRule);
}
#[test] fn remote_import_is_hoisted_and_warned() {
    let d = fixture(&[("main.css", "@layer t;\n@import 'a.css' layer(t);"), ("a.css", "@import url(https://example.org/f.css);\n.a{}")]);
    let b = bundle(&d.join("main.css")).unwrap();
    assert_eq!(minify(&b.css), "@layer t;@import url(https://example.org/f.css) layer(t);@layer t{.a{}}");
    assert_eq!(b.warnings.len(), 1);
    assert!(b.warnings[0].contains("remote @import kept: https://example.org/f.css"));
}
#[test] fn bom_is_ignored_and_non_utf8_is_an_error() {
    let d = fixture(&[("main.css", "\u{feff}.a{}")]);
    assert_eq!(minify(&bundle(&d.join("main.css")).unwrap().css), ".a{}");
    std::fs::write(d.join("bad.css"), [0xff, 0xfe, b'a']).unwrap();
    assert_eq!(bundle(&d.join("bad.css")).unwrap_err().kind, CssErrorKind::NotUtf8);
}
#[test] fn relative_url_in_subfolder_warns() {
    let d = fixture(&[("main.css", "@import 'sub/a.css';"), ("sub/a.css", ".a{b:url(img.png);c:url(data:x);d:url(https://e.org/i.png)}")]);
    let b = bundle(&d.join("main.css")).unwrap();
    assert_eq!(b.warnings.len(), 1);
    assert!(b.warnings[0].contains("relative url() not rebased: img.png"));
}
#[test] fn import_inside_string_or_comment_is_ignored() {
    let d = fixture(&[("main.css", "/* @import 'x.css'; */ a{content:\"@import 'y.css';\"}")]);
    assert!(bundle(&d.join("main.css")).is_ok());
}
```

Run: `cargo test -p aurora bundler` — Expected: FAIL.

- [ ] **Step 2: Implémenter `bundle`, `CssError`, `Bundle`** — travailler sur les jetons, jamais sur du texte brut.

- [ ] **Step 3: Vérifier**

Run: `cargo test -p aurora && cargo clippy --all-targets -- -D warnings && cargo fmt --check` — Expected: tout passe.

- [ ] **Step 4: Commit**

```bash
git add tools/aurora/src/css
git commit -m "feat(outil): bundler d'@import avec layers, conditions et détection de cycles"
```

---

### Task 4: Commande `aurora css`, propriétés sur les vraies sources, nouveau `dist/`

**Files:**
- Create: `tools/aurora/src/cli.rs`, `tools/aurora/tests/cli.rs`, `tools/aurora/tests/real_sources.rs`
- Modify: `tools/aurora/src/main.rs`, `tools/aurora/src/lib.rs`, `dist/aurora.min.css` (régénéré)

**Interfaces:**
- Consumes: `bundle`, `minify`, `tokenize`.
- Produces:

```rust
/// Retourne le code de sortie : 0 succès, 1 erreur d'exécution, 2 erreur d'usage.
pub fn run(args: &[String], stdout: &mut dyn Write, stderr: &mut dyn Write) -> u8;
```

`args` ne contient pas le nom du programme. Syntaxe :

```
aurora css <entry.css> -o <output.css> [--no-minify]
aurora --help | -h
aurora --version | -V
```

Comportement fixé : avertissements du bundler sur `stderr`, préfixés `warning: ` ; erreurs préfixées `error: ` ; le dossier parent de la sortie est créé s'il manque ; si entrée et sortie désignent le même fichier (après `canonicalize` quand la sortie existe) → code 1, message `error: output would overwrite the entry file` ; en cas de succès, `stdout` reçoit `<output> (<n> bytes)`. `--version` affiche `aurora 2.0.0` (lu via `env!("CARGO_PKG_VERSION")`). Commande inconnue ou argument manquant → code 2 et texte d'aide sur `stderr`.

- [ ] **Step 1: Écrire les tests de la CLI (ils échouent)** — `tests/cli.rs`, en appelant `aurora::cli::run` avec des `Vec<u8>` pour les flux :

```rust
#[test] fn css_writes_minified_output_and_creates_parent_dir() // sortie "<tmp>/out/deep/x.css" ; code 0 ; contenu == ".a{b:c}" ; stdout contient "(7 bytes)"
#[test] fn no_minify_keeps_formatting()                        // --no-minify ; la sortie contient "\n"
#[test] fn missing_entry_returns_1_with_positionless_error()   // code 1 ; stderr commence par "error: " et contient "file not found"
#[test] fn refuses_to_overwrite_entry()                        // code 1 ; "output would overwrite the entry file" ; l'entrée est inchangée
#[test] fn warnings_go_to_stderr_and_exit_is_0()               // import distant ; stderr contient "warning: " ; code 0
#[test] fn usage_errors_return_2()                             // [], ["css"], ["css","a.css"], ["nope"] → 2
#[test] fn version_and_help()                                  // "--version" → "aurora 2.0.0\n" ; "--help" → code 0, mentionne "css" et "serve"
```

- [ ] **Step 2: Écrire les tests sur les vraies sources (ils échouent)** — `tests/real_sources.rs`. Racine du dépôt : `Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")`.

```rust
/// Jetons significatifs : sans Whitespace, sans Comment, sans Semicolon suivi (aux espaces et commentaires près) d'un RightBrace.
fn significant(css: &str) -> Vec<(TokenKind, String)>;

#[test] fn minify_preserves_tokens_of_every_source_file()  // pour chaque .css sous src/ (récursif) : significant(minify(s)) == significant(s)
#[test] fn minify_is_idempotent_on_every_source_file()     // minify(minify(s)) == minify(s)
#[test] fn all_three_entries_bundle_without_error()        // src/aurora.css, src/aurora-admin.css, src/aurora-blog.css
#[test] fn bundle_has_no_local_import_left()               // aucun jeton AtKeyword "@import" dans bundle(src/aurora.css).css
#[test] fn committed_dist_is_up_to_date_and_within_budget()// lit dist/aurora.min.css : == minify(bundle(src/aurora.css).css) et len() <= 231_186
```

Si `minify_preserves_tokens_of_every_source_file` échoue à cause d'une valeur de propriété personnalisée, c'est attendu uniquement pour les espaces internes : la règle 4 de la tâche 2 les conserve, donc aucun écart ne doit apparaître. Tout écart est un bogue du minifieur, à corriger dans `minifier.rs` avec un test unitaire qui le reproduit.

- [ ] **Step 3: Implémenter `cli::run` et `main.rs`**

`main.rs` : collecter `std::env::args().skip(1)`, appeler `run` avec `stdout`/`stderr` verrouillés, terminer par `ExitCode::from(code)`.

- [ ] **Step 4: Régénérer le dist**

Run: `cargo run --release -p aurora -- css src/aurora.css -o dist/aurora.min.css`
Expected: une ligne `dist/aurora.min.css (<n> bytes)` avec n ≤ 231186, aucun avertissement.

- [ ] **Step 5: Vérifier**

Run: `cargo test -p aurora && cargo clippy --all-targets -- -D warnings && cargo fmt --check` — Expected: tout passe, y compris `committed_dist_is_up_to_date_and_within_budget`.

- [ ] **Step 6: Commit**

```bash
git add tools/aurora dist/aurora.min.css
git commit -m "feat(outil): commande aurora css et dist régénéré sans transpilation"
```

---

### Task 5: Serveur statique et commande `aurora serve`

**Files:**
- Create: `tools/aurora/src/serve.rs`, `tools/aurora/tests/serve.rs`
- Modify: `tools/aurora/src/cli.rs`, `tools/aurora/src/lib.rs`, `examples/index.html` (lignes 11 et 1009)

**Interfaces:**
- Produces:

```rust
pub struct Server { /* TcpListener + racine canonique */ }
pub fn bind(root: &Path, port: u16) -> std::io::Result<Server>; // 127.0.0.1 ; port 0 = port libre
impl Server {
    pub fn local_addr(&self) -> std::net::SocketAddr;
    pub fn run(self) -> std::io::Result<()>; // bloque ; un thread par connexion
}
pub fn mime_type(path: &Path) -> &'static str;
/// Fichier à servir pour un chemin de requête brut (encodé, avec éventuelle query), ou None.
pub fn resolve(root: &Path, request_target: &str) -> Option<PathBuf>;
```

CLI : `aurora serve <dir> [--port <n>]`, port par défaut `3001`. Affiche `http://127.0.0.1:<port>/` sur `stdout` puis bloque. Dossier inexistant → code 1.

Comportement fixé :
- Écoute sur `127.0.0.1` uniquement. HTTP/1.1, une requête par connexion, `Connection: close`.
- `GET` et `HEAD` seulement ; autre méthode → `405` avec `Allow: GET, HEAD`. Ligne de requête illisible ou de plus de 8 192 octets → `400`. Délai de lecture : 5 s.
- `resolve` : retire `?query` et `#fragment` ; décode les `%XX` ; refuse (None) si le décodage échoue, s'il reste un octet nul, ou si un segment vaut `..` ; un dossier sert son `index.html` ; le chemin final, après `canonicalize`, doit commencer par la racine canonique (protège des liens symboliques).
- En-têtes de toute réponse : `Content-Type`, `Content-Length`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`.
- `mime_type` : `html` → `text/html; charset=utf-8`, `css` → `text/css; charset=utf-8`, `js` et `mjs` → `text/javascript; charset=utf-8`, `json`, `svg` → `image/svg+xml`, `png`, `jpg`/`jpeg`, `webp`, `avif`, `gif`, `ico`, `woff2`, `woff`, `wasm` → `application/wasm`, `txt`, `xml`, `webmanifest` → `application/manifest+json` ; sinon `application/octet-stream`.

- [ ] **Step 1: Écrire les tests (ils échouent)** — `tests/serve.rs`. Assistant `get(addr, raw_request: &str) -> (u16, String /*en-têtes*/, Vec<u8> /*corps*/)` via `TcpStream`. Le serveur tourne dans un thread sur le port 0.

```rust
#[test] fn serves_file_with_mime_and_security_headers() // GET /a.css → 200, text/css; charset=utf-8, nosniff, no-store, corps exact
#[test] fn directory_serves_index_html()                 // GET / et GET /sub/ → 200
#[test] fn head_has_headers_but_no_body()                // HEAD /a.css → 200, Content-Length correct, corps vide
#[test] fn missing_file_is_404()
#[test] fn query_string_is_ignored()                     // GET /a.css?v=1 → 200
#[test] fn percent_decoding_works()                      // fichier "a b.css" ← GET /a%20b.css → 200
#[test] fn traversal_attempts_are_404()                  // "/../secret", "/%2e%2e/secret", "/sub/%2E%2E/%2E%2E/secret", "/a%00.css", "/%zz"
#[test] fn symlink_escaping_root_is_404()                // #[cfg(unix)] lien root/link → fichier hors racine
#[test] fn other_methods_are_405()                       // POST / → 405, en-tête Allow: GET, HEAD
#[test] fn garbage_request_is_400()                      // "\r\n\r\n" et une ligne de 9000 octets
#[test] fn mime_types()                                  // assertions directes sur mime_type pour html, css, js, svg, woff2, wasm, inconnu
#[test] fn serve_command_rejects_missing_dir()           // cli::run(["serve", "/nonexistent"]) → 1
```

Le fichier « secret » est placé dans le dossier parent de la racine servie.

- [ ] **Step 2: Implémenter `serve.rs` et brancher `serve` dans `cli.rs`**

- [ ] **Step 3: Corriger les chemins de l'exemple**

Dans `examples/index.html` : `href="/src/aurora.css"` → `href="../src/aurora.css"` (ligne 11) et `src="/src/aurora.js"` → `src="../src/aurora.js"` (ligne 1009). Vérifier par `grep -nE '(href|src)="/[^/]' examples/index.html` qu'il ne reste aucune référence absolue locale.

- [ ] **Step 4: Vérifier**

Run: `cargo test -p aurora && cargo clippy --all-targets -- -D warnings && cargo fmt --check` — Expected: tout passe.

Vérification manuelle : `cargo run -p aurora -- serve .` puis ouvrir `http://127.0.0.1:3001/examples/index.html` ; la page est stylée et le sélecteur de thème fonctionne. Arrêter le serveur.

- [ ] **Step 5: Commit**

```bash
git add tools/aurora examples/index.html
git commit -m "feat(outil): serveur statique aurora serve, exemples servis sans Vite"
```

---

### Task 6: Test de bout en bout par captures

**Files:**
- Create: `tools/aurora/tests/e2e_screenshots.rs`

**Interfaces:**
- Consumes: `aurora::serve::bind`, `aurora::css::{bundle, minify}`.

Déroulé fixé du test `sources_and_bundle_render_identically`, marqué `#[ignore = "needs a local Chromium; run with --ignored"]` :

1. Binaire Chromium : variable `CHROMIUM`, sinon `chromium`. Absent → `panic!` avec un message explicite.
2. Dossier de travail : `<racine du dépôt>/target/e2e/` (recréé).
3. Y écrire `bundle.min.css` = `minify(bundle(src/aurora.css))`.
4. Y écrire deux copies de `examples/index.html`, chacune avec `<base href="/examples/">` inséré juste après `<head>` :
   `source.html` (inchangée par ailleurs) et `bundle.html`, où `href="../src/aurora.css"` est remplacé par `href="/target/e2e/bundle.min.css"`. Le test échoue si ce remplacement ne trouve pas exactement une occurrence.
5. Servir la racine du dépôt sur le port 0, dans un thread.
6. Pour chaque page, lancer :
   `<chromium> --headless --disable-gpu --hide-scrollbars --force-prefers-reduced-motion --window-size=1280,4000 --virtual-time-budget=5000 --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE 127.0.0.1" --user-data-dir=<target/e2e/profile-N> --screenshot=<target/e2e/N.png> http://127.0.0.1:<port>/target/e2e/N.html`
7. Assertions : les deux PNG existent, pèsent plus de 10 000 octets, et sont identiques octet pour octet.

- [ ] **Step 1: Écrire le test**

- [ ] **Step 2: Le lancer**

Run: `cargo test -p aurora --test e2e_screenshots -- --ignored`
Expected: PASS.

Si les captures diffèrent : d'abord capturer deux fois `source.html`. Si ces deux captures diffèrent entre elles, le rendu n'est pas reproductible : chercher la cause (animation, police, horloge), la neutraliser par un drapeau Chromium supplémentaire et le noter en commentaire. Si elles sont identiques, l'écart vient du bundle : c'est un bogue du bundler ou du minifieur, à corriger avec un test unitaire qui le reproduit. Ne jamais affaiblir l'assertion d'égalité.

- [ ] **Step 3: Vérifier que la suite normale l'ignore**

Run: `cargo test -p aurora` — Expected: le test apparaît `ignored`, le reste passe.

- [ ] **Step 4: Commit**

```bash
git add tools/aurora/tests/e2e_screenshots.rs
git commit -m "test(outil): comparaison par captures entre sources et bundle"
```

---

### Task 7: Retrait de la chaîne Node, CI, documentation, version 2.0.0

**Files:**
- Delete: `vite.config.js`, `postcss.config.cjs`
- Create: `.github/workflows/ci.yml`
- Modify: `package.json`, `package-lock.json`, `src/aurora.css` (ligne « Version »), `dist/aurora.min.css`, `README.md`, `docs/GUIDELINES.md`, `ROADMAP.md`, `CHANGELOG.md`, `CHANGELOG.en.md`

`docs/GUIDELINES.md` est la seule exception à « ne pas modifier `docs/` » : c'est un fichier de conventions, pas une page de documentation.

- [ ] **Step 1: Alléger `package.json`**

`version` → `2.0.0`. Supprimer les scripts `dev`, `build`, `preview` (garder `docs:dev`, `docs:build`, `docs:preview`). `devDependencies` : ne garder que `vitepress` et `vue`. Régénérer `package-lock.json` avec `npm install --package-lock-only` ; si `npm` est absent de la machine, s'arrêter et le signaler plutôt que d'éditer le fichier à la main.

- [ ] **Step 2: Supprimer `vite.config.js` et `postcss.config.cjs`** (`git rm`).

- [ ] **Step 3: Mettre la version à jour dans le CSS et régénérer le dist**

`src/aurora.css` : `Version: 1.2.2` → `Version: 2.0.0`. Puis :
Run: `cargo run --release -p aurora -- css src/aurora.css -o dist/aurora.min.css`

- [ ] **Step 4: Écrire la CI** — `.github/workflows/ci.yml`

Déclencheurs : `push` sur `main`, `pull_request`. Un job `rust` sur `ubuntu-latest`, `permissions: contents: read`, une seule action tierce autorisée : `actions/checkout` (épinglée par SHA de commit, version en commentaire). Étapes, dans l'ordre : `cargo fmt --check` ; `cargo clippy --all-targets -- -D warnings` ; `cargo test` ; `cargo build --release` ; vérification zéro dépendance :

```bash
test "$(grep -c '^\[\[package\]\]' Cargo.lock)" = "1"
```

Le test `committed_dist_is_up_to_date_and_within_budget` de la tâche 4 garantit déjà en CI que `dist/` est à jour.

- [ ] **Step 5: Mettre la documentation à jour**

- `README.md` : remplacer la puce « Build System Moderne - Vite + PostCSS » par l'outil `aurora` (Rust, zéro dépendance) ; réécrire la section développement (lignes ~88-110) avec `cargo run -p aurora -- serve .`, `cargo run --release -p aurora -- css src/aurora.css -o dist/aurora.min.css`, `cargo test` ; retirer l'installation par bundler Vite/Webpack ; garder les liens CDN ; préciser la cible navigateur (nesting CSS et `@layer` natifs requis) ; mettre l'arborescence à jour (`tools/aurora/`). Relire tout le fichier et corriger ce qui n'est plus vrai.
- `docs/GUIDELINES.md` : la section Dépendances devient « aucune crate dans l'outil ; `devDependencies` npm limitées à VitePress jusqu'à son remplacement » avec la commande de vérification du Step 4 ; la section Sécurité garde `npm audit` pour VitePress seulement ; ajouter la règle « `dist/aurora.min.css` est généré par `aurora css`, jamais édité à la main ».
- `ROADMAP.md` : marquer le point « Infrastructure & Build System » comme remplacé par l'outil Rust ; ajouter en tête les chantiers suivants (2 : modularisation et polices embarquées ; 3 : générateur de site et fin de VitePress).
- `CHANGELOG.md`, nouvelle entrée en tête, au format existant :
  `## 2.0.0 — <date du jour AAAA-MM-JJ> · « Sans Node »` avec les rubriques **Rupture** (bundle non transpilé : nesting et `@layer` natifs ; fin du build Vite/PostCSS), **Ajouté** (outil `aurora` : `css`, `serve` ; CI ; test par captures), **Supprimé** (`vite.config.js`, `postcss.config.cjs`, dépendances PostCSS et Vite). Même entrée traduite dans `CHANGELOG.en.md`.

- [ ] **Step 6: Vérification complète depuis la racine**

Run: `cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test && cargo test -p aurora --test e2e_screenshots -- --ignored`
Expected: tout passe.

Run: `grep -rnE 'postcss|vite\.config|npm run (dev|build)' --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=target --exclude=package-lock.json* --exclude=CHANGELOG*.md .`
Expected: aucune ligne.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src/aurora.css dist/aurora.min.css README.md docs/GUIDELINES.md ROADMAP.md CHANGELOG.md CHANGELOG.en.md .github/workflows/ci.yml
git commit -m "chore: retirer Vite et PostCSS, ajouter la CI Rust, version 2.0.0"
```

- [ ] **Step 8: S'arrêter et rendre la main à Seb**

Tout ce qui suit est public et demande son accord explicite : push de la branche, pull request, fusion en un commit sur `main`, attente de la CI verte, tag annoté `v2.0.0`, release GitHub avec les notes du CHANGELOG, mise à jour du profil `yrbane/yrbane` et du site `yrbane.github.io`. Lui présenter le résultat des vérifications et la taille finale de `dist/aurora.min.css`.
