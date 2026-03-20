import { Server } from "socket.io";
import { EventBus } from "../utils/eventBus.js";
import { logger } from "../utils/logger.js";

let io;

export const initSocket = (httpServer) => {
    const allowedOrigins = process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
        : ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:5174', 'http://localhost:5175'];

    io = new Server(httpServer, {
        cors: {
            origin: allowedOrigins,
            credentials: true,
        }
    });

    io.on("connection", (socket) => {
        logger.info(`[Socket.io] Client connected: ${socket.id}`);

        // Le client rejoint la room correspondant au board qu'il visionne
        socket.on("join_board", (boardId) => {
            if (boardId) {
                const room = `board:${boardId}`;
                socket.join(room);
                logger.info(`[Socket.io] Socket ${socket.id} joined room ${room}`);
            }
        });

        // Le client quitte le board
        socket.on("leave_board", (boardId) => {
            if (boardId) {
                const room = `board:${boardId}`;
                socket.leave(room);
                logger.info(`[Socket.io] Socket ${socket.id} left room ${room}`);
            }
        });

        // Un utilisateur s'abonne à SA room personnelle (pour les notifications in-app)
        socket.on("join_user", (userId) => {
            if (userId) {
                const room = `user:${userId}`;
                socket.join(room);
                logger.info(`[Socket.io] Socket ${socket.id} joined personal room ${room}`);
            }
        });
        
        socket.on("leave_user", (userId) => {
            if (userId) {
                const room = `user:${userId}`;
                socket.leave(room);
            }
        });

        socket.on("disconnect", () => {
            logger.info(`[Socket.io] Client disconnected: ${socket.id}`);
        });
    });

    // ============================================
    // BRIDGE : EventBus -> Socket.IO
    // ============================================
    EventBus.on("board.updated", (payload) => {
        const { boardId, changes } = payload;
        if (boardId) {
            io.to(`board:${boardId}`).emit("board.updated", payload);
            logger.info(`[Socket.io->Room] Emitted board.updated to board:${boardId}`, changes);
        }
    });

    EventBus.on("invitation.created", (data) => {
        const { targetUserId, payload } = data;
        if (targetUserId) {
            io.to(`user:${targetUserId}`).emit("invitation.created", payload);
            logger.info(`[Socket.io->User] Emitted invitation.created to user:${targetUserId}`);
        }
    });

    EventBus.on("invitation.accepted", (data) => {
        const { targetUserId, boardId } = data;
        if (targetUserId) {
            io.to(`user:${targetUserId}`).emit("invitation.accepted", { boardId });
            logger.info(`[Socket.io->User] Emitted invitation.accepted to user:${targetUserId}`);
        }
    });

    EventBus.on("invitation.refused", (data) => {
        const { targetUserId, boardId } = data;
        if (targetUserId) {
            io.to(`user:${targetUserId}`).emit("invitation.refused", { boardId });
            logger.info(`[Socket.io->User] Emitted invitation.refused to user:${targetUserId}`);
        }
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};
