import { getApiUrl } from '../utils/apiConfig';

export interface SolMarketRates {
  solana: {
    usd: number;
    idr: number;
    last_updated_at: number;
  };
}

export const getSolMarketRatesClient = async ({
  signal,
}: {
  signal?: AbortSignal;
} = {}): Promise<SolMarketRates | null> => {
  try {
    // Gabungkan signal timeout (misal 5 detik) dengan signal dari query
    const timeoutSignal = AbortSignal.timeout(5000);
    const combinedSignal = signal
      ? AbortSignal.any([signal, timeoutSignal])
      : timeoutSignal;

    const response = await fetch(
      getApiUrl(
        "coingecko",
        "/simple/price?ids=solana&vs_currencies=usd,idr&include_last_updated_at=true",
      ),
      { signal: combinedSignal },
    );

    if (!response.ok) {
      console.warn(`Market rates fetch gagal (${response.status}). Menggunakan fallback.`);
      return null;
    }

    return await response.json();
  } catch (err: unknown) {
    if ((err as Error).name === "AbortError") {
      console.warn("Market rates fetch timeout atau dibatalkan. Menggunakan fallback.");
    } else {
      console.warn("Gagal menghubungi CoinGecko SDK. Menggunakan fallback.", err);
    }
    return null;
  }
};
