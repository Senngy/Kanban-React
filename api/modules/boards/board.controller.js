import { boardService } from './board.service.js';
import { StatusCodes } from 'http-status-codes';

export const getUserBoards = async (req, res) => {
    console.log("[BoardController] getUserBoards called", { userId: req.userId });
    const boards = await boardService.getUserBoards(req.userId);
    res.status(StatusCodes.OK).json(boards);
};

export const create = async (req, res) => {
    const board = await boardService.createBoard(req.body, req.userId);
    res.status(StatusCodes.CREATED).json(board);
};

export const update = async (req, res) => {
    const updatedBoard = await boardService.updateBoard(req.params.boardId, req.body, req.userId);
    res.status(StatusCodes.OK).json({
        message: "Tableau mis à jour",
        board: updatedBoard
    });
};

export const getById = async (req, res) => {
    const board = await boardService.getBoardById(req.params.boardId);
    res.status(StatusCodes.OK).json(board);
};

export const invite = async (req, res) => {
    const { email, role } = req.body;
    const invitation = await boardService.inviteByEmail(req.params.boardId, email, role, req.userId);
    res.status(StatusCodes.CREATED).json(invitation);
};

export const acceptInvite = async (req, res) => {
    const { token } = req.body;
    const member = await boardService.acceptInvitation(token, req.userId);
    res.status(StatusCodes.OK).json(member);
};

export const acceptInviteById = async (req, res) => {
    const member = await boardService.acceptInvitationById(req.params.id, req.userId);
    res.status(StatusCodes.OK).json({ message: "Invitation acceptée", member });
};

export const refuseInviteById = async (req, res) => {
    await boardService.refuseInvitationById(req.params.id, req.userId);
    res.status(StatusCodes.OK).json({ message: "Invitation refusée" });
};

export const removeMember = async (req, res) => {
    const result = await boardService.removeMember(req.params.boardId, parseInt(req.params.userId), req.userId);
    res.status(StatusCodes.OK).json(result);
};

export const getMembers = async (req, res) => {
    const members = await boardService.getBoardMembers(req.params.boardId);
    res.status(StatusCodes.OK).json(members);
};

export const getActivities = async (req, res) => {
    const activities = await boardService.getActivities(req.params.boardId);
    res.status(StatusCodes.OK).json(activities);
};

export const updateMemberRole = async (req, res) => {
    const { role } = req.body;
    const result = await boardService.updateMemberRole(req.params.boardId, parseInt(req.params.userId), role, req.userId);
    res.status(StatusCodes.OK).json(result);
};

export const deleteBoard = async (req, res) => {
    const result = await boardService.deleteBoard(req.params.boardId, req.userId);
    res.status(StatusCodes.OK).json(result);
};

