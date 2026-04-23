import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckIcon, CopyIcon, ChevronRightIcon, StarIcon, ExternalLinkIcon, BarChart3Icon, SparklesIcon, TwitterIcon, TelegramIcon, BirdIcon, ZapIcon } from './icons/LucideIcons';
import { type Coin } from '../types';
import { type CoinSecurityData } from '../hooks/useSecurityContext';

interface CoinRowCleanProps {
  coin: Coin;
  onRowClick: (coin: Coin) => void;
  isFavorite: boolean;
  onToggleFavorite: (ca: string) => void;
  securityData?: CoinSecurityData;
  tradingMode: 'sniper' | 'hold';
  holderTrend?: 'up' | 'down' | 'flat';
  onAiClick: (coin: Coin) => void;
  isAnalyzing?: boolean;
  isPosition: boolean;
  positionData?: { entryPrice: number; entryMcap: number; timestamp: number };
}

export default React.memo(function CoinRowClean({
  coin,
  onRowClick,
  isFavorite,
  onToggleFavorite,
  securityData,
  tradingMode,
  holderTrend,
  onAiClick,
  isAnalyzing,
  isPosition,
  positionData,
}: CoinRowCleanProps) {
  const [isCopied, setIsCopied] = useState(false);
  const scannedAt = securityData?.scannedAt ?? null;

  useEffect(() => {
    if (!isCopied) return undefined;

    const timeoutId = window.setTimeout(() => setIsCopied(false), 1200);
    return () => window.clearTimeout(timeoutId);
  }, [isCopied]);

  const handleCopyInline = (event: React.MouseEvent) => {
    event.stopPropagation();
    navigator.clipboard.writeText(coin.ca);
    setIsCopied(true);
  };

  const handleToggleFavorite = (event: React.MouseEvent) => {
    event.stopPropagation();
    onToggleFavorite(coin.ca);
  };

  const handleAiClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    onAiClick(coin);
  };

  const isNew = coin.ageMinutes < 10 && coin.ageMinutes >= 0;
  const isBundlerHigh = securityData?.bundlerAnalysis?.riskLevel === 'high';
  const rugStatus = securityData?.securityReport?.status;
  const securityAgeMs = scannedAt ? Date.now() - scannedAt : null;
  const isSecurityFresh = securityAgeMs !== null && securityAgeMs < 5 * 60 * 1000;

  const securityBadge = !securityData
    ? { label: 'SCAN', className: 'bg-zinc-800/70 text-zinc-400 border-zinc-700/70' }
    : securityData.securityReport === null
      ? { label: isSecurityFresh ? 'LIMITED' : 'STALE', className: 'bg-amber-500/10 text-amber-300 border-amber-500/20' }
      : isSecurityFresh
        ? { label: 'AUDITED', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.1)]' }
        : { label: 'OLD', className: 'bg-orange-500/10 text-orange-300 border-orange-500/20' };

  return (
    <motion.tr
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onClick={() => onRowClick(coin)}
      className={`hover:bg-zinc-800/40 cursor-pointer transition-all border-b border-zinc-900/50 last:border-0 group relative ${
        tradingMode === 'hold' ? 'hover:border-yellow-500/20' : 'hover:border-emerald-500/20'
      } ${
        coin.score >= 85 
          ? 'bg-emerald-500/5 shadow-[inset_0_0_50px_rgba(16,185,129,0.02)] after:absolute after:inset-0 after:shadow-[0_0_20px_rgba(16,185,129,0.08)] after:pointer-events-none' 
          : ''
      } ${isAnalyzing ? 'animate-pulse bg-blue-500/5 border-blue-500/20' : ''}`}
    >
      <td className={`pl-4 md:pl-8 py-4 transition-colors ${tradingMode === 'sniper' ? 'bg-emerald-500/5' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="relative group/star shrink-0">
            <img
              src={coin.image}
              className="w-10 h-10 object-cover rounded-xl border border-zinc-800 group-hover:border-emerald-500/50 transition-colors"
              alt={coin.name}
              onError={(event) => {
                event.currentTarget.src = 'https://placehold.co/40x40/27272a/fcd34d?text=?';
              }}
            />
            <button
              onClick={handleToggleFavorite}
              className={`absolute -top-1 -left-1 w-5.5 h-5.5 flex items-center justify-center rounded-full border border-zinc-700 backdrop-blur-md transition-all ${
                isFavorite
                  ? 'bg-yellow-500 text-black border-yellow-400 opacity-100 shadow-lg'
                  : 'bg-zinc-900/80 text-zinc-500 opacity-20 group-hover/star:opacity-100'
              }`}
            >
              <StarIcon
                className="w-3 h-3"
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </button>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <div className="font-bold text-white text-[15px] truncate max-w-35 sm:max-w-none group-hover:text-emerald-400 transition-colors tracking-tight">
                {coin.name}
              </div>
              {holderTrend === 'up' && <span className="text-emerald-400 text-[11px] font-bold animate-bounce">UP</span>}
              {holderTrend === 'down' && <span className="text-rose-500 text-[11px] font-bold">DN</span>}
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <div className="text-xs text-zinc-400 font-mono font-bold tracking-wide">{coin.symbol}</div>
              <span className={`text-[9px] px-2 py-0.5 rounded-md uppercase font-black border ${securityBadge.className}`}>
                {securityBadge.label}
              </span>

              {isNew && (
                <span className="text-[9px] px-2 py-0.5 rounded-md uppercase font-black bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  NEW
                </span>
              )}
              {isBundlerHigh && (
                <span className="text-[9px] px-2 py-0.5 rounded-md uppercase font-black bg-red-500/10 text-red-400 border border-red-500/20">
                  BNDL
                </span>
              )}
              {rugStatus === 'Danger' && (
                <span className="text-[9px] px-2 py-0.5 rounded-md uppercase font-black bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.5)] border border-red-400 animate-pulse">
                  🔴 RUG
                </span>
              )}
              {isPosition && (
                <span className="text-[10px] px-2 py-0.5 rounded-md uppercase font-black bg-emerald-500 text-black border border-emerald-400 animate-pulse flex items-center gap-1">
                  💰 POSISI
                  {positionData && (
                    <span className="font-mono text-[9px] bg-black/20 px-1 rounded">
                      {coin.mc > positionData.entryMcap 
                        ? `+${(((coin.mc - positionData.entryMcap) / positionData.entryMcap) * 100).toFixed(1)}%` 
                        : `${(((coin.mc - positionData.entryMcap) / positionData.entryMcap) * 100).toFixed(1)}%`}
                    </span>
                  )}
                </span>
              )}
              {(coin.riskFlags || []).length > 0 && (
                <div className="flex items-center gap-1 px-1.5 py-1 bg-zinc-900/80 rounded-lg border border-zinc-800">
                  {coin.riskFlags?.map((f, idx) => (
                    <div 
                      key={idx} 
                      className={`w-1.5 h-1.5 rounded-full ${
                        f.severity === 'high' ? 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]' : 
                        f.severity === 'medium' ? 'bg-amber-400' : 'bg-zinc-600'
                      }`} 
                      title={f.label} 
                    />
                  ))}
                </div>
              )}

              {(coin.twitterUrl || coin.telegramUrl) && (
                <div className="flex items-center gap-1.5 ml-1 border-l border-zinc-800 pl-2">
                  {coin.twitterUrl && (
                    <a
                      href={coin.twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-zinc-500 hover:text-white transition-all transform hover:scale-110"
                      title="Twitter/X"
                    >
                      <TwitterIcon className="w-3 h-3" />
                    </a>
                  )}
                  {coin.telegramUrl && (
                    <a
                      href={coin.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-zinc-500 hover:text-sky-400 transition-all transform hover:scale-110"
                      title="Telegram"
                    >
                      <TelegramIcon className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="hidden sm:flex ml-auto items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
            <a
              href={`https://dexscreener.com/solana/${coin.ca}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 text-zinc-500 hover:text-blue-400 hover:bg-zinc-800 rounded-lg transition-all"
              title="View on Dexscreener"
            >
              <BarChart3Icon className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://birdeye.so/token/${coin.ca}?chain=solana`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 text-zinc-500 hover:text-amber-400 hover:bg-zinc-800 rounded-lg transition-all"
              title="View on Birdeye"
            >
              <BirdIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://photon-sol.tinyastro.io/en/lp/${coin.ca}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 text-zinc-500 hover:text-yellow-400 hover:bg-zinc-800 rounded-lg transition-all"
              title="View on Photon"
            >
              <ZapIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://birdeye.so/token/${coin.ca}?chain=solana`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(coin.ca); setIsCopied(true); }}
              className="p-1.5 text-zinc-500 hover:text-white bg-emerald-500/10 hover:bg-emerald-500 rounded-lg transition-all shadow-[0_0_10px_rgba(16,185,129,0.2)] flex items-center gap-1 font-bold text-[10px] px-2"
              title="Copy CA & Buy on Birdeye"
            >
              BUY
            </a>
            <a
              href={`https://pump.fun/coin/${coin.ca}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800 rounded-lg transition-all"
              title="View on Pump.fun"
            >
              <ExternalLinkIcon className="w-3.5 h-3.5" />
            </a>
            {coin.twitterUrl && (
               <a
                 href={coin.twitterUrl}
                 target="_blank"
                 rel="noopener noreferrer"
                 onClick={(e) => e.stopPropagation()}
                 className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
                 title="Twitter/X"
               >
                 <TwitterIcon className="w-3.5 h-3.5" />
               </a>
            )}
            {coin.telegramUrl && (
               <a
                 href={coin.telegramUrl}
                 target="_blank"
                 rel="noopener noreferrer"
                 onClick={(e) => e.stopPropagation()}
                 className="p-1.5 text-zinc-500 hover:text-sky-400 hover:bg-zinc-800 rounded-lg transition-all"
                 title="Telegram"
               >
                 <TelegramIcon className="w-3.5 h-3.5" />
               </a>
            )}
            <button
               onClick={handleAiClick}
               className={`p-1.5 transition-all rounded-lg ${
                 isAnalyzing 
                   ? 'bg-blue-500 text-white' 
                   : 'text-blue-500 hover:text-blue-400 hover:bg-blue-500/10'
               }`}
               title={isAnalyzing ? "Analyzing..." : "Deep AI Analysis"}
            >
               <SparklesIcon className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleCopyInline}
              className="p-1.5 text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800 rounded-lg transition-all"
              title="Copy CA"
            >
              {isCopied ? <CheckIcon className="w-3.5 h-3.5" /> : <CopyIcon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </td>

      <td className={`py-3.5 text-[11px] transition-colors ${tradingMode === 'hold' ? 'bg-yellow-500/5' : ''}`}>
        <span className={`font-mono ${isNew ? 'text-sky-400 font-bold' : 'text-zinc-500'} flex items-center gap-1`}>
          {isNew && <div className="w-1 h-1 rounded-full bg-sky-400 animate-pulse" />}
          {coin.displayAge}
        </span>
      </td>

      <td className="py-3.5 text-center hidden sm:table-cell">
        <div className="flex flex-col items-center gap-1 min-w-17.5">
          <span className="text-[9px] font-black text-zinc-500 tracking-tighter">{Math.round(coin.curveProgress)}%</span>
          <div className="w-12 h-1 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${coin.curveProgress}%` }}
              className={`h-full ${
                coin.curveProgress >= 90 ? 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.5)]' :
                coin.curveProgress >= 50 ? 'bg-emerald-500/60' :
                'bg-zinc-700'
              }`}
            />
          </div>
        </div>
      </td>

      <td className="py-3.5 text-right hidden md:table-cell">
        <div className="flex flex-col items-end justify-center">
          <span className="font-mono text-zinc-300 text-xs font-bold">
            ${(coin.mc / 1000).toFixed(1)}K
          </span>
          {coin.priceChange5m !== null && coin.priceChange5m !== 0 && (
            <span className={`text-[9px] font-mono mt-0.5 px-1 py-0.5 rounded ${
              coin.priceChange5m > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}>
              {coin.priceChange5m > 0 ? '+' : ''}{coin.priceChange5m.toFixed(1)}%
            </span>
          )}
        </div>
      </td>

      <td className={`py-3.5 text-right font-mono transition-colors hidden lg:table-cell ${tradingMode === 'hold' ? 'bg-yellow-500/5' : ''}`}>
        <span className={`text-[11px] font-bold ${
          (securityData?.top10Percent || 0) > 35 ? 'text-red-400' :
          (securityData?.top10Percent || 0) > 25 ? 'text-amber-400' :
          'text-emerald-400'
        }`}>
          {(securityData?.top10Percent || 0).toFixed(1)}%
        </span>
      </td>

      <td className="py-3.5 text-right font-mono text-zinc-400 text-xs hidden lg:table-cell">${(coin.liq / 1000).toFixed(1)}K</td>

      <td className="py-3.5 text-center">
        <div className={`inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-2xl font-mono text-lg sm:text-xl font-black transition-all border ${
          coin.score >= 80 ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' :
          coin.score >= 70 ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' :
          'bg-zinc-900/80 border-zinc-800 text-zinc-600'
        }`}>
          {coin.score}
        </div>
      </td>

      <td className="pr-4 md:pr-8 text-zinc-700">
        <ChevronRightIcon className="w-4 h-4 ml-auto group-hover:translate-x-0.5 group-hover:text-emerald-500 transition-all opacity-0 group-hover:opacity-100" />
      </td>
    </motion.tr>
  );
}, (prev, next) => {
  return (
    prev.coin.ca === next.coin.ca &&
    prev.coin.score === next.coin.score &&
    prev.coin.mc === next.coin.mc &&
    prev.coin.liq === next.coin.liq &&
    prev.coin.holders === next.coin.holders &&
    prev.coin.curveProgress === next.coin.curveProgress &&
    prev.tradingMode === next.tradingMode &&
    prev.isFavorite === next.isFavorite &&
    prev.isPosition === next.isPosition &&
    prev.holderTrend === next.holderTrend &&
    prev.securityData?.scannedAt === next.securityData?.scannedAt
  );
});
