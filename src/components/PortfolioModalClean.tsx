import { motion } from 'framer-motion';
import { PORTFOLIO_WEIGHTS } from '../utils/constants';
import type { Coin } from '../types';
import type { ExchangeRates } from '../hooks/useExchangeRates';

interface PortfolioModalCleanProps {
  coins: Coin[];
  exchangeRates: ExchangeRates;
  modalAmount: number;
  onClose: () => void;
}

export default function PortfolioModalClean({
  coins,
  exchangeRates,
  modalAmount,
  onClose,
}: PortfolioModalCleanProps) {
  const top4 = [...coins].slice(0, 4);
  const avgTopScore =
    top4.length > 0
      ? Math.round(top4.reduce((acc, coin) => acc + coin.score, 0) / top4.length)
      : 70;
  const estimatedReturn = Math.max(0, Math.floor(80 + (avgTopScore - 50) * 2.2));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-xl z-60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(event) => event.stopPropagation()}
        className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-8 shadow-2xl"
      >
        <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Simulasi Portofolio Anda</h2>
        <p className="text-zinc-500 mb-8 text-xs leading-relaxed">
          Dengan modal{' '}
          <span className="text-emerald-400 font-mono font-bold text-base">
            Rp{modalAmount.toLocaleString('id-ID')}
          </span>
          , berikut alokasi berdasarkan hasil filter dan urutan tabel yang sedang aktif:
        </p>

        <div className="space-y-3">
          {top4.map((coin, index) => {
            const pct = PORTFOLIO_WEIGHTS[index];
            const allocation = Math.round(modalAmount * pct);

            return (
              <div
                key={coin.ca}
                className="flex justify-between items-center bg-zinc-950/50 border border-zinc-800/50 rounded-2xl p-4 transition-all hover:border-emerald-500/30"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={coin.image}
                    className="w-10 h-10 rounded-xl object-cover border border-zinc-800"
                    alt={coin.symbol}
                    onError={(event) => {
                      event.currentTarget.src = 'https://placehold.co/40x40/27272a/fcd34d?text=?';
                    }}
                  />
                  <div>
                    <div className="font-bold text-white">{coin.symbol}</div>
                    <div className="text-[9px] uppercase font-bold text-emerald-500 tracking-wider">
                      Score {coin.score} pts
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-zinc-100 italic">Rp{allocation.toLocaleString('id-ID')}</div>
                  <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                    ${Math.round(allocation / (exchangeRates.idrPerUsd || 15500))} USD | {Math.round(pct * 100)}%
                  </div>
                </div>
              </div>
            );
          })}

          {top4.length === 0 && (
            <div className="text-center py-12 text-zinc-600 italic">
              Scan terlebih dahulu untuk mendapatkan data koin terbaru.
            </div>
          )}
        </div>

        <div className="mt-8 bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 rounded-3xl p-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-500 mb-2">Estimasi Potensi Return</p>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-4xl font-black text-emerald-400">+{estimatedReturn}%</span>
          </div>
          <p className="text-[10px] text-emerald-600 mt-3 italic leading-relaxed">
            *Estimasi heuristik dari rata-rata skor pilihan teratas saat ini. Bukan proyeksi profit nyata.
          </p>
        </div>

        <button
          onClick={onClose}
          className="mt-8 w-full py-4 bg-white hover:bg-emerald-400 text-black font-black uppercase tracking-widest text-[11px] rounded-2xl transition-all active:scale-95 shadow-lg"
        >
          TUTUP SIMULASI
        </button>
      </motion.div>
    </motion.div>
  );
}
