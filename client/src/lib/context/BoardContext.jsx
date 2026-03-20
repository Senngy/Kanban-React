import { createContext, useState, useCallback, useContext } from "react";
import { getBoardById, getMembers } from "../services/board.service";
import { getLists } from "../services/list.service";
import { useAuth } from "../hooks/useAuth";

export const BoardContext = createContext(null);

export const BoardProvider = ({ children }) => {
    const { user } = useAuth();
    const [activeBoard, setActiveBoard] = useState(null);
    const [lists, setLists] = useState([]);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBoardDetails = useCallback(async (boardId) => {
        if (!user || !boardId) return;
        setLoading(true);
        setError(null);
        try {
            // Lazy loading : On charge le board et les listes, mais pas forcément les membres tout de suite.
            // (Bien qu'en pratique, avec une API rapide on peut le faire en parallèle pour simplifier)
            const [boardData, listsData] = await Promise.all([
                getBoardById(boardId),
                getLists(boardId)
            ]);
            setActiveBoard(boardData);
            setLists(listsData || []);
        } catch (err) {
            console.error("Error fetching board details:", err);
            setError("Impossible de charger le tableau.");
        } finally {
            setLoading(false);
        }
    }, [user]);

    const lazyLoadMembers = useCallback(async (boardId) => {
        if (!user || !boardId) return;
        try {
            const data = await getMembers(boardId);
            setMembers(data);
        } catch (err) {
            console.error("Error fetching board members:", err);
        }
    }, [user]);

    return (
        <BoardContext.Provider value={{
            activeBoard, setActiveBoard,
            lists, setLists,
            members, setMembers,
            loading, error, setError,
            fetchBoardDetails, lazyLoadMembers
        }}>
            {children}
        </BoardContext.Provider>
    );
};

export const useBoard = () => useContext(BoardContext);
