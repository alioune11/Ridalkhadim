const livres = JSON.parse(localStorage.getItem("ridaKhadimLivres") || "null") || [
    { id: 1, titre: "TOUBA — Destin d’une ville monde", categorie: "Culture", prix: 5000, description: "L’histoire, l’identité et l’influence culturelle de Touba.", image: "images/daam.jpg" },
    { id: 2, titre: "Laylatul Qadr", categorie: "Religion", prix: 3500, description: "Une lecture sur cette nuit bénie et ses enseignements.", image: "images/mai.jpg" },
    { id: 3, titre: "Massaaliq al-Inan", categorie: "Religion", prix: 4500, description: "Des repères spirituels pour guider la conduite personnelle.", image: "images/masaalik.jpg" },
    { id: 4, titre: "Le modèle Mouride", categorie: "Religion", prix: 4000, description: "Le projet de société inspiré du modèle de Khadim Rassoul.", image: "images/modeles.jpg" },
    { id: 5, titre: "Paroles", categorie: "Culture", prix: 3000, description: "Éléments de réflexion issus du patrimoine intellectuel.", image: "images/paroles.jpg" },
    { id: 6, titre: "Le Viatique de la jeunesse", categorie: "Éducation", prix: 5500, description: "Une introduction aux valeurs utiles à la jeunesse.", image: "images/viatiques.jpg" }
];

let categorieActive = "Tous";
let rechercheActive = "";
let panier = JSON.parse(localStorage.getItem("ridaKhadimPanier") || "[]");

const filtres = document.getElementById("filtres");
const grille = document.getElementById("grille-livres");
const formRecherche = document.getElementById("form-recherche");
const champRecherche = document.getElementById("recherche");
const panneau = document.getElementById("panier-panneau");
const fond = document.getElementById("panier-fond");
const compteurResultats = document.getElementById("compteur-resultats");
const boutonEffacerRecherche = document.getElementById("effacer-recherche");

function formatPrix(prix) {
    return new Intl.NumberFormat("fr-FR").format(prix) + " FCFA";
}

function afficherFiltres() {
    const categories = ["Tous", ...new Set(livres.map(livre => livre.categorie))];
    filtres.innerHTML = categories.map(categorie => `
        <button type="button" class="filtre ${categorie === categorieActive ? "actif" : ""}" data-categorie="${categorie}" aria-pressed="${categorie === categorieActive}">
            ${categorie}
        </button>
    `).join("");

    filtres.querySelectorAll(".filtre").forEach(bouton => {
        bouton.addEventListener("click", () => {
            categorieActive = bouton.dataset.categorie;
            afficherFiltres();
            afficherLivres();
        });
    });
}

function afficherLivres() {
    const terme = normaliserTexte(rechercheActive).trim();
    const livresFiltres = livres.filter(livre => {
        const correspondCategorie = categorieActive === "Tous" || livre.categorie === categorieActive;
        const titre = normaliserTexte(livre.titre);
        const categorie = normaliserTexte(livre.categorie);
        const description = normaliserTexte(livre.description);
        const correspondRecherche = !terme
            || titre.startsWith(terme)
            || titre.includes(terme)
            || categorie.includes(terme)
            || description.includes(terme);
        return correspondCategorie && correspondRecherche;
    });

    compteurResultats.textContent = `${livresFiltres.length} ouvrage${livresFiltres.length === 1 ? "" : "s"}`;
    boutonEffacerRecherche.hidden = !champRecherche.value;

    if (!livresFiltres.length) {
        grille.innerHTML = `
            <div class="aucun-resultat">
                <p>Aucun ouvrage ne correspond à votre recherche.</p>
                <button type="button" class="reinitialiser-recherche">Réinitialiser les filtres</button>
            </div>
        `;
        grille.querySelector(".reinitialiser-recherche").addEventListener("click", reinitialiserFiltres);
        return;
    }

    grille.innerHTML = livresFiltres.map(livre => `
        <article class="carte-livre">
            <img src="${livre.image}" alt="Couverture de ${livre.titre}" loading="lazy">
            <div class="carte-infos">
                <span class="carte-categorie">${livre.categorie}</span>
                <h3 class="carte-titre">${livre.titre}</h3>
                <p class="carte-description">${livre.description}</p>
                <p class="carte-prix">${formatPrix(livre.prix)}</p>
                <button type="button" class="bouton ajouter-panier" data-id="${livre.id}">Ajouter au panier</button>
            </div>
        </article>
    `).join("");

    document.querySelectorAll(".ajouter-panier").forEach(bouton => {
        bouton.addEventListener("click", () => ajouterAuPanier(Number(bouton.dataset.id)));
    });
}

function ajouterAuPanier(id) {
    const article = panier.find(ligne => ligne.id === id);
    if (article) article.quantite += 1;
    else panier.push({ id, quantite: 1 });
    sauvegarderPanier();
    ouvrirPanier();
}

function changerQuantite(id, changement) {
    const article = panier.find(ligne => ligne.id === id);
    if (!article) return;
    article.quantite += changement;
    if (article.quantite <= 0) panier = panier.filter(ligne => ligne.id !== id);
    sauvegarderPanier();
}

function sauvegarderPanier() {
    localStorage.setItem("ridaKhadimPanier", JSON.stringify(panier));
    afficherPanier();
}

function afficherPanier() {
    const liste = document.getElementById("panier-liste");
    let total = 0;
    let nombre = 0;

    if (!panier.length) {
        liste.innerHTML = '<p class="panier-vide">Votre panier est vide.</p>';
    } else {
        liste.innerHTML = panier.map(ligne => {
            const livre = livres.find(item => item.id === ligne.id);
            if (!livre) return "";
            total += livre.prix * ligne.quantite;
            nombre += ligne.quantite;
            return `
                <div class="panier-article">
                    <div>
                        <p class="panier-article-titre">${livre.titre}</p>
                        <p class="panier-article-prix">${formatPrix(livre.prix)}</p>
                    </div>
                    <div class="quantite">
                        <button type="button" data-action="moins" data-id="${livre.id}" aria-label="Diminuer">−</button>
                        <span>${ligne.quantite}</span>
                        <button type="button" data-action="plus" data-id="${livre.id}" aria-label="Augmenter">+</button>
                        <button type="button" class="supprimer" data-action="supprimer" data-id="${livre.id}" aria-label="Supprimer">×</button>
                    </div>
                </div>
            `;
        }).join("");
    }

    document.getElementById("total-panier").textContent = formatPrix(total);
    document.getElementById("total-commande").textContent = formatPrix(total);
    document.getElementById("nombre-panier").textContent = nombre;

    liste.querySelectorAll("button").forEach(bouton => {
        bouton.addEventListener("click", () => {
            const id = Number(bouton.dataset.id);
            if (bouton.dataset.action === "plus") changerQuantite(id, 1);
            if (bouton.dataset.action === "moins") changerQuantite(id, -1);
            if (bouton.dataset.action === "supprimer") {
                panier = panier.filter(ligne => ligne.id !== id);
                sauvegarderPanier();
            }
        });
    });
}

function ouvrirPanier() {
    panneau.classList.add("ouvert");
    fond.classList.add("ouvert");
    panneau.setAttribute("aria-hidden", "false");
}

function fermerPanier() {
    panneau.classList.remove("ouvert");
    fond.classList.remove("ouvert");
    panneau.setAttribute("aria-hidden", "true");
}

function normaliserTexte(texte) {
    return texte
        .toLocaleLowerCase("fr")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function reinitialiserFiltres() {
    categorieActive = "Tous";
    rechercheActive = "";
    champRecherche.value = "";
    afficherFiltres();
    afficherLivres();
}

formRecherche.addEventListener("submit", evenement => {
    evenement.preventDefault();
    rechercheActive = champRecherche.value;
    afficherLivres();
    document.getElementById("catalogue").scrollIntoView({ behavior: "smooth" });
});

champRecherche.addEventListener("input", () => {
    rechercheActive = champRecherche.value;
    afficherLivres();
});

document.getElementById("ouvrir-panier").addEventListener("click", ouvrirPanier);
document.getElementById("fermer-panier").addEventListener("click", fermerPanier);
fond.addEventListener("click", fermerPanier);
document.addEventListener("keydown", evenement => {
    if (evenement.key === "Escape") fermerPanier();
});

document.getElementById("commander").addEventListener("click", () => {
    if (!panier.length) {
        alert("Votre panier est vide.");
        return;
    }
    const lignes = panier.map(ligne => {
        const livre = livres.find(item => item.id === ligne.id);
        return `• ${livre.titre} × ${ligne.quantite} — ${formatPrix(livre.prix * ligne.quantite)}`;
    });
    const total = panier.reduce((somme, ligne) => {
        const livre = livres.find(item => item.id === ligne.id);
        return somme + livre.prix * ligne.quantite;
    }, 0);
    const message = `Bonjour Rida Khadim, je souhaite commander :\n\n${lignes.join("\n")}\n\nTotal : ${formatPrix(total)}`;
    window.open(`https://wa.me/221776222250?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

document.getElementById("annee").textContent = new Date().getFullYear();
afficherFiltres();
afficherLivres();
afficherPanier();

boutonEffacerRecherche.addEventListener("click", () => {
    champRecherche.value = "";
    rechercheActive = "";
    champRecherche.focus();
    afficherLivres();
});
