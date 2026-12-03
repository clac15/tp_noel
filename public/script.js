async function chargerTableauDeBord() {
    // Demander les données à notre route Express
    const reponse = await fetch("/api/tableau-de-bord");

    // Convertir la réponse JSON en objet JavaScript
    const donnees = await reponse.json();

    // Afficher dans la page le nombre de souhaits retourné par MongoDB
    document.getElementById("total-souhaits").textContent = donnees.totalSouhaits;
    document.getElementById("quantite-collectee").textContent = donnees.quantiteCollectee;
    }

async function chargerProduits() {
    const reponse = await fetch("/api/besoins/produits");
    const produits = await reponse.json();

    const liste = document.getElementById("liste-produits");
    liste.innerHTML = "";

    for (const p of produits) {
        const li = document.createElement("li");
        li.textContent = `${p.produit} (${p.total})`;
        liste.appendChild(li);
    }
}

async function chargerCategories() {
    const reponse = await fetch("/api/besoins/categories");
    const categories = await reponse.json();

    const liste = document.getElementById("liste-categories");
    liste.innerHTML = "";

    for (const c of categories) {
        const li = document.createElement("li");
        li.textContent = `${c.categorie} (${c.total})`;
        liste.appendChild(li);
        document.getElementById("select-categorie").appendChild(new Option(c.categorie, c.categorie));
        document.getElementById("filtre-categorie").appendChild(new Option(c.categorie, c.categorie));
    }
}

async function enregistrerDon(evenement) {
    evenement.preventDefault();

    const formulaire = evenement.target;
    const donnees = Object.fromEntries(new FormData(formulaire));

    const reponse = await fetch("/api/dons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(donnees)
    });
    const resultat = await reponse.json();

    if (!reponse.ok) {
        document.getElementById("message").textContent = "Erreur : " + resultat.erreur;
        return;
    }

    document.getElementById("message").textContent = "Don enregistré, merci !";
    formulaire.reset();
    await chargerTableauDeBord();
    await chargerDons();
}

async function chargerDons() {
    const categorie = document.getElementById("filtre-categorie").value;
    const url = categorie
        ? "/api/dons?categorie=" + encodeURIComponent(categorie)
        : "/api/dons";

    const reponse = await fetch(url);
    const dons = await reponse.json();

    const tbody = document.getElementById("liste-dons");
    tbody.innerHTML = "";

    for (const don of dons) {
        const ligne = document.createElement("tr");
        const valeurs = [
            don.donneur,
            don.produit,
            don.categorie,
            don.quantite,
            new Date(don.dateReception).toLocaleString("fr-FR")
        ];

        for (const valeur of valeurs) {
            const td = document.createElement("td");
            td.textContent = valeur;
            ligne.appendChild(td);
        }

        const actions = document.createElement("td");

        const boutonModifier = document.createElement("button");
        boutonModifier.textContent = "Modifier";
        boutonModifier.addEventListener("click", () => modifierDon(don));

        const boutonSupprimer = document.createElement("button");
        boutonSupprimer.textContent = "Supprimer";
        boutonSupprimer.addEventListener("click", () => supprimerDon(don));

        actions.append(boutonModifier, boutonSupprimer);
        ligne.appendChild(actions);
        tbody.appendChild(ligne);
    }

    async function modifierDon(don) {
        const donneur = prompt("Donneur :", don.donneur);
        if (donneur === null) return;
        const quantite = prompt("Quantité :", don.quantite);
        if (quantite === null) return;

        const reponse = await fetch("/api/dons/" + don._id, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ donneur, quantite })
        });
        const resultat = await reponse.json();

        if (!reponse.ok) {
            document.getElementById("message").textContent = "Erreur : " + resultat.erreur;
            return;
        }
        document.getElementById("message").textContent = "Don modifié.";
        await chargerTableauDeBord();
        await chargerDons();
    }

    async function supprimerDon(don) {
        if (!confirm("Supprimer le don « " + don.produit + " » ?")) return;

        const reponse = await fetch("/api/dons/" + don._id, { method: "DELETE" });
        const resultat = await reponse.json();

        if (!reponse.ok) {
            document.getElementById("message").textContent = "Erreur : " + resultat.erreur;
            return;
        }
        document.getElementById("message").textContent = "Don supprimé.";
        await chargerTableauDeBord();
        await chargerDons();
    }
}

document.getElementById("formulaire-don").addEventListener("submit", enregistrerDon);
document.getElementById("filtre-categorie").addEventListener("change", chargerDons);

chargerDons();

chargerTableauDeBord(); // Charger les données à l'ouverture de la page

chargerProduits();
chargerCategories();