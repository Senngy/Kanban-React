import { cardRepository } from "./card.repository.js";
import { listRepository } from "../lists/list.repository.js";
import { boardActivityRepository } from "../boards/boardActivity.repository.js";
import { AppError } from "../../utils/errors.js";
import { logger } from "../../utils/logger.js";
import { EventBus } from "../../utils/eventBus.js";

const ALLOWED_INCLUDES = ["tags", "list"];

function validateInclude(include) {
    if (!include) return "tags";
    if (Array.isArray(include)) {
        return include.filter(inc => ALLOWED_INCLUDES.includes(inc));
    }
    return ALLOWED_INCLUDES.includes(include) ? include : "tags";
}

export const cardService = {
    async getCards(params, boardId) {
        const listId = params.list_id ? parseInt(params.list_id) : null;
        const include = validateInclude(params.include);
        const { limit, offset } = params;

        return await cardRepository.findAllInBoard(boardId, listId, include, { limit, offset });
    },

    async getCardDetails(id, params, boardId) {
        const include = validateInclude(params.include);
        const card = await cardRepository.findById(id, include);

        if (!card) {
            throw new AppError("Card not found", 404);
        }

        const list = await listRepository.findByIdAndBoard(card.list_id, boardId);
        if (!list) {
            throw new AppError("Access denied", 403);
        }

        return card;
    },

    async createNewCard(data, boardId, actorId) {
        const list = await listRepository.findByIdAndBoard(data.list_id, boardId);

        if (!list) {
            throw new AppError("List not found or access denied", 403);
        }

        const card = await cardRepository.create(data);

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: 'card_created',
            payload: { cardId: card.id, title: card.content, listId: data.list_id }
        });

        logger.info({ cardId: card.id, boardId, listId: data.list_id }, "Card created");
        EventBus.emit("board.updated", { boardId, changes: { type: 'card_created', data: card } });
        return card;
    },

    async updateCard(id, data, boardId, actorId) {
        const card = await cardRepository.findById(id);
        if (!card) {
            throw new AppError("Card not found", 404);
        }

        const list = await listRepository.findByIdAndBoard(card.list_id, boardId);
        if (!list) {
            throw new AppError("Access denied", 403);
        }

        if (data.list_id && data.list_id !== card.list_id) {
            const newList = await listRepository.findByIdAndBoard(data.list_id, boardId);
            if (!newList) {
                throw new AppError("Target list not found or access denied", 403);
            }
        }

        const { tags, ...updateData } = data;

        if (Object.keys(updateData).length > 0) {
            if (updateData.position !== undefined || updateData.list_id !== undefined) {
                const targetListId = updateData.list_id || card.list_id;
                const targetPosition = updateData.position || card.position;

                await cardRepository.incrementPosition(targetListId, targetPosition - 1);

                await boardActivityRepository.log({
                    board_id: boardId,
                    user_id: actorId,
                    type: 'card_moved',
                    payload: { cardId: id, fromListId: card.list_id, toListId: targetListId, position: targetPosition }
                });
            } else {
                await boardActivityRepository.log({
                    board_id: boardId,
                    user_id: actorId,
                    type: 'card_updated',
                    payload: { cardId: id, details: updateData }
                });
            }
            await cardRepository.update(id, updateData);
        }

        if (tags && Array.isArray(tags)) {
            await card.setTags(tags);
        }

        const updatedCard = await cardRepository.findById(id, "tags");
        logger.info({ cardId: id, actorId, data: updateData }, "Card updated");
        EventBus.emit("board.updated", { boardId, changes: { type: 'card_updated', data: updatedCard } });
        return updatedCard;
    },

    async removeCard(id, boardId, actorId) {
        const card = await cardRepository.findById(id);
        if (!card) {
            throw new AppError("Card not found", 404);
        }

        const list = await listRepository.findByIdAndBoard(card.list_id, boardId);
        if (!list) {
            throw new AppError("Access denied", 403);
        }

        const deletedCount = await cardRepository.delete(id);

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: 'card_deleted',
            payload: { cardId: id, title: card.content }
        });

        logger.info({ cardId: id, boardId }, "Card deleted");
        EventBus.emit("board.updated", { boardId, changes: { type: 'card_deleted', data: { id, list_id: card.list_id } } });
        return deletedCount > 0;
    }
};
