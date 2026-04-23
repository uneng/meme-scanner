import { ExternalLinkIcon, CheckIcon, CopyIcon, TwitterIcon, TelegramIcon, ZapIcon } from '../icons/LucideIcons';
import type { Coin } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { UI_CONFIG } from '../../config/uiConfig';

interface ActionPanelProps {
  coin: Coin;
  modalAiAnalysis: string;
  isCopied: boolean;
  onCopyContract: (e: React.MouseEvent) => void;
  onSimulate: () => void;
}

export function ActionPanel({
  coin,
  modalAiAnalysis,
  isCopied,
  onCopyContract,
  onSimulate,
}: ActionPanelProps) {
  const { modalAmount, exchangeRates } = useAppContext();

  // Smart Twitter Search Queries
  const twitterSearchUrl = `https://twitter.com/search?q=${encodeURIComponent(coin.ca + ' OR $' + coin.symbol)}&f=live`;

  return (
    <div className="lg:col-span-5 space-y-6">
      
      {/* Social Radar */}
      <div className="bg-zinc-950/50 border border-zinc-800/50 rounded-3xl p-6">
        <h3 className="text-[11px] font-bold text-blue-400 mb-4 uppercase tracking-[0.2em] flex items-center gap-2">
          SOCIAL RADAR
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          {coin.twitterUrl ? (
            <a href={coin.twitterUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-blue-500/10 border border-blue-500/30 hover:border-blue-500 rounded-xl py-2.5 px-3 text-xs font-bold text-blue-400 transition-colors">
              <TwitterIcon className="w-4 h-4" />
              <span>Official X</span>
            </a>
          ) : (
            <div className="flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3 text-xs font-bold text-zinc-600 cursor-not-allowed">
              <TwitterIcon className="w-4 h-4 opacity-50" />
              <span>No Official X</span>
            </div>
          )}

          {coin.telegramUrl ? (
            <a href={coin.telegramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-sky-500/10 border border-sky-500/30 hover:border-sky-500 rounded-xl py-2.5 px-3 text-xs font-bold text-sky-400 transition-colors">
              <TelegramIcon className="w-4 h-4" />
              <span>Telegram</span>
            </a>
          ) : (
            <div className="flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3 text-xs font-bold text-zinc-600 cursor-not-allowed">
              <TelegramIcon className="w-4 h-4 opacity-50" />
              <span>No Telegram</span>
            </div>
          )}
        </div>

        <a href={twitterSearchUrl} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/50 rounded-xl py-3 px-4 text-xs font-bold text-white transition-all shadow-md">
          <TwitterIcon className="w-4 h-4" />
          <span>Cari Mention <strong>${coin.symbol}</strong> di X (Live)</span>
        </a>
      </div>

      <div className="bg-zinc-950/50 border border-zinc-800/50 rounded-3xl p-6">
        <h3 className="text-[11px] font-bold text-emerald-400 mb-4 uppercase tracking-[0.2em]">Heuristic Logic</h3>
        <p className="text-sm leading-relaxed text-zinc-300 italic font-medium">
          "{modalAiAnalysis || 'Menganalisis profil koin...'}"
        </p>
      </div>

      <div className="bg-zinc-950/50 border border-zinc-800/50 rounded-3xl p-6">
        <h3 className="text-[11px] font-bold text-zinc-500 mb-4 uppercase tracking-[0.2em]">
          Rekomendasi Entry (Modal Rp{' '}
          <span className="text-zinc-300">{modalAmount.toLocaleString('id-ID')}</span>)
        </h3>
        <div className="space-y-3">
          <div className="flex flex-col gap-1">
            <div className="text-xs text-zinc-500 font-medium">Alokasi yang disarankan untuk {coin.symbol}</div>
            <div className="font-mono font-bold text-3xl text-emerald-400">
              Rp
              {Math.round(
                (coin.score / 100) * modalAmount * UI_CONFIG.ALLOCATION_RATIO
              ).toLocaleString('id-ID')}
            </div>
          </div>
          <div className="text-xs text-zinc-600 font-mono bg-zinc-900/50 p-2 rounded-xl border border-zinc-800 inline-block">
            ~ ${((modalAmount / (exchangeRates.idrPerUsd || 15500)) * (coin.score / 100) * UI_CONFIG.ALLOCATION_RATIO).toFixed(1)} (
            {(
              ((modalAmount / (exchangeRates.idrPerUsd || 15500)) * (coin.score / 100) * UI_CONFIG.ALLOCATION_RATIO) /
              (exchangeRates.solPriceUsd || 200)
            ).toFixed(3)}{' '}
            SOL)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <a
          href={`https://pump.fun/${coin.ca}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="flex items-center justify-center gap-2 bg-zinc-950/50 border border-zinc-800 hover:border-amber-500/50 rounded-2xl py-4 px-2 text-center text-xs font-bold text-amber-500 uppercase tracking-widest transition-all hover:bg-amber-500/5"
        >
          <span>Pump.fun</span>
          <ExternalLinkIcon className="w-3.5 h-3.5" />
        </a>
        <div
          onClick={onCopyContract}
          className="bg-zinc-950/50 border border-zinc-800 hover:border-emerald-500/50 rounded-2xl py-4 px-2 cursor-pointer transition-all hover:bg-emerald-500/5 group"
        >
          <div className="flex items-center justify-center gap-2">
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
              {isCopied ? 'Copied' : 'Copy CA'}
            </span>
            <span className="text-emerald-500 shrink-0">
              {isCopied ? (
                <CheckIcon className="w-3.5 h-3.5" />
              ) : (
                <CopyIcon className="w-3.5 h-3.5" />
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <a
          href={`https://dexscreener.com/solana/${coin.ca}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="flex items-center justify-center gap-2 bg-zinc-950/50 border border-zinc-800 hover:border-purple-500/50 rounded-2xl py-4 px-2 text-center text-xs font-bold text-purple-500 uppercase tracking-widest transition-all hover:bg-purple-500/5"
        >
          <span>Dexscreener</span>
          <ExternalLinkIcon className="w-3.5 h-3.5" />
        </a>
        <a
          href={`https://birdeye.so/token/${coin.ca}?chain=solana`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="flex items-center justify-center gap-2 bg-zinc-950/50 border border-zinc-800 hover:border-cyan-500/50 rounded-2xl py-4 px-2 text-center text-xs font-bold text-cyan-500 uppercase tracking-widest transition-all hover:bg-cyan-500/5"
        >
          <span>Birdeye</span>
          <ExternalLinkIcon className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <a
          href={`https://photon-sol.tinyastro.io/en/lp/${coin.ca}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="flex items-center justify-center gap-2 bg-yellow-500/10 border border-yellow-500/30 hover:border-yellow-500 rounded-2xl py-4 px-2 text-center text-xs font-bold text-yellow-500 uppercase tracking-widest transition-all hover:bg-yellow-500/5"
        >
          <ZapIcon className="w-4 h-4" />
          <span>Buka di Photon (Cepat)</span>
          <ExternalLinkIcon className="w-3.5 h-3.5" />
        </a>
      </div>

      <button
        onClick={onSimulate}
        className="w-full py-4 bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-emerald-500/10 transition-all active:scale-95 text-xs"
      >
        SIMULASI PORTOFOLIO
      </button>
    </div>
  );
}
