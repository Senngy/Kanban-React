// Import du tunnel de connexion (pour fermeture en fin de script)
import { sequelize } from "../models/index.js"
// Le sequelize a "conscience" des différents modèles

console.log("🗑️ Réinitialisation de la base de données (Suppression + Création)...");
// force: true va DROP toutes les tables connues des modèles AVANT de les re-créer
await sequelize.sync({ force: true });


// Vérifie la migration en affichant la structure de la db
console.log("🗃️ Structure de la base de données : ", await sequelize.getQueryInterface().showAllTables());


console.log("✅ Migration OK ! Fermeture de la base..."); // On ferme le tunnel de connexion pour que le script s'arrête bien
await sequelize.close();
