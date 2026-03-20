import { boardMemberRepository } from "../modules/boards/boardMember.repository.js";
import { AppError } from "../utils/errors.js";
import { StatusCodes } from "http-status-codes";

/**
 * Middleware pour vérifier si l'utilisateur a accès à un tableau spécifique.
 * @param {string} roleRequired - (Optionnel) Le rôle minimum requis ('owner', 'editor', 'viewer')
 */
export const checkBoardAccess = (roleRequired = 'viewer') => {
    return async (req, res, next) => {
        try {
            const boardId = req.params.boardId || req.body?.board_id || req.query.boardId;
            const userId = req.userId; // Post-authentification, userId est injecté dans req par authenticate

            if (!boardId) {

                return next(new AppError("ID du tableau manquant.", StatusCodes.BAD_REQUEST));
            }

            if (!userId) {
                return next(new AppError("Utilisateur non authentifié.", StatusCodes.UNAUTHORIZED));
            }

            const member = await boardMemberRepository.findUserBoard(boardId, userId);

            if (!member) {
                return next(new AppError("Accès refusé : vous n'êtes pas membre de ce tableau.", StatusCodes.FORBIDDEN));
            }

            // Vérification simple du rôle (hiérarchie basique)
            const roles = ['viewer', 'editor', 'owner'];
            const userRoleIndex = roles.indexOf(member.role);
            const requiredRoleIndex = roles.indexOf(roleRequired);

            if (userRoleIndex < requiredRoleIndex) {
                return next(new AppError(`Accès refusé : rôle ${roleRequired} requis.`, StatusCodes.FORBIDDEN));
            }

            // On injecte les infos du membre pour usage ultérieur si besoin
            req.boardMember = member;
            next();
        } catch (error) {
            next(error);
        }
    };
};
