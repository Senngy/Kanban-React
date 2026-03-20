import Modal from "react-modal";

export default function CustomModal({ isOpen, onRequestClose, title, message, children, onConfirm }) {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      className="glass-panel p-5 w-full max-w-lg mx-auto my-auto outline-none flex flex-col max-h-[85vh] text-white border border-white/20 shadow-2xl"
      overlayClassName="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4"
    >
      <div className="flex flex-col w-full h-full overflow-hidden">
        {title && (
          <div className="flex justify-between items-center mb-4 shrink-0 px-1">

            <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>
            <button onClick={onRequestClose} className="text-slate-400 hover:text-white transition-colors p-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {message && <p className="mb-6 text-slate-300 text-sm shrink-0">{message}</p>}

        <div className="overflow-y-auto custom-scrollbar flex-1 pr-1 pb-2">
          {children}
        </div>

        {onConfirm && (
          <div className="flex gap-3 mt-6 pt-4 border-t border-white/10 shrink-0">
            <button
              onClick={onConfirm}
              className="flex-1 glass-button py-3 text-sm"
            >
              Confirmer
            </button>
            <button
              onClick={onRequestClose}
              className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-semibold transition-all"
            >
              Annuler
            </button>
          </div>
        )}
      </div>
    </Modal>

  );
}