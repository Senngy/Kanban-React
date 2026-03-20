import { Model, DataTypes } from "sequelize";
import { sequelize } from "./sequelize.client.js";

export class Board extends Model { }

Board.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    visibility: {
        type: DataTypes.ENUM('private', 'workspace'),
        allowNull: false
    },
    owner_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "user",
            key: "id"
        }
    },
    color: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '#4F46E5'
    },
    theme: {
        type: DataTypes.ENUM('light', 'dark', 'custom'),
        allowNull: false,
        defaultValue: 'light'
    },
    background_url: {
        type: DataTypes.STRING,
        allowNull: true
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
    tableName: 'boards'
});