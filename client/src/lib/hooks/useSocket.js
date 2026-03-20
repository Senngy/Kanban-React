import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export const useSocket = (boardId, dispatch) => {
    const socketRef = useRef(null);

    useEffect(() => {
        if (!boardId || !dispatch) return;

        const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
        
        socketRef.current = io(socketUrl, {
            withCredentials: true // Obligatoire pour maintenir la session/cookies au travers du WS
        });

        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('[Socket] Connecté, ID:', socket.id);
            socket.emit("join_board", boardId);
        });

        // Mapping des événements WS vers les actions du Reducer
        socket.on("board.updated", (payload) => {
            console.log('[Socket] board.updated reçu', payload);
            dispatch({ type: 'BOARD_UPDATED', payload });
        });

        return () => {
            socket.emit("leave_board", boardId);
            socket.disconnect();
            socketRef.current = null;
        };
    }, [boardId, dispatch]);

    return socketRef.current;
};
