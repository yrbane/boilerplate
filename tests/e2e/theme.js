/** Banc d'essai du choix de thème. */
import { equal, frame, isDark, open, openSource, run, scheme } from './lib.js';

/** Choix de thème coché dans la page. */
const checked = (doc) => doc.querySelector('[data-theme-choice] input:checked')?.value;
/** Attribut `media` de la balise theme-color d'un thème. */
const media = (doc, name) => doc.querySelector(`meta[name="theme-color"][data-scheme="${name}"]`)?.media;
/** Coche un choix de thème, comme le ferait un clic. */
const choose = (doc, value) => doc.querySelector(`[data-theme-choice] input[value="${value}"]`).click();

await run(async () => {
    localStorage.clear();
    const systemIsDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const opposite = systemIsDark ? 'light' : 'dark';
    equal('le thème du système est bien émulé', systemIsDark ? 'dark' : 'light', scheme);

    // --- Sans préférence enregistrée : le thème suit le système ---
    let doc = await open('index.html');
    equal('sans préférence, pas de data-theme', doc.documentElement.getAttribute('data-theme'), null);
    equal('sans préférence, le fond suit le système', isDark(doc), systemIsDark);
    equal('le sélecteur est révélé par le script', doc.querySelector('[data-theme-choice]')?.hidden, false);
    equal('« Système » est coché', checked(doc), 'system');
    equal('theme-color clair suit le système', media(doc, 'light'), '(prefers-color-scheme: light)');

    // --- Choix « Sombre » ---
    choose(doc, 'dark');
    equal('sombre : data-theme', doc.documentElement.getAttribute('data-theme'), 'dark');
    equal('sombre : fond sombre', isDark(doc), true);
    equal('sombre : mémorisé', localStorage.getItem('theme'), 'dark');
    equal('sombre : theme-color sombre actif', media(doc, 'dark'), 'all');
    equal('sombre : theme-color clair inactif', media(doc, 'light'), 'not all');

    // --- Le choix survit au rechargement et s'applique aux autres pages ---
    doc = await open('mentions-legales.html');
    equal('autre page : data-theme', doc.documentElement.getAttribute('data-theme'), 'dark');
    equal('autre page : « Sombre » est coché', checked(doc), 'dark');
    doc = await open('404.html');
    equal('page 404 : data-theme', doc.documentElement.getAttribute('data-theme'), 'dark');
    equal('page 404 : sélecteur présent', checked(doc), 'dark');

    // --- Choix « Clair » ---
    choose(doc, 'light');
    equal('clair : data-theme', doc.documentElement.getAttribute('data-theme'), 'light');
    equal('clair : fond clair', isDark(doc), false);
    equal('clair : mémorisé', localStorage.getItem('theme'), 'light');

    // --- Retour à « Système » : la préférence est effacée ---
    choose(doc, 'system');
    equal('système : pas de data-theme', doc.documentElement.getAttribute('data-theme'), null);
    equal('système : le fond suit de nouveau le système', isDark(doc), systemIsDark);
    equal('système : rien en mémoire', localStorage.getItem('theme'), null);
    equal('système : theme-color sombre suit le système', media(doc, 'dark'), '(prefers-color-scheme: dark)');

    // --- Une valeur inconnue en mémoire est ignorée ---
    localStorage.setItem('theme', 'rose');
    doc = await open('index.html');
    equal('valeur inconnue : pas de data-theme', doc.documentElement.getAttribute('data-theme'), null);
    equal('valeur inconnue : « Système » est coché', checked(doc), 'system');

    // --- Un changement fait dans un autre onglet est suivi ---
    localStorage.setItem('theme', opposite);
    frame.contentWindow.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: opposite }));
    equal('autre onglet : data-theme', doc.documentElement.getAttribute('data-theme'), opposite);
    equal('autre onglet : option cochée', checked(doc), opposite);

    // --- Pas de flash : le thème contraire à celui du système est posé avant <body> ---
    const source = await (await fetch('/index.html')).text();
    const marker = 'js/theme-init.js"></script>';
    equal('script d\'initialisation présent dans la page', source.split(marker).length, 2);
    equal('script d\'initialisation avant <body>', source.indexOf(marker) < source.indexOf('<body'), true);
    doc = await openSource(source
        .replace('<head>', '<head><base href="/">')
        .replace(marker, `${marker}<script src="/__e2e__/probe.js"></script>`));
    equal('pas de flash : thème posé dès le script', frame.contentWindow.probe?.theme, opposite);
    equal('pas de flash : <body> pas encore construit', frame.contentWindow.probe?.bodyExists, false);
    equal('pas de flash : fond final', isDark(doc), !systemIsDark);

    localStorage.clear();
});
