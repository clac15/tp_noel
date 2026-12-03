
const path = require("path");

const { MongoClient, ObjectId } = require("mongodb");
const client = new MongoClient("mongodb://localhost:27017");

const express = require("express");
const app = express();

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

app.get("/api/test", (req, res) => {
res.json({ message: "Serveur disponible" });
});


async function demarrer() {
    await client.connect();
    console.log("MongoDB connecté");

        const db = client.db("noel_solidaire");
        const lettres = db.collection("lettres");
        const dons = db.collection("dons");

    app.get("/api/lettres/nombre", async (req, res) => {
        const nombre = await lettres.countDocuments();
        res.json({ nombre });
    });

    app.get("/api/tableau-de-bord", async (req, res) => {
        const resultats = await lettres.aggregate([
        { $unwind: "$souhaits" },
        { $count: "totalSouhaits" }
        ]).toArray();
            const totalSouhaits = resultats[0]?.totalSouhaits ?? 0;
            const totaux = await dons.aggregate([
                { $group: { _id: null, quantiteCollectee: { $sum: "$quantite" } } }
            ]).toArray();
            const quantiteCollectee = totaux[0]?.quantiteCollectee ?? 0;
            res.json({ totalSouhaits, quantiteCollectee });
    });

    app.get("/api/besoins/produits", async (req, res) => {
        const produits = await lettres.aggregate([
            { $unwind: "$souhaits" },
            { $group: { _id: "$souhaits.produit", total: { $sum: 1 } } },
            { $sort: { total: -1, _id: 1 } },
            { $limit: 10 },
            { $project: { _id: 0, produit: "$_id", total: 1 } }
        ]).toArray();
        res.json(produits);
    });

    app.get("/api/besoins/categories", async (req, res) => {
        const categories = await lettres.aggregate([
            { $unwind: "$souhaits" },
            { $group: { _id: "$souhaits.categorie", total: { $sum: 1 } } },
            { $sort: { total: -1, _id: 1 } },
            { $project: { _id: 0, categorie: "$_id", total: 1 } }
        ]).toArray();
        res.json(categories);
    });

    app.post("/api/dons", async (req, res) => {

        const donneur = String(req.body.donneur ?? "").trim();
        const produit = String(req.body.produit ?? "").trim();
        const categorie = String(req.body.categorie ?? "").trim();
        const quantite = Number(req.body.quantite);

        if (!donneur || !produit || !categorie) {
            return res.status(400).json({ erreur: "Donneur, produit et catégorie sont obligatoires" });
        }
        if (!Number.isInteger(quantite) || quantite < 1) {
            return res.status(400).json({ erreur: "La quantité doit être un nombre entier supérieur ou égal à 1" });
        }

        const don = { donneur, produit, categorie, quantite, dateReception: new Date() };
        const resultat = await dons.insertOne(don);

        res.status(201).json({ _id: resultat.insertedId, ...don });
    });

    app.get("/api/dons", async (req, res) => {
        const filtre = req.query.categorie
            ? { categorie: req.query.categorie }
            : {};
        const liste = await dons.find(filtre).sort({ dateReception: -1 }).toArray();
        res.json(liste);
    });

    app.patch("/api/dons/:id", async (req, res) => {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ erreur: "Identifiant invalide" });
        }

        const donneur = String(req.body.donneur ?? "").trim();
        const quantite = Number(req.body.quantite);
        if (!donneur || !Number.isInteger(quantite) || quantite < 1) {
            return res.status(400).json({ erreur: "Donneur obligatoire et quantité entière supérieure ou égale à 1" });
        }

        const resultat = await dons.updateOne(
            { _id: new ObjectId(id) },
            { $set: { donneur, quantite } }
        );
        if (resultat.matchedCount === 0) {
            return res.status(404).json({ erreur: "Don introuvable" });
        }
        res.json({ modifie: true });
    });

    app.delete("/api/dons/:id", async (req, res) => {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ erreur: "Identifiant invalide" });
        }

        const resultat = await dons.deleteOne({ _id: new ObjectId(id) });
        if (resultat.deletedCount === 0) {
            return res.status(404).json({ erreur: "Don introuvable" });
        }
        res.json({ supprime: true });
    });

    app.listen(3000, () => {
    console.log("Serveur : http://localhost:3000");
    });

}



demarrer().catch(console.error)
