/**
 * Applique le thème choisi avant le premier affichage : pas de flash au chargement.
 *
 * Script classique et bloquant, chargé dans <head> ; il reste minuscule pour cette raison.
 * Le choix est lu dans localStorage (clé « theme », valeurs « light » ou « dark ») ;
 * sans valeur, le thème suit le réglage du système.
 */
(() => {
    const STORAGE_KEY = 'theme';
    const FORCED = ['light', 'dark'];

    /**
     * Choix enregistré.
     * @returns {'system' | 'light' | 'dark'}
     */
    const stored = () => {
        try {
            const value = localStorage.getItem(STORAGE_KEY);
            return FORCED.includes(value) ? value : 'system';
        } catch {
            // Stockage refusé par le navigateur : on suit le système.
            return 'system';
        }
    };

    /**
     * Applique un choix à la page et aux couleurs de la barre du navigateur.
     * @param {'system' | 'light' | 'dark'} choice
     * @returns {void}
     */
    const apply = (choice) => {
        const root = document.documentElement;
        if (FORCED.includes(choice)) {
            root.setAttribute('data-theme', choice);
        } else {
            root.removeAttribute('data-theme');
        }
        for (const meta of document.querySelectorAll('meta[name="theme-color"][data-scheme]')) {
            const scheme = meta.dataset.scheme;
            if (FORCED.includes(choice)) {
                meta.media = scheme === choice ? 'all' : 'not all';
            } else {
                meta.media = `(prefers-color-scheme: ${scheme})`;
            }
        }
    };

    apply(stored());

    // Le sélecteur (js/theme.js) annonce un nouveau choix par cet événement.
    document.addEventListener('themechange', (event) => apply(event.detail));
    // Choix fait dans un autre onglet.
    window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY || event.key === null) {
            apply(stored());
        }
    });
})();
