import { XIcon, StarIcon, BriefcaseIcon, BirdIcon, ZapIcon } from '../icons/LucideIcons';
import type { Coin, DexscreenerData } from '../../types';
import { UI_CONFIG } from '../../config/uiConfig';

interface ModalHeaderProps {
  coin: Coin;
  isFavorite: boolean;
  onToggleFavorite: (ca: string) => void;
  isPosition: boolean;
  onTogglePosition: (ca: string) => void;
  onClose: () => void;
  modalDexsData: DexscreenerData | null;
}

export function ModalHeader({
  coin,
  isFavorite,
  onToggleFavorite,
  isPosition,
  onTogglePosition,
  onClose,
  modalDexsData,
}: ModalHeaderProps) {
  return (
    <div className="px-6 sm:px-8 pt-6 pb-4 flex justify-between items-center border-b border-zinc-800 shrink-0">
      <div className="flex items-center gap-4">
        <img
          src={coin.image}
          className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-2xl sm:rounded-3xl border-2 border-emerald-500"
          alt={coin.name}
          onError={(event) => {
            event.currentTarget.src = UI_CONFIG.PLACEHOLDER_IMAGE;
          }}
        />
        <div>
          <div className="text-xl sm:text-3xl font-bold text-white">
            {coin.name} <span className="text-zinc-500 text-lg sm:text-xl">({coin.symbol})</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs sm:text-sm font-mono flex-wrap mt-0.5">
            <span>{coin.displayAge}</span>
            <span className="text-zinc-600">| {modalDexsData ? 'Raydium' : 'Pump.fun'}</span>
            {modalDexsData && (
              <span className="bg-emerald-500 text-black text-[10px] px-2 py-px rounded font-bold uppercase">
                Graduated
              </span>
            )}
            
            <a
              href={`https://birdeye.so/token/${coin.ca}?chain=solana`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded-lg text-xs font-bold uppercase hover:bg-amber-500/30 transition-colors flex items-center gap-1"
              title="Open Birdeye"
            >
              <BirdIcon className="w-3 h-3" />
              Birdeye
            </a>

            <a
              href={`https://photon-sol.tinyastro.io/en/lp/${coin.ca}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded-lg text-xs font-bold uppercase hover:bg-yellow-500/30 transition-colors flex items-center gap-1"
              title="Open Photon"
            >
              <ZapIcon className="w-3 h-3" />
              Photon
            </a>

            {coin.hasTG && coin.telegramUrl && (
              <a
                href={coin.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-lg text-xs font-bold uppercase hover:bg-blue-500/30 transition-colors"
                title="Open Telegram"
              >
                TG
              </a>
            )}
            {coin.hasX && coin.twitterUrl && (
              <a
                href={coin.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="bg-zinc-800 text-white px-2 py-0.5 rounded-lg text-xs font-bold uppercase hover:bg-zinc-700 transition-colors"
                title="Open Twitter/X"
              >
                X
              </a>
            )}
            {coin.replyCount > 50 ? (
              <span className="bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-lg text-xs font-bold uppercase">
                Active
              </span>
            ) : coin.replyCount > 20 ? (
              <span className="bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-lg text-xs font-bold uppercase">
                Talking
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onTogglePosition(coin.ca)}
          className={`p-2.5 rounded-2xl transition-all active:scale-90 ${
            isPosition
              ? 'bg-emerald-500 text-black shadow-lg hover:shadow-emerald-500/20'
              : 'bg-zinc-800 text-zinc-500 hover:text-emerald-400 hover:bg-zinc-700'
          }`}
          title={isPosition ? 'Hapus dari Posisi Saya' : 'Arsipkan ke Posisi Saya'}
        >
          <BriefcaseIcon className="w-5 h-5 sm:w-6 sm:h-6" fill={isPosition ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={() => onToggleFavorite(coin.ca)}
          className={`p-2.5 rounded-2xl transition-all active:scale-90 ${
            isFavorite
              ? 'bg-yellow-500 text-black shadow-lg hover:shadow-yellow-500/20'
              : 'bg-zinc-800 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700'
          }`}
          title={isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
        >
          <StarIcon className="w-5 h-5 sm:w-6 sm:h-6" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={onClose}
          aria-label="Tutup detail"
          className="text-zinc-500 hover:text-white p-2.5 rounded-2xl hover:bg-zinc-800 transition-all font-bold"
        >
          <XIcon className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>
    </div>
  );
}
