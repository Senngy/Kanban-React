import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './useAuth';

export const useUserSocket = (dispatch) => {
    const { user } = useAuth();
    const socketRef = useRef(null);

    useEffect(() => {
        if (!user || !dispatch) return;

        const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
        
        socketRef.current = io(socketUrl, {
            withCredentials: true
        });

        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('[Socket] Connecté (User Room), ID:', socket.id);
            socket.emit("join_user", user.id);
        });

        // Mapping des événements WS -> Actions
        socket.on("invitation.created", (payload) => {
            console.log("[Socket] invitation.created reçue", payload);
            dispatch({ type: 'ADD_INVITATION', payload });
        });

        return () => {
            socket.emit("leave_user", user.id);
            socket.disconnect();
            socketRef.current = null;
        };
    }, [user, dispatch]);

    return socketRef.current;
};
