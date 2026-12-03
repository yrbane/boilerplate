/**
 * Service worker : sert la page hors-ligne quand le réseau manque.
 *
 * Il ne met en cache que cette page et ce qu'elle affiche — aucune page du site, rien de
 * personnel. Le réseau reste toujours prioritaire : le cache ne sert qu'en cas d'échec.
 * Le nom du cache porte la version du site (inscrite par build.sh) : chaque version
 * remplace le cache de la précédente.
 */

const VERSION = '__VERSION__';
const CACHE_PREFIX = 'offline-';
const CACHE = `${CACHE_PREFIX}${VERSION}`;
const OFFLINE_PAGE = 'hors-ligne.html';
const PRECACHED = [
    OFFLINE_PAGE,
    'css/site.css',
    'js/theme-init.js',
    'js/theme.js',
    'favicon.svg',
    'vendor/lunar-aurora/dist/aurora.min.css',
    'vendor/lunar-aurora/fonts/recursive-latin.woff2',
];

/**
 * Adresse complète d'un fichier du site, où que le site soit servi.
 * @param {string} path chemin relatif à ce fichier
 * @returns {string}
 */
const address = (path) => new URL(path, self.location).href;

/**
 * Met de côté la page hors-ligne et ses ressources.
 * @returns {Promise<void>}
 */
const precache = async () => {
    const cache = await caches.open(CACHE);
    // `reload` : on prend la version du serveur, pas celle du cache HTTP.
    await cache.addAll(PRECACHED.map((path) => new Request(address(path), { cache: 'reload' })));
};

/**
 * Supprime les caches des versions précédentes.
 * @returns {Promise<void>}
 */
const dropOldCaches = async () => {
    const names = await caches.keys();
    await Promise.all(names
        .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
        .map((name) => caches.delete(name)));
};

/**
 * Réponse de secours quand le réseau a échoué.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
const fallback = async (request) => {
    const cache = await caches.open(CACHE);
    const cached = request.mode === 'navigate'
        ? await cache.match(address(OFFLINE_PAGE))
        : await cache.match(request, { ignoreSearch: true });
    return cached ?? Response.error();
};

self.addEventListener('install', (event) => {
    event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(dropOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) {
        return;
    }
    event.respondWith(fetch(request).catch(() => fallback(request)));
});
