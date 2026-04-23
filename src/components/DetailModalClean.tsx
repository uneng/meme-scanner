import React, { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import type { Coin, DexscreenerData, Factor, RiskFlag, ChartData, SecurityReport, DataSourceStatus } from '../types';
import { ErrorBoundary } from './shared/ErrorBoundary';
import { ModalHeader } from './modal/ModalHeader';
import { FactorBreakdown } from './modal/FactorBreakdown';
import type { BundlerAnalysis } from '../utils/bundlerClient';
import { useAppContext } from '../context/AppContext';

const PriceChart = lazy(() => import('./modal/PriceChart').then((module) => ({ default: module.PriceChart })));
const ActionPanel = lazy(() => import('./modal/ActionPanel').then((module) => ({ default: module.ActionPanel })));
const SecurityAudit = lazy(() => import('./modal/SecurityAudit').then((module) => ({ default: module.SecurityAudit })));
const BundlerAudit = lazy(() => import('./modal/BundlerAudit').then((module) => ({ default: module.BundlerAudit })));

interface DetailModalCleanProps {
  coin: Coin;
  dataStatus: DataSourceStatus[];
  modalChartData: ChartData | null;
  modalChartMode: 'simulated' | 'live';
  modalFactors: Factor[];
  modalRiskFlags: RiskFlag[];
  modalAiAnalysis: string;
  modalDexsData: DexscreenerData | null;
  modalSecurityReport: SecurityReport | null;
  modalBundlerAnalysis: BundlerAnalysis | null;
  isCopied: boolean;
  onClose: () => void;
  onCopyContract: (e: React.MouseEvent) => void;
  onSimulate: () => void;
}

function formatRelativeTime(updatedAt: number | null) {
  if (!updatedAt) return 'Belum ada timestamp';

  const diffMinutes = Math.max(0, Math.round((Date.now() - updatedAt) / 60000));
  if (diffMinutes < 1) return 'Baru saja diperbarui';
  if (diffMinutes < 60) return `${diffMinutes}m lalu`;

  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}j lalu`;

  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}h lalu`;
}

function getStatusTone(state: DataSourceStatus['state']) {
  switch (state) {
    case 'live':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200';
    case 'syncing':
      return 'border-sky-500/30 bg-sky-500/10 text-sky-200';
    case 'fallback':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-200';
    case 'stale':
      return 'border-orange-500/30 bg-orange-500/10 text-orange-200';
    case 'error':
      return 'border-red-500/30 bg-red-500/10 text-red-200';
    default:
      return 'border-zinc-700/60 bg-zinc-800/60 text-zinc-300';
  }
}

function StatusBadge({ status }: { status: DataSourceStatus }) {
  return (
    <div className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] ${getStatusTone(status.state)}`}>
      {status.label} · {status.state}
    </div>
  );
}

function BlockFallback({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-zinc-800 bg-zinc-950/40 animate-pulse ${className}`}>
      <div className="h-40" />
    </div>
  );
}

export default function DetailModalClean({
  coin,
  dataStatus,
  modalChartData,
  modalChartMode,
  modalFactors,
  modalRiskFlags,
  modalAiAnalysis,
  modalDexsData,
  modalSecurityReport,
  modalBundlerAnalysis,
  isCopied,
  onClose,
  onCopyContract,
  onSimulate,
}: DetailModalCleanProps) {
  const { favorites, toggleFavorite, positions, togglePosition } = useAppContext();
  const isFavorite = favorites.includes(coin.ca);
  const isPosition = positions.includes(coin.ca);
  const chartStatus: DataSourceStatus = {
    key: 'chart',
    label: 'Chart',
    state: modalChartMode === 'live' ? 'live' : 'fallback',
    detail: modalChartMode === 'live'
      ? 'Grafik memakai pergerakan harga live dari market pair yang ditemukan.'
      : 'Grafik masih simulatif, dipakai sebagai panduan visual saat histori live belum tersedia.',
    updatedAt: null,
  };
  const scoreStatus: DataSourceStatus = {
    key: 'score',
    label: 'Score',
    state: modalFactors.length > 0 ? 'live' : 'fallback',
    detail: modalFactors.length > 0
      ? `Skor dirakit dari ${modalFactors.length} faktor feed, market, holder, dan heuristik risiko.`
      : 'Faktor skor tidak lengkap, jadi pembacaan ini sebaiknya dipakai dengan hati-hati.',
    updatedAt: null,
  };
  const auditStatus: DataSourceStatus = {
    key: 'audit',
    label: 'Audit',
    state: modalSecurityReport
      ? modalSecurityReport.status === 'Unknown'
        ? 'fallback'
        : 'live'
      : 'stale',
    detail: modalSecurityReport
      ? modalSecurityReport.status === 'Unknown'
        ? 'Laporan security ada, tetapi status audit masih terbatas atau belum konklusif.'
        : `Audit security tersedia dengan status ${modalSecurityReport.status}.`
      : 'Belum ada laporan security lengkap untuk coin ini.',
    updatedAt: null,
  };
  const provenanceStatuses = [...dataStatus, chartStatus, scoreStatus, auditStatus];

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
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(event) => event.stopPropagation()}
        className="bg-zinc-900 border border-zinc-800 max-w-4xl w-full rounded-3xl overflow-hidden max-h-[95vh] flex flex-col shadow-2xl"
      >
        <ModalHeader
          coin={coin}
          isFavorite={isFavorite}
          onToggleFavorite={toggleFavorite}
          isPosition={isPosition}
          onTogglePosition={() => togglePosition(coin.ca, Number(modalDexsData?.priceUsd || 0), coin.mc)}
          onClose={onClose}
          modalDexsData={modalDexsData}
        />

        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-linear-to-br from-zinc-800/50 to-zinc-900/50 rounded-2xl p-6 border border-zinc-700/50 shadow-lg"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-2">Trading Score</div>
                <span className="text-4xl sm:text-5xl font-mono font-bold text-transparent bg-clip-text bg-linear-to-br from-emerald-400 via-yellow-400 to-red-400">
                  {coin.score}
                  <span className="text-xl sm:text-2xl align-bottom ml-1 opacity-60">/100</span>
                </span>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest">Rekomendasi</div>
                <div className={`text-base sm:text-lg font-bold mt-1 ${
                  coin.score >= 85 ? 'text-emerald-400' :
                  coin.score >= 75 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {coin.score >= 85 ? 'HOLD JANGKA MENENGAH' :
                    coin.score >= 75 ? 'POSISI KECIL SAJA' : 'HANYA PANTAU'}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
          >
            <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 text-center">
              <div className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Market Cap</div>
              <div className="text-lg font-bold text-white">${coin.mc.toLocaleString()}</div>
            </div>
            <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 text-center">
              <div className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Liquidity</div>
              <div className="text-lg font-bold text-white">${coin.liq.toLocaleString()}</div>
            </div>
            <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 text-center">
              <div className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Volume 5m</div>
              <div className="text-lg font-bold text-white">${coin.vol5m.toLocaleString()}</div>
            </div>
            <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50 text-center">
              <div className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">Holders</div>
              <div className="text-lg font-bold text-white">{coin.holders.toLocaleString()}</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-linear-to-br from-zinc-800/50 to-zinc-900/50 rounded-2xl p-6 border border-zinc-700/50 shadow-lg"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-white">Data Provenance</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Ringkasan sumber data supaya keputusan Anda tetap membaca konteks live, fallback, dan data yang mulai tua.
                </p>
              </div>
              <div className="text-[11px] text-zinc-500 uppercase tracking-[0.24em] font-bold">
                Chart: {modalChartMode === 'live' ? 'live market feed' : 'simulatif'}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {provenanceStatuses.map((status) => (
                <StatusBadge key={status.key} status={status} />
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {provenanceStatuses.map((status) => (
                <div key={`${status.key}-detail`} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-300">{status.label}</div>
                    <div className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${getStatusTone(status.state)}`}>
                      {status.state}
                    </div>
                  </div>
                  <p className="text-sm leading-6 text-zinc-300">{status.detail}</p>
                  <div className="mt-3 text-[11px] font-medium text-zinc-500">
                    Update: {formatRelativeTime(status.updatedAt)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-linear-to-br from-red-900/20 to-zinc-900/50 rounded-2xl p-6 border border-red-800/50"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <h3 className="text-base font-semibold text-white">Risk Analysis</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {modalRiskFlags.length > 0 ? modalRiskFlags.map((flag, i) => (
                <span key={i} className="px-3 py-1 bg-red-900/50 text-red-300 text-sm rounded-full border border-red-700/50">
                  {flag.label}
                </span>
              )) : (
                <span className="text-zinc-400">No major risks detected</span>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50"
          >
            <h3 className="text-base font-semibold text-white mb-4">Price Performance</h3>
            <ErrorBoundary componentName="Grafik Harga">
              <Suspense fallback={<BlockFallback className="p-4" />}>
                <PriceChart
                  modalChartData={modalChartData}
                  modalChartMode={modalChartMode}
                />
              </Suspense>
            </ErrorBoundary>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50"
            >
              <h3 className="text-base font-semibold text-white mb-4">Scoring Factors</h3>
              <ErrorBoundary componentName="Faktor Analisis">
                <FactorBreakdown modalFactors={modalFactors} />
              </ErrorBoundary>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="space-y-4"
            >
              <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
                <h3 className="text-base font-semibold text-white mb-4">Security Audit</h3>
                <ErrorBoundary componentName="Security Audit">
                  <Suspense fallback={<BlockFallback />}>
                    <SecurityAudit report={modalSecurityReport} />
                  </Suspense>
                </ErrorBoundary>
              </div>

              <div className="bg-zinc-800/50 rounded-2xl p-6 border border-zinc-700/50">
                <h3 className="text-base font-semibold text-white mb-4">Bundler Analysis</h3>
                <ErrorBoundary componentName="Bundler Audit">
                  <Suspense fallback={<BlockFallback />}>
                    <BundlerAudit analysis={modalBundlerAnalysis} />
                  </Suspense>
                </ErrorBoundary>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-linear-to-br from-zinc-800/30 to-zinc-900/30 rounded-2xl p-6 border border-zinc-700/30"
          >
            <h3 className="text-base font-semibold text-zinc-300 mb-4">Additional Actions</h3>
            <ErrorBoundary componentName="Panel Aksi">
              <Suspense fallback={<BlockFallback className="p-4" />}>
                <ActionPanel
                  coin={coin}
                  modalAiAnalysis={modalAiAnalysis}
                  isCopied={isCopied}
                  onCopyContract={onCopyContract}
                  onSimulate={onSimulate}
                />
              </Suspense>
            </ErrorBoundary>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
