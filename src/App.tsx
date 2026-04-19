import { Suspense, lazy, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from './context/AppContext';
import { useCoins, useModal } from './hooks/useCoins';
import { useWorkflowAutomation } from './hooks/useWorkflowAutomation';
import HeaderClean from './components/HeaderClean';
import StatsBarClean from './components/StatsBarClean';
import CoinTableClean from './components/CoinTableClean';
import FloatingScrollButton from './components/FloatingScrollButton';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { SidebarFilters } from './components/SidebarFilters';

const BacktestPanel = lazy(() => import('./components/BacktestPanel'));
const DetailModalClean = lazy(() => import('./components/DetailModalClean'));
const PortfolioModalClean = lazy(() => import('./components/PortfolioModalClean'));
const AiAnalysisModal = lazy(() => import('./components/modal/AiAnalysisModal'));
const GuideModal = lazy(() => import('./components/modal/GuideModal'));

function PanelFallback({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-3xl border border-zinc-800 bg-zinc-900/60 animate-pulse ${className}`}>
      <div className="h-24" />
    </div>
  );
}

export default function AppShell() {
  const {
    filteredCoins,
    liveCount,
    avgScore,
    estROI,
    winRate,
    isScanning,
    scanError,
    loadCoins,
    loadMore,
    hasMore,
    backtestSummary,
    holderTrends,
    dataStatus,
    getSecurityForCoin,
    coins,
  } = useCoins();

  const { lastCopied, lastFavorited } = useWorkflowAutomation(coins);

  const {
    selectedCoin,
    showModal,
    showAiModal,
    modalAiAnalysis,
    modalAiStarRating,
    isAiLoading,
    modalChartData,
    modalChartMode,
    modalFactors,
    modalRiskFlags,
    modalDexsData,
    modalSecurityReport,
    modalBundlerAnalysis,
    isCopied,
    showDetail,
    showAiDetail,
    hideModal,
    copyContract,
    exchangeRates,
    modalAmount,
    geminiApiKey,
  } = useModal();

  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const { showBacktest } = useAppContext();

  const handleSimulate = () => {
    hideModal();
    setShowPortfolioModal(true);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex selection:bg-emerald-500/30">
      <SidebarFilters />

      <main className="flex-1 w-full lg:ml-72 flex flex-col min-h-screen">
        <div className="px-6 pt-20 lg:pt-8 pb-4 bg-linear-to-b from-zinc-950 via-zinc-950/95 to-zinc-950/0">
          <div className="max-w-(--breakpoint-xl) mx-auto">
            <HeaderClean
              isScanning={isScanning}
              onScan={loadCoins}
              onShowGuide={() => setShowGuide(true)}
              dataStatus={dataStatus}
            />
          </div>
        </div>

        <div className="max-w-(--breakpoint-xl) mx-auto w-full px-6 pb-12 flex-1">
          <ErrorBoundary componentName="Stats Bar">
            <StatsBarClean
              liveCount={liveCount}
              avgScore={avgScore}
              estROI={estROI}
              winRate={winRate}
              onSimulate={handleSimulate}
            />
          </ErrorBoundary>

          <AnimatePresence>
            {showBacktest && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                animate={{ height: 'auto', opacity: 1, marginBottom: 32 }}
                exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <ErrorBoundary componentName="Backtest Panel">
                  <Suspense fallback={<PanelFallback className="p-6" />}>
                    <BacktestPanel summary={backtestSummary} />
                  </Suspense>
                </ErrorBoundary>
              </motion.div>
            )}
          </AnimatePresence>

          <ErrorBoundary componentName="Coin Table">
            <CoinTableClean
              filteredCoins={filteredCoins}
              onRowClick={showDetail}
              onAiClick={showAiDetail}
              analyzingCa={isAiLoading ? selectedCoin?.ca : null}
              scanError={scanError}
              isScanning={isScanning}
              loadMore={loadMore}
              hasMore={hasMore}
              holderTrends={holderTrends}
              getSecurityForCoin={getSecurityForCoin}
            />
          </ErrorBoundary>

          <div className="mt-10 pt-8 border-t border-zinc-900">
            <p className="text-[10px] text-zinc-600 text-center uppercase tracking-widest font-black opacity-40">
              ANAKANJING.SOL Intelligence v2.0 | Real-time Pump.fun Feed | Auto Refresh 60s
            </p>
          </div>
        </div>

        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-100 flex flex-col items-center gap-3 w-full max-w-xs sm:max-w-md">
          <AnimatePresence>
            {lastCopied && (
              <motion.div
                key={`copy-${lastCopied.ca}`}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="px-6 py-3 bg-emerald-500 text-white rounded-full shadow-2xl shadow-emerald-500/40 flex items-center gap-3 border border-emerald-400/50 backdrop-blur-md"
              >
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span className="text-sm font-bold tracking-wide uppercase">
                  Copied {lastCopied.symbol}
                </span>
                <span className="text-[10px] opacity-70 font-mono">
                  {lastCopied.ca.slice(0, 4)}...{lastCopied.ca.slice(-4)}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {lastFavorited && (
              <motion.div
                key={`fav-${lastFavorited.ca}`}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="px-6 py-3 bg-amber-500 text-white rounded-full shadow-2xl shadow-amber-500/40 flex items-center gap-3 border border-amber-400/50 backdrop-blur-md"
              >
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span className="text-sm font-bold tracking-wide uppercase">
                  ⭐ Elite Pick: {lastFavorited.symbol}
                </span>
                <span className="text-[10px] opacity-70 font-mono">
                  Added to Favorites
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <FloatingScrollButton />
      </main>

      <AnimatePresence>
        {showModal && selectedCoin && (
          <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />}>
            <DetailModalClean
              coin={selectedCoin}
              dataStatus={dataStatus}
              modalChartData={modalChartData}
              modalChartMode={modalChartMode}
              modalFactors={modalFactors}
              modalRiskFlags={modalRiskFlags}
              modalAiAnalysis={modalAiAnalysis}
              modalDexsData={modalDexsData}
              modalSecurityReport={modalSecurityReport}
              modalBundlerAnalysis={modalBundlerAnalysis}
              isCopied={isCopied}
              onClose={hideModal}
              onCopyContract={copyContract}
              onSimulate={handleSimulate}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAiModal && selectedCoin && (
          <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />}>
            <AiAnalysisModal
              coin={selectedCoin}
              analysis={modalAiAnalysis}
              starRating={modalAiStarRating}
              isLoading={isAiLoading}
              apiKey={geminiApiKey}
              onClose={hideModal}
              onStartAnalysis={showAiDetail}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPortfolioModal && (
          <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />}>
            <PortfolioModalClean
              coins={filteredCoins}
              exchangeRates={exchangeRates}
              modalAmount={modalAmount}
              onClose={() => setShowPortfolioModal(false)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGuide && (
          <Suspense fallback={<div className="fixed inset-0 z-110 bg-black/90 backdrop-blur-xl" />}>
            <GuideModal
              isOpen={showGuide}
              onClose={() => setShowGuide(false)}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
}
