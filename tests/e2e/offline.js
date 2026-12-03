/** Banc d'essai du service worker : il s'installe et met de côté la page hors-ligne. */
import { equal, open, run } from './lib.js';

await run(async () => {
    await open('index.html');
    // Sans service worker, `ready` n'aboutit jamais : le délai rend l'échec lisible.
    const registration = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => {
            setTimeout(() => reject(new Error('aucun service worker actif après 10 s')), 10000);
        }),
    ]);
    equal('service worker actif', registration.active?.scriptURL, `${location.origin}/sw.js`);
    equal('portée : tout le site', registration.scope, `${location.origin}/`);

    const names = await caches.keys();
    equal('un seul cache', names.length, 1);
    equal('cache nommé d\'après la version', /^offline-\d+\.\d+\.\d+$/.test(names[0] ?? ''), true);
    const cache = await caches.open(names[0]);
    const stored = (await cache.keys()).map((request) => new URL(request.url).pathname);
    for (const path of ['/hors-ligne.html', '/css/site.css', '/vendor/lunar-aurora/dist/aurora.min.css', '/js/theme-init.js']) {
        equal(`en cache : ${path}`, stored.includes(path), true);
    }
    // Rien d'autre que la page hors-ligne et ce qu'elle affiche : aucune page du site.
    equal('aucune autre page en cache', stored.filter((path) => path.endsWith('.html')).length, 1);
});
