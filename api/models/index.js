// Importer nos modèles
import { Card } from "./card.model.js";
import { List } from "./list.model.js";
import { Role } from "./role.model.js";
import { Tag } from "./tag.model.js";
import { User } from "./user.model.js";
import { Board } from "./board.model.js";
import { BoardMembers } from "./board_members.model.js";
import { BoardInvitation } from "./board_invitation.model.js";
import { BoardActivity } from "./board_activity.model.js";
import { RefreshToken } from "./refresh_token.model.js";
import { sequelize } from "./sequelize.client.js";

// BOARD RELATIONSHIPS
// Board <--> User (Many-to-Many via BoardMembers)
Board.belongsToMany(User, {
  as: "members",
  through: BoardMembers,
  foreignKey: "board_id",
  otherKey: "user_id"
});

User.belongsToMany(Board, {
  as: "boards",
  through: BoardMembers,
  foreignKey: "user_id",
  otherKey: "board_id"
});

// Board <--> BoardInvitation (One-to-Many)
Board.hasMany(BoardInvitation, {
  as: "invitations",
  foreignKey: "board_id",
  onDelete: "CASCADE"
});

BoardInvitation.belongsTo(Board, {
  as: "board",
  foreignKey: "board_id"
});

// User <--> BoardInvitation (One-to-Many - Invité)
User.hasMany(BoardInvitation, {
  as: "receivedInvitations",
  foreignKey: "user_id"
});

BoardInvitation.belongsTo(User, {
  as: "targetUser",
  foreignKey: "user_id"
});

// User <--> BoardInvitation (One-to-Many - Inviteur)
User.hasMany(BoardInvitation, {
  as: "sentInvitations",
  foreignKey: "invited_by"
});

BoardInvitation.belongsTo(User, {
  as: "inviter",
  foreignKey: "invited_by"
});

// Board <--> BoardActivity (One-to-Many)
Board.hasMany(BoardActivity, {
  as: "activities",
  foreignKey: "board_id",
  onDelete: "CASCADE"
});

BoardActivity.belongsTo(Board, {
  as: "board",
  foreignKey: "board_id"
});

// User <--> BoardActivity (One-to-Many)
User.hasMany(BoardActivity, {
  as: "activities",
  foreignKey: "user_id"
});

BoardActivity.belongsTo(User, {
  as: "user",
  foreignKey: "user_id"
});

// User <--> RefreshToken
User.hasMany(RefreshToken, {
  as: "refreshTokens",
  foreignKey: "user_id",
  onDelete: "CASCADE"
});

RefreshToken.belongsTo(User, {
  as: "user",
  foreignKey: "user_id"
});

// Board <--> BoardMembers (One-to-Many)
Board.hasMany(BoardMembers, {
  as: "boardMembers",
  foreignKey: "board_id"
});

BoardMembers.belongsTo(Board, {
  as: "board",
  foreignKey: "board_id"
});

// User <--> BoardMembers
User.hasMany(BoardMembers, {
  as: "userMembers",
  foreignKey: "user_id"
});

BoardMembers.belongsTo(User, {
  as: "user",
  foreignKey: "user_id"
});

// Board <--> List (One-to-Many)
Board.hasMany(List, {
  as: "lists",
  foreignKey: {
    name: "board_id",
    allowNull: false
  },
  onDelete: "CASCADE"
});

List.belongsTo(Board, {
  as: "board",
  foreignKey: "board_id"
});

// User <--> Tag (One-to-Many)
User.hasMany(Tag, {
  as: "tags",
  foreignKey: {
    name: "user_id",
    allowNull: false
  },
  onDelete: "CASCADE"
});

Tag.belongsTo(User, {
  as: "user",
  foreignKey: "user_id"
});

// List <--> Card (One-to-Many)
List.hasMany(Card, {
  as: "cards",
  foreignKey: {
    name: "list_id",
    allowNull: false,
  },
  onDelete: "CASCADE"
});

Card.belongsTo(List, {
  as: "list",
  foreignKey: "list_id"
});

// Card <--> Tag (Many-to-Many)
Card.belongsToMany(Tag, {
  as: "tags",
  through: "card_has_tag",
  foreignKey: "card_id"
});

Tag.belongsToMany(Card, {
  as: "cards",
  through: "card_has_tag",
  foreignKey: "tag_id"
});

// Role <--> User
User.belongsTo(Role, {
  as: "role",
  foreignKey: {
    name: "role_id",
    allowNull: false,
  }
});

Role.hasMany(User, {
  as: "users",
  foreignKey: {
    name: "role_id",
  },
});

// Exporter nos modèles
export { Card, List, Role, Tag, User, Board, BoardMembers, BoardInvitation, BoardActivity, RefreshToken, sequelize };
