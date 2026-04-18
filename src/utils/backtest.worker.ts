import { analyzeBacktestSnapshots } from "./backtest";
import type { Snapshot, BacktestConfig } from "../types";

/**
 * Web Worker for heavy backtest analytics.
 */

self.onmessage = (
  event: MessageEvent<{
    snapshots: Snapshot[];
    options?: Partial<BacktestConfig>;
  }>,
) => {
  const { snapshots, options } = event.data;

  try {
    const results = analyzeBacktestSnapshots(snapshots, options);
    self.postMessage({ status: "success", data: results });
  } catch (error: unknown) {
    const e = error as Error;
    self.postMessage({
      status: "error",
      error: (e as { message?: string })?.message ?? String(error),
    });
  }
};
