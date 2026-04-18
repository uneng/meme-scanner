import type { Snapshot, BacktestConfig, GroupMetrics, BacktestEvaluation, BacktestResults } from '../types';

const DEFAULT_CONFIG: BacktestConfig = {
  horizonMinutes: 60,
  toleranceMinutes: 45,
  positiveReturnThresholdPct: 0,
  targetReturnThresholdPct: 20,
  scoreThresholds: [70, 80],
  scoreBuckets: [
    { label: '<70', min: 0, max: 69 },
    { label: '70-79', min: 70, max: 79 },
    { label: '80+', min: 80, max: 100 },
  ],
};

const emptyGroupMetrics = (label: string): GroupMetrics => ({
  label,
  samples: 0,
  resolved: 0,
  unresolved: 0,
  coveragePct: 0,
  avgReturnPct: 0,
  medianReturnPct: 0,
  positiveWinRatePct: 0,
  targetHitRatePct: 0,
});

const toPct = (value: number, fallback = 0) =>
  Number.isFinite(value) ? Math.round(value * 10) / 10 : fallback;

const computeMedian = (values: number[]) => {
  if (values.length === 0) return 0;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
};

const buildGroupMetrics = (label: string, entries: BacktestEvaluation[], config: BacktestConfig): GroupMetrics => {
  const resolvedEntries = entries.filter((entry) => entry.resolved);
  const returns = resolvedEntries.map((entry) => entry.returnPct as number);
  const positiveWins = resolvedEntries.filter(
    (entry) => (entry.returnPct as number) > config.positiveReturnThresholdPct
  ).length;
  const targetHits = resolvedEntries.filter(
    (entry) => (entry.returnPct as number) >= config.targetReturnThresholdPct
  ).length;

  return {
    label,
    samples: entries.length,
    resolved: resolvedEntries.length,
    unresolved: entries.length - resolvedEntries.length,
    coveragePct: entries.length === 0 ? 0 : toPct((resolvedEntries.length / entries.length) * 100),
    avgReturnPct:
      returns.length === 0
        ? 0
        : toPct(returns.reduce((sum, value) => sum + value, 0) / returns.length),
    medianReturnPct: toPct(computeMedian(returns)),
    positiveWinRatePct:
      resolvedEntries.length === 0 ? 0 : toPct((positiveWins / resolvedEntries.length) * 100),
    targetHitRatePct:
      resolvedEntries.length === 0 ? 0 : toPct((targetHits / resolvedEntries.length) * 100),
  };
};

// Global cache to avoid heavy re-computation on every scan if snapshots haven't changed meaningfully
let cachedResults: { snapshotsHash: string; data: BacktestResults } | null = null;

export const analyzeBacktestSnapshots = (snapshots: Snapshot[], options: Partial<BacktestConfig> = {}): BacktestResults => {
  const config = { ...DEFAULT_CONFIG, ...options };

  if (!Array.isArray(snapshots) || snapshots.length === 0) {
    return {
      ...emptyGroupMetrics('overall'),
      horizonMinutes: config.horizonMinutes,
      toleranceMinutes: config.toleranceMinutes,
      lastSnapshotAt: null,
      historyHours: 0,
      scoreModelVersion: null,
      thresholds: config.scoreThresholds.map((threshold) => emptyGroupMetrics(`score >= ${threshold}`)),
      buckets: config.scoreBuckets.map((bucket) => emptyGroupMetrics(bucket.label)),
      recentResolved: [],
    };
  }

  // Simple hash to detect if we need to recompute
  const snapshotsHash = `${snapshots.length}-${snapshots[snapshots.length - 1].capturedAt}-${JSON.stringify(options)}`;
  if (cachedResults && cachedResults.snapshotsHash === snapshotsHash) {
    return cachedResults.data;
  }

  const sortedSnapshots = [...snapshots].sort((a, b) => a.capturedAt - b.capturedAt);
  const observationsByCoin = new Map<string, Array<{ capturedAt: number; score: number; mc: number; symbol: string; name: string }>>();

  // Optimization: Single pass grouping
  for (let i = 0; i < sortedSnapshots.length; i++) {
    const snapshot = sortedSnapshots[i];
    const coins = snapshot.coins || [];
    for (let j = 0; j < coins.length; j++) {
      const coin = coins[j];
      let obs = observationsByCoin.get(coin.ca);
      if (!obs) {
        obs = [];
        observationsByCoin.set(coin.ca, obs);
      }
      obs.push({
        capturedAt: snapshot.capturedAt,
        score: coin.score,
        mc: coin.mc,
        symbol: coin.symbol,
        name: coin.name,
      });
    }
  }

  const horizonMs = config.horizonMinutes * 60_000;
  const toleranceMs = config.toleranceMinutes * 60_000;
  const evaluations: BacktestEvaluation[] = [];

  for (const [ca, observations] of observationsByCoin.entries()) {
    const entry = observations[0];
    const targetTime = entry.capturedAt + horizonMs;

    // Binary search optimization could go here if observations lists were very long. 
    // They are usually short (< 50 points), so native find is okay.
    const exit = observations.find(
      (obs) => obs.capturedAt >= targetTime && obs.capturedAt <= targetTime + toleranceMs
    );

    const returnPct = exit && entry.mc > 0 ? ((exit.mc - entry.mc) / entry.mc) * 100 : null;

    evaluations.push({
      ca,
      symbol: entry.symbol,
      name: entry.name,
      score: entry.score,
      entryMc: entry.mc,
      entryCapturedAt: entry.capturedAt,
      exitCapturedAt: exit?.capturedAt || null,
      exitMc: exit?.mc || null,
      returnPct,
      resolved: typeof returnPct === 'number' && Number.isFinite(returnPct),
    });
  }

  const results: BacktestResults = {
    ...buildGroupMetrics('overall', evaluations, config),
    horizonMinutes: config.horizonMinutes,
    toleranceMinutes: config.toleranceMinutes,
    lastSnapshotAt: sortedSnapshots[sortedSnapshots.length - 1].capturedAt,
    historyHours: toPct((sortedSnapshots[sortedSnapshots.length - 1].capturedAt - sortedSnapshots[0].capturedAt) / 3_600_000),
    scoreModelVersion: sortedSnapshots[sortedSnapshots.length - 1].scoreModelVersion || null,
    thresholds: config.scoreThresholds.map((threshold) =>
      buildGroupMetrics(`score >= ${threshold}`, evaluations.filter((e) => e.score >= threshold), config)
    ),
    buckets: config.scoreBuckets.map((bucket) =>
      buildGroupMetrics(bucket.label, evaluations.filter((e) => e.score >= bucket.min && e.score <= bucket.max), config)
    ),
    recentResolved: evaluations
      .filter((entry) => entry.resolved)
      .sort((a, b) => (b.exitCapturedAt || 0) - (a.exitCapturedAt || 0))
      .slice(0, 6),
  };

  cachedResults = { snapshotsHash, data: results };
  return results;
};
