import { createContext, useReducer, useContext, useEffect } from "react";
import { getMyInvitations, acceptInvitation, refuseInvitation } from "../services/invitation.service";
import { useAuth } from "../hooks/useAuth";
import { useUserSocket } from "../hooks/useUserSocket";
import toast from "react-hot-toast";
import { useBoards } from "./BoardsContext";

export const InvitationContext = createContext(null);

const invitationReducer = (state, action) => {
    switch (action.type) {
        case 'SET_INVITATIONS':
            return action.payload;
        case 'ADD_INVITATION':
            // Eviter les doublons potentiels (ex: REST fetch simultané au WS event)
            if (state.find(i => i.id === action.payload.id)) return state;
            toast(`Nouvelle invitation pour le tableau ${action.payload.boardName} !`, { icon: '🔔' });
            return [action.payload, ...state];
        case 'REMOVE_INVITATION':
            return state.filter(i => i.id !== action.payload);
        default:
            return state;
    }
};

export const InvitationProvider = ({ children }) => {
    const { user } = useAuth();
    const { fetchBoards } = useBoards(); // Nécessaire pour actualiser le Sidebar
    const [invitations, dispatch] = useReducer(invitationReducer, []);

    // S'abonne aux notifications WebSocket Push sur cet utilisateur
    useUserSocket(dispatch);

    // Initialisation via REST API
    useEffect(() => {
        if (user) {
            getMyInvitations()
                .then(data => dispatch({ type: 'SET_INVITATIONS', payload: data }))
                .catch(err => console.error("Erreur de chargement des invitations", err));
        } else {
            dispatch({ type: 'SET_INVITATIONS', payload: [] });
        }
    }, [user]);

    const handleAccept = async (id) => {
        try {
            await acceptInvitation(id);
            dispatch({ type: 'REMOVE_INVITATION', payload: id });
            toast.success("Invitation acceptée !");
            fetchBoards(); // Rafraîchit la lise de tableaux Sidebar
        } catch (err) {
            toast.error(err.message || "Erreur lors de l'acceptation");
        }
    };

    const handleRefuse = async (id) => {
        try {
            await refuseInvitation(id);
            dispatch({ type: 'REMOVE_INVITATION', payload: id });
            toast.success("Invitation refusée.");
        } catch (err) {
            toast.error(err.message || "Erreur lors du refus");
        }
    };

    return (
        <InvitationContext.Provider value={{ invitations, handleAccept, handleRefuse }}>
            {children}
        </InvitationContext.Provider>
    );
};

export const useInvitations = () => useContext(InvitationContext);
