import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/hooks/useAuth";
import ModalTagManager from "./modals/ModalTagManager";
import { FaTags } from "react-icons/fa";

function Navbar() {
  const { user, logout } = useAuth();
  const [isTagsOpen, setIsTagsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] px-4 pt-4 pointer-events-none">
      <div className="navbar glass-panel px-6 py-2 flex justify-between items-center pointer-events-auto">
        <div className="flex-1">
          <Link to="/" className="text-2xl font-black bg-gradient-to-r from-indigo-400 to-pink-500 bg-clip-text text-transparent hover:scale-105 transition-transform inline-block">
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
