import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  StarIcon,
  Layers2Icon,
  BarChart3Icon,
  TargetIcon,
  GemIcon,
  XIcon,
  MenuIcon,
  ChevronRightIcon,
  CopyIcon,
  Trash2Icon,
  ZapIcon,
  Volume2Icon,
  VolumeXIcon,
  BriefcaseIcon,
} from "./icons/LucideIcons";
import { useAppContext } from "../context/AppContext";
import { chatStorage } from "../utils/chatStorage";
import ConfirmModal from "./modal/ConfirmModal";

type SidebarContentProps = {
  minScore: number;
  setMinScore: (v: number) => void;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  showFavoritesOnly: boolean;
  setShowFavoritesOnly: (v: boolean) => void;
  hideDuplicates: boolean;
  setHideDuplicates: (v: boolean) => void;
  showBacktest: boolean;
  setShowBacktest: (v: boolean) => void;
  minCurve: number;
  setMinCurve: (v: number) => void;
  tradingMode: "sniper" | "hold";
  setTradingMode: (mode: "sniper" | "hold") => void;
  autoCopyThreshold: number;
  setAutoCopyThreshold: (v: number) => void;
  enableAutoCopy: boolean;
  setEnableAutoCopy: (v: boolean) => void;
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;
  turboMode: boolean;
  setTurboMode: (v: boolean) => void;
  enableSound: boolean;
  setEnableSound: (v: boolean) => void;
  enableAutoFavorite: boolean;
  setEnableAutoFavorite: (v: boolean) => void;
  showPositionsOnly: boolean;
  setShowPositionsOnly: (v: boolean) => void;
  positions: string[];
};

function SidebarContent({
  minScore,
  setMinScore,
  searchTerm,
  setSearchTerm,
  showFavoritesOnly,
  setShowFavoritesOnly,
  hideDuplicates,
  setHideDuplicates,
  showBacktest,
  setShowBacktest,
  minCurve,
  setMinCurve,
  tradingMode,
  setTradingMode,
  autoCopyThreshold,
  setAutoCopyThreshold,
  enableAutoCopy,
  setEnableAutoCopy,
  geminiApiKey,
  setGeminiApiKey,
  turboMode,
  setTurboMode,
  enableSound,
  setEnableSound,
  enableAutoFavorite,
  setEnableAutoFavorite,
  showPositionsOnly,
  setShowPositionsOnly,
  positions,
}: SidebarContentProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleClearAllHistory = () => {
    setShowConfirm(true);
  };

  const confirmClearAll = () => {
    chatStorage.clearAll();
    setShowConfirm(false);
  };
  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-8 custom-scrollbar relative">
      <div className="absolute inset-0 bg-linear-to-b from-emerald-500/5 to-transparent pointer-events-none" />
      {/* Brand / Logo Area */}
      <div className="mb-10">
        <h1 className="text-xl font-black tracking-tighter text-white flex items-center gap-2 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            <TargetIcon className="w-5 h-5" />
          </div>
          ANAKANJING<span className="text-emerald-500 brightness-125">.</span>SOL
        </h1>
        <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.3em] mt-2">
          Intelligence Engine
        </p>
      </div>

      {/* Search Bar - Integrated */}
      <div className="relative mb-8">
        <input
          type="text"
          placeholder="Cari ca / ticker..."
          onChange={(e) => setSearchTerm(e.target.value)}
          value={searchTerm}
          className="w-full bg-zinc-900/50 border border-zinc-800 text-white text-sm rounded-xl pl-4 pr-10 py-3 outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-zinc-600 font-medium"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 text-[10px] font-bold border border-zinc-800 px-1.5 py-0.5 rounded-md">
          /
        </div>
      </div>

      {/* Strategy Toggle - Vertical & Prominent */}
      <div className="mb-10">
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setTradingMode("sniper")}
            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all border group ${
              tradingMode === "sniper"
                ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                : "bg-zinc-900/30 border-zinc-800/50 hover:border-zinc-700"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${tradingMode === "sniper" ? "bg-emerald-500 text-black" : "bg-zinc-800 text-zinc-500"}`}
              >
                <TargetIcon className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div
                  className={`text-[11px] font-black tracking-wide ${tradingMode === "sniper" ? "text-white" : "text-zinc-500"}`}
                >
                  SNIPER
                </div>
                <div className="text-[9px] text-zinc-500 font-medium">
                  Speed & Momentum
                </div>
              </div>
            </div>
            {tradingMode === "sniper" && (
              <ChevronRightIcon className="w-4 h-4 text-emerald-500" />
            )}
          </button>

          <button
            onClick={() => setTradingMode("hold")}
            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all border group ${
              tradingMode === "hold"
                ? "bg-yellow-500/10 border-yellow-500/50 shadow-[0_0_20px_rgba(234,179,8,0.1)]"
                : "bg-zinc-900/30 border-zinc-800/50 hover:border-zinc-700"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${tradingMode === "hold" ? "bg-yellow-500 text-black" : "bg-zinc-800 text-zinc-500"}`}
              >
                <GemIcon className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div
                  className={`text-[11px] font-black tracking-wide ${tradingMode === "hold" ? "text-white" : "text-zinc-500"}`}
                >
                  HODL
                </div>
                <div className="text-[9px] text-zinc-500 font-medium">
                  Quality & CTO
                </div>
              </div>
            </div>
            {tradingMode === "hold" && (
              <ChevronRightIcon className="w-4 h-4 text-yellow-500" />
            )}
          </button>
        </div>
      </div>

      {/* Main Filter Sections */}
      <div className="space-y-8">
        {/* Quick Toggles */}
        <div>
          <h3 className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">
            Quick Analysis
          </h3>
          <div className="flex flex-col gap-2">
            {[
              {
                id: "fav",
                label: "Starred Only",
                icon: StarIcon,
                active: showFavoritesOnly,
                toggle: () => setShowFavoritesOnly(!showFavoritesOnly),
                color: "text-yellow-400",
              },
              {
                id: "pos",
                label: "Hanya Posisi Aktif",
                icon: BriefcaseIcon,
                active: showPositionsOnly,
                toggle: () => setShowPositionsOnly(!showPositionsOnly),
                color: "text-emerald-400",
              },
              {
                id: "ana",
                label: "Advanced Stats",
                icon: BarChart3Icon,
                active: showBacktest,
                toggle: () => setShowBacktest(!showBacktest),
                color: "text-violet-400",
              },
              {
                id: "uni",
                label: "Unique Tickers",
                icon: Layers2Icon,
                active: hideDuplicates,
                toggle: () => setHideDuplicates(!hideDuplicates),
                color: "text-blue-400",
              },
              {
                id: "turbo",
                label: "Turbo Polling",
                icon: ZapIcon,
                active: turboMode,
                toggle: () => setTurboMode(!turboMode),
                color: "text-emerald-400",
              },
              {
                id: "sound",
                label: "Sound Alerts",
                icon: enableSound ? Volume2Icon : VolumeXIcon,
                active: enableSound,
                toggle: () => setEnableSound(!enableSound),
                color: "text-amber-400",
              },
            ].map((item) => (
              <button
                key={item.id}
                onClick={item.toggle}
                className={`flex items-center gap-3 p-2 rounded-xl border transition-all ${
                  item.active
                    ? "bg-zinc-800/50 border-zinc-700 text-white"
                    : "bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900/50"
                }`}
              >
                <item.icon
                  className={`w-4 h-4 ${item.active ? item.color : "text-zinc-600"}`}
                  fill={
                    item.id === "fav" && item.active ? "currentColor" : "none"
                  }
                />
                <span className="text-[10px] font-bold">{item.label}</span>
                {item.active && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Score Threshold */}
        <div>
          <h3 className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">
            Scoring Threshold
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { val: 80, label: "80+", color: "emerald" },
              { val: 70, label: "70+", color: "amber" },
              { val: 0, label: "Show All", color: "zinc" },
            ].map((item) => (
              <button
                key={item.val}
                onClick={() => setMinScore(item.val)}
                className={`py-2 rounded-xl text-[10px] font-black transition-all border ${
                  minScore === item.val
                    ? `bg-${item.color}-500/20 border-${item.color}-500/50 text-${item.color}-400`
                    : "bg-zinc-900/30 border-zinc-800 text-zinc-600 hover:border-zinc-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bonding Progress */}
        <div>
          <h3 className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2">
            Bonding Progress
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {[0, 50, 60, 70, 80, 90].map((val) => (
              <button
                key={val}
                onClick={() => setMinCurve(val)}
                className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border ${
                  minCurve === val
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                    : "bg-zinc-900/30 border-zinc-800 text-zinc-600 hover:border-zinc-700"
                }`}
              >
                {val === 0 ? "ALL" : `>${val}%`}
              </button>
            ))}
          </div>
        </div>

        {/* Workflow Automation */}
        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
          <h3 className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Workflow Automation
          </h3>
          
          <div className="space-y-4">
            <button
              onClick={() => setEnableAutoFavorite(!enableAutoFavorite)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                enableAutoFavorite 
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                  : "bg-zinc-900/50 border-zinc-800 text-zinc-500"
              }`}
            >
              <div className="flex items-center gap-2">
                <StarIcon className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">Auto-Favorite Elite</span>
              </div>
              <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${enableAutoFavorite ? "bg-amber-500" : "bg-zinc-700"}`}>
                 <div className={`w-3 h-3 bg-white rounded-full transition-transform ${enableAutoFavorite ? "translate-x-4" : "translate-x-0"}`} />
              </div>
            </button>
            <p className="text-[8px] text-zinc-600 font-medium italic px-1 -mt-2">Otomatis simpan koin skor {">"}85 & aman</p>
            <button
              onClick={() => setEnableAutoCopy(!enableAutoCopy)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                enableAutoCopy 
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-zinc-900/50 border-zinc-800 text-zinc-500"
              }`}
            >
              <div className="flex items-center gap-2">
                <CopyIcon className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">Auto-Copy CA</span>
              </div>
              <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${enableAutoCopy ? "bg-emerald-500" : "bg-zinc-700"}`}>
                 <div className={`w-3 h-3 bg-white rounded-full transition-transform ${enableAutoCopy ? "translate-x-4" : "translate-x-0"}`} />
              </div>
            </button>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <span className="text-[9px] font-bold text-zinc-400 uppercase">Threshold</span>
                <span className="text-[10px] font-black text-emerald-400">{autoCopyThreshold}+</span>
              </div>
              <input
                type="range"
                min="50"
                max="98"
                step="1"
                value={autoCopyThreshold}
                onChange={(e) => setAutoCopyThreshold(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <p className="text-[8px] text-zinc-600 font-medium italic">CA disalin otomatis saat skor tercapai</p>
            </div>

          </div>
        </div>

        {/* Gemini AI Settings */}
        <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10">
          <h3 className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            Gemini AI Integration
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-zinc-400 uppercase px-1">Gemini API Key</label>
              <input
                type="password"
                placeholder="Paste key here..."
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-3 py-2.5 text-[10px] text-zinc-300 focus:border-blue-500/50 outline-none transition-all placeholder:text-zinc-700"
              />
              <div className="px-1 space-y-1">
                <p className="text-[8px] text-zinc-600 font-medium italic">Data aman di LocalStorage browser.</p>
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[8px] text-blue-500 hover:text-blue-400 font-bold underline transition-colors"
                >
                  Cara dapati API Key Gratis &rarr;
                </a>
              </div>
            </div>
            
            {geminiApiKey && (
              <div className="px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div className="text-[9px] text-blue-400 font-bold flex items-center gap-1.5">
                  <div className="w-1 h-1 rounded-full bg-blue-400" />
                  Gemini Flash 2.5 Aktif
                </div>
              </div>
            )}

            <button
              onClick={handleClearAllHistory}
              className="w-full mt-2 flex items-center gap-2 px-3 py-2 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 text-red-500 text-[9px] font-bold uppercase tracking-widest rounded-xl transition-all group"
            >
              <Trash2Icon className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              Reset Semua Chat AI
            </button>
          </div>
        </div>
      </div>

      {/* Footer / Status Area */}
      <div className="mt-auto pt-10">
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 text-center">
          <div className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider mb-1">
            Live Intelligence
          </div>
          <div
            className={`text-[9px] font-black mb-3 ${tradingMode === "hold" ? "text-yellow-500" : "text-emerald-500"}`}
          >
            {tradingMode === "hold"
              ? "PREMIUM QUALITY ACTIVE"
              : "HIGH MOMENTUM ACTIVE"}
          </div>
          <div className="pt-3 border-t border-zinc-800/50 flex items-center justify-between">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Active Positions</span>
            <span className="text-xs font-black text-emerald-400">{positions.length}</span>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Wipe Semua Chat?"
        message="Seluruh riwayat chat AI untuk semua koin akan dihapus secara total dari penyimpanan lokal Anda. Tindakan ini tidak bisa dibatalkan."
        confirmText="Hapus Segalanya"
        cancelText="Batal"
        onConfirm={confirmClearAll}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}

export function SidebarFilters() {
  const {
    minScore,
    setMinScore,
    searchTerm,
    setSearchTerm,
    showFavoritesOnly,
    setShowFavoritesOnly,
    hideDuplicates,
    setHideDuplicates,
    showBacktest,
    setShowBacktest,
    minCurve,
    setMinCurve,
    tradingMode,
    setTradingMode,
    autoCopyThreshold,
    setAutoCopyThreshold,
    enableAutoCopy,
    setEnableAutoCopy,
    geminiApiKey,
    setGeminiApiKey,
    turboMode,
    setTurboMode,
    enableSound,
    setEnableSound,
    enableAutoFavorite,
    setEnableAutoFavorite,
    showPositionsOnly,
    setShowPositionsOnly,
    positions,
  } = useAppContext();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar (Fixed) */}
      <aside className="hidden lg:block w-72 h-screen fixed left-0 top-0 border-r border-zinc-800 bg-zinc-950 shadow-2xl z-40 overflow-hidden">
        <SidebarContent
          minScore={minScore}
          setMinScore={setMinScore}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          showFavoritesOnly={showFavoritesOnly}
          setShowFavoritesOnly={setShowFavoritesOnly}
          hideDuplicates={hideDuplicates}
          setHideDuplicates={setHideDuplicates}
          showBacktest={showBacktest}
          setShowBacktest={setShowBacktest}
          minCurve={minCurve}
          setMinCurve={setMinCurve}
          tradingMode={tradingMode}
          setTradingMode={setTradingMode}
          autoCopyThreshold={autoCopyThreshold}
          setAutoCopyThreshold={setAutoCopyThreshold}
          enableAutoCopy={enableAutoCopy}
          setEnableAutoCopy={setEnableAutoCopy}
          geminiApiKey={geminiApiKey}
          setGeminiApiKey={setGeminiApiKey}
          turboMode={turboMode}
          setTurboMode={setTurboMode}
          enableSound={enableSound}
          setEnableSound={setEnableSound}
          enableAutoFavorite={enableAutoFavorite}
          setEnableAutoFavorite={setEnableAutoFavorite}
          showPositionsOnly={showPositionsOnly}
          setShowPositionsOnly={setShowPositionsOnly}
          positions={positions}
        />
      </aside>

      {/* Mobile Bar & Drawer */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 px-4 py-3 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between">
        <h1 className="text-lg font-black tracking-tighter text-white">
          ANAKANJING<span className="text-emerald-500">.</span>SOL
        </h1>
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400"
        >
          <MenuIcon className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-100"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-75 bg-zinc-950 z-101 shadow-2xl border-r border-zinc-800"
            >
              <div className="absolute right-4 top-4">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-xl bg-zinc-900 text-zinc-400"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              <SidebarContent
                minScore={minScore}
                setMinScore={setMinScore}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                showFavoritesOnly={showFavoritesOnly}
                setShowFavoritesOnly={setShowFavoritesOnly}
                hideDuplicates={hideDuplicates}
                setHideDuplicates={setHideDuplicates}
                showBacktest={showBacktest}
                setShowBacktest={setShowBacktest}
                minCurve={minCurve}
                setMinCurve={setMinCurve}
                tradingMode={tradingMode}
                setTradingMode={setTradingMode}
                autoCopyThreshold={autoCopyThreshold}
                setAutoCopyThreshold={setAutoCopyThreshold}
                enableAutoCopy={enableAutoCopy}
                setEnableAutoCopy={setEnableAutoCopy}
                geminiApiKey={geminiApiKey}
                setGeminiApiKey={setGeminiApiKey}
                turboMode={turboMode}
                setTurboMode={setTurboMode}
                enableSound={enableSound}
                setEnableSound={setEnableSound}
                enableAutoFavorite={enableAutoFavorite}
                setEnableAutoFavorite={setEnableAutoFavorite}
                showPositionsOnly={showPositionsOnly}
                setShowPositionsOnly={setShowPositionsOnly}
                positions={positions}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
