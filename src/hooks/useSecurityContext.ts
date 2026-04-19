import { useState, useEffect, useRef, useCallback } from "react";
import type { Coin, DataSourceStatus, SecurityReport } from "../types";
import { type BundlerAnalysis, analyzeBundles } from "../utils/bundlerClient";
import { getSecurityReportClient } from "../api/rugcheckClient";
import { getTopHoldersClient } from "../api/pumpfunClient";

export interface CoinSecurityData {
  securityReport?: SecurityReport | null;
  bundlerAnalysis?: BundlerAnalysis | null;
  top10Percent?: number;
  isDevOut?: boolean;
  scannedAt?: number;
}

// In-memory persistent cache across re-renders (not lost on re-render, but cleared on page refresh)
const securityCache = new Map<string, CoinSecurityData>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes TTL

export function useSecurityContext() {
  const [securityData, setSecurityData] = useState<
    Map<string, CoinSecurityData>
  >(new Map(securityCache));
  const scanningRef = useRef<Set<string>>(new Set());
  const abortRef = useRef<AbortController | null>(null);

  const isCacheFresh = useCallback((ca: string): boolean => {
    const cached = securityCache.get(ca);
    if (!cached?.scannedAt) return false;
    return Date.now() - cached.scannedAt < CACHE_TTL_MS;
  }, []);

  const scanCoin = useCallback(
    async (coin: Coin, signal: AbortSignal): Promise<void> => {
      if (scanningRef.current.has(coin.ca) || isCacheFresh(coin.ca)) return;
      scanningRef.current.add(coin.ca);

      try {
        // Run RugCheck in parallel with Holder fetch
        const [securityReport, holdersData] = await Promise.all([
          getSecurityReportClient(coin.ca),
          // Only fetch top holders for non-graduated coins (pumpfun-native)
          !coin.isGraduated
            ? getTopHoldersClient(coin.ca, { signal }).catch(() => ({
                topHolderPercent: 0,
                top10Percent: 0,
                holders: [],
              }))
            : Promise.resolve({
                topHolderPercent: 0,
                top10Percent: 0,
                holders: [],
              }),
        ]);

        if (signal.aborted) return;

        const bundlerAnalysis = analyzeBundles(
          holdersData.holders,
          coin.creator,
        );

        const devInTopHolders = holdersData.holders?.find(
          (h) => h.address === coin.creator,
        );
        const isDevOut =
          !devInTopHolders || (devInTopHolders.percentage || 0) < 0.1;

        const result: CoinSecurityData = {
          securityReport,
          bundlerAnalysis,
          top10Percent: holdersData.top10Percent,
          isDevOut,
          scannedAt: Date.now(),
        };

        securityCache.set(coin.ca, result);

        setSecurityData((prev) => {
          const next = new Map(prev);
          next.set(coin.ca, result);
          return next;
        });
      } catch (err: unknown) {
        const e = err as Error;
        if ((e as { name?: string })?.name !== "AbortError") {
          // Store partial result to avoid retrying too soon
          const fallback: CoinSecurityData = {
            securityReport: null,
            bundlerAnalysis: null,
            scannedAt: Date.now(),
          };
          securityCache.set(coin.ca, fallback);
          setSecurityData((prev) => {
            const next = new Map(prev);
            next.set(coin.ca, fallback);
            return next;
          });
        }
      } finally {
        scanningRef.current.delete(coin.ca);
      }
    },
    [isCacheFresh],
  );

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Trigger background scans for the TOP N coins not yet scanned.
   * Called by useCoins whenever filteredCoins changes.
   */
  const queueScans = useCallback(
    (coins: Coin[], topN: number = 12, favoriteCas: string[] = []) => {
      // Clear any pending debounce timer
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

      debounceTimerRef.current = setTimeout(() => {
        // Cancel previous batch of actual requests
        if (abortRef.current) abortRef.current.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        // FILTER: 
        // 1. Koin Favorit wajib diaudit.
        // 2. Koin utama hanya jika skor > 35 atau vol > 500 (Kembali ke awal).
        const targets = coins
          .slice(0, topN)
          .filter((c) => 
            !isCacheFresh(c.ca) && 
            (favoriteCas.includes(c.ca) || c.score > 35 || c.vol5m > 500)
          );

        if (targets.length === 0) return;

        // Stagger requests to avoid rate limiting (300ms between each for public API safety)
        targets.forEach((coin, i) => {
          setTimeout(() => {
            if (!controller.signal.aborted) {
              scanCoin(coin, controller.signal);
            }
          }, i * 300);
        });
      }, 800); // 800ms debounce to wait for user to stop scrolling/filtering
    },
    [scanCoin, isCacheFresh],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  return {
    securityData,
    queueScans,
    getSecurityStatus: (coins: Coin[]): DataSourceStatus => {
      const targets = coins.slice(0, 10);
      const freshCount = targets.filter((coin) => isCacheFresh(coin.ca)).length;
      const scanningCount = targets.filter((coin) =>
        scanningRef.current.has(coin.ca),
      ).length;
      const latestScanAt = targets.reduce<number | null>((latest, coin) => {
        const scannedAt = securityData.get(coin.ca)?.scannedAt ?? null;
        return scannedAt && (!latest || scannedAt > latest)
          ? scannedAt
          : latest;
      }, null);

      if (targets.length === 0) {
        return {
          key: "security",
          label: "Security",
          state: "idle",
          detail: "Belum ada coin untuk discan",
          updatedAt: latestScanAt,
        };
      }

      if (scanningCount > 0) {
        return {
          key: "security",
          label: "Security",
          state: "syncing",
          detail: `${freshCount}/${targets.length} coin sudah diaudit`,
          updatedAt: latestScanAt,
        };
      }

      return {
        key: "security",
        label: "Security",
        state: freshCount === 0 ? "stale" : "live",
        detail: `${freshCount}/${targets.length} coin punya audit fresh`,
        updatedAt: latestScanAt,
      };
    },
    getSecurityForCoin: (ca: string): CoinSecurityData | undefined =>
      securityData.get(ca),
  };
}
