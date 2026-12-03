/**
 * Outils communs aux bancs d'essai : charger une page du site dans le cadre, comparer,
 * publier le verdict dans le <title> (PASS ou FAIL) et le détail dans #log.
 * @module lib
 */

const params = new URLSearchParams(location.search);

/** Thème du système que tests/e2e.sh dit émuler : « light » ou « dark ». */
export const scheme = params.get('scheme');
/** Serveur utilisé : « aurora » ou « apache ». */
export const server = params.get('server');
/** Cadre où les pages du site sont chargées. */
export const frame = document.getElementById('frame');

const failures = [];
let checks = 0;

/**
 * Chromium rend le DOM à l'événement `load` du banc d'essai. Tant que le verdict n'est pas
 * rendu, une image reste en cours de chargement, ce qui retient cet événement : le banc
 * tourne ainsi en temps réel, sans dépendre du temps virtuel du navigateur.
 */
const HOLD_LIMIT = 50000;
let holds = 0;
let finished = false;
const hold = () => {
    if (finished || holds >= HOLD_LIMIT) {
        return;
    }
    holds += 1;
    const image = new Image();
    image.addEventListener('load', hold);
    image.addEventListener('error', hold);
    image.hidden = true;
    image.alt = '';
    document.body.append(image);
    image.src = `/__e2e__/attente-${holds}`;
};
hold();

/**
 * Charge une page du site dans le cadre.
 * @param {string} path chemin depuis la racine du site
 * @returns {Promise<Document>} le document, une fois chargé
 */
export const open = (path) => new Promise((resolve) => {
    frame.removeAttribute('srcdoc');
    frame.addEventListener('load', () => resolve(frame.contentDocument), { once: true });
    frame.src = `/${path}?t=${checks}-${Math.random()}`;
});

/**
 * Charge un document HTML donné sous forme de texte.
 * @param {string} html
 * @returns {Promise<Document>}
 */
export const openSource = (html) => new Promise((resolve) => {
    frame.addEventListener('load', () => resolve(frame.contentDocument), { once: true });
    frame.srcdoc = html;
});

/**
 * Compare une valeur obtenue à la valeur attendue.
 * @param {string} label
 * @param {unknown} actual
 * @param {unknown} expected
 * @returns {void}
 */
export const equal = (label, actual, expected) => {
    checks += 1;
    if (actual !== expected) {
        failures.push(`${label} : attendu ${JSON.stringify(expected)}, obtenu ${JSON.stringify(actual)}`);
    }
};

/**
 * Vrai si le fond de la page est sombre.
 * @param {Document} doc
 * @returns {boolean}
 */
export const isDark = (doc) => {
    const view = doc.defaultView;
    for (const element of [doc.body, doc.documentElement]) {
        const color = view.getComputedStyle(element).backgroundColor;
        const numbers = (color.match(/[\d.]+/g) ?? []).map(Number);
        const transparent = numbers.length === 4 && numbers[3] === 0;
        if (transparent || numbers.length < 3) {
            continue;
        }
        // oklch() et oklab() : la clarté est le premier nombre, entre 0 et 1.
        if (color.startsWith('okl')) {
            return numbers[0] < 0.5;
        }
        const scale = color.startsWith('color(') ? 1 : 255;
        return (numbers[0] + numbers[1] + numbers[2]) / (3 * scale) < 0.5;
    }
    throw new Error('couleur de fond illisible');
};

/**
 * Exécute un banc d'essai et publie son verdict.
 * @param {() => Promise<void>} bench
 * @returns {Promise<void>}
 */
export const run = async (bench) => {
    try {
        await bench();
    } catch (error) {
        failures.push(`exception : ${error.message}`);
    }
    document.getElementById('log').textContent = failures.length
        ? failures.join('\n')
        : `${checks} vérifications réussies`;
    document.title = failures.length ? 'FAIL' : 'PASS';
    finished = true;
};
