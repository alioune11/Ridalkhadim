const livresParDefaut = [
    { id: 1, titre: "TOUBA — Destin d’une ville monde", categorie: "Culture", prix: 5000, description: "L’histoire, l’identité et l’influence culturelle de Touba.", image: "images/daam.jpg" },
    { id: 2, titre: "Laylatul Qadr", categorie: "Religion", prix: 3500, description: "Une lecture sur cette nuit bénie et ses enseignements.", image: "images/mai.jpg" },
    { id: 3, titre: "Massaaliq al-Inan", categorie: "Religion", prix: 4500, description: "Des repères spirituels pour guider la conduite personnelle.", image: "images/masaalik.jpg" },
    { id: 4, titre: "Le modèle Mouride", categorie: "Religion", prix: 4000, description: "Le projet de société inspiré du modèle de Khadim Rassoul.", image: "images/modeles.jpg" },
    { id: 5, titre: "Paroles", categorie: "Culture", prix: 3000, description: "Éléments de réflexion issus du patrimoine intellectuel.", image: "images/paroles.jpg" },
    { id: 6, titre: "Le Viatique de la jeunesse", categorie: "Éducation", prix: 5500, description: "Une introduction aux valeurs utiles à la jeunesse.", image: "images/viatiques.jpg" }
];

let livres = JSON.parse(localStorage.getItem("ridaKhadimLivres") || "null") || livresParDefaut;

function formatPrix(prix) {
    return new Intl.NumberFormat("fr-FR").format(prix) + " FCFA";
}

function sauvegarderLivres() {
    localStorage.setItem("ridaKhadimLivres", JSON.stringify(livres));
}

function afficherLivres() {
    document.getElementById("liste-livres-admin").innerHTML = livres.map(livre => `
        <tr>
            <td><img class="table-admin-image" src="${livre.image}" alt="${livre.titre}"></td>
            <td>${livre.titre}</td>
            <td>${livre.categorie}</td>
            <td>${formatPrix(livre.prix)}</td>
            <td>
                <button type="button" class="action-admin editer" data-action="editer" data-id="${livre.id}">Modifier</button>
                <button type="button" class="action-admin supprimer" data-action="supprimer" data-id="${livre.id}">Supprimer</button>
            </td>
        </tr>
    `).join("");

    document.querySelectorAll(".action-admin").forEach(bouton => {
        bouton.addEventListener("click", () => {
            const id = Number(bouton.dataset.id);
            if (bouton.dataset.action === "editer") chargerLivre(id);
            if (bouton.dataset.action === "supprimer" && confirm("Supprimer définitivement ce livre ?")) {
                livres = livres.filter(livre => livre.id !== id);
                sauvegarderLivres();
                afficherLivres();
            }
        });
    });
}

function chargerLivre(id) {
    const livre = livres.find(item => item.id === id);
    if (!livre) return;
    document.getElementById("livre-id").value = livre.id;
    document.getElementById("livre-titre").value = livre.titre;
    document.getElementById("livre-categorie").value = livre.categorie;
    document.getElementById("livre-prix").value = livre.prix;
    document.getElementById("livre-description").value = livre.description;
    document.getElementById("livre-image").value = livre.image;
    document.getElementById("bouton-livre").textContent = "Enregistrer les modifications";
    document.getElementById("annuler-livre").hidden = false;
}

document.getElementById("form-livre").addEventListener("submit", evenement => {
    evenement.preventDefault();
    const idExistant = document.getElementById("livre-id").value;
    const livre = {
        id: idExistant ? Number(idExistant) : Date.now(),
        titre: document.getElementById("livre-titre").value.trim(),
        categorie: document.getElementById("livre-categorie").value.trim(),
        prix: Number(document.getElementById("livre-prix").value),
        description: document.getElementById("livre-description").value.trim(),
        image: document.getElementById("livre-image").value.trim()
    };

    if (idExistant) livres = livres.map(item => item.id === livre.id ? livre : item);
    else livres.push(livre);

    sauvegarderLivres();
    evenement.currentTarget.reset();
    reinitialiserFormulaire();
    afficherLivres();
});

function reinitialiserFormulaire() {
    document.getElementById("livre-id").value = "";
    document.getElementById("bouton-livre").textContent = "Ajouter le livre";
    document.getElementById("annuler-livre").hidden = true;
}

document.getElementById("annuler-livre").addEventListener("click", reinitialiserFormulaire);

document.querySelectorAll(".admin-nav").forEach(bouton => {
    bouton.addEventListener("click", () => {
        document.querySelectorAll(".admin-nav").forEach(item => item.classList.remove("actif"));
        bouton.classList.add("actif");
        const afficherCommandes = bouton.dataset.page === "commandes";
        document.getElementById("section-livres").hidden = afficherCommandes;
        document.getElementById("section-commandes").hidden = !afficherCommandes;
        document.getElementById("titre-admin").textContent = afficherCommandes ? "Gestion des commandes" : "Gestion des livres";
        if (afficherCommandes) afficherCommandesAdmin();
    });
});

function afficherCommandesAdmin() {
    const commandes = JSON.parse(localStorage.getItem("ridaKhadimCommandes") || "[]");
    document.getElementById("liste-commandes-admin").innerHTML = commandes.length ? commandes.map(commande => `
        <tr>
            <td>${commande.id}</td>
            <td>${commande.client}<br><small>${commande.ville}</small></td>
            <td>${commande.telephone}</td>
            <td>${formatPrix(commande.total)}</td>
            <td><select class="statut" data-id="${commande.id}"><option ${commande.statut === "Nouvelle" ? "selected" : ""}>Nouvelle</option><option ${commande.statut === "Confirmée" ? "selected" : ""}>Confirmée</option><option ${commande.statut === "Livrée" ? "selected" : ""}>Livrée</option><option ${commande.statut === "Annulée" ? "selected" : ""}>Annulée</option></select></td>
            <td>${commande.date}</td>
        </tr>
    `).join("") : '<tr><td colspan="6">Aucune commande pour le moment.</td></tr>';

    document.querySelectorAll(".statut").forEach(select => {
        select.addEventListener("change", () => {
            const miseAJour = commandes.map(commande => commande.id === select.dataset.id ? { ...commande, statut: select.value } : commande);
            localStorage.setItem("ridaKhadimCommandes", JSON.stringify(miseAJour));
        });
    });
}

afficherLivres();
