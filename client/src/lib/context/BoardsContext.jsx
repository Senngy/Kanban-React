import { createContext, useState, useEffect, useCallback, useContext } from "react";
import { getBoards, createBoard as createBoardApi } from "../services/board.service";
import { useAuth } from "../hooks/useAuth";

export const BoardsContext = createContext(null);

export const BoardsProvider = ({ children }) => {
    const { user } = useAuth();
    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBoards = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getBoards();
            setBoards(data);
        } catch (err) {
            console.error("Error fetching boards:", err);
            setError("Impossible de charger les tableaux.");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchBoards();
    }, [fetchBoards]);

    const createBoard = async (data) => {
        try {
            const newBoard = await createBoardApi(data);
            setBoards(prev => [...prev, newBoard]);
            return newBoard;
        } catch (err) {
            console.error("Error creating board:", err);
            throw err;
        }
    };

    return (
        <BoardsContext.Provider value={{ boards, loading, error, fetchBoards, createBoard }}>
            {children}
        </BoardsContext.Provider>
    );
};

export const useBoards = () => useContext(BoardsContext);
