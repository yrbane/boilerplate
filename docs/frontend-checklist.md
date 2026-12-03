# Checklist front — ce que doit avoir un site moderne

Checklist opérationnelle du boilerplate. Chaque point est soit **[socle]** (présent dans tout site),
soit **[option]** (activable selon le projet). Contexte légal : France / UE.

Source de référence : [`referentiel-web-moderne-2026.md`](referentiel-web-moderne-2026.md) (v1.0,
décembre 2026). Cette checklist en reprend toutes les exigences applicables et les traduit en briques
du boilerplate ; les écarts volontaires sont listés en fin de document.

## 1. Design & UX

- **[socle]** Design tokens (couleurs, espacements, typo, rayons, ombres, durées, niveaux de superposition) en variables CSS — une seule source de vérité.
- **[socle]** Thème clair / sombre : `prefers-color-scheme`, `color-scheme` (déclaré seulement pour les thèmes réellement fournis), bascule manuelle système / clair / sombre mémorisée localement, sans flash au chargement.
- **[socle]** Responsive mobile-first : grilles fluides, container queries, typographie fluide (`clamp()`), propriétés logiques (prêt pour le RTL), unités `dvh`/`svh`, zones sûres (`env(safe-area-inset-*)`).
- **[socle]** Portrait et paysage, zoom, tactile, souris et clavier vérifiés ; aucun débordement horizontal ; aucune interaction réservée au survol.
- **[socle]** Échelle typographique et rythme vertical cohérents, longueur de ligne 45–75 caractères ; peu de polices, de couleurs et d'effets.
- **[socle]** Tous les états de chaque composant : repos, survol, focus, actif, désactivé, chargement, vide, erreur, succès.
- **[socle]** Icônes SVG cohérentes, avec un libellé accessible dès qu'elles portent une action.
- **[socle]** Animations sobres et utiles, désactivées avec `prefers-reduced-motion` ; de préférence sur `transform` et `opacity`.
- **[socle]** Pas de dark patterns, d'animations envahissantes ni de notifications intrusives.
- **[socle]** Pages système soignées : 404, 500, maintenance, hors-ligne.
- **[socle]** Identité navigateur : favicon SVG + PNG/ICO de secours + `apple-touch-icon`, `manifest.webmanifest`, `theme-color` par thème.
- **[socle]** Feuille de style d'impression.
- **[socle]** Formulaires : labels visibles, `autocomplete`, `inputmode`, validation en ligne, messages d'erreur clairs avec possibilité de réessayer, pas de perte de saisie, pas de double soumission.
- **[socle]** Actions destructrices : confirmation, et annulation quand c'est possible.
- **[option]** View Transitions entre pages.
- **[option]** Internationalisation : routage par langue, chaînes externalisées, formats de date/nombre/pluriels (`Intl`), `lang` sur les passages en langue étrangère, `dir="rtl"`, sélecteur de langue.
- **[option]** Bibliothèque de composants documentée (page « styleguide » interne : variantes, états, règles d'usage).

## 2. CSS

- **[socle]** Cascade en couches `@layer` : reset, tokens, base, layout, components, utilities.
- **[socle]** Spécificité basse, `!important` justifié au cas par cas, pas de valeurs arbitraires répétées ni de styles dupliqués.
- **[socle]** CSS natif avant JavaScript : Grid, Flexbox, nesting, `:has()`, `oklch()`, `color-mix()`, `:focus-visible`, Popover API.
- **[socle]** Fonctionnalités récentes seulement si « Baseline », sinon derrière `@supports` avec repli (`@scope`, `field-sizing`, style queries, `contrast-color()`, `:open`).
- **[socle]** Une couleur calculée automatiquement ne dispense pas de vérifier le contraste.

## 3. Accessibilité (WCAG 2.2 AA / RGAA 4.1 / EN 301 549)

- **[socle]** HTML valide et sémantique : `<!DOCTYPE html>`, UTF-8, `lang` sur `<html>`, landmarks (`header`, `nav`, `main`, `footer`), hiérarchie de titres sans saut, pas d'identifiant dupliqué.
- **[socle]** Lien d'évitement « Aller au contenu ».
- **[socle]** Navigation 100 % clavier, ordre de tabulation logique, aucun piège, focus toujours visible (`:focus-visible`) et jamais entièrement masqué.
- **[socle]** Contrastes : 4,5:1 pour le texte, 3:1 pour les grands textes et les composants d'interface — vérifiés dans chaque thème.
- **[socle]** Cibles tactiles ≥ 24×24 px (44×44 visé).
- **[socle]** Alternatives textuelles : `alt` pertinent, `alt=""` pour le décoratif, sous-titres et transcriptions pour les médias.
- **[socle]** Zoom 200 % et reflow à 320 px sans défilement horizontal ; tailles en `rem`.
- **[socle]** ARIA uniquement quand le HTML natif ne suffit pas ; `aria-live` pour les messages dynamiques, sans excès.
- **[socle]** Erreurs de formulaire reliées au champ (`aria-describedby`, `aria-invalid`), consignes de correction et résumé d'erreurs.
- **[socle]** L'information ne passe jamais par la couleur seule.
- **[socle]** Composants interactifs natifs : `<button>` pour les actions, `<a>` pour la navigation, `<dialog>`, `<details>`, Popover API ; focus géré à l'ouverture et à la fermeture, fermeture au clavier.
- **[socle]** Mode contrastes forcés (`forced-colors`) vérifié.
- **[socle]** Alternative à tout geste complexe (glisser-déposer).
- **[socle]** Tests manuels au clavier et au lecteur d'écran (NVDA, VoiceOver, TalkBack) : les contrôles automatiques ne suffisent pas.
- **[option]** Authentification : collage et gestionnaires de mots de passe autorisés (au chantier back).

## 4. Légal (France / UE)

- **[socle]** Mentions légales (LCEN) : éditeur, directeur de publication, hébergeur, contact, SIREN/RCS, TVA.
- **[socle]** Politique de confidentialité (RGPD) : finalités, bases légales, durées, destinataires, transferts hors UE, droits, contact DPO, réclamation CNIL.
- **[socle]** Politique cookies + gestion du consentement conforme CNIL : « Refuser » aussi simple qu'« Accepter », retrait aussi simple que l'accord, aucun traceur avant choix, aucune case pré-cochée, preuve du consentement, re-demande au bout de 6 mois environ. Sans traceur soumis à consentement, pas de bandeau : c'est le cas visé par défaut.
- **[socle]** Liens légaux dans le pied de page de toutes les pages, pointant vers des contenus réels.
- **[socle]** Déclaration d'accessibilité + mention du niveau de conformité (obligatoire pour le secteur public et les grandes entreprises ; Acte européen sur l'accessibilité applicable depuis le 28 juin 2025 pour e-commerce, banque, transport… hors micro-entreprises).
- **[socle]** Licences vérifiées : polices, images, icônes.
- **[option]** CGU.
- **[option]** CGV, droit de rétractation, médiation, prix TTC, bouton « Commande avec obligation de paiement » (e-commerce).
- **[option]** Formulaires de collecte : mention d'information sous le champ, case non pré-cochée, double opt-in newsletter, lien de désinscription.
- **[option]** Signalement de contenus illicites (DSA) si contenus utilisateurs.

## 5. Sécurité (côté front et en-têtes)

- **[socle]** HTTPS partout, HSTS (`includeSubDomains; preload`), redirection HTTP → HTTPS.
- **[socle]** Content-Security-Policy stricte (nonces ou hashes, pas de `unsafe-inline`), `frame-ancestors`, `base-uri`, `form-action`, `object-src 'none'`.
- **[socle]** En-têtes : `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictive, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`.
- **[socle]** Zéro ressource tierce ; à défaut, Subresource Integrity sur chacune.
- **[socle]** Cookies `Secure; HttpOnly; SameSite=Lax` (ou `Strict`), préfixe `__Host-`.
- **[socle]** DOM : `textContent` pour le texte ; pas d'`innerHTML`, `outerHTML` ni `insertAdjacentHTML` avec une entrée non fiable ; pas d'`eval()` ni de `new Function()` ; Trusted Types.
- **[socle]** URL dynamiques : protocole et destination vérifiés ; `rel="noopener"` sur les liens ouvrant un onglet.
- **[socle]** `postMessage` : origine cible précise, origine et données vérifiées à la réception.
- **[socle]** Aucun secret dans le bundle ni dans le dépôt ; ni secret ni identifiant de session dans `localStorage`.
- **[socle]** `/.well-known/security.txt`.
- **[socle]** Aucun contrôle de sécurité confié au seul navigateur : la validation côté client est un confort, pas une protection.
- **[socle]** Formulaires : jeton anti-CSRF, pot de miel et limitation de débit anti-spam (sans CAPTCHA tiers traceur) — au chantier back.
- **[option]** Source maps non publiques en production.

## 6. Vie privée

- **[socle]** Privacy by design : minimisation des données, rien de collecté par défaut.
- **[socle]** Zéro requête tierce par défaut : polices, scripts, icônes auto-hébergés (pas de Google Fonts distant).
- **[socle]** Contenus embarqués (vidéo, carte, réseaux sociaux) en façade : chargés seulement après clic et consentement.
- **[socle]** Respect du signal Global Privacy Control.
- **[socle]** Pas d'empreinte numérique (fingerprinting), pas de pixels de suivi.
- **[socle]** Permissions du navigateur demandées seulement au moment où leur usage est nécessaire et compréhensible.
- **[socle]** Stockage navigateur limité au nécessaire, avec un moyen de l'effacer.
- **[option]** Mesure d'audience sans cookie et exemptée de consentement, auto-hébergée (conditions d'exemption vérifiées).
- **[option]** Parcours d'exercice des droits (accès, suppression, export).

## 7. Performance & écoconception

- **[socle]** Core Web Vitals au vert au 75e percentile : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 — mesurés sur mobile milieu de gamme et réseau lent.
- **[socle]** Budgets contrôlés en CI : page simple ≤ 1 Mo transféré, JavaScript initial ≤ 100 Ko compressé, Lighthouse ≥ 95.
- **[socle]** HTML statique ; JavaScript minimal, en modules, différé, découpé par page, modules lourds chargés par `import()` ; pas de tâche longue.
- **[socle]** Images : AVIF/WebP, SVG pour le vectoriel, `picture`/`srcset`/`sizes`, `width`/`height` explicites, `loading="lazy"` (jamais sur l'image LCP), `fetchpriority="high"` sur l'image LCP, `decoding="async"`.
- **[socle]** Polices : WOFF2 auto-hébergé, sous-ensembles, `font-display`, préchargement de la seule police critique, polices variables.
- **[socle]** CSS critique en ligne ou feuille unique légère ; pas de CSS/JS bloquant ni inutilisé ; `preload` seulement si justifié par une mesure.
- **[socle]** Compression Brotli/Zstandard, HTTP/2 ou 3, cache long `immutable` sur les fichiers hachés.
- **[socle]** Compatibilité bfcache (pas de `unload`, pas de `Cache-Control: no-store` inutile).
- **[socle]** `content-visibility` et réservation d'espace pour éviter les décalages de mise en page.
- **[socle]** Écoconception (RGESN) : pas de lecture automatique de vidéo ou de son, pas d'animation permanente ni de fond vidéo, pas de polling permanent, traitements suspendus quand la page est masquée, pagination plutôt que défilement infini.
- **[option]** Speculation Rules (pré-rendu des liens probables), `preconnect` ciblé.
- **[option]** Service worker : mode hors-ligne, PWA installable, mise à jour du cache maîtrisée, rien de sensible en cache.

## 8. SEO, partage & agents IA

- **[socle]** `<title>` et `meta description` uniques par page, URL canonique, URLs lisibles et stables.
- **[socle]** Open Graph (dont `og:locale` et `og:image:alt`) + Twitter Cards avec image de partage par défaut.
- **[socle]** Données structurées JSON-LD fidèles au contenu visible (Organization, WebSite, BreadcrumbList, Article…).
- **[socle]** `sitemap.xml`, `robots.txt` (qui ne protège rien), vrais codes HTTP (404, 410, 301) ; `meta robots` seulement sur besoin réel.
- **[socle]** Fil d'Ariane, maillage interne, liens explicites.
- **[socle]** Contenu textuel exploitable sans JavaScript ; dates de publication et de mise à jour (`<time>`) ; sources identifiables.
- **[socle]** Politique d'accès des robots, robots d'IA compris, décidée et écrite.
- **[option]** `hreflang` (multilingue), flux RSS/Atom, `llms.txt` (expérimental, sans garantie).

## 9. JavaScript & robustesse

- **[socle]** Amélioration progressive : le contenu et la navigation fonctionnent sans JavaScript.
- **[socle]** Modules ES et API Web standard ; pas de variable globale ; présentation, logique et accès aux données séparés.
- **[socle]** Erreurs asynchrones, délais et annulation gérés (`AbortController`) ; écouteurs, minuteurs et observateurs nettoyés.
- **[socle]** JSDoc sur les modules, fonctions, paramètres et retours ; identifiants en anglais.
- **[socle]** Navigateurs cibles définis sur « Baseline » ; détection de fonctionnalités, jamais de détection du user-agent ; pas de polyfill systématique.
- **[socle]** Gestion des erreurs réseau et des états hors-ligne ; pas d'écran blanc.
- **[option]** Remontée d'erreurs front et mesure des Web Vitals réels (RUM), auto-hébergées et sans donnée personnelle superflue.

## 10. Qualité & outillage

Contrainte du projet : aucun outil ni paquet tiers. Outillage en Rust, bibliothèque standard uniquement ;
JavaScript natif côté client, WebAssembly seulement quand c'est nécessaire.

- **[socle]** Outil maison en Rust (`std` seul) : génération des pages, bundle et minification CSS, serveur de dev, contrôles.
- **[socle]** `rustfmt`, `clippy`, `.editorconfig`, hooks de pré-commit.
- **[socle]** Tests : `cargo test` pour l'outil, E2E en pilotant le Chromium installé, contrôles maison (HTML valide, titres, `alt`, labels, contrastes, liens, identifiants dupliqués).
- **[socle]** Vérification manuelle sur les trois moteurs (Chromium, Gecko, WebKit) avant publication.
- **[socle]** CI : fmt + clippy + tests + build + budget de poids + validation des liens et du HTML.
- **[socle]** Critères d'acceptation vérifiables pour chaque brique ; toute exception au référentiel est écrite, pas ignorée.
- **[socle]** SemVer, `CHANGELOG.md`, version affichée dans l'interface, README à jour.
- **[socle]** Configuration centralisée du site (nom, URL, mentions, couleurs) : un nouveau site = un fichier à modifier.
- **[socle]** Environnements : développement, préproduction (non indexée), production.

## Écarts volontaires par rapport au référentiel

| Référentiel | Boilerplate | Raison |
|---|---|---|
| ESLint, Stylelint, Vitest, Testing Library, Playwright, axe-core | Contrôles maison dans l'outil Rust, E2E avec le Chromium installé | Aucun outil ni paquet tiers |
| TypeScript strict « si la complexité le justifie » | JavaScript natif documenté en JSDoc | Pas de compilateur tiers |
| Bibliothèque maintenue pour assainir du HTML riche | Aucun HTML non fiable n'est injecté ; à trancher au chantier back si le besoin apparaît | Aucune lib tierce |
| Tree shaking, code splitting par un bundler | Modules ES servis tels quels, découpés par page à la main | Pas de bundler JS |
| En-têtes HTTP, TLS, hébergement hors périmètre | Gardés dans la checklist (section 5 et 7) | Le boilerplate livrera aussi la configuration serveur, puis un back Rust |
| Thèmes clair/sombre et design system « recommandés » | Socle | Fournis par lunar-aurora |
| Écoconception « recommandée » | Socle | Coût nul sur un site statique sans tiers |
| Stack Symfony (Twig, Stimulus, Turbo) | Sans objet | Site statique, back Rust à venir |
| Audits externes (Lighthouse, PageSpeed, WAVE, validateur W3C, EcoIndex) | Utilisés à la main avant publication, jamais comme dépendance du dépôt | Ce sont des services, pas des paquets embarqués |
