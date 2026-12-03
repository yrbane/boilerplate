# Référentiel de conception d’une page web moderne — 2026

> Version 1.0 — Décembre 2026  
> Périmètre : conception front-end, HTML, CSS, JavaScript, ergonomie, accessibilité, performances côté navigateur, référencement, confidentialité et qualité du code.

## 1. Objectifs et périmètre

Une page web moderne doit être rapide, accessible, sécurisée dans son usage, responsive, sobre, interopérable, respectueuse de la vie privée et facilement maintenable.

Ce référentiel s’applique aux sites publics, aux applications web et aux interfaces métier, indépendamment du framework utilisé. Les exigences de référencement concernent essentiellement les contenus publics.

Les problématiques serveur, l’hébergement, le TLS, les en-têtes HTTP, la configuration Apache/Nginx, les bases de données, les déploiements et la sécurité exclusivement côté serveur sont volontairement hors périmètre. Les précautions front-end ne remplacent pas les protections serveur nécessaires à une application complète.

### Niveaux de priorité

- **Indispensable** : exigence de base applicable au périmètre concerné.
- **Recommandé** : bonne pratique à adopter sauf justification contraire.
- **Conditionnel** : à appliquer lorsqu’un besoin fonctionnel le justifie.
- **Expérimental** : à évaluer, sans en faire une dépendance critique.

## 2. Socle technique

| Exigence | Priorité |
| --- | --- |
| HTML conforme, sémantique et valide | Indispensable |
| Responsive design et approche Mobile First | Indispensable |
| Accessibilité WCAG 2.2 AA comme objectif de conception | Indispensable |
| Compatibilité avec les navigateurs cibles | Indispensable |
| Optimisation des performances côté client | Indispensable |
| Respect de la vie privée et du RGPD lorsqu’il s’applique | Indispensable |
| Sécurité du code front-end | Indispensable |
| Référencement technique des pages publiques | Indispensable |
| Design system et composants cohérents | Recommandé |
| Thèmes clair et sombre | Recommandé |
| Écoconception numérique | Recommandé |
| Métadonnées de partage social | Recommandé pour un site public |
| Compatibilité avec les moteurs de recherche et agents IA | Recommandé pour un site public |
| Internationalisation | Conditionnel |
| Progressive Web App (PWA) et mode hors connexion | Conditionnel |
| Intégration de fonctionnalités IA | Conditionnel |

## 3. HTML sémantique et structure documentaire

- Déclarer `<!DOCTYPE html>`, l’encodage UTF-8 et la langue du document avec `lang`.
- Définir un titre de page unique et explicite.
- Utiliser les éléments sémantiques appropriés : `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`, `figure`, `figcaption`, `time`.
- Organiser les titres `h1` à `h6` selon une hiérarchie logique ; préférer un titre principal clairement identifiable.
- Employer des liens (`a`) pour la navigation et des boutons (`button`) pour les actions.
- Employer les éléments natifs pour les formulaires, tableaux et contenus interactifs.
- Identifier les champs de formulaire par des `label` associés.
- Prévoir un lien d’évitement vers le contenu principal.
- Ne pas détourner des `div` et `span` pour reproduire des composants interactifs natifs.
- Employer ARIA uniquement lorsque la sémantique native est insuffisante.
- Favoriser le contenu HTML directement exploitable, sans dépendance JavaScript inutile.
- Éviter les identifiants dupliqués, les imbrications invalides et le code obsolète.

## 4. Design et expérience utilisateur (UX/UI)

### 4.1 Responsive design

- Concevoir d’abord les petits écrans et enrichir progressivement les grands.
- Utiliser des mises en page fluides plutôt que des largeurs fixes.
- Adapter les composants à leur conteneur et pas uniquement au viewport.
- Prévenir les débordements horizontaux involontaires.
- Vérifier les orientations portrait et paysage, le zoom et les écrans tactiles.
- Garantir une expérience cohérente au clavier, à la souris et au toucher.
- Éviter les interactions exclusivement fondées sur le survol.
- Prendre en compte les zones sûres des écrans (`env(safe-area-inset-*)`) lorsque nécessaire.

### 4.2 Design system

- Centraliser les couleurs, espacements, typographies, rayons, ombres et niveaux de superposition dans des design tokens.
- Définir des composants réutilisables, documentés et indépendants : boutons, champs, cartes, menus, dialogues, alertes et tableaux.
- Harmoniser les variantes et les états : normal, hover, focus, active, disabled, erreur, succès et chargement.
- Respecter une hiérarchie visuelle claire et une densité d’information adaptée.
- Utiliser des icônes SVG cohérentes, accompagnées d’un libellé accessible si elles portent une action.
- Éviter la multiplication des polices, couleurs et effets décoratifs.

### 4.3 Thèmes clair et sombre

- Respecter `prefers-color-scheme` lorsqu’un thème sombre est proposé.
- Prévoir si utile un choix manuel : système, clair, sombre.
- Conserver cette préférence localement sans collecter de données inutiles.
- Déclarer `color-scheme` uniquement pour les thèmes réellement pris en charge.
- Vérifier séparément les contrastes, images, illustrations et états interactifs de chaque thème.
- Éviter les changements de thème produisant un flash visuel au chargement.

### 4.4 Interactions et résilience

- Rendre les actions et leur résultat compréhensibles.
- Prévoir des états de chargement, de succès, d’erreur et d’absence de contenu.
- Empêcher les doubles soumissions lorsque nécessaire.
- Préserver les données saisies lors des erreurs récupérables, sans persister de données sensibles inutilement.
- Fournir des messages d’erreur explicites et des possibilités de réessayer.
- Préférer les confirmations pour les actions réellement destructrices et offrir une annulation lorsque possible.
- Respecter les préférences de réduction des animations.
- Éviter les dark patterns, les animations envahissantes et les notifications intrusives.

## 5. CSS moderne

| Fonctionnalité | Usage recommandé |
| --- | --- |
| CSS Grid | Disposition bidimensionnelle |
| Flexbox | Alignement et organisation des composants |
| Container Queries | Adaptation des composants à leur conteneur |
| CSS Custom Properties | Design tokens et thèmes |
| `clamp()`, `min()`, `max()` | Dimensions et typographies fluides |
| Unités `rem`, `em`, `%`, `fr` | Dimensions relatives et flexibles |
| Propriétés logiques CSS | Compatibilité avec les sens d’écriture |
| `:has()` | Sélecteurs dépendant du contexte |
| CSS Nesting | Structuration des styles |
| `@layer` | Organisation de la cascade |
| `oklch()` et `color-mix()` | Construction de palettes et variantes |
| `prefers-color-scheme` | Préférence de thème |
| `prefers-reduced-motion` | Réduction des animations |
| `:focus-visible` | Indication de focus clavier |
| `dvh`, `svh`, `lvh` | Adaptation aux viewports mobiles |
| `@supports` | Amélioration progressive et fallbacks |
| `@scope` | Limitation de la portée des styles |
| `field-sizing` | Dimensionnement intrinsèque des champs |
| Container Style Queries | Styles conditionnés par le contexte |
| `contrast-color()` | Choix automatique d’une couleur contrastante, à vérifier |
| `:open` | Stylisation des éléments ouverts |
| View Transition API | Transitions facultatives entre états ou pages |
| Popover API | Interfaces contextuelles natives |
| Custom Highlight API | Mise en évidence de portions de texte |

Les fonctionnalités récentes ne sont pas toutes indispensables. Vérifier leur compatibilité avec les navigateurs cibles et leur statut Baseline avant adoption ; prévoir un fallback si nécessaire. Une couleur choisie automatiquement ne garantit pas à elle seule la conformité WCAG.

### Principes d’organisation CSS

- Préférer les capacités natives de CSS aux dépendances JavaScript superflues.
- Organiser les styles en couches : reset, tokens, base, layout, components, utilities.
- Limiter la spécificité excessive et les usages injustifiés de `!important`.
- Éviter les styles dupliqués et les valeurs arbitraires répétées.
- Utiliser des propriétés logiques pour faciliter l’internationalisation.
- Animer de préférence `transform` et `opacity` lorsque cela convient, sans compromettre l’accessibilité.

## 6. JavaScript et architecture front-end

- Favoriser le HTML et CSS natifs avant d’introduire JavaScript.
- Utiliser les ES Modules (`import` / `export`) et les API Web standard.
- Employer TypeScript en mode strict lorsque la complexité du projet le justifie.
- Appliquer SOLID et la séparation des responsabilités de manière proportionnée.
- Séparer la présentation, la logique métier, les interactions et l’accès aux données.
- Préférer les composants composables et les dépendances explicites.
- Utiliser l’amélioration progressive : les contenus et fonctions essentielles doivent rester utilisables sans les enrichissements non indispensables, dans la mesure permise par la nature de l’application.
- Éviter les variables globales, le code dupliqué et les dépendances inutiles.
- Charger les modules lourds à la demande via `import()`.
- Gérer explicitement les erreurs asynchrones, les délais et l’annulation des opérations (`AbortController`).
- Nettoyer les écouteurs, timers et observateurs lorsque les composants disparaissent.
- Documenter les classes, méthodes, paramètres et retours avec JSDoc ou TSDoc.
- Écrire le code et ses identifiants en anglais ; la documentation peut être en français.

Une SPA complète n’est pas obligatoire : l’approche la plus simple répondant aux besoins doit être privilégiée.

## 7. Performances côté navigateur

### 7.1 Core Web Vitals

| Indicateur | Bon | À améliorer | Mauvais |
| --- | --- | --- | --- |
| LCP — Largest Contentful Paint | ≤ 2,5 s | > 2,5 s et ≤ 4 s | > 4 s |
| INP — Interaction to Next Paint | ≤ 200 ms | > 200 ms et ≤ 500 ms | > 500 ms |
| CLS — Cumulative Layout Shift | ≤ 0,1 | > 0,1 et ≤ 0,25 | > 0,25 |

Les seuils sont évalués au 75e percentile des visites réelles, lorsque ces données sont disponibles. Les tests de laboratoire complètent les mesures terrain mais ne les remplacent pas.

### 7.2 Optimisation des ressources

| Technique | Objectif |
| --- | --- |
| AVIF / WebP | Réduire le poids des images matricielles |
| SVG | Icônes et illustrations vectorielles |
| `picture`, `srcset`, `sizes` | Adapter les images aux écrans et usages |
| `width` et `height` ou `aspect-ratio` | Réserver la place des médias et éviter le CLS |
| `loading="lazy"` | Différer les médias non prioritaires |
| `fetchpriority="high"` | Prioriser une ressource réellement critique, par exemple une image LCP |
| `preload` | Anticiper une ressource critique identifiée |
| WOFF2 et sous-ensembles de polices | Réduire le poids des polices |
| `font-display` | Maîtriser l’affichage pendant le chargement des polices |
| Tree shaking | Éliminer le code inutilisé |
| Code splitting | Charger les modules à la demande |
| Minification | Réduire le poids du CSS et du JavaScript |
| ES Modules | Charger les scripts sans bloquer inutilement l’analyse HTML |
| Réduction des scripts tiers | Limiter le coût réseau et processeur |

Ne pas appliquer le lazy loading à l’image principale LCP. Ne précharger que les ressources dont la priorité est justifiée par des mesures. Limiter les tâches JavaScript longues et les recalculs de mise en page.

### 7.3 Budgets de performance proposés

| Indicateur | Cible indicative |
| --- | --- |
| Poids total des ressources initiales transférées pour une page simple | ≤ 1 Mo |
| JavaScript initial compressé | ≤ 100 Ko |
| Lighthouse Performance | ≥ 95/100 |
| Core Web Vitals | Tous dans la catégorie « Bon » |

Ces budgets sont des objectifs internes proposés, pas des seuils réglementaires. Les mesures doivent être réalisées dans des conditions reproductibles, notamment sur mobile et sur du matériel modeste. Un score Lighthouse élevé ne garantit pas à lui seul une bonne expérience réelle.

## 8. Accessibilité numérique (a11y)

Objectif de conception : **WCAG 2.2 niveau AA**. En France, prendre aussi en compte le RGAA et, selon les obligations applicables, EN 301 549. WCAG 2.2 est également publié comme ISO/IEC 40500:2025.

| Critère | Objectif |
| --- | --- |
| Navigation clavier | Toutes les fonctionnalités utilisables sans souris |
| Contraste du texte courant | ≥ 4,5:1 |
| Contraste des grands textes | ≥ 3:1 |
| Contraste non textuel | ≥ 3:1 pour les éléments concernés |
| Images informatives | Alternative textuelle pertinente |
| Images décoratives | `alt=""` lorsqu’il s’applique |
| Formulaires | Labels explicites, instructions et erreurs accessibles |
| Focus | Visible, ordre logique et non entièrement masqué |
| Lecteurs d’écran | Noms, rôles, états et contenus compréhensibles |
| Agrandissement du texte | 200 % sans perte de fonctionnalité |
| Reflow | Adaptation à 320 px CSS, sauf exceptions prévues |
| Cibles interactives | 24 × 24 px CSS minimum sauf exceptions ; viser 44 × 44 px |
| Animations | Contrôle des mouvements et respect des préférences |
| Médias | Sous-titres, transcriptions et alternatives selon les besoins |
| Authentification | Autoriser les gestionnaires de mots de passe et le collage lorsque pertinent |
| Couleurs | Ne jamais transmettre une information uniquement par la couleur |

### Composants interactifs accessibles

- Utiliser les composants natifs comme `button`, `details`, `summary` et `dialog` lorsque adaptés.
- Gérer le focus à l’ouverture et à la fermeture des dialogues.
- Permettre la fermeture au clavier des composants qui le nécessitent.
- Fournir des noms accessibles aux boutons uniquement représentés par une icône.
- Signaler les mises à jour dynamiques avec `aria-live` ou des rôles natifs adaptés, sans annonces excessives.
- Associer les erreurs de saisie aux champs et proposer des instructions de correction.
- Prévoir des alternatives aux gestes de glisser-déposer et aux interactions complexes.
- Tester également les modes de contraste forcé et la réduction des animations.

Les audits automatisés ne suffisent pas : compléter par des tests clavier et lecteurs d’écran, par exemple NVDA, VoiceOver et TalkBack.

## 9. Sécurité du front-end

| Risque | Précaution côté client |
| --- | --- |
| XSS | Échapper les contenus selon leur contexte ; utiliser `textContent` pour le texte |
| Injection DOM | Éviter `innerHTML`, `outerHTML`, `insertAdjacentHTML` et autres sinks dangereux avec des entrées non fiables |
| HTML riche non fiable | Assainir au moyen d’une bibliothèque maintenue, avec configuration adaptée |
| Exécution arbitraire | Éviter `eval()`, `new Function()` et la construction de code dynamique non maîtrisé |
| Scripts tiers | Limiter leur nombre, vérifier leur provenance et leurs permissions |
| Intégrité des ressources externes | Utiliser SRI (`integrity`) lorsque pertinent et compatible |
| Secrets exposés | Ne jamais intégrer de clés privées, jetons privilégiés ou secrets dans le bundle front-end |
| Stockage navigateur | Ne pas stocker inutilement de secrets, données sensibles ou identifiants de session dans `localStorage` |
| URL et liens dynamiques | Vérifier les protocoles et destinations des URL non fiables |
| Liens ouvrant un onglet | Prévoir `rel="noopener"` si nécessaire ; ajouter `noreferrer` selon la politique de confidentialité |
| Communication inter-fenêtres | Vérifier l’origine et les données des messages `postMessage` ; utiliser une origine cible précise |
| Dépendances vulnérables | Auditer, maintenir et limiter les dépendances front-end |

La validation côté client améliore l’expérience utilisateur mais ne constitue pas un contrôle de sécurité suffisant. Les autorisations, l’authentification, les sessions, la protection CSRF et la validation faisant autorité ne doivent jamais reposer uniquement sur le navigateur. Leur implémentation serveur est hors périmètre de ce document.

## 10. SEO et métadonnées des pages publiques

| Élément | Utilité |
| --- | --- |
| `title` | Titre unique et descriptif |
| `meta description` | Description pertinente du contenu |
| URL canonique | Identification de l’URL de référence |
| `meta robots` | Instructions d’indexation lorsqu’elles sont nécessaires |
| Open Graph | Aperçu du partage de liens |
| Twitter/X Cards | Aperçu des liens sur les plateformes compatibles |
| JSON-LD / Schema.org | Données structurées pertinentes et conformes au contenu |
| `hreflang` | Identification des variantes linguistiques lorsqu’elles existent |
| `theme-color` | Intégration visuelle au navigateur |
| Favicon SVG et PNG de secours | Identification visuelle |
| Apple Touch Icon | Raccourcis sur iOS lorsque pertinent |
| `sitemap.xml` | Découverte des URL publiques au niveau du site |
| `robots.txt` | Politique d’exploration au niveau du site |

`robots.txt` n’est pas un mécanisme de protection des données confidentielles. Une directive explicite `index, follow` est généralement redondante : les directives robots doivent répondre à un besoin réel. Les données structurées doivent refléter le contenu visible et ne pas inventer d’informations.

### 10.1 Exemple de squelette HTML

Les URL, titres, métadonnées et ressources ci-dessous sont des exemples à remplacer par les valeurs du projet. Les commentaires de documentation sont en français et les identifiants techniques en anglais.

```html
<!DOCTYPE html>
<html lang="fr">
<head>
    <!-- Configuration du document -->
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <!-- Identification et référencement de la page publique -->
    <title>Titre de la page | Nom du site</title>
    <meta name="description" content="Description unique de la page.">
    <link rel="canonical" href="https://example.com/">

    <!-- Thèmes pris en charge par la feuille de style -->
    <meta name="color-scheme" content="light dark">
    <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)">

    <!-- Métadonnées de partage -->
    <meta property="og:type" content="website">
    <meta property="og:title" content="Titre de la page">
    <meta property="og:description" content="Description unique de la page.">
    <meta property="og:url" content="https://example.com/">
    <meta property="og:locale" content="fr_FR">
    <meta property="og:image" content="https://example.com/share.jpg">
    <meta property="og:image:alt" content="Description de l’illustration de partage.">
    <meta name="twitter:card" content="summary_large_image">

    <!-- Icônes du site -->
    <link rel="icon" href="/favicon.png" type="image/png">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">

    <!-- Ressources front-end -->
    <link rel="stylesheet" href="/assets/css/app.css">
    <script type="module" src="/assets/js/app.js"></script>
</head>
<body>
    <!-- Lien d’évitement pour la navigation au clavier -->
    <a class="skip-link" href="#main-content">Aller au contenu principal</a>

    <!-- En-tête et navigation principale -->
    <header>
        <nav aria-label="Navigation principale">
            <a href="/">Accueil</a>
        </nav>
    </header>

    <!-- Contenu principal de la page -->
    <main id="main-content" tabindex="-1">
        <h1>Titre principal</h1>
        <p>Contenu de la page.</p>
    </main>

    <!-- Informations complémentaires -->
    <footer>
        <a href="/legal-notice">Mentions légales</a>
        <a href="/privacy">Confidentialité</a>
    </footer>
</body>
</html>
```

La feuille de style doit notamment rendre le lien d’évitement visible au focus, préserver les indicateurs de focus et implémenter réellement les thèmes déclarés. Le script JavaScript peut être supprimé si la page n’en a pas besoin. Les liens légaux et les ressources doivent pointer vers des contenus effectivement disponibles.

## 11. Compatibilité avec les moteurs de recherche IA et les agents autonomes

| Pratique | Priorité |
| --- | --- |
| HTML sémantique | Indispensable |
| Contenu textuel clair et directement exploitable | Indispensable pour les pages publiques |
| Sources et références identifiables | Recommandé |
| Données structurées Schema.org adaptées | Recommandé |
| Dates de publication et de mise à jour lorsque pertinentes | Recommandé |
| URL stables, liens explicites et structure logique | Recommandé |
| Politique d’accès des robots adaptée au projet | Recommandé |
| `llms.txt` | Expérimental, sans garantie de référencement |
| Intégration d’agents IA ou de fonctionnalités agentiques | Conditionnel |

Ne pas confondre compatibilité avec les IA et obligation d’intégrer une IA. Le GEO (Generative Engine Optimization) ne justifie pas de métadonnées trompeuses, de contenu artificiel ou de dépendance à des mécanismes non standardisés. `llms.txt` n’est pas un prérequis reconnu pour le référencement Google.

## 12. Confidentialité et RGPD

Appliquer la protection de la vie privée dès la conception (Privacy by Design).

- Rendre accessibles les informations légales et de confidentialité applicables.
- Limiter les informations demandées à celles nécessaires à la fonctionnalité.
- Identifier et réduire les scripts tiers, pixels de suivi et ressources externes.
- Privilégier les polices et ressources locales pour réduire les transmissions à des tiers.
- Ne déclencher les traceurs soumis au consentement qu’après un consentement valable.
- Rendre le refus aussi simple que l’acceptation.
- Permettre le retrait du consentement aussi facilement que son octroi.
- Éviter les cases de consentement précochées et les interfaces manipulatrices.
- Préférer des statistiques sobres et respectueuses de la vie privée ; vérifier les conditions d’exemption avant d’écarter le consentement.
- Demander les permissions du navigateur uniquement lorsque leur usage est nécessaire et compréhensible.
- Prévoir une gestion proportionnée des données stockées dans le navigateur, notamment leur suppression lorsque nécessaire.

Un bandeau de consentement n’est pas systématiquement obligatoire. Le meilleur choix, lorsque les besoins le permettent, est de ne pas utiliser de traceurs soumis au consentement.

## 13. Écoconception numérique

Prendre le RGESN (Référentiel général d’écoconception des services numériques, 78 critères dans sa version 2024) comme référence et sélectionner les critères applicables au front-end.

- Limiter le poids total des pages et des dépendances.
- Optimiser les médias, les polices et les ressources graphiques.
- Ne pas lancer automatiquement des vidéos ou sons non essentiels.
- Supprimer les requêtes réseau et traitements inutiles.
- Éviter le polling permanent et suspendre les traitements non nécessaires lorsque la page est masquée.
- Éviter les animations permanentes et les arrière-plans vidéo décoratifs.
- Favoriser la compatibilité avec du matériel ancien et des connexions limitées.
- Préférer la pagination ou un chargement explicite lorsque le défilement infini n’apporte pas de bénéfice réel.
- Éviter les fonctionnalités IA lorsqu’un traitement algorithmique classique répond au besoin.
- Évaluer régulièrement les fonctionnalités, supprimer celles qui ne sont pas utilisées et prévenir l’obsolescence artificielle.

## 14. Internationalisation (i18n) et localisation (l10n)

À appliquer lorsque le projet vise plusieurs langues ou régions.

- Déclarer la langue de la page et les changements de langue locaux.
- Externaliser les chaînes traduisibles et éviter les textes codés en dur dans les composants.
- Utiliser `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.PluralRules`, `Intl.RelativeTimeFormat` selon les usages.
- Adapter les formats de dates, nombres, monnaies et pluriels à la locale.
- Prévoir les différences de longueur des textes et les écritures de droite à gauche (`dir="rtl"`).
- Utiliser des propriétés CSS logiques plutôt que des directions physiques figées lorsque pertinent.
- Déclarer les variantes `hreflang` pour les pages publiques traduites.

## 15. Progressive Web App (PWA) — optionnelle

| Fonctionnalité | Technologie associée |
| --- | --- |
| Installation depuis un navigateur compatible | Web App Manifest |
| Cache et fonctionnement hors connexion | Service Worker, Cache API |
| Données locales structurées | IndexedDB |
| Synchronisation après reconnexion | Background Sync si disponible, reprise manuelle sinon |
| Notifications avec accord de l’utilisateur | Notifications API, Web Push |
| Gestion de l’état de connexion | Événements online/offline et gestion des erreurs réseau |
| Authentification par passkeys, indépendamment de la PWA | WebAuthn / Credential Management API |

- Fournir un manifest et des icônes adaptés si l’installation est un objectif.
- Définir précisément les fonctionnalités disponibles hors connexion.
- Prévenir les caches obsolètes et proposer une mise à jour compréhensible.
- Éviter la mise en cache des contenus sensibles sans justification et stratégie de nettoyage appropriées.
- Prévoir la gestion des échecs de synchronisation et des conflits de données.
- Tester les capacités réelles sur les plateformes cibles, particulièrement les navigateurs mobiles.

L’installation, les notifications et certaines API dépendent des navigateurs et de leurs conditions d’utilisation. WebAuthn et Web Push nécessitent généralement une intégration au-delà du front-end ; celle-ci est hors périmètre.

## 16. Compatibilité et amélioration progressive

- Définir les navigateurs et appareils cibles en fonction des utilisateurs.
- Tester au minimum les moteurs Chromium, Gecko et WebKit lorsque le projet s’adresse au grand public.
- Utiliser Baseline et Can I Use pour évaluer la compatibilité réelle.
- Distinguer une fonctionnalité nouvellement disponible d’une fonctionnalité largement déployée.
- Utiliser la détection de fonctionnalités plutôt que le user-agent sniffing.
- Prévoir des alternatives fonctionnelles pour les API non disponibles.
- Éviter les polyfills systématiques et les dépendances expérimentales critiques.
- Tester avec un réseau lent, un appareil modeste, un écran tactile et un zoom élevé.

## 17. Qualité, documentation et maintenabilité

| Domaine | Recommandation |
| --- | --- |
| Architecture | SOLID, séparation des responsabilités, simplicité |
| JavaScript | ES Modules, TypeScript strict si pertinent |
| CSS | Design tokens, composants, cascade layers |
| Documentation | JSDoc, TSDoc, documentation des composants et de leurs contrats |
| Tests unitaires | Vitest ou équivalent |
| Tests de composants | Testing Library ou équivalent |
| Tests fonctionnels | Playwright ou équivalent |
| Accessibilité automatisée | axe-core, complété par des tests manuels |
| Qualité du code | ESLint, Stylelint, formatage cohérent |
| Versionnement | Git |
| Suivi des erreurs client | Collecte proportionnée, sans données personnelles superflues |
| Dépendances | Inventaire, mises à jour et audits de vulnérabilités |
| Design system | Documentation des variantes, états et règles d’usage |

### Critères d’acceptation

Toute fonctionnalité doit disposer de critères de réussite vérifiables : comportement attendu, erreurs possibles, accessibilité, responsive, compatibilité, confidentialité et impact raisonnable sur les performances. Documenter les exceptions au référentiel plutôt que les ignorer.

## 18. Outils de validation

| Outil | Fonction |
| --- | --- |
| [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) | Audit de performance, accessibilité et bonnes pratiques |
| [PageSpeed Insights](https://pagespeed.web.dev/) | Performances en laboratoire et données terrain disponibles |
| [W3C HTML Validator](https://validator.w3.org/nu/) | Validation HTML |
| [WAVE](https://wave.webaim.org/) | Audit d’accessibilité |
| [axe-core](https://github.com/dequelabs/axe-core) | Tests d’accessibilité automatisés |
| [EcoIndex](https://www.ecoindex.fr/) | Indicateurs d’écoconception |
| [Can I Use](https://caniuse.com/) | Compatibilité navigateurs |
| [Baseline](https://web.dev/baseline) | Disponibilité des fonctionnalités Web |
| [Schema Markup Validator](https://validator.schema.org/) | Validation des données structurées |
| [WebPageTest](https://www.webpagetest.org/) | Analyse détaillée du chargement |
| [Playwright](https://playwright.dev/) | Tests fonctionnels multi-navigateurs |
| [ESLint](https://eslint.org/) | Analyse statique JavaScript/TypeScript |
| [Stylelint](https://stylelint.io/) | Analyse statique CSS |
| Outils de développement du navigateur | Profilage CPU, mémoire, réseau et rendu |

Les outils automatiques ne prouvent ni une conformité réglementaire complète ni l’absence de vulnérabilités.

## 19. Checklist de validation avant publication

Cocher uniquement les critères effectivement vérifiés. Marquer les critères conditionnels non applicables comme « N/A », avec justification si nécessaire.

### Structure et interface

- [ ] HTML valide et sémantique.
- [ ] Langue, encodage, viewport et titre configurés.
- [ ] Responsive et Mobile First.
- [ ] Navigation intuitive et actions explicites.
- [ ] Design system et composants cohérents.
- [ ] Thèmes clair/sombre correctement implémentés, si retenus.
- [ ] États de chargement, d’erreur, de succès et de contenu vide prévus.
- [ ] Interactions tactiles, souris et clavier vérifiées.

### Accessibilité

- [ ] Critères WCAG 2.2 AA applicables évalués.
- [ ] Référentiel réglementaire applicable identifié.
- [ ] Navigation intégrale au clavier et lien d’évitement testés.
- [ ] Focus visible, logique et non masqué.
- [ ] Contrastes vérifiés pour chaque thème.
- [ ] Alternatives textuelles, noms accessibles et labels corrects.
- [ ] Formulaires et erreurs accessibles.
- [ ] Lecteurs d’écran testés manuellement.
- [ ] Zoom à 200 % et reflow à 320 px CSS vérifiés.
- [ ] Réduction des animations et alternatives aux gestes complexes.

### Performances et écoconception

- [ ] Core Web Vitals évalués ; mesures terrain disponibles exploitées.
- [ ] Budgets de performance respectés ou exceptions documentées.
- [ ] Images optimisées, responsives et dimensions réservées.
- [ ] Polices optimisées et chargement maîtrisé.
- [ ] JavaScript et CSS inutilisés éliminés.
- [ ] Lazy loading et priorités de chargement correctement utilisés.
- [ ] Scripts tiers, requêtes et traitements inutiles supprimés.
- [ ] Expérience testée sur réseau lent et appareil modeste.
- [ ] Principes RGESN applicables évalués.

### Sécurité et confidentialité

- [ ] Contenus non fiables traités avec des API sûres et échappement adapté.
- [ ] Absence de secrets et d’identifiants privilégiés dans le code livré.
- [ ] Stockage local et permissions limités au nécessaire.
- [ ] Dépendances auditées et scripts externes maîtrisés.
- [ ] Informations de confidentialité et mentions applicables accessibles.
- [ ] Traceurs soumis à consentement bloqués avant accord.
- [ ] Refus et retrait du consentement aussi simples que son acceptation.
- [ ] Aucun contrôle de sécurité critique confié exclusivement au navigateur.

### SEO et interopérabilité — pages publiques

- [ ] Titres et descriptions uniques.
- [ ] URL canoniques et directives d’indexation cohérentes, si applicables.
- [ ] Open Graph et Twitter/X Cards renseignés.
- [ ] Favicon et illustrations de partage disponibles.
- [ ] Données structurées validées et fidèles au contenu.
- [ ] Sitemap et robots.txt cohérents au niveau du site, si applicables.
- [ ] Contenu exploitable par les moteurs de recherche et politique robots adaptée.
- [ ] Variantes linguistiques et hreflang validés, si applicables.

### Qualité et compatibilité

- [ ] Fonctionnalités Web compatibles avec les navigateurs cibles ou fallbacks prévus.
- [ ] Tests unitaires et fonctionnels pertinents réussis.
- [ ] Audits automatiques et tests manuels réalisés.
- [ ] Analyse statique et conventions de code respectées.
- [ ] Composants, paramètres et comportements documentés.
- [ ] Erreurs réseau et cas limites correctement gérés.
- [ ] Préférences utilisateur et internationalisation prises en compte si nécessaire.
- [ ] Fonctionnement hors connexion, installation et synchronisation testés si PWA.

## 20. Proposition de stack front-end pour un projet Symfony

Cette proposition est indicative et ne constitue pas une exigence générale. Elle privilégie les composants natifs, l’amélioration progressive et l’interactivité ciblée.

| Couche | Technologies |
| --- | --- |
| Présentation | HTML sémantique, Twig |
| Design system | CSS natif, Grid, Flexbox, design tokens |
| Interactivité | Stimulus, Turbo, Symfony UX |
| Composants | Twig Components, Live Components lorsque nécessaires |
| Ressources front-end | AssetMapper, Importmap ou chaîne de compilation adaptée aux besoins |
| Qualité | ESLint, Stylelint, Playwright, axe-core |

Les frameworks React, Vue ou Angular sont pertinents lorsque la complexité des interactions le justifie, mais leur adoption ne devrait pas être systématique. Turbo et Live Components impliquent des échanges avec l’application ; leur implémentation serveur n’est pas détaillée ici.

## 21. Références techniques

- [WHATWG — HTML Living Standard](https://html.spec.whatwg.org/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [RGAA — Accessibilité numérique](https://accessibilite.numerique.gouv.fr/)
- [RGESN — Référentiel général d’écoconception des services numériques](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/)
- [web.dev — Web Vitals](https://web.dev/articles/vitals)
- [web.dev — Baseline](https://web.dev/baseline)
- [OWASP — Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP — DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html)
- [CNIL — Cookies et autres traceurs](https://www.cnil.fr/fr/cookies-et-autres-traceurs)
- [Google Search Central](https://developers.google.com/search/docs)
- [Schema.org](https://schema.org/)
- [Open Graph Protocol](https://ogp.me/)
- [Symfony UX](https://ux.symfony.com/)

Les standards, obligations et compatibilités évoluent : vérifier les références applicables et le support navigateur au moment de chaque mise en production.

## 22. Principes directeurs

- **HTML First** : privilégier la sémantique et les fonctionnalités natives.
- **CSS First** : privilégier les capacités de présentation natives.
- **JavaScript When Needed** : introduire la complexité uniquement lorsqu’elle apporte une valeur réelle.
- **Mobile First** : concevoir des interfaces fluides et universelles.
- **Accessibility by Design** : intégrer l’accessibilité dès la conception.
- **Security by Design** : réduire les risques à chaque étape.
- **Privacy by Design** : limiter la collecte et préserver la maîtrise des données.
- **Eco Design** : réduire les ressources nécessaires au service rendu.
- **AI Ready, not AI Dependent** : permettre l’interopérabilité sans dépendance injustifiée à l’IA.

Une page moderne n’est pas celle qui embarque le plus de technologies, mais celle qui satisfait au mieux les besoins de ses utilisateurs avec le minimum de ressources et de complexité.
