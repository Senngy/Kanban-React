import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useBoards } from "../lib/context/BoardsContext";
import { useBoard } from "../lib/context/BoardContext";
import { useAuth } from "../lib/hooks/useAuth";
import {
    FaChevronDown,
    FaPlus,
    FaCrown,
    FaPen,
    FaEye,
    FaSignOutAlt,
    FaUserShield,
    FaUserMinus,
    FaCog
} from "react-icons/fa";
import { updateMemberRole, removeMember, leaveBoard, createBoard, getBoards, getMembers, getBoardById } from "../lib/services/board.service";
import InviteMemberModal from "./modals/InviteMemberModal";
import BoardSettingsModal from "./modals/BoardSettingsModal";
import toast from "react-hot-toast";

/* ─── tiny helpers ───────────────────────────────────── */
const ROLE_META = {
    owner: { icon: FaCrown, color: "text-amber-400", label: "Owner" },
    editor: { icon: FaPen, color: "text-indigo-400", label: "Editor" },
    viewer: { icon: FaEye, color: "text-slate-400", label: "Viewer" },
};

function useClickOutside(ref, handler) {
    useEffect(() => {
        const cb = (e) => { if (ref.current && !ref.current.contains(e.target)) handler(); };
        document.addEventListener("mousedown", cb);
        return () => document.removeEventListener("mousedown", cb);
    }, [ref, handler]);
}

/* ─── avatar badge ────────────────────────────────────── */
function MemberAvatar({ member, isOwner, onManage }) {
    const initials = (member.user?.username || member.User?.username || "??").substring(0, 2).toUpperCase();
    const roleMeta = ROLE_META[member.role] || ROLE_META.viewer;
    const RoleIcon = roleMeta.icon;

    return (
        <div
            className="relative group cursor-pointer"
            onClick={() => isOwner && onManage(member)}
            title={`${member.user?.username || member.User?.username} — ${roleMeta.label}`}
        >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-slate-900 flex items-center justify-center text-[11px] font-bold text-white hover:z-10 transition-transform hover:scale-110">
                {(member.user?.avatar_url || member.User?.avatar_url) ? (
                    <img src={member.user?.avatar_url || member.User?.avatar_url} alt={member.user?.username || member.User?.username} className="w-full h-full rounded-full object-cover" />
                ) : (
                    initials
                )}
            </div>
            {/* role badge */}
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center ${roleMeta.color}`}>
                <RoleIcon size={8} />
            </div>
        </div>
    );
}

/* ─── MEMBER MANAGEMENT POPOVER ───────────────────────── */
function MemberPopover({ member, boardId, onClose, onRefresh, currentUserId }) {
    const ref = useRef(null);
    useClickOutside(ref, onClose);

    const isCurrentUser = member.user_id === currentUserId;

    const handleChangeRole = async (newRole) => {
        try {
            await updateMemberRole(boardId, member.user_id, newRole);
            toast.success(`Rôle changé en ${newRole}`);
            onRefresh();
            onClose();
        } catch {
            toast.error("Impossible de changer le rôle");
        }
    };

    const handleRemove = async () => {
        try {
            await removeMember(boardId, member.user_id);
            toast.success(`${member.User?.username} retiré du tableau`);
            onRefresh();
            onClose();
        } catch {
            toast.error("Impossible de retirer le membre");
        }
    };

    return (
        <div ref={ref} className="absolute top-12 right-0 w-56 bg-slate-800 border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
            {/* header */}
            <div className="p-3 border-b border-white/5 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                    {(member.user?.username || member.User?.username || "??").substring(0, 2).toUpperCase()}
                </div>
                <div>
                    <p className="text-sm font-semibold text-white">{member.user?.username || member.User?.username}</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">{member.role}</p>
                </div>
            </div>

            {/* role options */}
            <div className="p-2">
                <p className="text-[10px] text-slate-500 uppercase font-semibold px-2 mb-1">Changer le rôle</p>
                {["owner", "editor", "viewer"].map(role => {
                    const meta = ROLE_META[role];
                    const Icon = meta.icon;
                    return (
                        <button
                            key={role}
                            onClick={() => handleChangeRole(role)}
                            disabled={member.role === role}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors
                ${member.role === role ? "bg-white/5 text-white font-semibold" : "text-slate-300 hover:bg-white/5"}`}
                        >
                            <Icon size={12} className={meta.color} />
                            {meta.label}
                        </button>
                    );
                })}
            </div>

            {/* remove */}
            {!isCurrentUser && (
                <div className="p-2 border-t border-white/5">
                    <button
                        onClick={handleRemove}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                        <FaUserMinus size={12} />
                        Retirer du tableau
                    </button>
                </div>
            )}
        </div>
    );
}

/* ═══════════════════ BOARD TOOLBAR ═══════════════════ */
export default function BoardToolbar() {
    const { boards, createBoard: contextCreateBoard } = useBoards();
    const { activeBoard, members, lazyLoadMembers } = useBoard();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [managedMember, setManagedMember] = useState(null);
    const [boardName, setBoardName] = useState("")
    const [creating, setCreating] = useState(false)

    const switcherRef = useRef(null);
    useClickOutside(switcherRef, () => setIsSwitcherOpen(false));



    const currentMember = members?.find(m => m.user_id === user?.id);
    const isOwner = currentMember?.role === "owner";

    const handleCreateBoard = async () => {

        if (!boardName.trim()) {
            toast.error("Nom du tableau requis")
            return
        }

        try {

            setCreating(true)

            const board = await contextCreateBoard({
                name: boardName,
                visibility: "private"
            })

            setBoardName("")

            navigate(`/boards/${board.id}`)

            toast.success("Tableau créé")

        } catch {
            toast.error("Impossible de créer le tableau")
        }
        finally {
            setCreating(false)
        }

    }

    const handleLeave = async () => {
        if (!activeBoard) return;
        try {
            await leaveBoard(activeBoard.id);
            toast.success("Vous avez quitté le tableau");
            navigate("/");
        } catch {
            toast.error("Impossible de quitter (êtes-vous le dernier owner ?)");
        }
    };

    const refreshMembers = () => {
        if (activeBoard) lazyLoadMembers(activeBoard.id);
    };

    return (
        <div className="flex items-center justify-between px-6 py-2.5 bg-slate-800/60 border-b border-white/5 backdrop-blur-md shrink-0">
            <div className="flex items-center gap-2 relative w-72">

                <input
                    value={boardName}
                    onChange={(e) => setBoardName(e.target.value)}
                    placeholder={activeBoard ? activeBoard.name : "Créer un tableau"}
                    className="w-full px-3 py-1.5 bg-slate-800 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />

                {/* ── LEFT: Board Switcher ──────────────────────── */}
                <div className="flex items-center gap-4 relative" ref={switcherRef}>
                    <button
                        onClick={() => setIsSwitcherOpen(v => !v)}
                        className="flex items-center gap-2 text-base font-bold text-white hover:text-indigo-300 transition-colors"
                    >
                        <FaChevronDown className={`text-[10px] text-slate-400 transition-transform ${isSwitcherOpen ? "rotate-180" : ""}`} />
                    </button>

                    {isSwitcherOpen && (
                        <div className="absolute top-10 left-0 w-64 bg-slate-900 border border-slate-700/50 rounded-xl shadow-2xl z-[100] overflow-hidden">
                            {boards.length === 0 ? (
                                <p className="p-3 text-xs text-slate-400">
                                    Aucun tableau
                                </p>
                            ) : (
                                <div className="p-3 border-b border-white/5 text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                                    Mes Tableaux
                                </div>
                            )}
                            <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                {boards?.map(b => (
                                    <button
                                        key={b.id}
                                        className={`w-full flex items-center gap-3 p-3 text-left hover:bg-white/5 transition-colors ${activeBoard?.id === b.id ? "bg-indigo-500/10 border-l-2 border-indigo-500" : "border-l-2 border-transparent"
                                            }`}
                                        onClick={() => {
                                            navigate(`/boards/${b.id}`);
                                            setIsSwitcherOpen(false);
                                        }}
                                    >
                                        <div
                                            className="w-3 h-3 rounded-sm shrink-0"
                                            style={{ backgroundColor: b.color || "#6366f1" }}
                                        />
                                        <span className="text-sm font-medium text-slate-200 truncate">{b.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <button
                        onClick={handleCreateBoard}
                        disabled={creating}
                        className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-xs font-semibold text-white"
                    >
                        Create
                    </button>
                </div>
            </div>

            {/* ── RIGHT: Members + Actions ─────────────────── */}
            <div className="flex items-center gap-5 relative">
                {/* member avatars (stacked) */}
                {activeBoard && (

                    <div className="flex items-center -space-x-2">
                        {members?.slice(0, 5).map(member => (
                            <MemberAvatar
                                key={member.id}
                                member={member}
                                isOwner={isOwner}
                                onManage={setManagedMember}
                            />
                        ))}

                        {members && members.length > 5 && (
                            <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-300">
                                +{members.length - 5}
                            </div>
                        )}

                        {/* invite button */}
                        <button
                            className="w-8 h-8 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500 hover:bg-indigo-500/10 transition-all ml-1"
                            title="Inviter un membre"
                            onClick={() => setIsInviteOpen(true)}
                        >
                            <FaPlus size={10} />
                        </button>
                    </div>
                )}

                {/* divider */}
                {activeBoard && (
                    <>

                        <div className="h-6 w-px bg-white/10" />

                        {/* leave button for non-owners */}
                        {!isOwner && (
                            <button
                                onClick={handleLeave}
                                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition-colors"
                                title="Quitter ce tableau"
                            >
                                <FaSignOutAlt size={12} />
                                <span className="hidden sm:inline">Quitter</span>
                            </button>
                        )}

                        {/* settings button for owners */}

                        {isOwner && (
                            <button
                                onClick={() => setIsSettingsOpen(true)}
                                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors"
                                title="Paramètres du tableau"
                            >
                                <FaCog size={14} />
                                <span className="hidden sm:inline">Paramètres</span>
                            </button>
                        )}


                        {/* ── Member Management Popover ── */}
                        {managedMember && isOwner && (
                            <MemberPopover
                                member={managedMember}
                                boardId={activeBoard.id}
                                currentUserId={user?.id}
                                onClose={() => setManagedMember(null)}
                                onRefresh={refreshMembers}
                            />
                        )}
                    </>

                )}
            </div>

            {activeBoard && (
                <InviteMemberModal
                    isOpen={isInviteOpen}
                    onRequestClose={() => setIsInviteOpen(false)}
                    boardId={activeBoard.id}
                    onInvited={refreshMembers}
                />
            )}
            {activeBoard && (
                <BoardSettingsModal
                    isOpen={isSettingsOpen}
                    onRequestClose={() => setIsSettingsOpen(false)}
                />
            )}
        </div>
    );
}
