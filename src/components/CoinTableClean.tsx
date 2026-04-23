import { motion, AnimatePresence } from 'framer-motion';
import CoinRowClean from './CoinRowClean';
import { type Coin } from '../types';
import { TableHeader } from './table/TableHeader';
import { useAppContext } from '../context/AppContext';
import { TableRowSkeleton } from './shared/Skeleton';
import { type CoinSecurityData } from '../hooks/useSecurityContext';

interface CoinTableCleanProps {
  filteredCoins: Coin[];
  onRowClick: (coin: Coin) => void;
  scanError: string | null;
  isScanning?: boolean;
  loadMore?: () => void;
  hasMore?: boolean;
  getSecurityForCoin?: (ca: string) => CoinSecurityData | undefined;
  holderTrends?: Map<string, 'up' | 'down' | 'flat'>;
  onAiClick: (coin: Coin) => void;
  analyzingCa?: string | null;
}

export default function CoinTableClean({
  filteredCoins,
  onRowClick,
  scanError,
  isScanning,
  loadMore,
  hasMore,
  getSecurityForCoin,
  holderTrends,
  onAiClick,
  analyzingCa,
}: CoinTableCleanProps) {
  const { favorites, toggleFavorite, showFavoritesOnly, tradingMode, positions, positionsData, showPositionsOnly } = useAppContext();

  return (
    <div className="bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl border border-zinc-800">
      <div className="overflow-x-auto">
        <table className="w-full">
          <TableHeader />
          <tbody className="divide-y divide-zinc-800/30 text-sm">
            <AnimatePresence mode="popLayout" initial={false}>
              {isScanning ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <motion.tr
                    key={`skeleton-${i}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={8}>
                      <TableRowSkeleton />
                    </td>
                  </motion.tr>
                ))
              ) : filteredCoins.length > 0 ? (
                filteredCoins.map((coin) => (
                  <CoinRowClean
                    key={coin.ca}
                    coin={coin}
                    onRowClick={onRowClick}
                    isFavorite={favorites.includes(coin.ca)}
                    onToggleFavorite={toggleFavorite}
                    isPosition={positions.includes(coin.ca)}
                    positionData={positionsData[coin.ca]}
                    securityData={getSecurityForCoin?.(coin.ca)}
                    tradingMode={tradingMode}
                    holderTrend={holderTrends?.get(coin.ca)}
                    onAiClick={onAiClick}
                    isAnalyzing={analyzingCa === coin.ca}
                  />
                ))
              ) : scanError ? (
                <motion.tr
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td colSpan={8} className="text-center py-20">
                    <div className="text-red-400 text-lg font-medium tracking-tight">
                      [ERROR] {scanError}
                    </div>
                    <div className="text-zinc-500 text-sm mt-3 font-medium uppercase tracking-widest">
                      Coba lakukan scan ulang atau cek koneksi
                    </div>
                  </td>
                </motion.tr>
              ) : (
                <motion.tr
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td colSpan={8} className="text-center py-24 px-8">
                    <div className="text-zinc-400 text-xl font-bold tracking-tight">
                      Tidak ada koin {showFavoritesOnly ? 'favorit ' : showPositionsOnly ? 'posisi ' : ''}di range 0-90 menit
                    </div>
                    <div className="text-zinc-600 text-xs mt-3 uppercase tracking-[0.2em] font-bold">
                      Tunggu refresh otomatis atau klik tombol SCAN TERBARU
                    </div>
                  </td>
                </motion.tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
      {hasMore && loadMore && (
        <div className="p-4 text-center">
          <button
            onClick={loadMore}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium"
            disabled={isScanning}
          >
            {isScanning ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  );
}
