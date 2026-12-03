/**
 * Sélecteur de thème : système, clair ou sombre.
 *
 * Amélioration progressive : le sélecteur est masqué dans le HTML et révélé ici, puisqu'il ne
 * sert à rien sans JavaScript. L'application du thème est faite par js/theme-init.js.
 * @module theme
 */

const STORAGE_KEY = 'theme';

/**
 * Choix en vigueur, lu sur la page.
 * @returns {string} « system », « light » ou « dark »
 */
const current = () => document.documentElement.getAttribute('data-theme') ?? 'system';

/**
 * Mémorise le choix ; « system » efface la préférence au lieu de l'enregistrer.
 * @param {string} choice
 * @returns {void}
 */
const remember = (choice) => {
    try {
        if (choice === 'system') {
            localStorage.removeItem(STORAGE_KEY);
        } else {
            localStorage.setItem(STORAGE_KEY, choice);
        }
    } catch {
        // Stockage refusé : le choix vaut pour la page en cours seulement.
    }
};

/**
 * Coche l'option correspondant au choix en vigueur.
 * @param {HTMLElement} control
 * @returns {void}
 */
const sync = (control) => {
    for (const input of control.querySelectorAll('input[type="radio"]')) {
        input.checked = input.value === current();
    }
};

for (const control of document.querySelectorAll('[data-theme-choice]')) {
    sync(control);
    control.addEventListener('change', (event) => {
        const choice = event.target.value;
        remember(choice);
        document.dispatchEvent(new CustomEvent('themechange', { detail: choice }));
    });
    // Choix fait dans un autre onglet : theme-init.js a déjà mis la page à jour.
    window.addEventListener('storage', () => sync(control));
    control.hidden = false;
}
