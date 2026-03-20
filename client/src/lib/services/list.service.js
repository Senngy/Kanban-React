import api from "./api.js";

export const getLists = async (boardId) => {
  if (!boardId) return [];
  return await api(`/lists?include=cards,tags&boardId=${boardId}`);
};

export const createList = async (list) => {
  return await api("/lists", "POST", {
    ...list,
    board_id: list.board_id
  });
};


export const updateList = async (list) => {
  return await api(`/lists/${list.id}`, "PATCH", {
    title: list.title,
    position: list.position,
    board_id: list.board_id
  });
};

export const deleteList = async (listId, boardId) => {
  return await api(`/lists/${listId}?boardId=${boardId}`, "DELETE");
};


export const copyList = async (listId, boardId) => {
  return await api(`/lists/${listId}/copy?boardId=${boardId}`, "POST");
};

