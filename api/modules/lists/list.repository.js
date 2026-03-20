import { List, Card, Tag } from "../../models/index.js";
import { Op } from "sequelize";

export const listRepository = {
    async findById(id) {
        return await List.findByPk(id);
    },

    async findByIdAndBoard(id, boardId) {
        return await List.findOne({
            where: { id, board_id: boardId }
        });
    },

    async findByIdWithDetails(id, boardId) {
        return await List.findOne({
            where: { id, board_id: boardId },
            include: [
                {
                    model: Card,
                    as: 'cards',
                    include: [{ model: Tag, as: 'tags' }]
                }
            ],
            order: [[{ model: Card, as: 'cards' }, 'position', 'ASC']]
        });
    },

    async findAllByBoard(boardId, includeOptions = [], order = [['position', 'ASC']]) {
        return await List.findAll({
            where: { board_id: boardId },
            include: includeOptions,
            order: order
        });
    },

    async create(data) {
        return await List.create(data);
    },

    async update(id, data) {
        return await List.update(data, {
            where: { id }
        });
    },

    async delete(id) {
        return await List.destroy({
            where: { id }
        });
    },

    async incrementPosition(boardId, threshold) {
        return await List.increment('position', {
            by: 1,
            where: {
                board_id: boardId,
                position: { [Op.gt]: threshold }
            }
        });
    }
};
