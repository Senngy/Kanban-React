import crypto from 'crypto';
import { boardMemberRepository } from './boardMember.repository.js';
import { boardRepository } from './board.repository.js';
import { boardInvitationRepository } from './boardInvitation.repository.js';
import { boardActivityRepository } from './boardActivity.repository.js';
import { authRepository } from '../auth/auth.repository.js';
import { AppError } from '../../utils/errors.js';
import { StatusCodes } from 'http-status-codes';
import { EventBus } from '../../utils/eventBus.js';


export const boardService = {
    async getUserBoards(userId) {
        return await boardMemberRepository.findBoardsByUser(userId);
    },

    async getBoardById(boardId) {
        const board = await boardRepository.findById(boardId);
        if (!board) throw new AppError("Tableau non trouvé", StatusCodes.NOT_FOUND);
        return board;
    },

    async createBoard(data, userId) {
        const board = await boardRepository.create({
            ...data,
            owner_id: userId,
            visibility: data.visibility || 'private'
        });

        // Le créateur devient automatiquement membre avec le rôle 'owner'
        await boardMemberRepository.addMember({
            board_id: board.id,
            user_id: userId,
            role: 'owner',
            position: 1
        });

        await boardActivityRepository.log({
            board_id: board.id,
            user_id: userId,
            type: 'board_created',
            payload: { name: board.name }
        });

        return board;
    },

    async updateBoard(boardId, data, actorId) {
        const board = await boardRepository.findById(boardId);
        if (!board) throw new AppError("Tableau non trouvé", StatusCodes.NOT_FOUND);

        const allowedFields = ['name', 'visibility', 'color', 'theme', 'background_url'];
        const updateData = {};

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updateData[field] = data[field];
            }
        }

        await boardRepository.update(boardId, updateData);

        // Log de l'activité si des infos majeures changent (opt)
        if (updateData.name || updateData.visibility) {
            await boardActivityRepository.log({
                board_id: boardId,
                user_id: actorId,
                type: 'board_updated',
                payload: updateData
            });
        }

        // Notification WebSocket via EventBus
        EventBus.emit("board.updated", { boardId, changes: updateData });

        return await boardRepository.findById(boardId); // Retourner le board mis à jour
    },

    async inviteByEmail(boardId, email, role, actorId) {
        // 1. Vérifier si l'utilisateur existe déjà
        const user = await authRepository.findUserByEmail(email);

        if (user) {
            // Vérifier s'il est déjà membre
            const existingMember = await boardMemberRepository.findUserBoard(boardId, user.id);
            if (existingMember) {
                throw new AppError("Cet utilisateur est déjà membre de ce tableau", StatusCodes.BAD_REQUEST);
            }
        }

        // 2. Vérifier s'il y a déjà une invitation en attente
        const existingInvite = await boardInvitationRepository.findByEmailAndBoard(email, boardId);
        if (existingInvite) {
            // On pourrait renvoyer l'invitation ici, mais pour l'instant on bloque
            throw new AppError("Une invitation est déjà en attente pour cet email", StatusCodes.BAD_REQUEST);
        }

        // 3. Créer l'invitation
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 48); // Expire dans 48h

        const invitation = await boardInvitationRepository.create({
            board_id: boardId,
            email,
            role,
            token,
            expires_at: expiresAt,
            user_id: user ? user.id : null,
            invited_by: actorId
        });

        // Event websocket au User ciblé (s'il existe déjà dans l'app)
        if (user) {
            const board = await boardRepository.findById(boardId);
            const inviter = await authRepository.findUserById(actorId);

            EventBus.emit("invitation.created", {
                targetUserId: user.id,
                payload: {
                    id: invitation.id,
                    boardId: board.id,
                    boardName: board.name,
                    invitedBy: {
                        id: inviter.id,
                        username: inviter.username,
                        avatar_url: inviter.avatar_url
                    },
                    status: invitation.status,
                    createdAt: invitation.created_at
                }
            });
        }

        // Mock d'envoi d'email pour la phase de dev
        console.log(`\n=========================================`);
        console.log(`📧 EMAIL SIMULÉ: Invitation à rejoindre le tableau !`);
        console.log(`À: ${email}`);
        console.log(`Lien d'invitation: http://localhost:5173/invite?token=${token}`);
        console.log(`=========================================\n`);

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: 'member_invited',
            payload: { email, role }
        });

        return invitation;
    },

    async acceptInvitation(token, userId) {
        const invite = await boardInvitationRepository.findByToken(token);
        if (!invite) throw new AppError("Invitation invalide", StatusCodes.NOT_FOUND);

        if (invite.status !== 'pending') {
            throw new AppError(`Cette invitation a déjà été ${invite.status}`, StatusCodes.BAD_REQUEST);
        }

        if (new Date() > invite.expires_at) {
            await invite.update({ status: 'expired' });
            throw new AppError("Invitation expirée", StatusCodes.GONE);
        }

        const user = await authRepository.findUserById(userId);
        if (user.email !== invite.email) {
            throw new AppError("Cette invitation ne vous est pas destinée", StatusCodes.FORBIDDEN);
        }

        // Créer le membre
        const member = await boardMemberRepository.addMember({
            board_id: invite.board_id,
            user_id: userId,
            role: invite.role,
            position: 999
        });

        // Marquer comme acceptée
        await invite.update({ status: 'accepted' });

        await boardActivityRepository.log({
            board_id: invite.board_id,
            user_id: userId,
            type: 'member_joined',
            payload: { role: invite.role }
        });

        return member;
    },

    async acceptInvitationById(id, userId) {
        const invite = await boardInvitationRepository.findById(id);
        if (!invite) throw new AppError("Invitation introuvable", StatusCodes.NOT_FOUND);
        if (invite.status !== 'pending') throw new AppError(`Cette invitation a déjà été ${invite.status}`, StatusCodes.BAD_REQUEST);
        if (invite.user_id !== userId) throw new AppError("Cette invitation ne vous est pas destinée", StatusCodes.FORBIDDEN);

        const member = await boardMemberRepository.addMember({
            board_id: invite.board_id,
            user_id: userId,
            role: invite.role,
            position: 999
        });

        await boardInvitationRepository.update(id, { status: 'accepted' });

        await boardActivityRepository.log({
            board_id: invite.board_id,
            user_id: userId,
            type: 'member_joined',
            payload: { role: invite.role }
        });

        EventBus.emit("invitation.accepted", { targetUserId: userId, boardId: invite.board_id });
        return member;
    },

    async refuseInvitationById(id, userId) {
        const invite = await boardInvitationRepository.findById(id);
        if (!invite) throw new AppError("Invitation introuvable", StatusCodes.NOT_FOUND);
        if (invite.status !== 'pending') throw new AppError(`Cette invitation a déjà été ${invite.status}`, StatusCodes.BAD_REQUEST);
        if (invite.user_id !== userId) throw new AppError("Cette invitation ne vous est pas destinée", StatusCodes.FORBIDDEN);

        await boardInvitationRepository.update(id, { status: 'refused' });

        EventBus.emit("invitation.refused", { targetUserId: userId, boardId: invite.board_id });
        return true;
    },

    async removeMember(boardId, targetUserId, actorId) {
        const isSelf = targetUserId === actorId;

        // Protection du dernier owner
        const member = await boardMemberRepository.findUserBoard(boardId, targetUserId);
        if (!member) throw new AppError("Membre non trouvé", StatusCodes.NOT_FOUND);

        if (member.role === 'owner') {
            const ownerCount = await boardMemberRepository.countOwners(boardId);
            if (ownerCount <= 1) {
                throw new AppError("Impossible de supprimer le dernier propriétaire du tableau", StatusCodes.BAD_REQUEST);
            }
        }

        await boardMemberRepository.removeMember(boardId, targetUserId);

        await boardActivityRepository.log({
            board_id: boardId,
            user_id: actorId,
            type: isSelf ? 'member_left' : 'member_removed',
            payload: { targetUserId }
        });

        return { success: true };
    },

    async deleteBoard(boardId, actorId) {
        const board = await boardRepository.findById(boardId);
        if (!board) throw new AppError("Tableau non trouvé", StatusCodes.NOT_FOUND);
        
        await boardRepository.delete(boardId);
        return { success: true };
    },

    async getBoardMembers(boardId) {
        return await boardMemberRepository.findAllByBoard(boardId);
    },

    async getActivities(boardId) {
        return await boardActivityRepository.findByBoard(boardId);
    },

    async updateMemberRole(boardId, targetUserId, newRole, actorId) {
        const member = await boardMemberRepository.findUserBoard(boardId, targetUserId);
        if (!member) throw new AppError("Membre non trouvé", StatusCodes.NOT_FOUND);

        if (newRole === 'owner') {
            // Transfert d'ownership (l'ancien owner devient editor, le nouveau devient owner)
            await boardRepository.update(boardId, { owner_id: targetUserId });
            await boardMemberRepository.updateRole(boardId, actorId, 'editor');
            await boardMemberRepository.updateRole(boardId, targetUserId, 'owner');

            await boardActivityRepository.log({
                board_id: boardId,
                user_id: actorId,
                type: 'ownership_transferred',
                payload: { fromUserId: actorId, toUserId: targetUserId }
            });
        } else {
            await boardMemberRepository.updateRole(boardId, targetUserId, newRole);
            await boardActivityRepository.log({
                board_id: boardId,
                user_id: actorId,
                type: 'member_role_updated',
                payload: { targetUserId, newRole }
            });
        }
        return { success: true };
    }
};
