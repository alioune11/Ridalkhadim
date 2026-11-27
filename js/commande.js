const livresParDefaut = [
    { id: 1, titre: "TOUBA — Destin d’une ville monde", categorie: "Culture", prix: 5000, description: "L’histoire, l’identité et l’influence culturelle de Touba.", image: "images/daam.jpg" },
    { id: 2, titre: "Laylatul Qadr", categorie: "Religion", prix: 3500, description: "Une lecture sur cette nuit bénie et ses enseignements.", image: "images/mai.jpg" },
    { id: 3, titre: "Massaaliq al-Inan", categorie: "Religion", prix: 4500, description: "Des repères spirituels pour guider la conduite personnelle.", image: "images/masaalik.jpg" },
    { id: 4, titre: "Le modèle Mouride", categorie: "Religion", prix: 4000, description: "Le projet de société inspiré du modèle de Khadim Rassoul.", image: "images/modeles.jpg" },
    { id: 5, titre: "Paroles", categorie: "Culture", prix: 3000, description: "Éléments de réflexion issus du patrimoine intellectuel.", image: "images/paroles.jpg" },
    { id: 6, titre: "Le Viatique de la jeunesse", categorie: "Éducation", prix: 5500, description: "Une introduction aux valeurs utiles à la jeunesse.", image: "images/viatiques.jpg" }
];

const livres = JSON.parse(localStorage.getItem("ridaKhadimLivres") || "null") || livresParDefaut;
const panier = JSON.parse(localStorage.getItem("ridaKhadimPanier") || "[]");

function formatPrix(prix) {
    return new Intl.NumberFormat("fr-FR").format(prix) + " FCFA";
}

function afficherResume() {
    const resume = document.getElementById("resume-panier");
    let total = 0;

    if (!panier.length) {
        resume.innerHTML = '<p>Votre panier est vide.</p>';
    } else {
        resume.innerHTML = panier.map(ligne => {
            const livre = livres.find(item => item.id === ligne.id);
            if (!livre) return "";
            const montant = livre.prix * ligne.quantite;
            total += montant;
            return `<div class="resume-ligne"><span>${livre.titre} × ${ligne.quantite}</span><strong>${formatPrix(montant)}</strong></div>`;
        }).join("");
    }

    document.getElementById("total-direct").textContent = formatPrix(total);
}

document.getElementById("form-commande").addEventListener("submit", evenement => {
    evenement.preventDefault();

    if (!panier.length) {
        alert("Votre panier est vide.");
        return;
    }

    const donnees = new FormData(evenement.currentTarget);
    let total = 0;
    const articles = panier.map(ligne => {
        const livre = livres.find(item => item.id === ligne.id);
        if (!livre) return null;
        total += livre.prix * ligne.quantite;
        return { titre: livre.titre, prix: livre.prix, quantite: ligne.quantite };
    }).filter(Boolean);

    const commande = {
        id: "RK-" + Date.now().toString().slice(-8),
        client: `${donnees.get("prenom")} ${donnees.get("nom")}`,
        telephone: donnees.get("telephone"),
        adresse: donnees.get("adresse"),
        ville: donnees.get("ville"),
        note: donnees.get("note"),
        articles,
        total,
        statut: "Nouvelle",
        date: new Date().toLocaleString("fr-FR")
    };

    const commandes = JSON.parse(localStorage.getItem("ridaKhadimCommandes") || "[]");
    commandes.unshift(commande);
    localStorage.setItem("ridaKhadimCommandes", JSON.stringify(commandes));
    localStorage.removeItem("ridaKhadimPanier");

    evenement.currentTarget.reset();
    document.querySelector(".commande-formulaire").innerHTML = `
        <span class="surtitre sombre">Commande confirmée</span>
        <h1>Merci pour votre commande</h1>
        <p>Votre référence est <strong>${commande.id}</strong>.</p>
        <p>Notre équipe pourra vous contacter au ${commande.telephone}.</p>
        <a href="index.html" class="bouton" style="margin-top:20px">Retour à la boutique</a>
    `;
    document.getElementById("resume-panier").innerHTML = "";
    document.getElementById("total-direct").textContent = "0 FCFA";
});

afficherResume();
