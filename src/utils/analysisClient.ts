import type { Coin, ChartData, DexscreenerData } from '../types';

const ANALYSIS_PHRASES = {
  highScore: [
    'Profil koin ini sangat solid dari sisi metrics teknik.',
    'Konfigurasi data menunjukkan potensi "moon" yang cukup organik.',
    'Skor tinggi mengindikasikan struktur koin yang sehat untuk jangka menengah.',
  ],
  medScore: [
    'Pertumbuhan terlihat wajar, namun perlu pantauan volume lebih lanjut.',
    'Berada di zona aman untuk scalping posisi kecil.',
    'Metrics menunjukkan momentum sedang, risiko moderat.',
  ],
  lowScore: [
    'Hati-hati dengan tekanan jual, metrics terlihat rapuh.',
    'Lebih cocok untuk pantauan watchlist daripada eksekusi cepat.',
    'Metrics belum cukup meyakinkan untuk entry yang aman.',
  ],
  risks: {
    lowLiq: 'Likuiditas sangat tipis dibanding Market Cap, waspada slippage tinggi.',
    largeHolders: 'Ada konsentrasi holder besar, risiko dumping mendadak.',
    topHeavy: 'Top holders menguasai porsi signifikan, waspada exit liquidity.',
    noComms: 'Aktivitas komunitas (TG/X) masih minim, pergerakan mungkin murni bot.',
    lowVol: 'Volume perdagangan melambat, kurangnya minat beli baru.',
  },
  positives: {
    distHolders: 'Distribusi holder merata, mengurangi risiko manipulasi paus.',
    activeBuzz: 'Aktivitas percakapan sangat tinggi, indikasi komunitas organik.',
    graduated: 'Koin sudah graduated dari Pump.fun, likuiditas terkunci di Raydium.',
    lowMayhem: 'Status mayhem aman, dev tidak terlihat melakukan dev-sell masif.',
  }
};

const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

export const generateHeuristicAnalysis = (coin: Coin): string => {
  const parts: string[] = [];
  
  // 1. Base Sentiment
  if (coin.score >= 85) parts.push(getRandom(ANALYSIS_PHRASES.highScore));
  else if (coin.score >= 70) parts.push(getRandom(ANALYSIS_PHRASES.medScore));
  else parts.push(getRandom(ANALYSIS_PHRASES.lowScore));

  // 2. Specific Risk Insights
  const highRisks = coin.riskFlags?.filter(f => f.severity === 'high') || [];
  if (highRisks.length > 0) {
    if (highRisks.some(f => f.label.includes('Liq'))) parts.push(ANALYSIS_PHRASES.risks.lowLiq);
    if (highRisks.some(f => f.label.includes('Large'))) parts.push(ANALYSIS_PHRASES.risks.largeHolders);
  }

  // 3. Positive Catalysts
  if (coin.replyCount > 50) parts.push(ANALYSIS_PHRASES.positives.activeBuzz);
  if (coin.isGraduated) parts.push(ANALYSIS_PHRASES.positives.graduated);
  if (coin.mayhem === 'none') parts.push(ANALYSIS_PHRASES.positives.lowMayhem);

  // Fallback to basic stats if too short
  if (parts.length < 2) {
    parts.push(`Melihat MC $${coin.mc.toLocaleString()} dengan usia ${coin.displayAge}, pergerakan ini masih tahap eksplorasi.`);
  }

  return parts.join(' ');
};

const seededRandom = (seed: number, index: number): number => Math.abs(Math.sin(seed + index * 137.508)) % 1;
const LIVE_POINT_LIMIT = 24;

const buildBaseDataset = (label: string, prices: number[]) => ({
  label,
  data: prices,
  fill: false,
  borderColor: '#fcd34d',
  borderWidth: 3.5,
  tension: 0.35,
  pointRadius: prices.length > 1 ? 2.5 : 3.5,
  pointHoverRadius: 5,
  borderJoinStyle: 'round' as const,
});

export const computeChartDataSafe = (coin: Coin, dexsData?: DexscreenerData | null): ChartData => {
  const labels = Array.from({ length: 15 }, (_, index) => `${index + 1}m`);
  const seed = parseInt(coin.ca.slice(-8), 16) || 42;
  let prices: number[] = [];

  if (dexsData?.priceUsd) {
    const currentPrice = parseFloat(dexsData.priceUsd);
    prices = [currentPrice * 0.85];

    for (let index = 1; index < 15; index += 1) {
      const change = (seededRandom(seed, index) - 0.48) * (currentPrice * 0.12);
      const nextPrice = Math.max(prices[index - 1] + change, currentPrice * 0.6);
      prices.push(nextPrice);
    }

    prices[prices.length - 1] = currentPrice;
  } else {
    let base = coin.mc * 0.75;
    prices = [base];

    for (let index = 1; index < 15; index += 1) {
      base *= 0.93 + seededRandom(seed, index) * 0.16;
      prices.push(base);
    }
  }

  return {
    labels,
    datasets: [
      buildBaseDataset('Harga simulatif (USD)', prices),
    ],
  };
};

const formatLiveElapsed = (startAt: number, timestamp: number): string => {
  const elapsedSeconds = Math.max(0, Math.round((timestamp - startAt) / 1000));
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export interface LivePricePoint {
  timestamp: number;
  priceUsd: number;
}

export const appendLivePricePoint = (history: LivePricePoint[], nextPoint: LivePricePoint): LivePricePoint[] =>
  [...history, nextPoint].slice(-LIVE_POINT_LIMIT);

export const computeLiveChartData = (history: LivePricePoint[]): ChartData | null => {
  if (!history.length) return null;

  const startedAt = history[0].timestamp;
  const labels = history.map((point) => formatLiveElapsed(startedAt, point.timestamp));
  const prices = history.map((point) => point.priceUsd);

  return {
    labels,
    datasets: [buildBaseDataset('Harga live (USD)', prices)],
  };
};
