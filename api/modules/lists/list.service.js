import { listRepository } from "./list.repository.js";
import { cardRepository } from "../cards/card.repository.js";
import { boardActivityRepository } from "../boards/boardActivity.repository.js";
import { AppError } from "../../utils/errors.js";
import { logger } from "../../utils/logger.js";
import { EventBus } from "../../utils/eventBus.js";

const ALLOWED_INCLUDES = ["cards", "tags"];

function parseIncludes(queryString) {
    if (!queryString) return [];
    const requested = queryString.split(',');
    return requested.filter(inc => ALLOWED_INCLUDES.includes(inc));
}

export const listService = {
    async getLists(params, boardId) {
        const includes = parseIncludes(params.include);
        const includeOptions = [];
        const order = [['position', 'ASC']];

        if (includes.includes('cards')) {
            const cardInclude = {
                model: (await import("../../models/card.model.js")).Card,
                as: "cards"
            };
            if (includes.includes('tags')) {
                cardInclude.include = [{
                    model: (await import("../../models/tag.model.js")).Tag,
                    as: "tags"
                }];
            }
            includeOptions.push(cardInclude);
            order.push([{ model: (await import("../../models/card.model.js")).Card, as: 'cards' }, 'position', 'ASC']);
        }

        return await listRepository.findAllByBoard(boardId, includeOptions, order);
    },

    async getListDetails(id, boardId) {
        const list = await listRepository.findByIdAndBoard(id, boardId);
        if (!list) throw new AppError("List not found", 404);
        return list;
    },

    async createList(data, boardId, actorId) {
        const list = await listRepository.create({ ...data, board_id: boardId });

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: 'list_created',
            payload: { listId: list.id, title: list.title }
        });

        logger.info({ listId: list.id, boardId }, "List created");
        EventBus.emit("board.updated", { boardId, changes: { type: 'list_created', data: list } });
        return list;
    },

    async updateList(id, data, boardId, actorId) {
        const list = await listRepository.findByIdAndBoard(id, boardId);
        if (!list) throw new AppError("List not found", 404);

        await listRepository.update(id, data);

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: 'list_updated',
            payload: { listId: id, details: data }
        });

        logger.info({ listId: id, boardId, data }, "List updated");
        const updatedList = await listRepository.findByIdAndBoard(id, boardId);
        EventBus.emit("board.updated", { boardId, changes: { type: 'list_updated', data: updatedList } });
        return updatedList;
    },

    async removeList(id, boardId, actorId) {
        const list = await listRepository.findByIdAndBoard(id, boardId);
        if (!list) throw new AppError("List not found", 404);

        await listRepository.delete(id);

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: 'list_deleted',
            payload: { listId: id, title: list.title }
        });

        logger.info({ listId: id, boardId }, "List deleted");
        EventBus.emit("board.updated", { boardId, changes: { type: 'list_deleted', data: { id } } });
    },

    async copyList(id, boardId, actorId) {
        const list = await listRepository.findByIdWithDetails(id, boardId);
        if (!list) throw new AppError("List not found", 404);

        await listRepository.incrementPosition(boardId, list.position);

        const newList = await listRepository.create({
            title: `${list.title} (Copie)`,
            position: list.position + 1,
            board_id: boardId
        });

        if (list.cards && list.cards.length > 0) {
            for (const card of list.cards) {
                const newCard = await cardRepository.create({
                    content: card.content,
                    description: card.description,
                    position: card.position,
                    color: card.color,
                    is_done: card.is_done,
                    list_id: newList.id
                });

                if (card.tags && card.tags.length > 0) {
                    await newCard.setTags(card.tags.map(t => t.id));
                }
            }
        }

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: 'list_copied',
            payload: { originalId: id, copyId: newList.id, title: newList.title }
        });

        const fullNewList = await listRepository.findByIdWithDetails(newList.id, boardId);
        logger.info({ originalId: id, copyId: newList.id, actorId }, "List copied");
        EventBus.emit("board.updated", { boardId, changes: { type: 'list_copied', data: fullNewList } });
        return fullNewList;
    }
};
