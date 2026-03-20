import { authRepository } from '../auth/auth.repository.js';
import { boardInvitationRepository } from '../boards/boardInvitation.repository.js';
import { AppError } from '../../utils/errors.js';
import { StatusCodes } from 'http-status-codes';

export const userService = {
    async getInvitations(userId) {
        return await boardInvitationRepository.findPendingByUser(userId);
    },
    async getProfile(userId) {
        const user = await authRepository.findUserById(userId);
        if (!user) {
            throw new AppError("Utilisateur non trouvé", StatusCodes.NOT_FOUND);
        }

        // Exclude password from the returned object securely
        const { password, ...userWithoutPassword } = user.toJSON();
        return userWithoutPassword;
    },

    async updateProfile(userId, data) {
        const user = await authRepository.findUserById(userId);
        if (!user) {
            throw new AppError("Utilisateur non trouvé", StatusCodes.NOT_FOUND);
        }

        const allowedUpdates = ['first_name', 'last_name', 'username', 'email', 'avatar_url', 'preferences'];
        const updateData = {};

        for (const key of allowedUpdates) {
            if (data[key] !== undefined) {
                updateData[key] = data[key];
            }
        }

        // Potential uniqueness check for username or email
        if (updateData.email && updateData.email !== user.email) {
            const existing = await authRepository.findUserByEmail(updateData.email);
            if (existing) throw new AppError("Cet email est déjà pris", StatusCodes.CONFLICT);
        }

        if (updateData.username && updateData.username !== user.username) {
            const existing = await authRepository.findUserByEmail(updateData.username); // using existing auth method or creating one
            // We'll trust DB unique constraint for username for simplicity right now
        }

        await user.update(updateData);

        const { password, ...updatedUserWithoutPassword } = user.toJSON();
        return updatedUserWithoutPassword;
    }
};
