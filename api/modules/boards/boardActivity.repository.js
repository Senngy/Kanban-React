import { BoardActivity } from "../../models/board_activity.model.js";

export const boardActivityRepository = {
    async log(data) {
        return await BoardActivity.create({
            ...data,
            created_at: new Date()
        });
    },

    async findByBoard(boardId, limit = 50) {
        return await BoardActivity.findAll({
            where: { board_id: boardId },
            order: [['created_at', 'DESC']],
            limit
        });
    }
};
