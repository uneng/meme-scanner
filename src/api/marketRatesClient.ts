import { getApiUrl } from '../utils/apiConfig';

export interface SolMarketRates {
  solana: {
    usd: number;
    idr: number;
    last_updated_at: number;
  };
}

export const getSolMarketRatesClient = async ({ signal }: { signal?: AbortSignal } = {}): Promise<SolMarketRates> => {
  const response = await fetch(
    getApiUrl(
      'coingecko',
      '/simple/price?ids=solana&vs_currencies=usd,idr&include_last_updated_at=true'
    ),
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Market rates fetch gagal: ${response.status}`);
  }

  return response.json();
};
