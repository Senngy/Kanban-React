import { Board } from "../../models/board.model.js";
import { List } from "../../models/list.model.js";
import { Card } from "../../models/card.model.js";
import { Tag } from "../../models/tag.model.js";

export const boardRepository = {
    async create(data) {
        return await Board.create(data);
    },

    async findById(id) {
        return await Board.findByPk(id, {
            include: [
                {
                    model: List,
                    as: "lists",
                    include: [
                        {
                            model: Card,
                            as: "cards",
                            include: [
                                {
                                    model: Tag,
                                    as: "tags",
                                    through: { attributes: [] }
                                }
                            ]
                        }
                    ]
                }
            ],
            order: [
                [{ model: List, as: "lists" }, "position", "ASC"],
                [{ model: List, as: "lists" }, { model: Card, as: "cards" }, "position", "ASC"]
            ]
        });
    },

    async update(id, data) {
        return await Board.update(data, { where: { id } });
    },

    async delete(id) {
        return await Board.destroy({ where: { id } });
    }
};
