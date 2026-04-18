import { motion } from "framer-motion";
import { XIcon, StarIcon, SparklesIcon, SettingsIcon, ExternalLinkIcon } from "../icons/LucideIcons";
import type { Coin } from "../../types";

interface AiAnalysisModalProps {
  coin: Coin;
  analysis: string;
  starRating: number;
  isLoading: boolean;
  apiKey: string;
  onClose: () => void;
}

export default function AiAnalysisModal({
  coin,
  analysis,
  starRating,
  isLoading,
  apiKey,
  onClose,
}: AiAnalysisModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 overflow-hidden"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(event) => event.stopPropagation()}
        className="bg-zinc-900 border border-zinc-800 max-w-lg w-full rounded-3xl overflow-hidden shadow-2xl relative"
      >
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={onClose}
            className="w-10 h-10 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-2xl flex items-center justify-center transition-all active:scale-95"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400">
              <SparklesIcon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">
                Gemini Deep Analysis
              </h2>
              <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">
                {coin.name} ({coin.symbol})
              </p>
            </div>
          </div>

          <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 min-h-[200px] flex flex-col justify-center relative overflow-hidden">
             {/* Background Decoration */}
             <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
             
             <div className="flex items-center justify-between mb-4 relative z-10">
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em]">Rating Kepercayaan</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <StarIcon 
                      key={s} 
                      className={`w-4 h-4 ${s <= starRating ? 'text-yellow-400 fill-current' : 'text-zinc-800'}`} 
                    />
                  ))}
                </div>
             </div>

             {!apiKey ? (
               <div className="space-y-4 py-4 relative z-10 text-center">
                  <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto text-amber-400 mb-2">
                    <SettingsIcon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Setup Diperlukan</h3>
                  <p className="text-sm text-zinc-400 max-w-[280px] mx-auto leading-relaxed">
                    Anda belum memasukkan API Key Gemini. Analisis deep dive tidak dapat dilakukan.
                  </p>
                  <div className="pt-2">
                    <a 
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Dapatkan Key Gratis <ExternalLinkIcon className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-[10px] text-zinc-600 italic">Lalu tempelkan di Sidebar &gt; Gemini AI Integration</p>
               </div>
             ) : isLoading ? (
               <div className="space-y-4 relative z-10">
                  <div className="h-4 bg-zinc-800/80 rounded-full w-full animate-pulse" />
                  <div className="h-4 bg-zinc-800/80 rounded-full w-[90%] animate-pulse" />
                  <div className="h-4 bg-zinc-800/80 rounded-full w-[70%] animate-pulse" />
                  <div className="h-4 bg-zinc-800/80 rounded-full w-[80%] animate-pulse" />
               </div>
             ) : (
               <p className="text-base text-zinc-200 leading-relaxed font-medium italic relative z-10">
                 "{analysis || 'AI sedang merumuskan analisis terbaik untuk Anda...'}"
               </p>
             )}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
               <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Model: Gemini 2.0 Flash</span>
            </div>
            <button 
              onClick={onClose}
              className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all"
            >
              Tutup
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
