import { listService } from './list.service.js';
import { StatusCodes } from 'http-status-codes';

export async function getAll(req, res) {
  try {
    const boardId = req.query.boardId || req.params.boardId;
    const lists = await listService.getLists(req.query, boardId);
    res.status(StatusCodes.OK).json(lists);
  } catch (error) {
    throw error;
  }
}

export async function create(req, res) {
  try {
    const boardId = req.body?.board_id || req.params.boardId;
    const list = await listService.createList(req.body, boardId, req.userId);
    res.status(StatusCodes.CREATED).json(list);
  } catch (error) {
    throw error;
  }
}

export async function getById(req, res) {
  try {
    const boardId = req.query.boardId || req.params.boardId;
    const list = await listService.getListDetails(req.params.id, boardId);
    res.status(StatusCodes.OK).json(list);
  } catch (error) {
    throw error;
  }
}

export async function deleteById(req, res) {
  try {
    const boardId = req.query.boardId || req.params.boardId;
    await listService.removeList(req.params.id, boardId, req.userId);
    res.status(StatusCodes.NO_CONTENT).end();
  } catch (error) {
    throw error;
  }
}

export async function update(req, res) {
  try {
    const boardId = req.body?.board_id || req.params.boardId;
    const list = await listService.updateList(req.params.id, req.body, boardId, req.userId);
    res.status(StatusCodes.OK).json(list);
  } catch (error) {
    throw error;
  }
}

export async function copy(req, res) {
  try {
    const boardId = req.query.boardId || req.params.boardId;
    const newList = await listService.copyList(req.params.id, boardId, req.userId);
    res.status(StatusCodes.CREATED).json(newList);
  } catch (error) {
    throw error;
  }
}
