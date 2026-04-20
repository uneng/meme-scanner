import { getApiUrl } from "../utils/apiConfig";
import { getCached } from "../utils/cache";
import type { HoldersData } from "../types";
import { fetchWithRetry } from "./apiClient";

export interface PumpFunCoin {
  mint: string;
  name: string;
  symbol: string;
  image_uri: string;
  created_timestamp: number;
  usd_market_cap: number;
  market_cap?: number;
  virtual_sol_reserves: number;
  complete: boolean;
  volume_5m?: number;
  holder_count?: number;
  reply_count?: number;
  telegram?: string;
  twitter?: string;
  creator?: string; // Captured from detail API
  mayhem_state?: string;
}

export const getCoinFeedClient = async ({
  signal,
  offset = 0,
  limit = 50,
}: { signal?: AbortSignal; offset?: number; limit?: number } = {}): Promise<
  PumpFunCoin[]
> => {
  const key = `pumpfun_feed_${offset}_${limit}`;
  return getCached(
    key,
    async () => {
      const res = await fetchWithRetry(
        getApiUrl(
          "pumpfun",
          `/coins?offset=${offset}&limit=${limit}&sort=created_timestamp&order=desc&includeNsfw=false`,
        ),
        { signal, retries: 2, backoff: 1000 },
      );

      if (!res.ok) throw new Error(`Feed fetch gagal: ${res.status}`);
      return res.json();
    },
    30000,
  ); // Cache for 30 seconds
};

export const getCoinDetailClient = async (
  mint: string,
  { signal, bypassCache = false }: { signal?: AbortSignal; bypassCache?: boolean } = {},
): Promise<PumpFunCoin | null> => {
  const key = `pumpfun_detail_${mint}`;
  
  const fetchFn = async () => {
    try {
      const res = await fetchWithRetry(
        getApiUrl("pumpfun", `/coins/${mint}`),
        {
          signal,
          retries: 2,
          backoff: 800,
        },
      );
      if (!res.ok) return null;
      return res.json();
    } catch (error: unknown) {
      const e = error as Error;
      if ((e as { name?: string })?.name === "AbortError") throw e;
      console.error("Detail fetch gagal:", e);
      return null;
    }
  };

  if (bypassCache) return fetchFn();

  return getCached(
    key,
    fetchFn,
    60000,
  ); // Cache for 60 seconds
};

/**
 * Fetches details for multiple coins in parallel. 
 * Useful for real-time holder count synchronization.
 */
export const getBulkCoinDetailsClient = async (
  mints: string[],
  { signal, bypassCache = false }: { signal?: AbortSignal; bypassCache?: boolean } = {},
): Promise<Record<string, PumpFunCoin>> => {
  if (mints.length === 0) return {};

  const details = await Promise.all(
    mints.map((mint) => getCoinDetailClient(mint, { signal, bypassCache })),
  );

  const result: Record<string, PumpFunCoin> = {};
  details.forEach((d) => {
    if (d) result[d.mint] = d;
  });

  return result;
};

export const getTopHoldersClient = async (
  ca: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<HoldersData> => {
  const key = `pumpfun_holders_${ca}`;
  return getCached(
    key,
    async () => {
      try {
        // Stage 1: Try Advanced API (includes rich data like SOL balance)
        let res: Response | null = null;
        try {
          res = await fetchWithRetry(
            getApiUrl(
              "pumpfunAdvanced",
              `/coins/top-holders-and-sol-balance/${ca}`,
            ),
            { 
              signal, 
              retries: 0, 
              timeout: 4000, 
            }, 
          );
        } catch (error) {
          console.warn(`[API] Advanced holders timeout/error for ${ca}. Switching to Frontend API...`);
        }

        let data;
        let rawHolders: unknown[] = [];

        if (res && res.ok) {
          data = await res.json();
          rawHolders = data?.topHolders || [];
        } else {
          // Stage 2: Fallback to Stable Frontend API
          const fallbackRes = await fetchWithRetry(
            getApiUrl("pumpfun", `/balances/${ca}?limit=50&offset=0`),
            { signal, retries: 2, backoff: 1000 },
          );

          if (!fallbackRes.ok)
            return { topHolderPercent: 0, top10Percent: 0, holders: [] };

          data = await fallbackRes.json();
          rawHolders = Array.isArray(data) ? data : data?.balances || [];
        }

        const TOTAL_SUPPLY = 1_000_000_000;

        if (rawHolders.length > 0) {
          // Map and normalize fields (handle address vs wallet, balance vs amount)
          type RawHolder = {
            address?: string;
            wallet?: string;
            account?: string;
            amount?: number;
            balance?: number;
            percentage?: number;
          };
          const holders = rawHolders.map((h: unknown) => {
            const hh = h as RawHolder;
            const amount = hh.amount ?? hh.balance ?? 0;
            return {
              address: hh.address ?? hh.wallet ?? hh.account,
              amount,
              percentage: hh.percentage ?? (amount / TOTAL_SUPPLY) * 100,
            };
          }).filter(h => h.address).map(h => ({ ...h, address: h.address as string }));

          const top1 = holders[0];
          const top10Total = holders
            .slice(0, 10)
            .reduce(
              (sum: number, h: { percentage?: number }) =>
                sum + (h.percentage || 0),
              0,
            );

          return {
            topHolderPercent: Math.round(top1.percentage || 0),
            top10Percent: Math.round(top10Total),
            holders,
          };
        }

        return { topHolderPercent: 0, top10Percent: 0, holders: [] };
      } catch (error: unknown) {
        const e = error as Error;
        if ((e as { name?: string })?.name === "AbortError") throw e;
        console.warn("Holder fetch failed completely:", e);
        return { topHolderPercent: 0, top10Percent: 0, holders: [] };
      }
    },
    60000,
  ); // Cache for 1 minute
};
