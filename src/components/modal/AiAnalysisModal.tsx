import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  XIcon, 
  StarIcon, 
  SparklesIcon, 
  SendIcon,
  Trash2Icon,
  MessageSquareIcon,
  BotIcon,
  UserIcon
} from "../icons/LucideIcons";
import type { Coin } from "../../types";
import { chatWithGemini, type ChatMessage } from "../../api/geminiClient";
import { chatStorage } from "../../utils/chatStorage";
import ConfirmModal from "./ConfirmModal";

interface AiAnalysisModalProps {
  coin: Coin;
  analysis: string;
  starRating: number;
  isLoading: boolean;
  apiKey: string;
  onClose: () => void;
  onStartAnalysis?: (coin: Coin) => void;
}

export default function AiAnalysisModal({
  coin,
  analysis,
  starRating,
  isLoading: initialLoading,
  apiKey,
  onClose,
  onStartAnalysis,
}: AiAnalysisModalProps) {
  // Initial messages setup
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = chatStorage.getChat(coin.ca);
    if (saved && saved.history.length > 0) return saved.history;
    if (analysis) return [{ role: "model", content: analysis }];
    return [];
  });
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  // Sync initial Props change (only if history is empty)
  useEffect(() => {
    if (messages.length === 0 && analysis) {
      const initialMsg: ChatMessage = { role: "model", content: analysis };
      const timer = setTimeout(() => {
        setMessages([initialMsg]);
        chatStorage.saveChat(coin.ca, [initialMsg], { summary: analysis, starRating });
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [coin.ca, analysis, starRating, messages.length]);

  // Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]); // Removed isTyping dependency to satisfy lint

  const handleSend = async () => {
    if (!input.trim() || isTyping || !apiKey) return;

    const userMsg: ChatMessage = { role: "user", content: input };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setIsTyping(true);

    try {
      const coinContext = `
Nama: ${coin.name} (${coin.symbol})
CA: ${coin.ca}
MC: $${coin.mc?.toLocaleString() || '0'}
Liq: $${coin.liq?.toLocaleString() || '0'}
Volume 5m: $${coin.vol5m?.toLocaleString() || '0'}
Holders: ${coin.holders?.toLocaleString() || '0'}
Age: ${coin.displayAge}
Curve Progress: ${coin.curveProgress}%
AI Confidence Rating: ${starRating}/5
      `.trim();

      const response = await chatWithGemini(apiKey, newHistory, input, coinContext);
      const aiMsg: ChatMessage = { role: "model", content: response };
      const finalizedHistory = [...newHistory, aiMsg];
      setMessages(finalizedHistory);
      chatStorage.saveChat(coin.ca, finalizedHistory);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearHistory = () => {
    setShowConfirm(true);
  };

  const confirmClearHistory = () => {
    chatStorage.deleteChat(coin.ca);
    setMessages(analysis ? [{ role: "model", content: analysis }] : []);
    setShowConfirm(false);
  };

  // Helper to highlight [PENGAKUAN] and [PERINGATAN]
  const formatContent = (text: string) => {
    return text.split(/(\[PENGAKUAN\]|\[PERINGATAN\])/g).map((part, i) => {
      if (part === "[PENGAKUAN]") return <span key={i} className="text-emerald-400 font-black tracking-widest">{part}</span>;
      if (part === "[PERINGATAN]") return <span key={i} className="text-amber-500 font-black tracking-widest">{part}</span>;
      return part;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 backdrop-blur-2xl z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        transition={{ type: "spring", damping: 30, stiffness: 400 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-950 border border-zinc-800/50 w-full max-w-2xl h-[85vh] flex flex-col rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
      >
        {/* Header section */}
        <div className="px-8 py-6 border-b border-zinc-900 flex items-center justify-between relative bg-linear-to-b from-blue-500/5 to-transparent">
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
               <SparklesIcon className="w-7 h-7 animate-pulse-slow" />
             </div>
             <div>
               <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                 Deep Intel Chat
                 <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded-md text-[9px] text-blue-400 uppercase tracking-widest">v2.5 Flash</span>
               </h2>
               <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">
                 {coin.name} ({coin.symbol}) • {coin.ca.slice(0, 6)}...
               </p>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleClearHistory}
              title="Reset Chat For This Coin"
              className="w-10 h-10 bg-zinc-900 border border-zinc-800 hover:bg-red-500/10 hover:border-red-500/30 text-zinc-500 hover:text-red-500 rounded-2xl flex items-center justify-center transition-all active:scale-90"
            >
              <Trash2Icon className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-2xl flex items-center justify-center transition-all active:scale-90"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Confidence Ribbon */}
        <div className="px-8 py-3 bg-zinc-900/30 border-b border-zinc-900 flex items-center justify-between">
           <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Rating Kepercayaan AI</span>
           <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <StarIcon 
                  key={s} 
                  className={`w-3.5 h-3.5 transition-all duration-500 ${s <= starRating ? 'text-blue-400 fill-current drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]' : 'text-zinc-800'}`} 
                />
              ))}
           </div>
        </div>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth"
        >
          <AnimatePresence initial={false}>
            {messages.length === 0 && !initialLoading && (
              <div className="h-full flex flex-col items-center justify-center text-center px-12 space-y-6">
                 <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500 animate-pulse">
                    <MessageSquareIcon className="w-10 h-10 shadow-[0_0_20px_rgba(59,130,246,0.3)]" />
                 </div>
                 <div>
                   <h3 className="text-lg font-black uppercase tracking-widest text-white mb-2">Belum Ada Analisis</h3>
                   <p className="text-xs text-zinc-500 font-bold leading-relaxed max-w-xs mx-auto">Klik tombol di bawah untuk memanggil AI Gemini membedah koin ini.</p>
                 </div>
                 <button
                   onClick={() => onStartAnalysis?.(coin)}
                   className="flex items-center gap-3 px-8 py-4 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white rounded-2xl shadow-xl shadow-blue-500/20 transition-all active:scale-95 group"
                 >
                   <SparklesIcon className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                   <span className="text-sm font-black uppercase tracking-widest">Mulai Analisis Sekarang</span>
                 </button>
              </div>
            )}

            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center ${
                  msg.role === 'model' ? 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20' : 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
                }`}>
                  {msg.role === 'model' ? <BotIcon className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                </div>
                <div className={`max-w-[85%] rounded-3xl p-5 shadow-sm ${
                  msg.role === 'model' 
                    ? 'bg-zinc-900/50 border border-zinc-800/50 text-zinc-200' 
                    : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-50 shadow-emerald-500/5'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                    {formatContent(msg.content)}
                  </p>
                </div>
              </motion.div>
            ))}

            {isTyping && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="flex gap-4"
              >
                <div className="w-10 h-10 shrink-0 rounded-2xl bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20 flex items-center justify-center">
                  <BotIcon className="w-5 h-5 animate-pulse" />
                </div>
                <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-3xl px-5 py-4 flex gap-1">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </motion.div>
            )}

            {initialLoading && messages.length === 0 && (
              <div className="space-y-6">
                 {[1,2,3].map(n => (
                   <div key={n} className="flex gap-4 opacity-50">
                      <div className="w-10 h-10 rounded-2xl bg-zinc-900 animate-pulse" />
                      <div className="h-16 bg-zinc-900 rounded-3xl w-full animate-pulse" />
                   </div>
                 ))}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-zinc-900 bg-zinc-950">
          {!apiKey ? (
            <div className="text-center py-2">
               <p className="text-xs text-zinc-600 mb-3">API Key Diperlukan untuk interaksi chat.</p>
               <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-[10px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-400">Dapatkan di Google AI Studio &rarr;</a>
            </div>
          ) : (
            <div className="relative group">
              <input
                type="text"
                placeholder="Tanyakan risk, dev wallet, atau potensi?"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={isTyping}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-6 pr-14 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all placeholder:text-zinc-600 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={isTyping || !input.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 text-white rounded-xl flex items-center justify-center transition-all active:scale-90"
              >
                <SendIcon className={`w-5 h-5 ${isTyping ? 'animate-pulse' : ''}`} />
              </button>
            </div>
          )}
          <div className="flex items-center justify-between mt-4 px-2">
             <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span className="text-[9px] font-black text-zinc-700 uppercase tracking-widest">Premium Intelligence Active</span>
             </div>
             <p className="text-[8px] text-zinc-800 font-bold uppercase tracking-[0.2em]">Memesin Scanner Core v3.0</p>
          </div>
        </div>
      </motion.div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Hapus Riwayat?"
        message="Percakapan dengan AI untuk koin ini akan dihapus secara permanen. Analisis awal tetap dipertahankan."
        confirmText="Hapus Sekarang"
        cancelText="Batal"
        onConfirm={confirmClearHistory}
        onCancel={() => setShowConfirm(false)}
      />
    </motion.div>
  );
}
