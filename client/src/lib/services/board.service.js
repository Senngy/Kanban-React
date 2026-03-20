import api from "./api.js";

export const getBoards = async () => {
    return await api('/boards');
};

export const createBoard = async (data) => {
    return await api('/boards', 'POST', data);
};

export const getBoardById = async (boardId) => {
    return await api(`/boards/${boardId}`);
};

export const updateBoard = async (boardId, data) => {
    return await api(`/boards/${boardId}`, 'PATCH', data);
};

export const deleteBoard = async (boardId) => {
    return await api(`/boards/${boardId}`, 'DELETE');
};

export const getMembers = async (boardId) => {
    return await api(`/boards/${boardId}/members`);
};

export const inviteMember = async (boardId, email, role) => {
    return await api(`/boards/${boardId}/invitations`, 'POST', { email, role });
};

export const acceptInvitation = async (token) => {
    return await api(`/boards/invitations/accept`, 'POST', { token });
};

export const removeMember = async (boardId, userId) => {
    return await api(`/boards/${boardId}/members/${userId}`, 'DELETE');
};

export const leaveBoard = async (boardId) => {
    return await api(`/boards/${boardId}/leave`, 'DELETE');
};

export const updateMemberRole = async (boardId, userId, role) => {
    return await api(`/boards/${boardId}/members/${userId}`, 'PATCH', { role });
};

export const getActivities = async (boardId) => {
    return await api(`/boards/${boardId}/activities`);
};
