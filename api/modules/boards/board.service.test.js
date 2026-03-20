import { describe, it, expect, vi, beforeEach } from 'vitest';
import { boardService } from './board.service.js';
import { boardMemberRepository } from './boardMember.repository.js';
import { boardRepository } from './board.repository.js';
import { boardInvitationRepository } from './boardInvitation.repository.js';
import { boardActivityRepository } from './boardActivity.repository.js';
import { authRepository } from '../auth/auth.repository.js';
import { AppError } from '../../utils/errors.js';
import { StatusCodes } from 'http-status-codes';

vi.mock('./boardMember.repository.js');
vi.mock('./board.repository.js');
vi.mock('./boardInvitation.repository.js');
vi.mock('./boardActivity.repository.js');
vi.mock('../auth/auth.repository.js');

describe('BoardService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('inviteByEmail', () => {
        const boardId = 1;
        const email = 'test@example.com';
        const role = 'editor';
        const actorId = 10;

        it('should throw error if user is already a member', async () => {
            authRepository.findUserByEmail.mockResolvedValue({ id: 20, email });
            boardMemberRepository.findUserBoard.mockResolvedValue({ id: 5 });

            await expect(boardService.inviteByEmail(boardId, email, role, actorId))
                .rejects.toThrow(new AppError("Cet utilisateur est déjà membre de ce tableau", StatusCodes.BAD_REQUEST));
        });

        it('should throw error if invitation is already pending', async () => {
            authRepository.findUserByEmail.mockResolvedValue(null);
            boardInvitationRepository.findByEmailAndBoard.mockResolvedValue({ id: 1 });

            await expect(boardService.inviteByEmail(boardId, email, role, actorId))
                .rejects.toThrow(new AppError("Une invitation est déjà en attente pour cet email", StatusCodes.BAD_REQUEST));
        });

        it('should create invitation and log activity if valid', async () => {
            authRepository.findUserByEmail.mockResolvedValue(null);
            boardInvitationRepository.findByEmailAndBoard.mockResolvedValue(null);
            boardInvitationRepository.create.mockResolvedValue({ id: 1, token: 'abc' });

            const result = await boardService.inviteByEmail(boardId, email, role, actorId);

            expect(boardInvitationRepository.create).toHaveBeenCalled();
            expect(boardActivityRepository.log).toHaveBeenCalledWith(expect.objectContaining({
                type: 'member_invited'
            }));
            expect(result).toHaveProperty('token');
        });
    });

    describe('acceptInvitation', () => {
        const token = 'abc';
        const userId = 10;
        const email = 'test@example.com';

        it('should throw error if invitation is invalid', async () => {
            boardInvitationRepository.findByToken.mockResolvedValue(null);
            await expect(boardService.acceptInvitation(token, userId))
                .rejects.toThrow(new AppError("Invitation invalide", StatusCodes.NOT_FOUND));
        });

        it('should throw error if invitation is not pending', async () => {
            boardInvitationRepository.findByToken.mockResolvedValue({
                id: 1,
                status: 'accepted'
            });
            await expect(boardService.acceptInvitation(token, userId))
                .rejects.toThrow(new AppError("Cette invitation a déjà été accepted", StatusCodes.BAD_REQUEST));
        });

        it('should throw error if invitation is expired', async () => {
            const expiredDate = new Date();
            expiredDate.setHours(expiredDate.getHours() - 1);
            const mockInvite = {
                id: 1,
                status: 'pending',
                expires_at: expiredDate,
                update: vi.fn().mockResolvedValue(true)
            };
            boardInvitationRepository.findByToken.mockResolvedValue(mockInvite);

            await expect(boardService.acceptInvitation(token, userId))
                .rejects.toThrow(new AppError("Invitation expirée", StatusCodes.GONE));
            expect(mockInvite.update).toHaveBeenCalledWith({ status: 'expired' });
        });

        it('should throw error if email does not match', async () => {
            boardInvitationRepository.findByToken.mockResolvedValue({
                id: 1,
                status: 'pending',
                expires_at: new Date(Date.now() + 10000),
                email: 'wrong@example.com'
            });
            authRepository.findUserById.mockResolvedValue({ email: 'user@example.com' });

            await expect(boardService.acceptInvitation(token, userId))
                .rejects.toThrow(new AppError("Cette invitation ne vous est pas destinée", StatusCodes.FORBIDDEN));
        });

        it('should add member and mark invitation as accepted if valid', async () => {
            const mockInvite = {
                id: 1,
                board_id: 1,
                role: 'editor',
                status: 'pending',
                expires_at: new Date(Date.now() + 10000),
                email: email,
                update: vi.fn().mockResolvedValue(true)
            };
            boardInvitationRepository.findByToken.mockResolvedValue(mockInvite);
            authRepository.findUserById.mockResolvedValue({ email: email });
            boardMemberRepository.addMember.mockResolvedValue({ id: 5 });

            const result = await boardService.acceptInvitation(token, userId);

            expect(boardMemberRepository.addMember).toHaveBeenCalled();
            expect(mockInvite.update).toHaveBeenCalledWith({ status: 'accepted' });
            expect(result).toHaveProperty('id');
        });
    });

    describe('removeMember', () => {
        const boardId = 1;
        const targetUserId = 20;
        const actorId = 10;

        it('should throw error if member not found', async () => {
            boardMemberRepository.findUserBoard.mockResolvedValue(null);

            await expect(boardService.removeMember(boardId, targetUserId, actorId))
                .rejects.toThrow(new AppError("Membre non trouvé", StatusCodes.NOT_FOUND));
        });

        it('should throw error if trying to remove the last owner', async () => {
            boardMemberRepository.findUserBoard.mockResolvedValue({ role: 'owner' });
            boardMemberRepository.countOwners.mockResolvedValue(1);

            await expect(boardService.removeMember(boardId, targetUserId, actorId))
                .rejects.toThrow(new AppError("Impossible de supprimer le dernier propriétaire du tableau", StatusCodes.BAD_REQUEST));
        });

        it('should remove member and log activity', async () => {
            boardMemberRepository.findUserBoard.mockResolvedValue({ role: 'editor' });
            boardMemberRepository.removeMember.mockResolvedValue(1);

            const result = await boardService.removeMember(boardId, targetUserId, actorId);

            expect(boardMemberRepository.removeMember).toHaveBeenCalledWith(boardId, targetUserId);
            expect(boardActivityRepository.log).toHaveBeenCalled();
            expect(result).toEqual({ success: true });
        });
    });

    describe('updateMemberRole', () => {
        const boardId = 1;
        const targetUserId = 20;
        const actorId = 10;

        it('should handle ownership transfer', async () => {
            boardMemberRepository.findUserBoard.mockResolvedValue({ id: 1 });

            await boardService.updateMemberRole(boardId, targetUserId, 'owner', actorId);

            expect(boardRepository.update).toHaveBeenCalledWith(boardId, { owner_id: targetUserId });
            expect(boardMemberRepository.updateRole).toHaveBeenCalledWith(boardId, actorId, 'editor');
            expect(boardMemberRepository.updateRole).toHaveBeenCalledWith(boardId, targetUserId, 'owner');
            expect(boardActivityRepository.log).toHaveBeenCalledWith(expect.objectContaining({
                type: 'ownership_transferred'
            }));
        });

        it('should handle simple role update', async () => {
            boardMemberRepository.findUserBoard.mockResolvedValue({ id: 1 });

            await boardService.updateMemberRole(boardId, targetUserId, 'editor', actorId);

            expect(boardMemberRepository.updateRole).toHaveBeenCalledWith(boardId, targetUserId, 'editor');
            expect(boardActivityRepository.log).toHaveBeenCalledWith(expect.objectContaining({
                type: 'member_role_updated'
            }));
        });
    });
});
