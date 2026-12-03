/**
 * Banc d'essai des contrastes : chaque texte de chaque page, sous les deux thèmes, doit
 * atteindre le niveau AA des WCAG (4,5 pour 1 ; 3 pour 1 pour un grand texte).
 *
 * Les couleurs sont celles que le navigateur a calculées, donc quel que soit leur format
 * (oklch, light-dark, color-mix). Limites : seul l'état au repos est mesuré (ni survol, ni
 * focus), et un texte posé sur une image de fond est refusé faute de pouvoir être mesuré.
 */
import { equal, open, run } from './lib.js';

/** Pages absentes du plan du site, à mesurer aussi. */
const SYSTEM_PAGES = ['404.html', '500.html', 'maintenance.html', 'hors-ligne.html'];
const THEMES = ['light', 'dark'];
const MINIMUM = 4.5;
const MINIMUM_LARGE = 3;

const canvas = document.createElement('canvas');
canvas.width = 1;
canvas.height = 1;
const context = canvas.getContext('2d', { willReadFrequently: true });
const cache = new Map();

/**
 * Convertit une couleur CSS calculée en sRGB, en la peignant sur un canevas.
 * @param {string} color
 * @returns {number[]} rouge, vert, bleu (0 à 255) et opacité (0 à 1)
 */
const rgba = (color) => {
    if (!cache.has(color)) {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
        cache.set(color, [red, green, blue, alpha / 255]);
    }
    return cache.get(color);
};

/**
 * Pose une couleur, éventuellement translucide, sur un fond opaque.
 * @param {number[]} top
 * @param {number[]} bottom
 * @returns {number[]}
 */
const over = (top, bottom) => [0, 1, 2].map((i) => top[i] * top[3] + bottom[i] * (1 - top[3])).concat(1);

/**
 * Luminance relative d'une couleur opaque (WCAG 2).
 * @param {number[]} color
 * @returns {number}
 */
const luminance = (color) => {
    const [red, green, blue] = color.slice(0, 3).map((value) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/**
 * Mesure le contraste du texte d'un élément avec le fond réellement affiché derrière lui.
 * @param {Element} element
 * @returns {{ ratio: number, minimum: number } | null} `null` si le fond n'est pas mesurable
 */
const measure = (element) => {
    const view = element.ownerDocument.defaultView;
    const style = view.getComputedStyle(element);
    const layers = [];
    let opacity = 1;
    let opaque = false;
    for (let node = element; node; node = node.parentElement) {
        const nodeStyle = view.getComputedStyle(node);
        opacity *= Number(nodeStyle.opacity);
        if (opaque) {
            continue;
        }
        if (nodeStyle.backgroundImage !== 'none') {
            return null;
        }
        const layer = rgba(nodeStyle.backgroundColor);
        if (layer[3] > 0) {
            layers.push(layer);
            opaque = layer[3] === 1;
        }
    }
    if (!opaque) {
        return null;
    }
    const background = layers.reduceRight((below, layer) => over(layer, below));
    const text = rgba(style.color);
    const foreground = over([text[0], text[1], text[2], text[3] * opacity], background);
    const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    const size = parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    return { ratio: (light + 0.05) / (dark + 0.05), minimum: large ? MINIMUM_LARGE : MINIMUM };
};

/**
 * Éléments affichés qui portent directement du texte.
 * @param {Document} doc
 * @returns {Element[]}
 */
const textElements = (doc) => {
    const view = doc.defaultView;
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const elements = new Set();
    while (walker.nextNode()) {
        const element = walker.currentNode.parentElement;
        if (walker.currentNode.data.trim() === '' || element.closest('script, style, noscript, template')) {
            continue;
        }
        if (element.getClientRects().length > 0 && view.getComputedStyle(element).visibility === 'visible') {
            elements.add(element);
        }
    }
    return [...elements];
};

/**
 * Description courte d'un élément, pour le retrouver dans la page.
 * @param {Element} element
 * @returns {string}
 */
const describe = (element) => {
    const classes = [...element.classList].map((name) => `.${name}`).join('');
    return `<${element.localName}${classes}> « ${element.textContent.trim().slice(0, 30)} »`;
};

/**
 * Ajoute un texte de couleurs connues à la page chargée, et le mesure.
 * @param {Document} doc
 * @param {Record<string, string>} outer style du conteneur
 * @param {Record<string, string>} inner style du texte
 * @returns {{ ratio: number, minimum: number } | null}
 */
const sample = (doc, outer, inner) => {
    const box = doc.createElement('div');
    const text = doc.createElement('p');
    Object.assign(box.style, outer);
    Object.assign(text.style, inner);
    text.textContent = 'Texte étalon';
    box.append(text);
    doc.body.append(box);
    const result = measure(text);
    box.remove();
    return result;
};

await run(async () => {
    // --- La mesure elle-même, sur des couleurs dont le contraste est connu ---
    const round = (result) => Math.round(result.ratio * 100) / 100;
    const reference = await open('index.html');
    const white = { backgroundColor: '#fff' };
    const plain = { backgroundColor: 'transparent', fontSize: '16px', fontWeight: '400' };
    equal('étalon : noir sur blanc', round(sample(reference, white, { ...plain, color: '#000' })), 21);
    equal('étalon : gris suffisant', round(sample(reference, white, { ...plain, color: '#767676' })), 4.54);
    equal('étalon : gris insuffisant', round(sample(reference, white, { ...plain, color: '#777' })), 4.48);
    // Le canevas code l'opacité sur 8 bits : 0,5 devient 128/255, d'où 4 et non 3,98.
    equal('étalon : texte translucide', round(sample(reference, white, { ...plain, color: 'rgb(0 0 0 / 0.5)' })), 4);
    equal('étalon : élément translucide', round(sample(reference, white, { ...plain, color: '#000', opacity: '0.5' })), 3.98);
    equal('étalon : couleurs oklch', round(sample(reference, { backgroundColor: 'oklch(0 0 0)' }, { ...plain, color: 'oklch(1 0 0)' })), 21);
    equal('étalon : fond translucide sur fond opaque', round(sample(
        reference,
        { backgroundColor: '#000' },
        { ...plain, color: '#fff', backgroundColor: 'rgb(255 255 255 / 0.5)' },
    )), 3.95);
    equal('étalon : seuil du texte courant', sample(reference, white, { ...plain, color: '#000' }).minimum, 4.5);
    equal('étalon : seuil du grand texte', sample(reference, white, { ...plain, color: '#000', fontSize: '24px' }).minimum, 3);
    equal('étalon : seuil du texte gras moyen', sample(reference, white, { ...plain, color: '#000', fontSize: '19px', fontWeight: '700' }).minimum, 3);
    equal('étalon : fond en image non mesurable', sample(reference, { backgroundImage: 'linear-gradient(#000, #fff)' }, plain), null);

    // --- Toutes les pages du plan du site et les pages système, sous les deux thèmes ---
    const sitemap = new DOMParser().parseFromString(await (await fetch('/sitemap.xml')).text(), 'application/xml');
    const listed = [...sitemap.querySelectorAll('loc')].map((loc) => new URL(loc.textContent).pathname.slice(1) || 'index.html');
    equal('plan du site lu', listed.length > 0, true);
    try {
        for (const theme of THEMES) {
            // Le thème est choisi comme le ferait un visiteur : la page se charge directement avec.
            localStorage.setItem('theme', theme);
            for (const page of [...listed, ...SYSTEM_PAGES]) {
                const doc = await open(page);
                equal(`${page} (${theme}) : thème appliqué`, doc.documentElement.dataset.theme, theme);
                const elements = textElements(doc);
                equal(`${page} (${theme}) : du texte à mesurer`, elements.length > 0, true);
                for (const element of elements) {
                    const result = measure(element);
                    const label = `${page} (${theme}) ${describe(element)}`;
                    if (result === null) {
                        equal(`${label} : fond mesurable`, false, true);
                    } else {
                        equal(`${label} : contraste ${result.ratio.toFixed(2)} pour un minimum de ${result.minimum}`, result.ratio >= result.minimum, true);
                    }
                }
            }
        }
    } finally {
        localStorage.removeItem('theme');
    }
});
