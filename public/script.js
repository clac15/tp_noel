async function chargerTableauDeBord() {
    // Demander les données à notre route Express
    const reponse = await fetch("/api/tableau-de-bord");

    // Convertir la réponse JSON en objet JavaScript
    const donnees = await reponse.json();
    
    // Afficher dans la page le nombre de souhaits retourné par MongoDB
    document.getElementById("total-souhaits").textContent =
donnees.totalSouhaits;
}
chargerTableauDeBord(); // Charger les données à l'ouverture de la page