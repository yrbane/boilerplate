/** Banc d'essai du référencement : métadonnées, données structurées, fil d'Ariane. */
import { equal, open, run } from './lib.js';

/**
 * Données structurées d'une page, tous blocs JSON-LD réunis.
 * @param {Document} doc
 * @returns {object[]}
 */
const structuredData = (doc) => [...doc.querySelectorAll('script[type="application/ld+json"]')]
    .flatMap((script) => {
        const data = JSON.parse(script.textContent);
        return data['@graph'] ?? [data];
    });

/** Contenu d'une balise <meta>, par nom ou par propriété. */
const meta = (doc, key) => doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.content;

await run(async () => {
    // --- Pages du plan du site : métadonnées complètes et uniques ---
    const sitemap = await (await fetch('/sitemap.xml')).text();
    const addresses = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const site = new URL(addresses.find((address) => address.endsWith('/'))).href;
    equal('plan du site : quatre pages', addresses.length, 4);

    const titles = new Set();
    const descriptions = new Set();
    for (const address of addresses) {
        const path = address.slice(site.length) || 'index.html';
        const doc = await open(path);
        const title = doc.title;
        titles.add(title);
        descriptions.add(meta(doc, 'description'));
        equal(`${path} : description renseignée`, (meta(doc, 'description') ?? '').length > 20, true);
        equal(`${path} : adresse canonique`, doc.querySelector('link[rel="canonical"]')?.href, address);
        equal(`${path} : og:url`, meta(doc, 'og:url'), address);
        equal(`${path} : og:title`, title.startsWith(meta(doc, 'og:title') ?? '?'), true);
        equal(`${path} : og:image:alt`, (meta(doc, 'og:image:alt') ?? '').length > 0, true);
        equal(`${path} : un seul titre principal`, doc.querySelectorAll('h1').length, 1);

        // --- Fil d'Ariane : sur toutes les pages sauf l'accueil, visible et en données structurées ---
        const trail = doc.querySelector('nav[aria-label="Fil d\'Ariane"]');
        const list = structuredData(doc).find((item) => item['@type'] === 'BreadcrumbList');
        if (path === 'index.html') {
            equal('accueil : pas de fil d\'Ariane', trail, null);
            equal('accueil : pas de BreadcrumbList', list, undefined);
            continue;
        }
        const steps = [...(trail?.querySelectorAll('ol > li') ?? [])];
        equal(`${path} : fil d'Ariane à deux niveaux`, steps.length, 2);
        equal(`${path} : premier niveau, lien vers l'accueil`, steps[0]?.querySelector('a')?.href, new URL('/index.html', location).href);
        equal(`${path} : dernier niveau, page courante`, steps[1]?.getAttribute('aria-current'), 'page');
        equal(`${path} : dernier niveau sans lien`, steps[1]?.querySelector('a') ?? null, null);
        equal(`${path} : dernier niveau, titre de la page`, title.startsWith(steps[1]?.textContent.trim() ?? '?'), true);
        // Les données structurées disent la même chose que le fil visible.
        equal(`${path} : BreadcrumbList à deux niveaux`, list?.itemListElement?.length, 2);
        equal(`${path} : BreadcrumbList, accueil`, list?.itemListElement?.[0]?.item, site);
        equal(`${path} : BreadcrumbList, nom visible`, list?.itemListElement?.[0]?.name, steps[0]?.textContent.trim());
        equal(`${path} : BreadcrumbList, page courante`, list?.itemListElement?.[1]?.item, address);
        equal(`${path} : BreadcrumbList, titre visible`, list?.itemListElement?.[1]?.name, steps[1]?.textContent.trim());
    }
    equal('titres uniques', titles.size, addresses.length);
    equal('descriptions uniques', descriptions.size, addresses.length);

    // --- Accueil : le site et son éditeur, fidèles à ce qui est affiché ---
    const home = await open('index.html');
    const data = structuredData(home);
    const website = data.find((item) => item['@type'] === 'WebSite');
    const organization = data.find((item) => item['@type'] === 'Organization');
    equal('WebSite : nom affiché dans l\'en-tête', website?.name, home.querySelector('.site-brand')?.textContent.trim());
    equal('WebSite : adresse', website?.url, site);
    equal('WebSite : langue', website?.inLanguage, home.documentElement.lang);
    equal('WebSite : description', website?.description, meta(home, 'description'));
    equal('Organization : adresse', organization?.url, site);
    const legal = await open('mentions-legales.html');
    equal('Organization : éditeur des mentions légales', legal.body.textContent.includes(organization?.name ?? '?'), true);

    // --- Pages système : hors du plan du site ---
    for (const page of ['404.html', '500.html', 'maintenance.html', 'hors-ligne.html']) {
        equal(`${page} : absente du plan du site`, addresses.some((address) => address.endsWith(page)), false);
    }
});
