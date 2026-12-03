// Sonde insérée par theme.js juste après js/theme-init.js : elle note l'état de la page à
// cet instant précis de l'analyse du HTML, avant que <body> existe, donc avant tout affichage.
window.probe = {
    theme: document.documentElement.getAttribute('data-theme'),
    bodyExists: document.body !== null,
};
