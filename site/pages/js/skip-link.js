/**
 * Lien d'évitement des pages servies à n'importe quelle adresse (404).
 *
 * Ces pages contiennent <base href>, si bien qu'un lien « #contenu » quitterait l'adresse
 * demandée. Ici, le lien déplace le focus sans naviguer ; sans JavaScript, il reste un lien
 * ordinaire vers le contenu de la page d'erreur.
 * @module skip-link
 */

for (const link of document.querySelectorAll('a.skip-link')) {
    link.addEventListener('click', (event) => {
        const target = document.getElementById(new URL(link.href).hash.slice(1));
        if (target) {
            event.preventDefault();
            target.focus();
            target.scrollIntoView();
        }
    });
}
