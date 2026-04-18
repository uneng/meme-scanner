import type { Coin, Snapshot } from '../types';

const STORAGE_KEY = 'memecoin-scanner.scan-history.v1';
const MIN_SNAPSHOT_GAP_MS = 20_000;
const MAX_SNAPSHOTS = 320;

const canUseStorage = () => typeof window !== 'undefined' && !!window.localStorage;

const parseStoredSnapshots = (): Snapshot[] => {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Gagal membaca histori backtest:', error);
    return [];
  }
};

const persistSnapshots = (snapshots: Snapshot[]) => {
  if (!canUseStorage()) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots));
  } catch (error) {
    console.warn('Gagal menyimpan histori backtest:', error);
  }
};

/**
 * Sanitize coin for storage to save space.
 * We cast back to Coin to maintain compatibility with the Snapshot interface,
 * knowing that the backtest engine only needs these specific fields.
 */
const sanitizeCoin = (coin: Coin): Coin => ({
  ca: coin.ca,
  name: coin.name,
  symbol: coin.symbol,
  score: coin.score,
  mc: coin.mc,
  liq: coin.liq,
  vol5m: coin.vol5m,
  holders: coin.holders,
  ageMinutes: coin.ageMinutes,
  curveProgress: coin.curveProgress,
  replyCount: coin.replyCount,
} as Coin);

export const loadScanHistory = (): Snapshot[] => parseStoredSnapshots();

export const saveScanSnapshot = (coins: Coin[], scoreModelVersion: string, capturedAt = Date.now()): Snapshot[] => {
  const snapshots = parseStoredSnapshots();
  const lastSnapshot = snapshots[snapshots.length - 1];

  if (lastSnapshot && capturedAt - lastSnapshot.capturedAt < MIN_SNAPSHOT_GAP_MS) {
    return snapshots;
  }

  const nextSnapshots: Snapshot[] = [
    ...snapshots,
    {
      capturedAt,
      scoreModelVersion,
      coins: coins.map(sanitizeCoin),
    },
  ].slice(-MAX_SNAPSHOTS);

  persistSnapshots(nextSnapshots);
  return nextSnapshots;
};

export const clearScanHistory = () => {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(STORAGE_KEY);
};
