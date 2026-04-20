import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getCoinFeedClient,
  getCoinDetailClient,
  type PumpFunCoin,
} from "../api/pumpfunClient";
import type { Coin, DataSourceStatus } from "../types";
import { useAppContext } from "../context/AppContext";
import { DEFAULT_EXCHANGE_RATES } from "../utils/constants";

interface FeedResult {
  coins: Coin[];
  hasMore: boolean;
}

export function useCoinFeed(favoritesCas: string[] = [], positionsCas: string[] = []) {
  const { exchangeRates } = useAppContext();
  // Use live SOL price, fallback to safe default if not yet loaded
  const solPriceUsd =
    exchangeRates.solPriceUsd > 0
      ? exchangeRates.solPriceUsd
      : DEFAULT_EXCHANGE_RATES.solPriceUsd;

  const standardize = useCallback(
    (
      coin: PumpFunCoin,
      refTime: number = Date.now(),
      sol: number = solPriceUsd,
    ): Coin => {
      const diffMs = refTime - coin.created_timestamp;
      const ageSeconds = Math.floor(diffMs / 1000);
      const ageMinutes = Math.floor(diffMs / 60000);
      const ageHours = Math.floor(diffMs / 3600000);

      let displayAge = "Baru saja";
      if (ageHours > 0) {
        displayAge = `${ageHours} jam`;
      } else if (ageMinutes > 0) {
        displayAge = `${ageMinutes} menit`;
      } else if (ageSeconds > 0) {
        displayAge = `${ageSeconds} detik`;
      }

      const virtualSol = coin.virtual_sol_reserves || 0;
      const curveProgress = coin.complete
        ? 100
        : Math.min(99, Math.floor((virtualSol / 85000000000) * 100));

      const image = coin.image_uri?.startsWith("ipfs://")
        ? coin.image_uri.replace("ipfs://", "https://ipfs.io/ipfs/")
        : coin.image_uri;

      // Use live SOL price if usd_market_cap is not available
      const mc = coin.usd_market_cap
        ? Math.floor(coin.usd_market_cap)
        : Math.floor((coin.market_cap || 0) * sol);

      // Liquidity = virtualSol * LIQUIDITY_RATIO * SOL price
      const liq = Math.floor((virtualSol / 1e9) * 0.75 * sol);

      return {
        ca: coin.mint,
        name: coin.name || "Unnamed",
        symbol: coin.symbol || "???",
        image,
        ageMinutes,
        displayAge,
        mc,
        liq,
        vol5m: coin.volume_5m || 0,
        holders: coin.holder_count || 0,
        replyCount: coin.reply_count || 0,
        hasTG: !!coin.telegram,
        hasX: !!coin.twitter,
        twitterUrl: coin.twitter,
        telegramUrl: coin.telegram,
        complete: coin.complete || false,
        mayhem: coin.mayhem_state || "none",
        curveProgress,
        priceChange5m: null,
        isGraduated: false,
        riskFlags: [],
        score: 0,
      };
    },
    [solPriceUsd],
  );

  const [page, setPage] = useState(0);
  const limit = 50;

  const fetchFullFeed = async (currentPage: number): Promise<FeedResult> => {
    const pageIndexes = Array.from(
      { length: currentPage + 1 },
      (_, index) => index,
    );
    const feedPages = await Promise.all(
      pageIndexes.map((pageIndex) =>
        getCoinFeedClient({ offset: pageIndex * limit, limit }),
      ),
    );

    const data = feedPages.flat();
    const lastPage = feedPages[feedPages.length - 1] || [];

    // Time Calibration: Use the newest coin or local time, whichever is later
    const refTime =
      data.length > 0
        ? Math.max(...data.map((d) => d.created_timestamp), Date.now())
        : Date.now();

    let processed = data.map((c) => standardize(c, refTime, solPriceUsd));

    const presentCas = new Set(processed.map((c) => c.ca));
    
    // Combine Favorites and Positions for required syncing
    const requiredCas = Array.from(new Set([...favoritesCas, ...positionsCas]));
    const missingCas = requiredCas.filter((ca) => !presentCas.has(ca));

    if (missingCas.length > 0) {
      const missingData = await Promise.all(
        missingCas.map((ca) => getCoinDetailClient(ca)),
      );
      const standardizedMissing = missingData
        .filter((d): d is PumpFunCoin => d !== null)
        .map((c) => standardize(c, refTime, solPriceUsd));
      processed = [...processed, ...standardizedMissing];
    }

    const feedCas = new Set(data.map((c) => c.mint));

    // Strict Range: 10-90 mins
    const hasStrictOrganic = processed.some(
      (c) =>
        feedCas.has(c.ca) &&
        c.ageMinutes >= 10 &&
        c.ageMinutes < 90 &&
        !c.complete,
    );

    const isOrganicMatch = (c: Coin) => {
      if (c.complete || !feedCas.has(c.ca)) return false;

      // If we have coins in the target 10-90 min range, prioritize them
      if (hasStrictOrganic) {
        return c.ageMinutes >= 10 && c.ageMinutes < 90;
      }

      // Fallback: If no coins are in 10-90 range, show any coin launched (age > 0)
      return c.ageMinutes > 0 && c.ageMinutes < 90;
    };

    const deduped = new Map<string, Coin>();
    processed.forEach((coin) => {
      deduped.set(coin.ca, {
        ...coin,
        isOrganic: isOrganicMatch(coin),
      });
    });

    return {
      coins: Array.from(deduped.values()),
      hasMore: lastPage.length === limit,
    };
  };

  const {
    data,
    isFetching: isScanning,
    error: scanError,
    refetch,
    dataUpdatedAt,
  } = useQuery<FeedResult>({
    queryKey: [
      "coinFeed",
      favoritesCas.join(","),
      positionsCas.join(","),
      page,
      Math.round(solPriceUsd),
    ],
    queryFn: () => fetchFullFeed(page),
    refetchInterval: 60000,
    staleTime: 30000,
    placeholderData: (previousData) => previousData,
  });

  const coins = data?.coins || [];
  const hasMore = data?.hasMore || false;
  const feedStatus = useMemo<DataSourceStatus>(() => {
    const updatedAt = dataUpdatedAt || null;
    // Date.now is impure; allow this use here for status calculation
    // eslint-disable-next-line react-hooks/purity
    const ageMs = updatedAt ? Date.now() - updatedAt : null;
    const isStale = ageMs !== null && ageMs > 120_000;

    if (scanError) {
      return {
        key: "feed",
        label: "Feed",
        state: updatedAt ? "stale" : "error",
        detail: updatedAt
          ? "Feed lama dipakai karena refresh gagal"
          : "Feed gagal dimuat",
        updatedAt,
      };
    }

    if (isScanning && !updatedAt) {
      return {
        key: "feed",
        label: "Feed",
        state: "syncing",
        detail: "Mengambil feed terbaru",
        updatedAt: null,
      };
    }

    return {
      key: "feed",
      label: "Feed",
      state: isScanning ? "syncing" : isStale ? "stale" : "live",
      detail: isScanning
        ? "Menyegarkan feed"
        : isStale
          ? "Feed mulai stale"
          : `${coins.length} coin siap dipindai`,
      updatedAt,
    };
  }, [coins.length, dataUpdatedAt, isScanning, scanError]);

  const loadMore = () => setPage((prev) => prev + 1);

  return {
    coins,
    isScanning,
    scanError: scanError ? "Gagal memuat data. Cek koneksi internet." : null,
    fetchFeed: refetch,
    loadMore,
    hasMore,
    feedStatus,
    standardize,
  };
}
