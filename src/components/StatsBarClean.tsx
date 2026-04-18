import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../context/AppContext';

interface StatsBarCleanProps {
  liveCount: number;
  avgScore: number;
  estROI: string;
  winRate: number;
  onSimulate: () => void;
}

const NumberIndicator = ({ value, className }: { value: string | number; className?: string }) => (
  <AnimatePresence mode="wait">
    <motion.div
      key={value.toString()}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={className}
    >
      {value}
    </motion.div>
  </AnimatePresence>
);

export default function StatsBarClean({
  liveCount,
  avgScore,
  estROI,
  winRate,
  onSimulate,
}: StatsBarCleanProps) {
  const { modalAmount } = useAppContext();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
      <div className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800/50 shadow-lg shadow-black/20">
        <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Koin Terdeteksi</p>
        <NumberIndicator 
           value={liveCount}
           className="text-4xl font-mono font-bold text-white tracking-tighter"
        />
        <p className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 mt-1">
          <span className="inline-block w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          Live Update
        </p>
      </div>

      <div className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800/50 shadow-lg shadow-black/20">
        <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Avg Score</p>
        <NumberIndicator 
          value={avgScore} 
          className="text-4xl font-mono font-bold text-amber-400 tracking-tighter"
        />
        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Skala 100</p>
      </div>

      <div className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800/50 shadow-lg shadow-black/20">
        <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Bench ROI</p>
        <NumberIndicator 
          value={estROI} 
          className="text-4xl font-mono font-bold text-emerald-400 tracking-tighter"
        />
        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Target 80+</p>
      </div>

      <div className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800/50 shadow-lg shadow-black/20">
        <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Win Rate</p>
        <div className="flex items-end gap-3 mt-1">
          <NumberIndicator 
            value={`${winRate}%`} 
            className="text-4xl font-mono font-bold text-violet-400 tracking-tighter"
          />
          <div className="flex-1 pb-1">
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-linear-to-r from-violet-400 to-fuchsia-400"
                initial={{ width: 0 }}
                animate={{ width: `${winRate}%` }}
                transition={{ duration: 0.8, ease: "circOut" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800/50 flex items-center justify-between shadow-lg shadow-black/20">
        <div className="flex flex-col">
          <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-1">Modal Anda</p>
          <div className="text-xl font-bold tracking-tight text-white italic">
            Rp{modalAmount.toLocaleString('id-ID')}
          </div>
        </div>
        <button
          onClick={onSimulate}
          className="bg-white text-black text-[11px] font-black uppercase tracking-widest px-4 py-3 rounded-2xl hover:bg-emerald-400 transition-all active:scale-95 shadow-lg"
        >
          SIMULASI
        </button>
      </div>
    </div>
  );
}
