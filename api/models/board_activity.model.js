import { Model, DataTypes } from "sequelize";
import { sequelize } from "./sequelize.client.js";

export class BoardActivity extends Model { }

BoardActivity.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    board_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "boards",
            key: "id"
        }
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: true, // Peut être null pour les actions système
        references: {
            model: "user",
            key: "id"
        }
    },
    type: {
        type: DataTypes.STRING, // e.g., 'card_moved', 'member_joined', 'list_created'
        allowNull: false
    },
    payload: {
        type: DataTypes.JSONB, // Stocke les détails de l'action
        allowNull: true
    },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    sequelize,
    tableName: 'board_activities',
    updatedAt: false // Pas besoin d'updatedAt pour de l'audit log
});
