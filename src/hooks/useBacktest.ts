import { useState, useCallback, useRef, useEffect } from 'react';
import type { Snapshot, BacktestConfig, BacktestResults } from '../types';

export function useBacktest() {
  const [results, setResults] = useState<BacktestResults | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastComputedAt, setLastComputedAt] = useState<number | null>(null);
  const lastRunId = useRef<string>('');
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    // Vite supports new Worker(new URL(...))
    if (!workerRef.current) {
      workerRef.current = new Worker(
        new URL('../utils/backtest.worker.ts', import.meta.url),
        { type: 'module' }
      );
    }

    const worker = workerRef.current;

    const handleMessage = (event: MessageEvent) => {
      const { status, data, error } = event.data;
      if (status === 'success') {
        setResults(data);
        setLastComputedAt(Date.now());
      } else {
        console.error('[BacktestWorker] Error:', error);
      }
      setIsProcessing(false);
    };

    worker.addEventListener('message', handleMessage);

    return () => {
      worker.removeEventListener('message', handleMessage);
    };
  }, []);

  const runBacktest = useCallback((snapshots: Snapshot[], options?: Partial<BacktestConfig>) => {
    if (!workerRef.current || snapshots.length === 0) return;
    
    // Guard: Don't run if snapshots haven't changed (size + last timestamp check)
    const runId = `${snapshots.length}-${snapshots[snapshots.length - 1].capturedAt}`;
    if (runId === lastRunId.current) return;
    lastRunId.current = runId;

    setIsProcessing(true);
    workerRef.current.postMessage({ snapshots, options });
  }, []);

  return {
    results,
    isProcessing,
    lastComputedAt,
    runBacktest,
  };
}
