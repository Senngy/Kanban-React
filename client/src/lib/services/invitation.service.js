import api from "./api.js";

export const getMyInvitations = async () => {
    return await api('/users/me/invitations');
};

export const acceptInvitation = async (id) => {
    return await api(`/invitations/${id}/accept`, 'PATCH');
};

export const refuseInvitation = async (id) => {
    return await api(`/invitations/${id}/refuse`, 'PATCH');
};
