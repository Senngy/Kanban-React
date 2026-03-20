import { cardService } from "./card.service.js";
import { StatusCodes } from "http-status-codes";

export async function getAll(req, res) {
  try {
    const boardId = req.query.boardId || req.params.boardId;
    const cards = await cardService.getCards(req.query, boardId);
    return res.json(cards);
  } catch (error) {
    throw error;
  }
}

export async function create(req, res) {
  try {
    const boardId = req.body?.board_id || req.params.boardId;
    const card = await cardService.createNewCard(req.body, boardId, req.userId);
    return res.status(StatusCodes.CREATED).json(card);
  } catch (error) {
    throw error;
  }
}

export async function getById(req, res) {
  try {
    const boardId = req.query.boardId || req.params.boardId;
    const card = await cardService.getCardDetails(req.params.id, req.query, boardId);
    return res.json(card);
  } catch (error) {
    throw error;
  }
}

export async function deleteById(req, res) {
  try {
    const boardId = req.query.boardId || req.params.boardId;
    await cardService.removeCard(req.params.id, boardId, req.userId);
    res.status(StatusCodes.NO_CONTENT).end();
  } catch (error) {
    throw error;
  }
}

export async function update(req, res) {
  try {
    const boardId = req.body?.board_id || req.params.boardId;
    const card = await cardService.updateCard(req.params.id, req.body, boardId, req.userId);
    return res.json(card);
  } catch (error) {
    throw error;
  }
}
