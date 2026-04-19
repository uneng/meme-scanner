import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XIcon, 
  BookOpenIcon, 
  TargetIcon, 
  ZapIcon, 
  SearchIcon, 
  ShieldCheckIcon, 
  SparklesIcon, 
  BotIcon, 
  ArrowRightIcon 
} from '../icons/LucideIcons';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Section = ({ title, icon: Icon, children, color = 'emerald' }: { title: string, icon: React.ComponentType<{ className?: string }>, children: React.ReactNode, color?: string }) => (
  <div className="relative group">
    <div className={`absolute -inset-px bg-linear-to-r ${color === 'emerald' ? 'from-emerald-500/20 to-teal-500/20' : 'from-blue-500/20 to-indigo-500/20'} rounded-2xl blur-xs group-hover:blur-md transition-all opacity-50`} />
    <div className="relative bg-zinc-950/50 border border-white/5 rounded-2xl p-6 backdrop-blur-xl">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-xl ${color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'}`}>
          <Icon className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-black uppercase tracking-widest text-white">{title}</h3>
      </div>
      <div className="space-y-4 text-zinc-400 text-sm leading-relaxed">
        {children}
      </div>
    </div>
  </div>
);

const Highlight = ({ children }: { children: React.ReactNode }) => (
  <span className="text-emerald-400 font-bold bg-emerald-500/5 px-1.5 py-0.5 rounded-sm border-b border-emerald-500/30">
    {children}
  </span>
);

export default function GuideModal({ isOpen, onClose }: GuideModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-110 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/90 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-4xl max-h-[90vh] bg-zinc-950 border border-white/5 rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col"
          >
            {/* Mesh Background */}
            <div className="absolute top-0 inset-x-0 h-64 bg-linear-to-b from-emerald-500/10 via-emerald-500/5 to-transparent pointer-events-none" />
            
            {/* Header */}
            <div className="relative flex items-center justify-between px-8 py-8 border-b border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-black shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                  <BookOpenIcon className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tighter text-white">Panduan <span className="text-emerald-500 text-lg ml-1 opacity-50 tracking-normal font-medium">Command Center</span></h2>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em] mt-0.5">ANAKANJING.SOL Intelligence v2.0</p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="w-10 h-10 bg-zinc-900 border border-white/5 rounded-2xl flex items-center justify-center text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-8 py-10 custom-scrollbar space-y-12">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Section title="Trading Strategy" icon={TargetIcon}>
                  <p>
                    <Highlight>Sniper Mode</Highlight> dirancang untuk kecepatan. Jika Anda berburu koin yang rilis di bawah 15 menit, mode ini memberikan bobot besar pada volume awal dan progres kurva.
                  </p>
                  <p>
                    <Highlight>HODL Mode</Highlight> mencari stabilitas. Mode ini mengutamakan koin yang sudah melewati fase 30 menit dengan likuiditas yang terkunci aman dan holder organik.
                  </p>
                </Section>

                <Section title="Turbo Polling" icon={ZapIcon} color="blue">
                  <p>
                    Fitur ini meningkatkan frekuensi update data dari 15 detik menjadi <Highlight>5 detik</Highlight>. Sangat krusial untuk memantau "Holder Trends" dan perubahan volume yang tiba-tiba.
                  </p>
                  <p>
                    Gunakan Turbo saat Anda sedang menunggu titik entri yang presisi (Sniper) atau saat sedang memantau fase kritis koin.
                  </p>
                </Section>
              </div>

              <div className="space-y-6">
                <Section title="Robot Trading Integration" icon={BotIcon}>
                  <div className="flex items-start gap-4 bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl">
                    <div className="p-1.5 bg-emerald-500 rounded-lg text-black shrink-0">
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-xs space-y-2">
                        <p className="text-white font-bold uppercase tracking-wider italic">Cara Cepat Eksekusi:</p>
                        <ol className="list-decimal list-inside space-y-1 text-zinc-400 font-medium">
                            <li>Aktifkan <Highlight>Auto-Copy CA</Highlight> di sidebar.</li>
                            <li>Atur <Highlight>Threshold</Highlight> (misal 90+) agar hanya koin elit yang dicopy.</li>
                            <li>Terminal otomatis menyalin CA ke clipboard Anda.</li>
                            <li>Langsung <Highlight>Paste</Highlight> ke bot Telegram (Trojan/Maestro) Anda.</li>
                        </ol>
                    </div>
                  </div>
                </Section>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-zinc-900/30 border border-white/5 p-5 rounded-2xl text-center">
                    <div className="h-8 w-8 bg-blue-500/10 text-blue-400 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <ShieldCheckIcon className="w-4 h-4" />
                    </div>
                    <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-1">Security Audit</h4>
                    <p className="text-[10px] text-zinc-500 leading-relaxed font-medium">Terintegrasi langsung dengan <Highlight>RugCheck API</Highlight> untuk deteksi LP Lock dan Freeze Authority.</p>
                  </div>

                  <div className="bg-zinc-900/30 border border-white/5 p-5 rounded-2xl text-center">
                    <div className="h-8 w-8 bg-purple-500/10 text-purple-400 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <SparklesIcon className="w-4 h-4" />
                    </div>
                    <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-1">Intel Analysis</h4>
                    <p className="text-[10px] text-zinc-500 leading-relaxed font-medium">Klik ✨ untuk pemindaian <Highlight>AI Gemini</Highlight>. AI akan memberikan rincian psikologi dev dan risiko tersembunyi.</p>
                  </div>

                  <div className="bg-zinc-900/30 border border-white/5 p-5 rounded-2xl text-center">
                    <div className="h-8 w-8 bg-amber-500/10 text-amber-500 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <SearchIcon className="w-4 h-4" />
                    </div>
                    <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-1">Unique Only</h4>
                    <p className="text-[10px] text-zinc-500 leading-relaxed font-medium">Aktifkan <Highlight>Unique Tickers</Highlight> agar koin duplikat tidak memenuhi feed Anda.</p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-3xl text-center italic text-xs text-zinc-500">
                PENTING: Gunakan Skor (18-98) & Star Rating (1-5) sebagai filter pertama. <br/>
                Koin dengan skor {">"}85 adalah koin elit yang memiliki probabilitas keberhasilan teknis tinggi.
              </div>
            </div>

            {/* Footer */}
            <div className="relative p-6 border-t border-white/5 bg-zinc-900/20 text-center">
              <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.4em]">ANAKANJING.SOL &copy; 2026 Intelligence Operations</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
