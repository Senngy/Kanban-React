import { BoardInvitation } from "../../models/board_invitation.model.js";

export const boardInvitationRepository = {
    async create(data) {
        return await BoardInvitation.create(data);
    },

    async findById(id) {
        return await BoardInvitation.findByPk(id);
    },

    async findPendingByUser(userId) {
        const { Op } = import("sequelize");
        return await BoardInvitation.findAll({
            where: {
                user_id: userId,
                status: 'pending' // Optionnel: ou 'seen' 
            },
            include: ['board', 'inviter']
        });
    },

    async update(id, data) {
        return await BoardInvitation.update(data, { where: { id } });
    },

    async findByToken(token) {
        return await BoardInvitation.findOne({ where: { token } });
    },

    async findByEmailAndBoard(email, boardId) {
        return await BoardInvitation.findOne({ where: { email, board_id: boardId } });
    },

    async delete(id) {
        return await BoardInvitation.destroy({ where: { id } });
    },

    async deleteExpired() {
        const { Op } = import("sequelize");
        return await BoardInvitation.destroy({
            where: {
                expires_at: { [Op.lt]: new Date() }
            }
        });
    }
};
