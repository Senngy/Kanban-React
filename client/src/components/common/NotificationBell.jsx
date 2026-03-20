import { useState, useRef, useEffect } from 'react';
import { FaBell, FaCheck, FaTimes } from 'react-icons/fa';
import { useInvitations } from '../../lib/context/InvitationContext';

export default function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const { invitations, handleAccept, handleRefuse } = useInvitations();
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Helper pour générer les initiales UI SaaS
    const getInitials = (name) => {
        if (!name) return "?";
        return name.substring(0, 2).toUpperCase();
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-slate-300 hover:text-white transition-colors rounded-full hover:bg-white/10"
                title="Notifications"
            >
                <FaBell className="text-[17px] drop-shadow-sm" />
                {invitations.length > 0 && (
                    <span className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow shadow-rose-500/50 animate-pulse">
                        {invitations.length}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-800 border border-white/10 rounded-xl shadow-2xl py-2 z-50 overflow-hidden origin-top-right animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-white/10 bg-slate-800/50">
                        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                            Invitations en attente
                            {invitations.length > 0 && (
                                <span className="bg-indigo-500 text-white text-[10px] px-2 py-0.5 rounded-full">{invitations.length}</span>
                            )}
                        </h3>
                    </div>
                    
                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                        {invitations.length === 0 ? (
                            <div className="px-4 py-8 text-center text-sm text-slate-400 flex flex-col items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-slate-700/50 flex items-center justify-center border border-white/5">
                                    <FaBell className="text-slate-500 text-xl" />
                                </div>
                                Aucune nouvelle invitation.
                            </div>
                        ) : (
                            invitations.map((invite) => {
                                // Gère le format payload backend vs relation DB (REST vs WebSockets)
                                const boardName = invite.boardName || invite.board?.name || "Tableau inconnu";
                                const inviterName = invite.invitedBy?.username || invite.inviter?.username || "Un utilisateur";
                                const inviterAvatar = invite.invitedBy?.avatar_url || invite.inviter?.avatar_url;

                                return (
                                    <div key={invite.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors group">
                                        <div className="flex items-start gap-4">
                                            {inviterAvatar ? (
                                                <img src={inviterAvatar} alt={inviterName} className="w-10 h-10 rounded-full object-cover border border-white/10" />
                                            ) : (
                                                <div className="w-10 h-10 min-w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]">
                                                    {getInitials(inviterName)}
                                                </div>
                                            )}
                                            
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-slate-300">
                                                    <span className="font-bold text-slate-100">{inviterName}</span> vous invite sur :
                                                </p>
                                                <p className="text-sm font-bold text-indigo-400 mt-0.5 truncate">{boardName}</p>
                                                
                                                <div className="flex gap-2 mt-3 opacity-90 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={() => handleAccept(invite.id)}
                                                        className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold py-1.5 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm shadow-indigo-500/20"
                                                    >
                                                        <FaCheck /> Accepter
                                                    </button>
                                                    <button 
                                                        onClick={() => handleRefuse(invite.id)}
                                                        className="flex-1 bg-slate-700 hover:bg-rose-500 hover:text-white text-slate-300 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                                                    >
                                                        <FaTimes /> Refuser
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
