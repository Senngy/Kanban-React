import { StatusCodes } from 'http-status-codes';
import { userService } from './user.service.js';

export const getProfile = async (req, res) => {
    // req.userId is set by the authenticate middleware
    const profile = await userService.getProfile(req.userId);
    res.status(StatusCodes.OK).json(profile);
};

export const getInvitations = async (req, res) => {
    const invitations = await userService.getInvitations(req.userId);
    res.status(StatusCodes.OK).json(invitations);
};

export const updateProfile = async (req, res) => {
    const updatedProfile = await userService.updateProfile(req.userId, req.body);
    res.status(StatusCodes.OK).json({
        message: "Profil mis à jour avec succès",
        user: updatedProfile
    });
};
