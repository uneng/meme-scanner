import { getApiUrl } from "../utils/apiConfig";
import { getCached } from "../utils/cache";
import type { DexscreenerData } from "../types";
import { fetchWithRetry } from "./apiClient";

export const getDexscreenerDataClient = async (
  ca: string,
  { signal }: { signal?: AbortSignal } = {},
): Promise<DexscreenerData | null> => {
  const key = `dexscreener_${ca}`;
  return getCached(
    key,
    async () => {
      try {
        const response = await fetchWithRetry(
          getApiUrl("dexscreener", `/latest/dex/tokens/${ca}`),
          { signal, retries: 2, backoff: 800 },
        );

        if (!response.ok) return null;

        const text = await response.text();
        if (
          !text ||
          text.trim().startsWith("<") ||
          text.includes("error code")
        ) {
          return null;
        }

        const data = JSON.parse(text);

        if (data?.pairs?.length > 0) {
          const bestPair = [...data.pairs].sort((a: unknown, b: unknown) => {
            const aa = a as { liquidity?: { usd?: number } };
            const bb = b as { liquidity?: { usd?: number } };
            return (bb.liquidity?.usd || 0) - (aa.liquidity?.usd || 0);
          })[0];

          return {
            priceUsd: bestPair.priceUsd || null,
            priceNative: bestPair.priceNative || null,
            liquidity: bestPair.liquidity?.usd || null,
            marketCap: bestPair.marketCap || null,
            fdv: bestPair.fdv || null,
            volume5m: bestPair.volume?.m5 || null,
            volume24h: bestPair.volume?.h24 || null,
            priceChange5m: bestPair.priceChange?.m5 || null,
            isGraduated: true,
          };
        }

        return null;
      } catch (error: unknown) {
        const e = error as Error;
        if ((e as { name?: string })?.name === "AbortError") throw e;
        console.warn(
          "Dexscreener fetch gagal:",
          (e as { message?: string })?.message ?? String(error),
        );
        return null;
      }
    },
    10000,
  ); // Cache for 10 seconds
};
export const getBulkDexscreenerDataClient = async (
  cas: string[],
  { signal }: { signal?: AbortSignal } = {},
): Promise<Record<string, DexscreenerData>> => {
  if (cas.length === 0) return {};

  // Dexscreener allows up to 30 tokens per request
  const addresses = cas.slice(0, 30).join(",");
  const key = `dexscreener_bulk_${addresses}`;

  return getCached(
    key,
    async () => {
      try {
        const response = await fetchWithRetry(
          getApiUrl("dexscreener", `/latest/dex/tokens/${addresses}`),
          { signal, retries: 2, backoff: 800 },
        );

        if (!response.ok) return {};

        const data = await response.json();
        const results: Record<string, DexscreenerData> = {};

        if (data?.pairs?.length > 0) {
          // Group pairs by baseToken.address to find the best pair for each CA
          const pairsByAddress: Record<string, unknown[]> = {};
          data.pairs.forEach((pair: unknown) => {
            const p = pair as { baseToken?: { address: string } } & Record<
              string,
              unknown
            >;
            const addr = p.baseToken?.address;
            if (!addr) return;
            if (!pairsByAddress[addr]) pairsByAddress[addr] = [];
            pairsByAddress[addr].push(p);
          });

          Object.entries(pairsByAddress).forEach(([addr, pairs]) => {
            const bestPair = [...pairs].sort((a: unknown, b: unknown) => {
              const aa = a as { liquidity?: { usd?: number } };
              const bb = b as { liquidity?: { usd?: number } };
              return (bb.liquidity?.usd || 0) - (aa.liquidity?.usd || 0);
            })[0] as Record<string, unknown>;

            results[addr] = {
              priceUsd: (bestPair.priceUsd as string) || null,
              priceNative: (bestPair.priceNative as string) || null,
              liquidity: (bestPair.liquidity as { usd?: number })?.usd || null,
              marketCap: (bestPair.marketCap as number) || null,
              fdv: (bestPair.fdv as number) || null,
              volume5m: (bestPair.volume as { m5?: number })?.m5 || null,
              volume24h: (bestPair.volume as { h24?: number })?.h24 || null,
              priceChange5m: (bestPair.priceChange as { m5?: number })?.m5 || null,
              isGraduated: true,
            };
          });
        }

        return results;
      } catch (error: unknown) {
        const e = error as Error;
        if ((e as { name?: string })?.name === "AbortError") throw e;
        console.warn(
          "Bulk Dexscreener fetch gagal:",
          (e as { message?: string })?.message ?? String(error),
        );
        return {};
      }
    },
    10000,
  ); // Cache for 10 seconds
};
