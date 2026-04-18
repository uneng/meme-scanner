/**
 * Konstanta global — satu tempat untuk update nilai yang dipakai di banyak file.
 */

/** Kurs estimasi IDR ke USD (update manual jika perlu) */
export const DEFAULT_EXCHANGE_RATES = {
  idrPerUsd: 15500,
  usdPerIdr: 1 / 15500,
  solPriceUsd: 200,
  solPriceIdr: 15500 * 200,
  idrPerSol: 15500 * 200,
};

/** Alokasi portofolio per posisi (total harus = 1.0 = 100%) */
export const PORTFOLIO_WEIGHTS = [0.40, 0.30, 0.20, 0.10];

export const SCORE_MODEL_VERSION = '2024.11.02.v1';
export const LIQUIDITY_RATIO = 0.75;
export const MC_SOL_CONVERSION = 85;
