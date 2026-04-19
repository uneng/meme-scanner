import { motion, AnimatePresence } from "framer-motion";
import { XIcon, AlertTriangleIcon } from "../icons/LucideIcons";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "danger" | "info";
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  variant = "danger",
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-xl z-100 flex items-center justify-center p-4 shadow-2xl"
          onClick={onCancel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-950 border border-white/5 w-full max-w-sm rounded-4xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] relative"
          >
            {/* Mesh Background Accent */}
            <div className={`absolute top-0 inset-x-0 h-32 bg-linear-to-b ${variant === 'danger' ? 'from-red-500/10' : 'from-blue-500/10'} to-transparent pointer-events-none`} />

            <div className="p-8 relative flex flex-col items-center text-center">
              {/* Icon Container */}
              <div className={`w-16 h-16 ${variant === 'danger' ? 'bg-red-500/10 text-red-500 shadow-red-500/20' : 'bg-blue-500/10 text-blue-500 shadow-blue-500/20'} rounded-3xl flex items-center justify-center mb-6 shadow-xl ring-1 ring-inset ${variant === 'danger' ? 'ring-red-500/20' : 'ring-blue-500/20'}`}>
                <AlertTriangleIcon className="w-8 h-8" />
              </div>

              <h3 className="text-xl font-black text-white tracking-tight mb-2">
                {title}
              </h3>
              <p className="text-sm text-zinc-500 font-medium leading-relaxed mb-8">
                {message}
              </p>

              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={onCancel}
                  className="px-6 py-3.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all active:scale-95"
                >
                  {cancelText}
                </button>
                <button
                  onClick={onConfirm}
                  className={`px-6 py-3.5 ${variant === 'danger' ? 'bg-linear-to-r from-red-600 to-rose-700 text-white shadow-red-500/20' : 'bg-linear-to-r from-blue-600 to-indigo-700 text-white shadow-blue-500/20'} shadow-lg rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all hover:brightness-110 active:scale-95`}
                >
                  {confirmText}
                </button>
              </div>
            </div>

            <button
              onClick={onCancel}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-zinc-600 hover:text-white transition-colors"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
