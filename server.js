
const path = require("path");

const { MongoClient } = require("mongodb");
const client = new MongoClient("mongodb://localhost:27017");

const express = require("express");
const app = express();

app.use(express.static(path.join(__dirname, "public")));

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
res.json({ totalSouhaits });
});


app.listen(3000, () => {
console.log("Serveur : http://localhost:3000");
});

}



demarrer().catch(console.error)
