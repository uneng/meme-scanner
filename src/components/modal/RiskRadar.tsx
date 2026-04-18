import type { RiskFlag } from '../../types';

interface RiskRadarProps {
  modalRiskFlags: RiskFlag[];
}

export function RiskRadar({ modalRiskFlags }: RiskRadarProps) {
  return (
    <div className="bg-zinc-950/50 border border-zinc-800/50 rounded-3xl p-6 mt-5">
      <h3 className="text-[11px] font-bold mb-4 text-zinc-500 uppercase tracking-[0.2em]">RISK RADAR</h3>
      <div className="flex flex-wrap gap-2">
        {(modalRiskFlags || []).length === 0 ? (
          <span className="text-xs text-emerald-400/70 italic font-medium">
            Tidak ada red flag krisis terdeteksi.
          </span>
        ) : (
          (modalRiskFlags || []).map((flag) => (
            <span
              key={flag.label}
              className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl ${
                flag.severity === 'high'
                  ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}
            >
              {flag.label}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
