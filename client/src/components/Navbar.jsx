import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/hooks/useAuth";
import ModalTagManager from "./modals/ModalTagManager";
import { FaTags } from "react-icons/fa";
import NotificationBell from "./common/NotificationBell";

function Navbar() {
  const { user, logout } = useAuth();
  const [isTagsOpen, setIsTagsOpen] = useState(false);

  return (
    <nav className="w-full h-14 bg-slate-900 border-b border-white/10 flex items-center justify-between px-6 z-50 shrink-0">
      <div className="flex items-center">
        <Link to="/" className="text-xl font-black bg-gradient-to-r from-indigo-400 to-pink-500 bg-clip-text text-transparent hover:scale-105 transition-transform inline-block">
          KANBAN
        </Link>
      </div>

      <div className="flex items-center gap-2">
        {!user ? (
          <div className="flex gap-2">
            <Link to="/login" className="glass-button px-4 py-2 text-sm opacity-80 hover:opacity-100">
              Connexion
            </Link>
            <Link to="/register" className="glass-button px-4 py-2 text-sm">
              S'inscrire
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3 md:gap-6">
            
            <NotificationBell />

            <button
              onClick={() => setIsTagsOpen(true)}
              className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-sm font-semibold"
              title="Gérer les tags"
            >
              <FaTags className="text-indigo-400" />
              <span className="hidden sm:inline">Tags</span>
            </button>

            <div className="h-6 w-[1px] bg-white/10 hidden sm:block"></div>

            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Utilisateur</span>
              <span className="text-sm font-bold text-slate-200">{user.username}</span>
            </div>

            <button
              onClick={logout}
              className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-4 py-2 rounded-xl text-xs font-bold transition-all border border-rose-500/20"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>

      {isTagsOpen && (
        <ModalTagManager
          isOpen={isTagsOpen}
          onRequestClose={() => setIsTagsOpen(false)}
        />
      )}
    </nav>
  );
}

export default Navbar;
