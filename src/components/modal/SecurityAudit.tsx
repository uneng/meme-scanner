import React from 'react';
import type { SecurityReport } from '../../types';
import { ShieldCheckIcon, ShieldAlertIcon, ShieldXIcon, InfoIcon, ExternalLinkIcon } from '../icons/LucideIcons';

interface SecurityAuditProps {
  report: SecurityReport | null;
}

export const SecurityAudit: React.FC<SecurityAuditProps> = ({ report }) => {
  if (!report) {
    return (
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 animate-pulse">
        <div className="h-4 w-32 bg-zinc-800 rounded mb-4" />
        <div className="h-10 w-full bg-zinc-800 rounded mb-4" />
        <div className="space-y-2">
          <div className="h-4 w-full bg-zinc-800 rounded" />
          <div className="h-4 w-2/3 bg-zinc-800 rounded" />
        </div>
      </div>
    );
  }

  const getStatusColor = () => {
    switch (report.status) {
      case 'Good': return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
      case 'Warning': return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
      case 'Danger': return 'text-red-400 border-red-500/20 bg-red-500/5';
      case 'Unknown': return 'text-zinc-400 border-zinc-700 bg-zinc-800/20';
    }
  };

  const getStatusIcon = () => {
    switch (report.status) {
      case 'Good': return <ShieldCheckIcon className="w-6 h-6" />;
      case 'Warning': return <ShieldAlertIcon className="w-6 h-6" />;
      case 'Danger': return <ShieldXIcon className="w-6 h-6" />;
      case 'Unknown': return <InfoIcon className="w-6 h-6" />;
    }
  };

  if (report.status === 'Unknown') {
    return (
      <div className={`bg-zinc-900 rounded-3xl border p-6 transition-all ${getStatusColor()}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-zinc-800 rounded-xl">
            {getStatusIcon()}
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Audit Pending</h3>
            <p className="text-[10px] font-bold opacity-60">Status: Belum Terdata</p>
          </div>
        </div>
        
        <p className="text-[11px] text-zinc-400 leading-relaxed mb-6">
          RugCheck.xyz belum memiliki laporan audit untuk koin ini (mungkin karena koin ini baru diluncurkan). Anda bisa memicu audit manual langsung di situs RugCheck.
        </p>

        <a 
          href={`https://rugcheck.xyz/tokens/${report.mint}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-colors"
        >
          Periksa di RugCheck.xyz
          <ExternalLinkIcon className="w-3 h-3" />
        </a>
      </div>
    );
  }

  return (
    <div className={`bg-zinc-900 rounded-3xl border p-6 transition-all ${getStatusColor()}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest">On-Chain Audit</h3>
            <p className="text-[10px] font-bold opacity-70">via RugCheck.xyz</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono font-black">{report.score}</div>
          <div className="text-[10px] uppercase font-bold opacity-60">Risk Score</div>
        </div>
      </div>

      {report.isWhitelisted && (
        <div className="mb-4 bg-emerald-400/10 border border-emerald-400/20 rounded-xl px-3 py-2 text-[10px] font-bold text-emerald-400 flex items-center gap-2">
          <ShieldCheckIcon className="w-3 h-3" />
          VERIFIED/WHITELISTED TOKEN
        </div>
      )}

      <div className="space-y-3">
        {report.risks.length === 0 ? (
          <div className="text-xs italic opacity-70 flex items-center gap-2">
            <InfoIcon className="w-3 h-3" />
            Tidak ditemukan kerentanan kontrak yang mencolok.
          </div>
        ) : (
          report.risks.slice(0, 5).map((risk, idx) => (
            <div key={idx} className="flex gap-3">
              <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                risk.level === 'danger' ? 'bg-red-500' : risk.level === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
              }`} />
              <div>
                <div className="text-xs font-bold text-white leading-tight">{risk.name}</div>
                <div className="text-[10px] opacity-60 mt-0.5 leading-relaxed">{risk.description}</div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-white/5">
        <a 
          href={`https://rugcheck.xyz/tokens/${report.mint}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full opacity-60 hover:opacity-100 transition-opacity text-[10px] font-bold uppercase"
        >
          Lihat Detail Lengkap
          <ExternalLinkIcon className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
