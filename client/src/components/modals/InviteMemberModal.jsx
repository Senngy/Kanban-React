import { useState } from "react";
import Modal from "react-modal";
import { inviteMember } from "../../lib/services/board.service";
import { FaTimes, FaPaperPlane } from "react-icons/fa";
import toast from "react-hot-toast";

Modal.setAppElement("#root");

export default function InviteMemberModal({ isOpen, onRequestClose, boardId, onInvited }) {
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("editor");
    const [loading, setLoading] = useState(false);

    const handleInvite = async (e) => {
        e.preventDefault();
        if (!email.trim()) return;
        setLoading(true);
        try {
            await inviteMember(boardId, email.trim(), role);
            toast.success(`Invitation envoyée à ${email}`);
            setEmail("");
            setRole("editor");
            onInvited?.();
            onRequestClose();
        } catch (err) {
            toast.error(err?.message || "Impossible d'envoyer l'invitation");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            className="modal-content bg-slate-800 border border-white/10 rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden outline-none"
            overlayClassName="modal-overlay bg-black/50 backdrop-blur-sm fixed inset-0 z-[200] flex items-center justify-center p-4"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/5">
                <h2 className="text-lg font-bold text-white">Inviter un membre</h2>
                <button onClick={onRequestClose} className="text-slate-400 hover:text-white transition-colors">
                    <FaTimes />
                </button>
            </div>

            {/* Body */}
            <form onSubmit={handleInvite} className="p-5 space-y-4">
                <div>
                    <label className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-1.5 block">
                        Adresse email
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="collaborateur@email.com"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
                        autoFocus
                        required
                    />
                </div>

                <div>
                    <label className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-1.5 block">
                        Rôle
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { value: "viewer", label: "Viewer", desc: "Lecture seule" },
                            { value: "editor", label: "Editor", desc: "Modifier" },
                            { value: "owner", label: "Owner", desc: "Tout gérer" },
                        ].map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setRole(opt.value)}
                                className={`p-3 rounded-xl text-center text-sm border transition-all ${role === opt.value
                                        ? "bg-indigo-500/15 border-indigo-500/50 text-indigo-300"
                                        : "bg-slate-900/30 border-white/5 text-slate-400 hover:border-white/20"
                                    }`}
                            >
                                <p className="font-semibold">{opt.label}</p>
                                <p className="text-[10px] mt-0.5 opacity-70">{opt.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={!email.trim() || loading}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                >
                    <FaPaperPlane size={12} />
                    {loading ? "Envoi…" : "Envoyer l'invitation"}
                </button>
            </form>
        </Modal>
    );
}
