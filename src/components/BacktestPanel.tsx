import React from 'react';
import type { BacktestResults } from '../types';

interface BacktestPanelProps {
  summary: BacktestResults | null;
}

const formatTimestamp = (value: number | null) => {
  if (!value) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
  }).format(new Date(value));
};

const formatReturn = (value: number) => {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
};

interface MetricCardProps {
  label: string;
  value: string | number;
  hint: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, hint }) => (
  <div className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800/50">
    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">{label}</p>
    <div className="text-3xl font-mono font-bold mt-2 text-white">{value}</div>
    <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{hint}</p>
  </div>
);

export default function BacktestPanel({ summary }: BacktestPanelProps) {
  if (!summary) {
    return (
      <section className="mb-8">
        <div className="bg-zinc-950/40 border border-zinc-800 rounded-4xl p-12 backdrop-blur-sm flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
          <p className="text-zinc-400 font-medium">Menganalisis histori snapshot...</p>
          <p className="text-xs text-zinc-600 mt-2 uppercase tracking-widest">Worker thread sedang menghitung data</p>
        </div>
      </section>
    );
  }

  const enoughData = summary.resolved >= 5;

  return (
    <section className="mb-8">
      <div className="bg-zinc-950/40 border border-zinc-800 rounded-4xl p-6 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-emerald-400 font-bold mb-2">
              Backtest Tracker
            </p>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Score sekarang mulai diukur, bukan cuma diperkirakan
            </h2>
            <p className="text-xs text-zinc-400 mt-3 max-w-2xl leading-relaxed">
              Metrik di bawah dihitung dari histori snapshot lokal browser. Evaluasi memakai
              horizon {summary.horizonMinutes} menit dengan toleransi {summary.toleranceMinutes}{' '}
              menit.
            </p>
          </div>
          <div className="text-left md:text-right text-[11px] text-zinc-500 font-mono space-y-1 bg-zinc-900/50 p-3 rounded-2xl border border-zinc-800">
            <div>Model: <span className="text-zinc-300">{summary.scoreModelVersion || '-'}</span></div>
            <div>Histori: <span className="text-zinc-300">{summary.historyHours || 0} jam</span></div>
            <div>Snapshot: <span className="text-zinc-300">{formatTimestamp(summary.lastSnapshotAt)}</span></div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard
            label="Resolved"
            value={`${summary.resolved}/${summary.samples}`}
            hint="Jumlah koin yang sudah punya outcome aktual."
          />
          <MetricCard
            label="Coverage"
            value={`${summary.coveragePct}%`}
            hint="Semakin tinggi, semakin representatif backtest."
          />
          <MetricCard
            label="Win Rate"
            value={`${summary.positiveWinRatePct}%`}
            hint="Persentase return aktual di atas 0%."
          />
          <MetricCard
            label="Avg Return"
            value={formatReturn(summary.avgReturnPct)}
            hint="Rata-rata return market cap pada sampel resolved."
          />
        </div>

        {!enoughData && (
          <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            Data belum cukup kuat untuk mengklaim akurasi. Biarkan aplikasi berjalan lebih lama
            agar snapshot terkumpul dan coverage naik.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {summary.thresholds.map((group) => (
            <div key={group.label} className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white">{group.label}</h3>
                <span className="text-[11px] text-zinc-500 font-mono bg-zinc-800 px-2 py-1 rounded-lg">
                  {group.resolved}/{group.samples} resolved
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Win rate</div>
                  <div className="font-mono text-xl text-emerald-400">{group.positiveWinRatePct}%</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Avg return</div>
                  <div className="font-mono text-xl text-white">{formatReturn(group.avgReturnPct)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Hit rate 20%</div>
                  <div className="font-mono text-xl text-violet-400">{group.targetHitRatePct}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {summary.buckets.map((bucket) => (
            <div key={bucket.label} className="bg-zinc-900 rounded-3xl p-5 border border-zinc-800/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white">{bucket.label}</h3>
                <span className="text-[10px] text-zinc-500 font-mono">{bucket.coveragePct}% coverage</span>
              </div>
              <div className="space-y-2.5 text-xs text-zinc-300">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 font-medium">Samples</span>
                  <span className="font-mono">{bucket.samples}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 font-medium">Win rate</span>
                  <span className="font-mono text-emerald-400">{bucket.positiveWinRatePct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 font-medium">Median return</span>
                  <span className="font-mono">{formatReturn(bucket.medianReturnPct)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-zinc-900/80 rounded-3xl p-6 border border-zinc-800">
          <h3 className="font-bold text-white mb-4">Resolved Terbaru</h3>
          {summary.recentResolved.length === 0 ? (
            <p className="text-sm text-zinc-500 italic">
              Belum ada outcome yang resolved. Setelah horizon waktu terlewati, hasil aktual akan
              muncul di sini.
            </p>
          ) : (
            <div className="space-y-4">
              {summary.recentResolved.map((entry) => (
                <div
                  key={`${entry.ca}-${entry.exitCapturedAt}`}
                  className="flex items-center justify-between text-sm border-b border-zinc-800/50 pb-4 last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-white">
                      {entry.symbol} <span className="text-zinc-500 font-mono text-xs ml-2">SCORE {entry.score}</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 font-mono">
                      {formatTimestamp(entry.entryCapturedAt)} {'->'} {formatTimestamp(entry.exitCapturedAt)}
                    </div>
                  </div>
                  <div
                    className={`font-mono text-base font-bold ${
                      (entry.returnPct || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {formatReturn(entry.returnPct || 0)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
