import { useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getSolMarketRatesClient,
  type SolMarketRates,
} from "../api/marketRatesClient";
import { DEFAULT_EXCHANGE_RATES } from "../utils/constants";
import type { DataSourceStatus } from "../types";

const REFRESH_INTERVAL_MS = 60_000;

export interface ExchangeRates {
  idrPerUsd: number;
  usdPerIdr: number;
  solPriceUsd: number;
  solPriceIdr: number;
  idrPerSol: number;
  lastUpdatedAt: number | null;
  source: "live" | "fallback";
}

const buildRates = (payload: SolMarketRates | null): ExchangeRates => {
  const solana = payload?.solana;
  const solPriceUsd = Number(solana?.usd);
  const solPriceIdr = Number(solana?.idr);
  const lastUpdatedAt = solana?.last_updated_at
    ? solana.last_updated_at * 1000
    : Date.now();

  if (!solPriceUsd || !solPriceIdr) {
    return {
      ...DEFAULT_EXCHANGE_RATES,
      lastUpdatedAt,
      source: "fallback",
    };
  }

  const idrPerUsd = solPriceIdr / solPriceUsd;
  const usdPerIdr = solPriceUsd / solPriceIdr;

  return {
    idrPerUsd,
    usdPerIdr,
    solPriceUsd,
    solPriceIdr,
    idrPerSol: solPriceIdr,
    lastUpdatedAt,
    source: "live",
  };
};

export function useExchangeRates() {
  // eslint-disable-next-line react-hooks/purity
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
     
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const { data, isLoading, error, isFetching, dataUpdatedAt } =
    useQuery<SolMarketRates | null>({
      queryKey: ["exchangeRates"],
      queryFn: ({ signal }) => getSolMarketRatesClient({ signal }),
      refetchInterval: REFRESH_INTERVAL_MS,
      staleTime: REFRESH_INTERVAL_MS / 2,
    });

  const exchangeRates = useMemo(() => buildRates(data || null), [data]);
  const exchangeStatus = useMemo<DataSourceStatus>(() => {
    const ageMs = exchangeRates.lastUpdatedAt
      ? currentTime - exchangeRates.lastUpdatedAt
      : null;
    const isStale = ageMs !== null && ageMs > REFRESH_INTERVAL_MS * 2;

    if (error) {
      return {
        key: "exchange",
        label: "Kurs SOL",
        state: exchangeRates.source === "fallback" ? "fallback" : "error",
        detail:
          exchangeRates.source === "fallback"
            ? "Fallback rate aktif"
            : "Gagal memuat kurs",
        updatedAt: exchangeRates.lastUpdatedAt ?? dataUpdatedAt ?? null,
      };
    }

    if (isLoading && !dataUpdatedAt) {
      return {
        key: "exchange",
        label: "Kurs SOL",
        state: "syncing",
        detail: "Memuat kurs live",
        updatedAt: null,
      };
    }

    if (exchangeRates.source === "fallback") {
      return {
        key: "exchange",
        label: "Kurs SOL",
        state: isStale ? "stale" : "fallback",
        detail: isStale ? "Fallback rate mulai stale" : "Fallback rate aktif",
        updatedAt: exchangeRates.lastUpdatedAt,
      };
    }

    return {
      key: "exchange",
      label: "Kurs SOL",
      state: isFetching ? "syncing" : isStale ? "stale" : "live",
      detail: isFetching
        ? "Sinkronisasi kurs"
        : isStale
          ? "Kurs live mulai stale"
          : "Kurs live aktif",
      updatedAt: exchangeRates.lastUpdatedAt,
    };
  }, [dataUpdatedAt, error, exchangeRates, isFetching, isLoading, currentTime]);

  return {
    exchangeRates,
    exchangeStatus,
    isLoading,
    error,
  };
}
