import { BoardMembers } from "../../models/board_members.model.js";
import { Board } from "../../models/board.model.js";

export const boardMemberRepository = {
    async addMember(data) {
        return await BoardMembers.create({
            ...data,
            joined_at: new Date()
        });
    },

    async findUserBoard(boardId, userId) {
        return await BoardMembers.findOne({
            where: {
                board_id: boardId,
                user_id: userId
            }
        });
    },

    async findBoardsByUser(userId) {
        return await Board.findAll({
            include: [{
                model: BoardMembers,
                as: "boardMembers",
                where: { user_id: userId },
                required: true
            }],
            order: [[{ model: BoardMembers, as: "boardMembers" }, 'position', 'ASC']]
        });
    },

    async updatePosition(boardId, userId, position) {
        return await BoardMembers.update(
            { position },
            { where: { board_id: boardId, user_id: userId } }
        );
    },

    async removeMember(boardId, userId) {
        return await BoardMembers.destroy({
            where: {
                board_id: boardId,
                user_id: userId
            }
        });
    },

    async updateRole(boardId, userId, role) {
        return await BoardMembers.update(
            { role },
            { where: { board_id: boardId, user_id: userId } }
        );
    },

    async findAllByBoard(boardId) {
        return await BoardMembers.findAll({
            where: { board_id: boardId },
            include: ["user"] // On suppose que l'association est définie dans index.js
        });
    },

    async countOwners(boardId) {
        return await BoardMembers.count({
            where: {
                board_id: boardId,
                role: 'owner'
            }
        });
    }
};
