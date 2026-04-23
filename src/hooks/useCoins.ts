import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { getBulkDexscreenerDataClient } from "../api/dexscreenerClient";
import { getBulkCoinDetailsClient } from "../api/pumpfunClient";
import {
  calculateLongTermScore,
  calculateWinRate,
  calculateEstROI,
  computeRiskFlags,
} from "../utils/scoringEngine";
import { saveScanSnapshot } from "../utils/backtestStorage";
import { SCORE_MODEL_VERSION } from "../utils/constants";
import type {
  Coin,
  DataSourceStatus,
  DexscreenerData,
  BacktestResults,
} from "../types";
import { useAppContext } from "../context/AppContext";
import { playSniperSound, playHoldSound } from "../utils/audioUtils";

// Import our new specialized hooks
import { useFavorites } from "./useFavorites";
import { useCoinFeed } from "./useCoinFeed";
import { useCoinFilters } from "./useCoinFilters";
import { useBacktest } from "./useBacktest";
import {
  useSecurityContext,
  type CoinSecurityData,
} from "./useSecurityContext";

const mergeLiveMarketData = (
  coin: Coin,
  dexsData: DexscreenerData | null,
): Coin => {
  if (!dexsData) return coin;
  const fdv =
    typeof dexsData.fdv === "string"
      ? parseFloat(dexsData.fdv)
      : dexsData.fdv || 0;
  const mcap =
    typeof dexsData.marketCap === "string"
      ? parseFloat(dexsData.marketCap)
      : dexsData.marketCap || 0;

  return {
    ...coin,
    mc: Math.floor(mcap || fdv || coin.mc || 0),
    liq: Math.floor(dexsData.liquidity || coin.liq || 0),
    vol5m: Math.floor(dexsData.volume5m || coin.vol5m || 0),
    priceChange5m: dexsData.priceChange5m ?? coin.priceChange5m ?? null,
    isGraduated: Boolean(dexsData.isGraduated || coin.isGraduated),
  };
};

const mergeLivePumpData = (
  coin: Coin,
  pumpData: { holder_count?: number; reply_count?: number } | null,
): Coin => {
  if (!pumpData) return coin;
  return {
    ...coin,
    holders: pumpData.holder_count ?? coin.holders,
    replyCount: pumpData.reply_count ?? coin.replyCount,
  };
};

const scoreCoin = (
  coin: Coin,
  backtestSummary: BacktestResults | null,
  tradingMode: "sniper" | "hold",
  secData?: CoinSecurityData,
): Coin => {
  const context = {
    backtestSummary,
    tradingMode,
    bundlerAnalysis: secData?.bundlerAnalysis,
    securityReport: secData?.securityReport,
    isDevOut: secData?.isDevOut,
  };
  const score = calculateLongTermScore(coin, context);
  const riskFlags = computeRiskFlags(coin, context);
  return { ...coin, riskFlags, score };
};

export function useCoins() {
  // eslint-disable-next-line react-hooks/purity
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
     
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const { exchangeStatus, enableSound, positions, togglePosition, setShowPositionsOnly, showPositionsOnly, enableAutoFavorite } = useAppContext();
  const { purgeOldFavorites, favorites, toggleFavorite } = useFavorites();
  const {
    coins: rawCoins,
    isScanning,
    scanError,
    fetchFeed,
    loadMore,
    hasMore,
    feedStatus,
  } = useCoinFeed(favorites, positions);
  const { securityData, queueScans, getSecurityStatus, getSecurityForCoin } =
    useSecurityContext();
  const {
    results: backtestSummary,
    isProcessing: isBacktestProcessing,
    lastComputedAt,
    runBacktest,
  } = useBacktest();

  const [coins, setCoins] = useState<Coin[]>([]);
  const [holderTrends, setHolderTrends] = useState<
    Map<string, "up" | "down" | "flat">
  >(new Map());
  const coinsRef = useRef<Coin[]>([]);
  const prevHoldersRef = useRef<Map<string, number>>(new Map());

  const [turboMode, setTurboMode] = useState(false);
  const {
    tradingMode,
    setTradingMode,
    filteredCoins,
    filteredCoinsRef,
    minScore,
    searchTerm,
    sortField,
    sortDirection,
    showFavoritesOnly,
    handleFilterScore,
    handleSearch,
    handleSort,
    toggleShowFavoritesOnly,
    hideDuplicates,
    toggleHideDuplicates,
    minCurve,
    setMinCurve,
  } = useCoinFilters(coins, favorites, positions);

  const [liveCount, setLiveCount] = useState(0);
  const avgScore = useMemo(() => {
    if (coins.length === 0) return 0;
    return Math.round(coins.reduce((a, c) => a + c.score, 0) / coins.length);
  }, [coins]);

  const estROI = useMemo(() => {
    if (!backtestSummary) return calculateEstROI(avgScore);
    const threshold = backtestSummary.thresholds.find(
      (g) => g.label === "score >= 80",
    );
    const useMeasured = threshold && threshold.resolved >= 5;
    return useMeasured
      ? `${threshold.avgReturnPct > 0 ? "+" : ""}${threshold.avgReturnPct.toFixed(1)}%`
      : calculateEstROI(avgScore);
  }, [backtestSummary, avgScore]);

  const winRate = useMemo(() => {
    if (!backtestSummary) return calculateWinRate(avgScore);
    const threshold = backtestSummary.thresholds.find(
      (g) => g.label === "score >= 80",
    );
    const useMeasured = threshold && threshold.resolved >= 5;
    return useMeasured
      ? Math.round(threshold.positiveWinRatePct)
      : calculateWinRate(avgScore);
  }, [backtestSummary, avgScore]);
  const [lastMarketRefreshAt, setLastMarketRefreshAt] = useState<number | null>(
    null,
  );
  const [marketRefreshErrorAt, setMarketRefreshErrorAt] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (rawCoins.length > 0) {
      const newTrends = new Map(holderTrends);

      const scored = rawCoins.map((c) => {
        const prev = prevHoldersRef.current.get(c.ca);
        if (prev !== undefined && c.holders !== prev) {
          newTrends.set(c.ca, c.holders > prev ? "up" : "down");
        } else if (prev === undefined) {
          newTrends.set(c.ca, "flat");
        }
        prevHoldersRef.current.set(c.ca, c.holders);

        return scoreCoin(
          c,
          backtestSummary,
          tradingMode,
          securityData.get(c.ca),
        );
      });

      const prevTopScore = Math.max(...coinsRef.current.map(c => c.score), 0);
      const newTopScore = Math.max(...scored.map(c => c.score), 0);
      
      if (enableSound && turboMode && newTopScore > 85 && newTopScore > prevTopScore) {
        if (tradingMode === "sniper") {
          playSniperSound();
        } else {
          playHoldSound();
        }
      }

      setCoins(scored);
      setHolderTrends(newTrends);
      coinsRef.current = scored;
      setLiveCount(scored.length);

      // JANGAN hapus koin yang ada dalam daftar "POSISI SAYA"
      purgeOldFavorites(scored, positions);

      // --- AUTO-FAVORITE ELITE ---
      // Jika koin memenuhi kriteria elit dan belum favorit, tambahkan otomatis
      if (enableAutoFavorite) {
        scored.forEach(coin => {
          const isElite = coin.score >= 85 && coin.mc >= 5000 && coin.curveProgress >= 50;
          const isAlreadyFavorite = favorites.includes(coin.ca);
          
          if (isElite && !isAlreadyFavorite) {
            console.log(`[Auto-Favorite] Menambahkan elit koin: ${coin.symbol} (Score: ${coin.score}, MC: $${coin.mc})`);
            toggleFavorite(coin.ca);
          }
        });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawCoins, backtestSummary, securityData, purgeOldFavorites, tradingMode, positions, favorites, enableAutoFavorite]);

  const backtestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Effect 2: Persistence & Background Analysis (Reacts ONLY to new Raw Feed data)
  useEffect(() => {
    if (rawCoins.length > 0) {
      if (backtestTimerRef.current) clearTimeout(backtestTimerRef.current);

      backtestTimerRef.current = setTimeout(() => {
        // Create a fresh score snapshot using the *current* model for historical tracking
        const currentlyScored = rawCoins.map((c) =>
          scoreCoin(c, backtestSummary, tradingMode),
        );
        const history = saveScanSnapshot(currentlyScored, SCORE_MODEL_VERSION);

        // Trigger the worker.
        runBacktest(history);
      }, 1000); // 1 second debounce
    }
    return () => {
      if (backtestTimerRef.current) clearTimeout(backtestTimerRef.current);
    };
  }, [rawCoins, runBacktest, backtestSummary, tradingMode]); // BacktestSummary added back but protected by debounce

  // Derived metrics
  useEffect(() => {
    // Derived metrics for avgScore, estROI and winRate are computed via useMemo above
  }, [coins, backtestSummary]);

  const refreshPrioritizedMetrics = useCallback(
    async (limit: number, offset: number = 0) => {
      const targets = filteredCoinsRef.current.slice(offset, offset + limit);
      if (!targets.length) return;

      const targetCas = targets.map((t) => t.ca);
      
      // Fetch Dexscreener and Pump.fun details in parallel
      const [updatesByCa, pumpUpdatesByCa] = await Promise.all([
        getBulkDexscreenerDataClient(targetCas),
        getBulkCoinDetailsClient(targetCas, { bypassCache: turboMode })
      ]);

      if (Object.keys(updatesByCa).length === 0 && Object.keys(pumpUpdatesByCa).length === 0) return;

      const rescoredCoins = coinsRef.current.map((coin) => {
        const dexsData = updatesByCa[coin.ca];
        const pumpData = pumpUpdatesByCa[coin.ca];
        
        if (!dexsData && !pumpData) return coin;

        let updatedCoin = coin;
        if (dexsData) updatedCoin = mergeLiveMarketData(updatedCoin, dexsData);
        if (pumpData) updatedCoin = mergeLivePumpData(updatedCoin, pumpData);

        return scoreCoin(
          updatedCoin,
          backtestSummary,
          tradingMode,
          securityData.get(coin.ca),
        );
      });

      setCoins(rescoredCoins);
      coinsRef.current = rescoredCoins;
      setLastMarketRefreshAt(Date.now());
      setMarketRefreshErrorAt(null);
    },
    [filteredCoinsRef, backtestSummary, securityData, tradingMode, turboMode],
  );

  useEffect(() => {
    if (!coins.length) return undefined;

    // Loop 1: FAST (Top 5 Coins every 15s, or 5s in Turbo)
    const fastInterval = setInterval(() => {
      refreshPrioritizedMetrics(5, 0).catch((err) => {
        setMarketRefreshErrorAt(Date.now());
        console.warn("Fast refresh failed:", err);
      });
    }, turboMode ? 5000 : 15000);

    // Loop 2: SLOW (Next 15 Coins every 45s, or 15s in Turbo)
    const slowInterval = setInterval(() => {
      refreshPrioritizedMetrics(15, 5).catch((err) => {
        console.warn("Slow refresh failed:", err);
      });
    }, turboMode ? 15000 : 45000);

    return () => {
      clearInterval(fastInterval);
      clearInterval(slowInterval);
    };
  }, [coins.length, refreshPrioritizedMetrics, turboMode]);

  // Effect: Queue background security scans whenever top visible coins change
  useEffect(() => {
    if (filteredCoins.length > 0) {
      queueScans(filteredCoins, 12, favorites);
    }
  }, [filteredCoins, queueScans, favorites]);

  const dataStatus = useMemo<DataSourceStatus[]>(() => {
    const marketStatus: DataSourceStatus = (() => {
      if (!coins.length) {
        return {
          key: "market",
          label: "Market",
          state: "idle",
          detail: "Menunggu coin tampil",
          updatedAt: lastMarketRefreshAt,
        };
      }

      if (
        marketRefreshErrorAt &&
        (!lastMarketRefreshAt || marketRefreshErrorAt > lastMarketRefreshAt)
      ) {
        return {
          key: "market",
          label: "Market",
          state: lastMarketRefreshAt ? "stale" : "error",
          detail: lastMarketRefreshAt
            ? "Refresh market gagal, data lama dipakai"
            : "Refresh market gagal",
          updatedAt: lastMarketRefreshAt,
        };
      }

      const isStale = lastMarketRefreshAt
        ? currentTime - lastMarketRefreshAt > 90_000
        : true;
      return {
        key: "market",
        label: "Market",
        state: lastMarketRefreshAt ? (isStale ? "stale" : "live") : "syncing",
        detail: lastMarketRefreshAt
          ? "Dex refresh aktif"
          : "Menunggu refresh Dex pertama",
        updatedAt: lastMarketRefreshAt,
      };
    })();

    const backtestStatus: DataSourceStatus = (() => {
      if (isBacktestProcessing) {
        return {
          key: "backtest",
          label: "Backtest",
          state: "syncing",
          detail: "Menghitung snapshot lokal",
          updatedAt: lastComputedAt,
        };
      }

      if (!backtestSummary) {
        return {
          key: "backtest",
          label: "Backtest",
          state: "idle",
          detail: "Menunggu histori cukup",
          updatedAt: lastComputedAt,
        };
      }

      return {
        key: "backtest",
        label: "Backtest",
        state: backtestSummary.resolved >= 5 ? "live" : "fallback",
        detail:
          backtestSummary.resolved >= 5
            ? "Sample backtest mulai valid"
            : "Sample backtest masih tipis",
        updatedAt: lastComputedAt,
      };
    })();


    return [
      feedStatus,
      marketStatus,
      exchangeStatus,
      getSecurityStatus(filteredCoins),
      backtestStatus,
    ];
  }, [
    backtestSummary,
    coins.length,
    exchangeStatus,
    feedStatus,
    filteredCoins,
    getSecurityStatus,
    isBacktestProcessing,
    lastComputedAt,
    lastMarketRefreshAt,
    marketRefreshErrorAt,
    currentTime,
  ]);

  return {
    coins,
    filteredCoins,
    liveCount,
    avgScore,
    estROI,
    winRate,
    isScanning,
    scanError,
    loadCoins: fetchFeed,
    loadMore,
    hasMore,
    minScore,
    searchTerm,
    sortField,
    sortDirection,
    backtestSummary,
    favorites,
    positions,
    showFavoritesOnly,
    showPositionsOnly,
    setShowPositionsOnly,
    filterScore: handleFilterScore,
    handleSearch,
    handleSort,
    toggleFavorite,
    togglePosition,
    toggleShowFavoritesOnly,
    hideDuplicates,
    toggleHideDuplicates,
    minCurve,
    setMinCurve,
    tradingMode,
    setTradingMode,
    holderTrends,
    dataStatus,
    getSecurityForCoin,
    turboMode,
    setTurboMode,
  };
}

export { useModal } from "./useModal";
