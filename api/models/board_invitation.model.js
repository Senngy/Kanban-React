import { Model, DataTypes } from "sequelize";
import { sequelize } from "./sequelize.client.js";

export class BoardInvitation extends Model { }

BoardInvitation.init({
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
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: "user",
            key: "id"
        }
    },
    invited_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "user",
            key: "id"
        }
    },
    role: {
        type: DataTypes.ENUM('owner', 'editor', 'viewer'),
        allowNull: false,
        defaultValue: 'viewer'
    },
    status: {
        type: DataTypes.ENUM('pending', 'accepted', 'expired', 'cancelled', 'refused', 'seen'),
        allowNull: false,
        defaultValue: 'pending'
    },
    token: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    expires_at: {
        type: DataTypes.DATE,
        allowNull: false
    },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false
    },
    updated_at: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    sequelize,
    tableName: 'board_invitations'
});
