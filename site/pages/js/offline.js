/**
 * Enregistre le service worker qui sert la page hors-ligne quand le réseau manque.
 * Amélioration progressive : sans lui, le site fonctionne à l'identique tant qu'il y a du réseau.
 * @module offline
 */

if ('serviceWorker' in navigator) {
    // sw.js est à la racine du site : sa portée couvre toutes les pages.
    navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {
        // Enregistrement refusé (navigation privée, réglage du navigateur) : rien à réparer,
        // seule la page hors-ligne manquera.
    });
}
