export interface RiskFlag {
  label: string;
  severity: 'high' | 'medium' | 'low';
}

export interface DataSourceStatus {
  key: string;
  label: string;
  state: 'live' | 'syncing' | 'fallback' | 'stale' | 'error' | 'idle';
  detail: string;
  updatedAt: number | null;
}

export interface PositionData {
  entryPrice: number;
  entryMcap: number;
  timestamp: number;
}

export interface Coin {
  ca: string;
  name: string;
  symbol: string;
  image: string;
  ageMinutes: number;
  displayAge: string;
  mc: number;
  liq: number;
  vol5m: number;
  holders: number;
  replyCount: number;
  hasTG: boolean;
  hasX: boolean;
  twitterUrl?: string; // NEW
  telegramUrl?: string; // NEW
  complete: boolean;
  mayhem: string;
  curveProgress: number;
  priceChange5m: number | null;
  isGraduated: boolean;
  riskFlags: RiskFlag[];
  score: number;
  isOrganic?: boolean;
  creator?: string; // NEW
}

export interface AdvancedHolder {
  address: string;
  amount: number;
  percentage?: number;
}

export interface HoldersData {
  topHolderPercent: number;
  top10Percent: number;
  holders?: AdvancedHolder[]; // NEW
}

export interface DexscreenerData {
  priceUsd: string | null;
  priceNative: string | null;
  volume5m: number | null;
  volume24h?: number | null;
  priceChange5m: number | null;
  fdv: number | null;
  marketCap: number | null;
  liquidity: number | null;
  isGraduated: boolean;
}

export interface ChartPoint {
  time: string;
  price: number;
}

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor: string;
    fill: boolean;
    tension: number;
  }>;
}

export interface Factor {
  label: string;
  value: number;
  color: string;
}

export interface Snapshot {
  capturedAt: number;
  scoreModelVersion: string;
  coins: Coin[];
}

export interface BacktestConfig {
  horizonMinutes: number;
  toleranceMinutes: number;
  positiveReturnThresholdPct: number;
  targetReturnThresholdPct: number;
  pointWeight?: number;
  scoreThresholds: number[];
  scoreBuckets: Array<{ label: string; min: number; max: number }>;
}

export interface GroupMetrics {
  label: string;
  samples: number;
  resolved: number;
  unresolved: number;
  coveragePct: number;
  avgReturnPct: number;
  medianReturnPct: number;
  positiveWinRatePct: number;
  targetHitRatePct: number;
}

export interface BacktestEvaluation {
  ca: string;
  symbol: string;
  name: string;
  score: number;
  entryMc: number;
  entryCapturedAt: number;
  exitCapturedAt: number | null;
  exitMc: number | null;
  returnPct: number | null;
  resolved: boolean;
}

export interface RugCheckRisk {
  name: string;
  value?: string;
  description: string;
  score: number;
  level: 'danger' | 'warning' | 'info';
}

export interface SecurityReport {
  score: number;
  risks: RugCheckRisk[];
  mint: string;
  isWhitelisted: boolean;
  status: 'Good' | 'Warning' | 'Danger' | 'Unknown';
}

export interface BacktestResults extends GroupMetrics {
  horizonMinutes: number;
  toleranceMinutes: number;
  lastSnapshotAt: number | null;
  historyHours: number;
  scoreModelVersion: string | null;
  thresholds: GroupMetrics[];
  buckets: GroupMetrics[];
  recentResolved: BacktestEvaluation[];
}
