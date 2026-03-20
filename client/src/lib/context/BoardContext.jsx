import { createContext, useCallback, useContext, useReducer, useState } from "react";
import { getBoardById, getMembers } from "../services/board.service";
import { getLists } from "../services/list.service";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";

export const BoardContext = createContext(null);

const boardReducer = (state, action) => {
    switch (action.type) {
        case 'SET_BOARD':
            return {
                ...state,
                activeBoard: action.payload.board,
                lists: action.payload.lists || []
            };
        case 'SET_MEMBERS':
            return { ...state, members: action.payload };
        
        case 'BOARD_UPDATED': {
            const { boardId, changes } = action.payload;
            if (!state.activeBoard || state.activeBoard.id !== boardId) return state;

            // Gestion granulaire des changements
            switch (changes.type) {
                case 'board_updated':
                    return { ...state, activeBoard: { ...state.activeBoard, ...changes.data } };
                
                case 'list_created':
                    return { ...state, lists: [...state.lists, changes.data].sort((a, b) => a.position - b.position) };
                
                case 'list_updated':
                    return {
                        ...state,
                        lists: state.lists.map(l => l.id === changes.data.id ? { ...l, ...changes.data } : l).sort((a, b) => a.position - b.position)
                    };
                
                case 'list_deleted':
                    return {
                        ...state,
                        lists: state.lists.filter(l => l.id !== changes.data.id)
                    };
                
                case 'list_copied':
                    return { ...state, lists: [...state.lists, changes.data].sort((a, b) => a.position - b.position) };

                case 'card_created':
                    return {
                        ...state,
                        lists: state.lists.map(l => 
                            l.id === changes.data.list_id 
                            ? { ...l, cards: [...(l.cards || []), changes.data] } 
                            : l
                        )
                    };

                case 'card_updated': {
                    const card = changes.data;
                    return {
                        ...state,
                        lists: state.lists.map(l => {
                            // 1. Si c'est la liste de destination (nouvelle ou actuelle)
                            if (l.id === card.list_id) {
                                const exists = l.cards?.find(c => c.id === card.id);
                                let newCards;
                                if (exists) {
                                    // Mise à jour simple dans la même liste
                                    newCards = l.cards.map(c => c.id === card.id ? { ...c, ...card } : c);
                                } else {
                                    // La carte arrive d'une autre liste
                                    newCards = [...(l.cards || []), card];
                                }
                                return { ...l, cards: newCards.sort((a, b) => a.position - b.position) };
                            }
                            // 2. Si c'est l'ancienne liste de la carte (on la retire)
                            if (l.cards?.find(c => c.id === card.id)) {
                                return { ...l, cards: l.cards.filter(c => c.id !== card.id) };
                            }
                            // 3. Sinon on ne change rien
                            return l;
                        })
                    };
                }

                case 'card_deleted':
                    return {
                        ...state,
                        lists: state.lists.map(l => ({
                            ...l,
                            cards: l.cards?.filter(c => c.id !== changes.data.id)
                        }))
                    };

                default:
                    // Fallback pour les changements globaux du board (legacy/fallback)
                    return { ...state, activeBoard: { ...state.activeBoard, ...changes } };
            }
        }
        default:
            return state;
    }
};

const initialState = {
    activeBoard: null,
    lists: [],
    members: [],
};

export const BoardProvider = ({ children }) => {
    const { user } = useAuth();
    const [state, dispatch] = useReducer(boardReducer, initialState);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Initialisation WebSocket
    useSocket(state.activeBoard?.id, dispatch);

    const fetchBoardDetails = useCallback(async (boardId) => {
        if (!user || !boardId) return;
        setLoading(true);
        setError(null);
        try {
            const [board, lists] = await Promise.all([
                getBoardById(boardId),
                getLists(boardId)
            ]);
            dispatch({ type: 'SET_BOARD', payload: { board, lists } });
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
            dispatch({ type: 'SET_MEMBERS', payload: data });
        } catch (err) {
            console.error("Error fetching board members:", err);
        }
    }, [user]);

    return (
        <BoardContext.Provider value={{
            activeBoard: state.activeBoard,
            setActiveBoard: (boardOrFn) => {
                const board = typeof boardOrFn === 'function' ? boardOrFn(state.activeBoard) : boardOrFn;
                dispatch({ type: 'SET_BOARD', payload: { board, lists: state.lists } });
            },
            lists: state.lists,
            setLists: (newListsOrFn) => {
                const newLists = typeof newListsOrFn === 'function' 
                    ? newListsOrFn(state.lists) 
                    : newListsOrFn;
                dispatch({ type: 'SET_BOARD', payload: { board: state.activeBoard, lists: newLists } });
            },
            members: state.members,
            loading, error, setError,
            fetchBoardDetails, lazyLoadMembers
        }}>
            {children}
        </BoardContext.Provider>
    );
};

export const useBoard = () => useContext(BoardContext);
