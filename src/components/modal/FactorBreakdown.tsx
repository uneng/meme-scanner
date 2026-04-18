import type { Factor } from '../../types';

const factorBarColors: Record<string, string> = {
  amber: 'bg-amber-400',
  emerald: 'bg-emerald-400',
  red: 'bg-red-400',
  yellow: 'bg-yellow-400',
};

interface FactorBreakdownProps {
  modalFactors: Factor[];
}

export function FactorBreakdown({ modalFactors }: FactorBreakdownProps) {
  return (
    <div>
      <h3 className="text-[11px] font-bold mb-5 text-zinc-500 uppercase tracking-[0.2em]">
        BREAKDOWN FAKTOR ANALISIS
      </h3>
      <div className="space-y-4">
        {modalFactors.length === 0 ? (
          <div className="text-center py-8 text-zinc-600 italic">Mengambil data detail...</div>
        ) : (
          modalFactors.map((factor) => (
            <div key={factor.label} className="group">
              <div className="flex justify-between text-[11px] mb-2 font-bold uppercase tracking-wide">
                <span className="text-zinc-400 group-hover:text-zinc-200 transition-colors">{factor.label}</span>
                <span className="font-mono text-zinc-300">{Math.round(factor.value)}%</span>
              </div>
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_8px_rgba(0,0,0,0.5)] ${
                    factorBarColors[factor.color] || 'bg-zinc-600'
                  }`}
                  style={{ width: `${Math.min(100, Math.round(factor.value))}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
