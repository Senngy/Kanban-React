import express from 'express';
import { getUserBoards, create, getById, update, invite, acceptInvite, removeMember, getMembers, getActivities, updateMemberRole, deleteBoard } from './board.controller.js';
import { checkBoardAccess } from '../../middlewares/access.middleware.js';

const router = express.Router();

// Routes générales (accessibles à tout utilisateur authentifié)
router.get('/', getUserBoards);
router.post('/', create);
router.post('/invitations/accept', acceptInvite);

// Routes spécifiques à un tableau (protégées par accès board)
router.get('/:boardId', checkBoardAccess('viewer'), getById);
router.patch('/:boardId', checkBoardAccess('owner'), update);
router.delete('/:boardId', checkBoardAccess('owner'), deleteBoard);
router.get('/:boardId/members', checkBoardAccess('viewer'), getMembers);
router.get('/:boardId/activities', checkBoardAccess('viewer'), getActivities);

// Actions administratives (owner)
router.post('/:boardId/invitations', checkBoardAccess('owner'), invite);
router.patch('/:boardId/members/:userId', checkBoardAccess('owner'), updateMemberRole);
router.delete('/:boardId/members/:userId', checkBoardAccess('owner'), removeMember);

// Départ volontaire
router.delete('/:boardId/leave', checkBoardAccess('viewer'), (req, res, next) => {
    // On réutilise removeMember en forçant l'ID de l'utilisateur connecté
    req.params.userId = req.userId;
    removeMember(req, res, next);
});

export default router;
