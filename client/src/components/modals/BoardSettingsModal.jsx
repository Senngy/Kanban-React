import { useState, useEffect } from "react";
import Modal from "react-modal";
import { updateBoard, deleteBoard } from "../../lib/services/board.service";
import toast from "react-hot-toast";
import { FaTimes, FaSave, FaTrash } from "react-icons/fa";
import { useBoard } from "../../lib/context/BoardContext";
import { useBoards } from "../../lib/context/BoardsContext";
import ModalConfirm from "./ModalConfirm";
import { useNavigate } from "react-router-dom";

Modal.setAppElement("#root");

export default function BoardSettingsModal({ isOpen, onRequestClose }) {
    const { activeBoard, fetchBoardDetails, setActiveBoard } = useBoard();
    const { fetchBoards } = useBoards();

    const [name, setName] = useState("");
    const [visibility, setVisibility] = useState("private");
    const [color, setColor] = useState("#6366f1");
    const [loading, setLoading] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (activeBoard) {
            setName(activeBoard.name || "");
            setVisibility(activeBoard.visibility || "private");
            setColor(activeBoard.color || "#6366f1");
        }
    }, [activeBoard]);

    if (!activeBoard) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setLoading(true);
        try {
            await updateBoard(activeBoard.id, { name, visibility, color });
            toast.success("Paramètres mis à jour");
            fetchBoardDetails(activeBoard.id);
            fetchBoards(); // Rafraîchir la liste dans le switch
            onRequestClose();
        } catch (err) {
            toast.error(err?.message || "Erreur de mise à jour");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        setLoading(true);
        try {
            await deleteBoard(activeBoard.id);
            toast.success("Tableau supprimé");
            fetchBoards();
            setActiveBoard(null);
            onRequestClose();
            setIsConfirmOpen(false);
            navigate("/");
        } catch (err) {
            toast.error(err?.message || "Erreur de suppression");
            setLoading(false);
            setIsConfirmOpen(false);
        }
    };

    const PRESET_COLORS = [
        "#ef4444", // Red
        "#f97316", // Orange
        "#eab308", // Yellow
        "#22c55e", // Green
        "#0ea5e9", // Sky
        "#6366f1", // Indigo
        "#a855f7", // Purple
        "#ec4899", // Pink
    ];

    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            className="modal-content bg-slate-800 border border-white/10 rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden outline-none"
            overlayClassName="modal-overlay bg-black/50 backdrop-blur-sm fixed inset-0 z-[200] flex items-center justify-center p-4"
        >
            <div className="flex items-center justify-between p-5 border-b border-white/5">
                <h2 className="text-lg font-bold text-white">Paramètres du Tableau</h2>
                <button onClick={onRequestClose} className="text-slate-400 hover:text-white transition-colors">
                    <FaTimes />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
                {/* Nom */}
                <div>
                    <label className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-2 block">
                        Nom du tableau
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50"
                        required
                    />
                </div>

                {/* Visibilité */}
                <div>
                    <label className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-2 block">
                        Visibilité
                    </label>
                    <select
                        value={visibility}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50"
                    >
                        <option value="private">Privé</option>
                        <option value="workspace">Workspace / Public</option>
                    </select>
                </div>

                {/* Couleur */}
                <div>
                    <label className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-2 block">
                        Couleur d'accentuation
                    </label>
                    <div className="flex gap-2 flex-wrap">
                        {PRESET_COLORS.map(c => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setColor(c)}
                                className={`w-8 h-8 rounded-full border-2 transition-transform ${color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'}`}
                                style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>
                </div>

                <div className="pt-2 space-y-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                    >
                        <FaSave size={14} />
                        {loading ? "Sauvegarde..." : "Enregistrer les paramètres"}
                    </button>

                    <div className="pt-4 border-t border-white/5">
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => setIsConfirmOpen(true)}
                            className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 hover:border-red-500/50 font-semibold py-2 rounded-xl text-sm transition-colors"
                        >
                            <FaTrash size={12} />
                            Supprimer le tableau
                        </button>
                    </div>
                </div>
            </form>

            <ModalConfirm
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Supprimer le tableau"
                message={`Êtes-vous sûr de vouloir supprimer le tableau "${activeBoard.name}" ? Cette action est irréversible et supprimera toutes les listes et cartes rattachées.`}
            />
        </Modal>
    );
}
