import { useState, useCallback, useRef } from "react";
import type {
  Coin,
  ChartData,
  DexscreenerData,
  Factor,
  HoldersData,
  RiskFlag,
  SecurityReport,
} from "../types";
import { getCoinDetailClient, getTopHoldersClient } from "../api/pumpfunClient";
import { getDexscreenerDataClient } from "../api/dexscreenerClient";
import { getSecurityReportClient } from "../api/rugcheckClient";
import { analyzeCoinWithGemini } from "../api/geminiClient";
import { analyzeBundles, type BundlerAnalysis } from "../utils/bundlerClient";
import {
  calculateLongTermScore,
  computeRiskFlags,
  computeFactors,
} from "../utils/scoringEngine";
import {
  generateHeuristicAnalysis,
  appendLivePricePoint,
  computeLiveChartData,
  computeChartDataSafe,
  type LivePricePoint,
} from "../utils/analysisClient";
import { analyzeBacktestSnapshots } from "../utils/backtest";
import { loadScanHistory } from "../utils/backtestStorage";
import { useAppContext } from "../context/AppContext";

const scoreCoin = (
  coin: Coin,
  backtestSummary: unknown,
  bundlerAnalysis?: BundlerAnalysis | null,
  securityReport?: SecurityReport | null,
): Coin => {
  const context = { backtestSummary, bundlerAnalysis, securityReport };
  const score = calculateLongTermScore(coin, context);
  const riskFlags = computeRiskFlags(coin, context);
  return { ...coin, riskFlags, score };
};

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

export function useModal() {
  const { exchangeRates, modalAmount, geminiApiKey } = useAppContext();

  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [modalChartData, setModalChartData] = useState<ChartData | null>(null);
  const [modalChartMode, setModalChartMode] = useState<"simulated" | "live">(
    "simulated",
  );
  const [modalFactors, setModalFactors] = useState<Factor[]>([]);
  const [modalRiskFlags, setModalRiskFlags] = useState<RiskFlag[]>([]);
  const [modalAiAnalysis, setModalAiAnalysis] = useState("");
  const [modalAiStarRating, setModalAiStarRating] = useState(0);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [modalDexsData, setModalDexsData] = useState<DexscreenerData | null>(
    null,
  );
  const [modalSecurityReport, setModalSecurityReport] =
    useState<SecurityReport | null>(null);
  const [modalBundlerAnalysis, setModalBundlerAnalysis] =
    useState<BundlerAnalysis | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const liveHistoryRef = useRef<LivePricePoint[]>([]);

  const stopLivePolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const pushLivePrice = useCallback((priceUsd: string | number) => {
    if (!priceUsd) return;
    liveHistoryRef.current = appendLivePricePoint(liveHistoryRef.current, {
      priceUsd: typeof priceUsd === "string" ? parseFloat(priceUsd) : priceUsd,
      timestamp: Date.now(),
    });
    const nextChartData = computeLiveChartData(liveHistoryRef.current);
    if (nextChartData) {
      setModalChartData(nextChartData);
      setModalChartMode("live");
    }
  }, []);

  const applyModalSnapshot = useCallback(
    (
      nextCoin: Coin,
      holdersData: Partial<HoldersData>,
      backtestResults: unknown,
      dexsData: DexscreenerData | null,
      securityReport: SecurityReport | null,
      bundlerAnalysis: BundlerAnalysis | null,
    ) => {
      const riskFlags = computeRiskFlags(nextCoin, {
        holdersData,
        dexsData: dexsData || undefined,
        backtestSummary: backtestResults,
        bundlerAnalysis,
        securityReport,
      });

      setSelectedCoin({ ...nextCoin, riskFlags });
      setModalDexsData(dexsData);
      setModalFactors(computeFactors(nextCoin, holdersData, backtestResults));
      setModalRiskFlags(riskFlags);

      if (dexsData?.priceUsd) {
        pushLivePrice(dexsData.priceUsd);
      } else {
        setModalChartData(computeChartDataSafe(nextCoin, dexsData));
        setModalChartMode("simulated");
      }
    },
    [pushLivePrice],
  );

  const showDetail = useCallback(
    async (coin: Coin) => {
      if (abortRef.current) abortRef.current.abort();
      stopLivePolling();
      const controller = new AbortController();
      abortRef.current = controller;
      liveHistoryRef.current = [];

      setSelectedCoin(coin);
      setShowModal(true);
      setModalChartData(null);
      setModalChartMode("simulated");
      setModalFactors([]);
      setModalRiskFlags([]);
      setModalAiAnalysis("");
      setModalDexsData(null);
      setModalSecurityReport(null);
      setModalBundlerAnalysis(null);
      setIsCopied(false);
      setModalAiStarRating(0);
      setIsAiLoading(false);

      try {
        const modalBacktestResults = analyzeBacktestSnapshots(
          loadScanHistory(),
        );

        const [pumpDetail, dexsData, securityReport] = await Promise.all([
          getCoinDetailClient(coin.ca, { signal: controller.signal }),
          getDexscreenerDataClient(coin.ca, { signal: controller.signal }),
          getSecurityReportClient(coin.ca),
        ]);

        if (controller.signal.aborted) return;

        setModalSecurityReport(securityReport);

        const updatedCoin = {
          ...coin,
          holders: pumpDetail?.holder_count || coin.holders,
          vol5m: pumpDetail?.volume_5m || coin.vol5m,
          creator: pumpDetail?.creator || coin.creator,
        };

        const canFetchTopHolders = !(
          updatedCoin.complete || dexsData?.isGraduated
        );
        const holdersData = canFetchTopHolders
          ? await getTopHoldersClient(coin.ca, { signal: controller.signal })
          : { topHolderPercent: 0, top10Percent: 0, holders: [] };

        if (controller.signal.aborted) return;

        // New Bundler Analysis
        const bundlerAnalysis = analyzeBundles(
          holdersData.holders,
          updatedCoin.creator,
        );
        setModalBundlerAnalysis(bundlerAnalysis);

        const enrichedCoin = scoreCoin(
          mergeLiveMarketData(updatedCoin, dexsData),
          modalBacktestResults,
          bundlerAnalysis,
          securityReport,
        );
        applyModalSnapshot(
          enrichedCoin,
          holdersData,
          modalBacktestResults,
          dexsData,
          securityReport,
          bundlerAnalysis,
        );

        // --- HEURISTIC FALLBACK FOR DETAIL MODAL ---
        setModalAiAnalysis(generateHeuristicAnalysis(enrichedCoin));

        pollRef.current = setInterval(async () => {
          try {
            const nextDexsData = await getDexscreenerDataClient(coin.ca, {
              signal: controller.signal,
            });
            if (controller.signal.aborted || !nextDexsData) return;

            const nextEnrichedCoin = scoreCoin(
              mergeLiveMarketData(updatedCoin, nextDexsData),
              modalBacktestResults,
              bundlerAnalysis,
              securityReport,
            );

            applyModalSnapshot(
              nextEnrichedCoin,
              holdersData,
              modalBacktestResults,
              nextDexsData,
              securityReport,
              bundlerAnalysis,
            );
          } catch (error: unknown) {
            const ee = error as Error;
            if ((ee as { name?: string })?.name !== "AbortError")
              console.warn("Polling harga live gagal:", ee);
          }
        }, 15000);
      } catch (error: unknown) {
        const ee = error as Error;
        if ((ee as { name?: string })?.name === "AbortError") return;
        console.error(error);
        setModalChartData(computeChartDataSafe(coin, null));
        setModalChartMode("simulated");
        const modalBacktestResults = analyzeBacktestSnapshots(
          loadScanHistory(),
        );
        const fallbackRiskFlags = computeRiskFlags(coin, {
          backtestSummary: modalBacktestResults,
        });
        setSelectedCoin({ ...coin, riskFlags: fallbackRiskFlags });
        setModalFactors(
          computeFactors(coin, { topHolderPercent: 0 }, modalBacktestResults),
        );
        setModalRiskFlags(fallbackRiskFlags);
        setModalAiAnalysis(
          generateHeuristicAnalysis({ ...coin, riskFlags: fallbackRiskFlags }),
        );
      }
    },
    [applyModalSnapshot, stopLivePolling],
  );

  const showAiDetail = useCallback(
    async (coin: Coin) => {
      if (abortRef.current) abortRef.current.abort();
      stopLivePolling();
      const controller = new AbortController();
      abortRef.current = controller;

      setSelectedCoin(coin);
      setShowAiModal(true);
      setModalAiAnalysis("");
      setModalAiStarRating(0);
      setIsAiLoading(true);

      try {
        const [pumpDetail, dexsData, securityReport] = await Promise.all([
          getCoinDetailClient(coin.ca, { signal: controller.signal }),
          getDexscreenerDataClient(coin.ca, { signal: controller.signal }),
          getSecurityReportClient(coin.ca),
        ]);

        if (controller.signal.aborted) return;

        const updatedCoin = {
          ...coin,
          holders: pumpDetail?.holder_count || coin.holders,
          vol5m: pumpDetail?.volume_5m || coin.vol5m,
          creator: pumpDetail?.creator || coin.creator,
        };

        const canFetchTopHolders = !(
          updatedCoin.complete || dexsData?.isGraduated
        );
        const holdersData = canFetchTopHolders
          ? await getTopHoldersClient(coin.ca, { signal: controller.signal })
          : { topHolderPercent: 0, top10Percent: 0, holders: [] };

        if (controller.signal.aborted) return;

        const bundlerAnalysis = analyzeBundles(
          holdersData.holders,
          updatedCoin.creator,
        );

        if (geminiApiKey) {
          const result = await analyzeCoinWithGemini(
            geminiApiKey,
            { ...updatedCoin, riskFlags: [] }, // temporary flags
            securityReport,
            bundlerAnalysis,
          );
          if (controller.signal.aborted) return;
          if (result) {
            setModalAiAnalysis(result.summary);
            setModalAiStarRating(result.starRating);
          }
        }
        setIsAiLoading(false);
      } catch (error) {
        console.error("AI Analysis Fetch Error:", error);
        if (!controller.signal.aborted) setIsAiLoading(false);
      }
    },
    [geminiApiKey, stopLivePolling],
  );

  const hideModal = useCallback(() => {
    stopLivePolling();
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setShowModal(false);
    setShowAiModal(false);
    setIsCopied(false);
  }, [stopLivePolling]);

  const copyContract = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!selectedCoin?.ca) return;
      navigator.clipboard.writeText(selectedCoin.ca).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 1500);
      });
    },
    [selectedCoin],
  );

  return {
    selectedCoin,
    showModal,
    showAiModal,
    modalChartData,
    modalChartMode,
    modalFactors,
    modalRiskFlags,
    modalAiAnalysis,
    modalAiStarRating,
    isAiLoading,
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
  };
}
