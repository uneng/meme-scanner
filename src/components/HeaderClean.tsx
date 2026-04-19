import { RefreshCwIcon, SettingsIcon, HelpCircleIcon } from './icons/LucideIcons';
import { useAppContext } from '../context/AppContext';
import type { DataSourceStatus } from '../types';

interface HeaderCleanProps {
  isScanning: boolean;
  onScan: () => void;
  onShowGuide: () => void;
  dataStatus: DataSourceStatus[];
}

const statusClasses: Record<DataSourceStatus['state'], string> = {
  live: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  syncing: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  fallback: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  stale: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  error: 'border-red-500/30 bg-red-500/10 text-red-300',
  idle: 'border-zinc-700 bg-zinc-800/50 text-zinc-400',
};

const formatRelativeStatus = (updatedAt: number | null) => {
  if (!updatedAt) return 'belum ada data';

  const diffSeconds = Math.max(0, Math.round((Date.now() - updatedAt) / 1000));
  if (diffSeconds < 5) return 'baru saja';
  if (diffSeconds < 60) return `${diffSeconds} dtk lalu`;

  const diffMinutes = Math.round(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} mnt lalu`;

  const diffHours = Math.round(diffMinutes / 60);
  return `${diffHours} jam lalu`;
};

function StatusChip({ item }: { item: DataSourceStatus }) {
  return (
    <div className={`rounded-2xl border px-3 py-2 min-w-33.75 ${statusClasses[item.state]}`}>
      <div className="flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full bg-current opacity-90" />
        <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
      </div>
      <div className="mt-1 text-[11px] font-semibold leading-tight">{item.detail}</div>
      <div className="mt-1 text-[10px] opacity-70">{formatRelativeStatus(item.updatedAt)}</div>
    </div>
  );
}

export default function HeaderClean({
  isScanning,
  onScan,
  onShowGuide,
  dataStatus,
}: HeaderCleanProps) {
  const { modalAmount, setModalAmount, exchangeRates } = useAppContext();
  const warningStatuses = dataStatus.filter((item) => ['fallback', 'stale', 'error'].includes(item.state));

  return (
    <header className="rounded-4xl border border-zinc-800 bg-zinc-950/90 px-6 py-5 shadow-2xl backdrop-blur-xl">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-linear-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center text-sm font-black shadow-lg">
            SOL
          </div>
          <div>
            <h1 className="title-font text-xl sm:text-3xl font-semibold tracking-tighter">
              Memecoin Analyzer
            </h1>
            <p className="text-emerald-400 text-[11px] sm:text-xs font-medium flex items-center gap-1.5">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-pulse" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
              </span>
              SOLANA | REAL-TIME | 0-90 MENIT | AUTO 60 DETIK
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-end">
          <div className="bg-zinc-900 rounded-3xl px-5 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div>
              <p className="text-[11px] text-zinc-400 font-medium">Modal Anda</p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-3">
                <input
                  type="range"
                  min="100000"
                  max="2000000"
                  value={modalAmount}
                  step="50000"
                  onChange={(event) => setModalAmount(Number.parseInt(event.target.value, 10))}
                  className="w-full sm:w-36 accent-emerald-400 cursor-pointer"
                />
                <span className="font-mono text-lg font-semibold text-emerald-400">
                  Rp{modalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
            <div className="text-left text-xs sm:text-right">
              <p className="text-xs text-zinc-400">
                ~ {(modalAmount / (exchangeRates.idrPerUsd || 15500)).toFixed(0)} USD
              </p>
              <p className="text-[10px] text-zinc-500 font-medium">
                {exchangeRates.source === 'live' ? 'Kurs live' : 'Kurs fallback'}
              </p>
              <p className="text-[10px] text-zinc-500">
                1 SOL ~ Rp{Math.round(exchangeRates.idrPerSol || 0).toLocaleString('id-ID')}
              </p>
              <p className="text-[9px] text-amber-500 font-bold uppercase tracking-wider">Degen Zone</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onScan}
              disabled={isScanning}
              className="bg-linear-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 disabled:from-zinc-600 disabled:to-zinc-600 text-black font-semibold px-6 py-4 rounded-3xl flex items-center justify-center gap-3 text-sm shadow-xl transition-all active:scale-95 disabled:cursor-not-allowed min-w-52"
            >
              {isScanning ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>SCANNING...</span>
                </>
              ) : (
                <>
                  <span>SCAN TERBARU</span>
                  <RefreshCwIcon className="w-5 h-5" />
                </>
              )}
            </button>

            <button
               onClick={onShowGuide}
               className="w-10 h-10 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center transition-all active:scale-95 shrink-0"
               title="Panduan Penggunaan"
            >
               <HelpCircleIcon className="w-5 h-5" />
            </button>

            <button
              disabled
              title="Pengaturan (segera hadir)"
              className="cursor-not-allowed w-10 h-10 bg-zinc-800 hover:bg-zinc-700 rounded-2xl flex items-center justify-center text-xl transition-colors opacity-60 shrink-0"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 h-px bg-zinc-800" />

      <div className="mt-4">
        <div className="mb-2 text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">
          Data Trust Status
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
          {dataStatus.map((item) => (
            <StatusChip key={item.key} item={item} />
          ))}
        </div>
      </div>

      {warningStatuses.length > 0 && (
        <div className="mt-4 rounded-3xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
          <div className="text-[10px] font-black uppercase tracking-[0.24em] text-amber-300">
            Perhatian Data
          </div>
          <div className="mt-1 text-sm text-amber-100">
            {warningStatuses.map((item) => `${item.label}: ${item.detail}`).join(' | ')}
          </div>
        </div>
      )}
    </header>
  );
}
