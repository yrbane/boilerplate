/** Banc d'essai des pages système, de la page 404 et des en-têtes du serveur. */
import { equal, frame, open, run, server } from './lib.js';

await run(async () => {
    // --- Pages système : servies à n'importe quelle adresse, sans lien vers le reste du site ---
    for (const page of ['500.html', 'maintenance.html', 'hors-ligne.html']) {
        const doc = await open(page);
        equal(`${page} : un seul titre principal`, doc.querySelectorAll('h1').length, 1);
        equal(`${page} : non indexée`, doc.querySelector('meta[name="robots"]')?.content, 'noindex');
        equal(`${page} : liens depuis la racine`, doc.querySelector('base')?.getAttribute('href'), '/');
        equal(`${page} : feuille de style chargée`, frame.contentWindow.getComputedStyle(doc.body).display, 'grid');
        equal(`${page} : aucune navigation`, doc.querySelectorAll('nav').length, 0);
        equal(`${page} : zone de contenu`, doc.querySelectorAll('main#contenu').length, 1);
    }

    // --- Adresse inconnue : page 404 du site, avec le code 404, à n'importe quelle profondeur ---
    const missing = await fetch('/une/adresse/absente');
    equal('adresse inconnue : code 404', missing.status, 404);
    equal('adresse inconnue : page du site', (await missing.text()).includes('Page introuvable'), true);
    const doc = await open('une/adresse/absente');
    equal('page 404 en profondeur : feuille de style chargée', frame.contentWindow.getComputedStyle(doc.body).display, 'grid');
    equal('page 404 en profondeur : menu présent', doc.querySelectorAll('nav').length, 2);

    // --- Lien d'évitement de la page 404 : il mène au contenu sans quitter l'adresse demandée ---
    const address = frame.contentWindow.location.pathname;
    doc.querySelector('.skip-link').click();
    equal('lien d\'évitement : adresse inchangée', frame.contentWindow.location.pathname, address);
    equal('lien d\'évitement : focus sur le contenu', doc.activeElement?.id, 'contenu');

    // --- En-têtes de sécurité et règles du serveur de production ---
    if (server === 'apache') {
        const home = await fetch('/index.html');
        const header = (name) => home.headers.get(name) ?? '';
        equal('CSP : tout vient du site', header('content-security-policy').includes("default-src 'self'"), true);
        equal('CSP : pas de unsafe-inline', header('content-security-policy').includes('unsafe-inline'), false);
        equal('CSP : frame-ancestors', header('content-security-policy').includes("frame-ancestors 'self'"), true);
        equal('CSP : object-src', header('content-security-policy').includes("object-src 'none'"), true);
        equal('CSP : base-uri', header('content-security-policy').includes("base-uri 'self'"), true);
        equal('CSP : form-action', header('content-security-policy').includes("form-action 'self'"), true);
        equal('HSTS', header('strict-transport-security'), 'max-age=63072000; includeSubDomains; preload');
        equal('nosniff', header('x-content-type-options'), 'nosniff');
        equal('Referrer-Policy', header('referrer-policy'), 'strict-origin-when-cross-origin');
        equal('Permissions-Policy présent', header('permissions-policy').includes('geolocation=()'), true);
        equal('COOP', header('cross-origin-opener-policy'), 'same-origin');
        equal('CORP', header('cross-origin-resource-policy'), 'same-origin');
        equal('HTML revalidé à chaque visite', header('cache-control'), 'no-cache');
        equal('en-têtes aussi sur la page 404', missing.headers.get('x-content-type-options'), 'nosniff');
        equal('security.txt servi', (await fetch('/.well-known/security.txt')).status, 200);
        equal('fichiers cachés refusés', (await fetch('/.profile-secret')).status, 404);
        equal('type du manifeste', (await fetch('/manifest.webmanifest')).headers.get('content-type'), 'application/manifest+json');
        equal('service worker jamais mis en cache', (await fetch('/sw.js')).headers.get('cache-control'), 'no-cache');
    }
});
