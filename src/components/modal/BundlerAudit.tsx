import React from 'react';
import { motion } from 'framer-motion';
import type { BundlerAnalysis } from '../../utils/bundlerClient';
import { ShieldAlertIcon, ShieldCheckIcon, InfoIcon } from '../icons/LucideIcons';

interface BundlerAuditProps {
  analysis: BundlerAnalysis | null;
}

export const BundlerAudit: React.FC<BundlerAuditProps> = ({ analysis }) => {
  if (!analysis) {
    return (
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 animate-pulse">
        <div className="h-4 w-40 bg-zinc-800 rounded mb-4" />
        <div className="space-y-3">
          <div className="h-2 w-full bg-zinc-800 rounded" />
          <div className="h-2 w-full bg-zinc-800 rounded" />
        </div>
      </div>
    );
  }

  const getRiskColor = () => {
    switch (analysis.riskLevel) {
      case 'low': return 'text-emerald-400';
      case 'medium': return 'text-amber-400';
      case 'high': return 'text-red-400';
    }
  };

  const getRiskBg = () => {
    switch (analysis.riskLevel) {
      case 'low': return 'bg-emerald-500/10 border-emerald-500/20';
      case 'medium': return 'bg-amber-500/10 border-amber-500/20';
      case 'high': return 'bg-red-500/10 border-red-500/20';
    }
  };

  return (
    <div className={`rounded-3xl border p-6 ${getRiskBg()}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {analysis.riskLevel === 'low' ? (
            <ShieldCheckIcon className={`w-6 h-6 ${getRiskColor()}`} />
          ) : (
            <ShieldAlertIcon className={`w-6 h-6 ${getRiskColor()}`} />
          )}
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Bundler Audit</h3>
            <p className="text-[10px] font-bold opacity-60 text-white">Cluster & Dev-Buy Analysis</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${getRiskBg()} ${getRiskColor()}`}>
          {analysis.riskLevel} Risk
        </div>
      </div>

      <div className="space-y-6">
        {/* Dev Share */}
        <div>
          <div className="flex justify-between text-[10px] font-bold uppercase mb-2">
            <span className="text-zinc-400">Developer Holding</span>
            <span className={analysis.devShare > 5 ? 'text-red-400' : 'text-zinc-200'}>
              {analysis.devShare.toFixed(2)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(analysis.devShare * 5, 100)}%` }}
              className={`h-full ${analysis.devShare > 5 ? 'bg-red-500' : 'bg-emerald-500'}`}
            />
          </div>
        </div>

        {/* Bot Cluster Share */}
        <div>
          <div className="flex justify-between text-[10px] font-bold uppercase mb-2">
            <span className="text-zinc-400">Bundled / Bot Clusters</span>
            <span className={analysis.totalBundledShare > 15 ? 'text-red-400' : 'text-zinc-200'}>
              {analysis.totalBundledShare.toFixed(2)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(analysis.totalBundledShare * 3, 100)}%` }}
              className={`h-full ${analysis.totalBundledShare > 15 ? 'bg-red-500' : 'bg-amber-500'}`}
            />
          </div>
        </div>

        {/* Intelligence Insight */}
        <div className="bg-black/20 rounded-2xl p-4 border border-white/5">
          <div className="flex gap-3">
            <InfoIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-zinc-300 italic">
              {analysis.riskReason}
            </p>
          </div>
        </div>

        {analysis.clusteredWallets.length > 0 && (
          <div className="pt-2">
            <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2">
              Wallets Terdeteksi Cluster ({analysis.clusteredWallets.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {analysis.clusteredWallets.slice(0, 3).map((addr, i) => (
                <span key={i} className="text-[8px] font-mono bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
                  {addr.slice(0, 6)}...{addr.slice(-4)}
                </span>
              ))}
              {analysis.clusteredWallets.length > 3 && (
                <span className="text-[8px] font-bold text-zinc-600">+{analysis.clusteredWallets.length - 3} more</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
