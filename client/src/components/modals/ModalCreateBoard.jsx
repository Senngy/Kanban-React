import { useState } from "react";
import Modal from "react-modal";
import { useBoards } from "../../lib/context/BoardsContext";
import toast from "react-hot-toast";

Modal.setAppElement("#root");

export default function ModalCreateBoard({ isOpen, onRequestClose, onCreated }) {
    const { createBoard } = useBoards();
    const [name, setName] = useState("");
    const [visibility, setVisibility] = useState("private");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setLoading(true);
        try {
            const newBoard = await createBoard({ name, visibility });
            toast.success("Tableau créé avec succès !");
            onCreated(newBoard);
            setName("");
            onRequestClose();
        } catch (err) {
            toast.error(err.message || "Erreur lors de la création du tableau");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            className="modal-content glass-panel p-8 w-full max-w-md border border-white/20 outline-none"
            overlayClassName="modal-overlay bg-slate-950/60 backdrop-blur-sm fixed inset-0 z-[200] flex items-center justify-center p-4"
        >
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">Créer un nouveau tableau</h2>
                <button onClick={onRequestClose} className="text-slate-400 hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-xs uppercase tracking-widest text-slate-500 font-bold mb-2">
                        Nom du tableau
                    </label>
                    <input
                        type="text"
                        autoFocus
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="glass-input w-full py-2.5 px-4 text-sm"
                        placeholder="ex: Projet E-commerce"
                        required
                    />
                </div>

                <div>
                    <label className="block text-xs uppercase tracking-widest text-slate-500 font-bold mb-2">
                        Visibilité
                    </label>
                    <select
                        value={visibility}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="glass-input w-full py-2.5 px-4 text-sm"
                    >
                        <option value="private">Privé (Membres uniquement)</option>
                        <option value="public">Public (Tout le monde)</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading || !name.trim()}
                    className="glass-button w-full py-3 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/10 active:scale-95 transition-transform disabled:opacity-50"
                >
                    {loading ? "Création..." : "Créer le tableau"}
                </button>
            </form>
        </Modal>
    );
}
