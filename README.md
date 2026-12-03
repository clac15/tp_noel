# Noël solidaire – Tableau de bord et gestion des dons

Application web interne qui permet de :
- consulter le nombre total de souhaits des 407 lettres d'enfants ;
- voir les 10 produits et le classement des catégories les plus demandés ;
- enregistrer, consulter, filtrer, modifier et supprimer les dons de jouets ;
- suivre le nombre de jouets collectés par rapport au nombre de souhaits.

**Technologies :** Node.js, Express, MongoDB, HTML, JavaScript.

## Prérequis

- Node.js 20.19 ou plus récent, et npm
- MongoDB Community Server (avec `mongosh` et `mongoimport`)
- MongoDB Compass
- jq (utilisé par le script d'import)

## 1. Démarrer MongoDB

Linux :
```bash
sudo systemctl start mongod
```
macOS : `brew services run mongodb-community`

Le serveur doit être accessible sur `mongodb://localhost:27017`.

## 2. Importer les lettres

Les 407 lettres se trouvent dans `dataset-mongodb-liste-noel/lettres`.
Elles proviennent du dépôt source : https://github.com/SixCamille/dataset-mongodb-liste-noel

```bash
cd dataset-mongodb-liste-noel
bash import-noel.sh
cd ..
```

Le script vérifie les 407 fichiers JSON puis les importe dans la collection `lettres` de la base `noel_solidaire`.

## 3. Créer la collection `dons` et sa règle de validation

La règle de validation est enregistrée dans `schema-dons.json`.

| Champ           | Type   | Contrainte                    |
|-----------------|--------|-------------------------------|
| `donneur`       | string | obligatoire, non vide         |
| `produit`       | string | obligatoire, non vide         |
| `categorie`     | string | obligatoire, non vide         |
| `quantite`      | int    | obligatoire, au moins 1       |
| `dateReception` | date   | obligatoire                   |

**Avec MongoDB Compass :**
1. Ouvrir la base `noel_solidaire`, cliquer sur **Create Collection** et nommer la collection `dons`.
2. Sélectionner `dons`, ouvrir l'onglet **Validation**, puis cliquer sur **Add rule**.
3. Coller le contenu de `schema-dons.json`.
4. Choisir **Validation Action : Error**, puis cliquer sur **Update**.

**Ou en ligne de commande**, depuis la racine du projet :
```bash
mongosh noel_solidaire --eval 'db.createCollection("dons", { validator: JSON.parse(require("fs").readFileSync("schema-dons.json", "utf8")), validationAction: "error" })'
```

Avec l'action **Error**, MongoDB refuse tout document qui ne respecte pas la règle.

## 4. Installer et lancer l'application

```bash
npm install
node server.js
```

Ouvrir ensuite http://localhost:3000 dans un navigateur.

## Routes de l'API

| Méthode | Route                     | Rôle                                            |
|---------|---------------------------|-------------------------------------------------|
| GET     | `/api/test`               | vérifier que le serveur répond                  |
| GET     | `/api/lettres/nombre`     | nombre de lettres                               |
| GET     | `/api/tableau-de-bord`    | total des souhaits et quantité collectée        |
| GET     | `/api/besoins/produits`   | 10 produits les plus demandés                   |
| GET     | `/api/besoins/categories` | classement des catégories                       |
| GET     | `/api/dons`               | liste des dons (filtre : `?categorie=...`)      |
| POST    | `/api/dons`               | enregistrer un don                              |
| PATCH   | `/api/dons/:id`           | modifier le donneur et la quantité d'un don     |
| DELETE  | `/api/dons/:id`           | supprimer un don                                |

## Structure du projet

```
tp-noel-mongodb/
├── dataset-mongodb-liste-noel/   # lettres JSON et script d'import
├── public/
│   ├── index.html                # page du tableau de bord
│   └── script.js                 # appels à l'API et affichage
├── server.js                     # serveur Express et routes MongoDB
├── schema-dons.json              # règle de validation de la collection dons
├── package.json
└── package-lock.json
```