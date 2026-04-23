// Allow non-component exports (constants/types) in this file for Fast Refresh
/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useMemo,
  useState,
} from "react";
import type { Coin, PositionData } from "../types";
import { UI_CONFIG } from "../config/uiConfig";
import { storage } from "../utils/storage";
import {
  type ExchangeRates,
  useExchangeRates,
} from "../hooks/useExchangeRates";
import type { DataSourceStatus } from "../types";

interface AppContextType {
  // Favorites
  favorites: string[];
  setFavorites: (favorites: string[]) => void;
  toggleFavorite: (ca: string) => void;

  // Wallet/Modal Settings
  modalAmount: number;
  setModalAmount: (amount: number) => void;
  exchangeRates: ExchangeRates;
  exchangeStatus: DataSourceStatus;

  // Positions (Bought coins)
  positions: string[];
  positionsData: Record<string, PositionData>;
  setPositions: (positions: string[]) => void;
  togglePosition: (ca: string, price?: number, mcap?: number) => void;
  showPositionsOnly: boolean;
  setShowPositionsOnly: (show: boolean) => void;

  // Filters
  minScore: number;
  setMinScore: (score: number) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  sortField: keyof Coin;
  setSortField: (field: keyof Coin) => void;
  sortDirection: "asc" | "desc";
  setSortDirection: (dir: "asc" | "desc") => void;
  showFavoritesOnly: boolean;
  setShowFavoritesOnly: (show: boolean) => void;
  hideDuplicates: boolean;
  setHideDuplicates: (hide: boolean) => void;
  showBacktest: boolean;
  setShowBacktest: (show: boolean) => void;
  minCurve: number;
  setMinCurve: (min: number) => void;
  tradingMode: "sniper" | "hold";
  setTradingMode: (mode: "sniper" | "hold") => void;

  // Automation Settings
  autoCopyThreshold: number;
  setAutoCopyThreshold: (val: number) => void;
  enableAutoCopy: boolean;
  setEnableAutoCopy: (val: boolean) => void;

  // AI Settings
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;

  // Real-time Engine
  turboMode: boolean;
  setTurboMode: (val: boolean) => void;
  enableSound: boolean;
  setEnableSound: (val: boolean) => void;
  enableAutoFavorite: boolean;
  setEnableAutoFavorite: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const PREFERENCE_KEY = "user_preferences";

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const defaultPrefs = {
    minScore: 0,
    searchTerm: "",
    sortField: "score" as keyof Coin,
    sortDirection: "desc" as "asc" | "desc",
    showFavoritesOnly: false,
    hideDuplicates: true,
    showBacktest: false,
    minCurve: 0,
    tradingMode: "hold" as "sniper" | "hold",
    modalAmount: UI_CONFIG.DEFAULT_MODAL_AMOUNT,
    autoCopyThreshold: 85,
    enableAutoCopy: true,
    geminiApiKey: "",
    enableSound: true,
    turboMode: false,
    enableAutoFavorite: false,
    showPositionsOnly: false,
  };

  const initialPrefs = {
    ...defaultPrefs,
    ...storage.get(PREFERENCE_KEY, {}),
  };

  const [favorites, setFavorites] = useState<string[]>(() =>
    storage.get("favorites_cas", []),
  );
  const [modalAmount, setModalAmount] = useState<number>(
    initialPrefs.modalAmount,
  );

  // Live exchange rates — self-updating every 60s via CoinGecko
  const { exchangeRates, exchangeStatus } = useExchangeRates();

  const [minScore, setMinScore] = useState<number>(initialPrefs.minScore);
  const [searchTerm, setSearchTerm] = useState<string>(initialPrefs.searchTerm);
  const [sortField, setSortField] = useState<keyof Coin>(
    initialPrefs.sortField,
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(
    initialPrefs.sortDirection,
  );
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(
    initialPrefs.showFavoritesOnly,
  );
  const [hideDuplicates, setHideDuplicates] = useState<boolean>(
    initialPrefs.hideDuplicates,
  );
  const [showBacktest, setShowBacktest] = useState<boolean>(
    initialPrefs.showBacktest,
  );
  const [minCurve, setMinCurve] = useState<number>(initialPrefs.minCurve);
  const [tradingMode, setTradingMode] = useState<"sniper" | "hold">(
    initialPrefs.tradingMode,
  );
  const [autoCopyThreshold, setAutoCopyThreshold] = useState<number>(
    initialPrefs.autoCopyThreshold,
  );
  const [enableAutoCopy, setEnableAutoCopy] = useState<boolean>(
    initialPrefs.enableAutoCopy,
  );
  const [geminiApiKey, setGeminiApiKey] = useState<string>(
    initialPrefs.geminiApiKey,
  );
  const [enableSound, setEnableSound] = useState<boolean>(
    initialPrefs.enableSound,
  );
  const [enableAutoFavorite, setEnableAutoFavorite] = useState<boolean>(
    initialPrefs.enableAutoFavorite,
  );
  const [turboMode, setTurboMode] = useState<boolean>(initialPrefs.turboMode);

  const [positions, setPositions] = useState<string[]>(() =>
    storage.get("positions_cas", []),
  );
  const [positionsData, setPositionsData] = useState<Record<string, PositionData>>(() =>
    storage.get("positions_data", {}),
  );
  const [showPositionsOnly, setShowPositionsOnly] = useState<boolean>(
    initialPrefs.showPositionsOnly,
  );

  // Persist Favorites
  useEffect(() => {
    storage.set("favorites_cas", favorites);
  }, [favorites]);

  // Persist Positions
  useEffect(() => {
    storage.set("positions_cas", positions);
    storage.set("positions_data", positionsData);
  }, [positions, positionsData]);

  // Persist Preferences
  useEffect(() => {
    storage.set(PREFERENCE_KEY, {
      minScore,
      searchTerm,
      sortField,
      sortDirection,
      showFavoritesOnly,
      hideDuplicates,
      showBacktest,
      minCurve,
      tradingMode,
      modalAmount,
      autoCopyThreshold,
      enableAutoCopy,
      geminiApiKey,
      enableSound,
      turboMode,
      enableAutoFavorite,
      showPositionsOnly,
    });
  }, [
    minScore,
    searchTerm,
    sortField,
    sortDirection,
    showFavoritesOnly,
    hideDuplicates,
    showBacktest,
    minCurve,
    tradingMode,
    modalAmount,
    autoCopyThreshold,
    enableAutoCopy,
    geminiApiKey,
    enableSound,
    turboMode,
    enableAutoFavorite,
    showPositionsOnly,
  ]);

  const toggleFavorite = useCallback((ca: string) => {
    setFavorites((prev) =>
      prev.includes(ca) ? prev.filter((f) => f !== ca) : [...prev, ca],
    );
  }, []);

  const togglePosition = useCallback((ca: string, price?: number, mcap?: number) => {
    setPositions((prev) => {
      const isRemoving = prev.includes(ca);
      
      if (isRemoving) {
        setPositionsData((prevData) => {
          const newData = { ...prevData };
          delete newData[ca];
          return newData;
        });
        return prev.filter((f) => f !== ca);
      } else {
        if (price !== undefined && mcap !== undefined) {
          setPositionsData((prevData) => ({
            ...prevData,
            [ca]: { entryPrice: price, entryMcap: mcap, timestamp: Date.now() },
          }));
        }
        return [...prev, ca];
      }
    });
  }, []);

  const value = useMemo(
    () => ({
      favorites,
      setFavorites,
      toggleFavorite,
      modalAmount,
      setModalAmount,
      exchangeRates,
      exchangeStatus,
      positions,
      positionsData,
      setPositions,
      togglePosition,
      showPositionsOnly,
      setShowPositionsOnly,
      minScore,
      setMinScore,
      searchTerm,
      setSearchTerm,
      sortField,
      setSortField,
      sortDirection,
      setSortDirection,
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
    }),
    [
      favorites,
      toggleFavorite,
      modalAmount,
      exchangeRates,
      exchangeStatus,
      positions,
      positionsData,
      togglePosition,
      showPositionsOnly,
      setShowPositionsOnly,
      minScore,
      searchTerm,
      sortField,
      sortDirection,
      showFavoritesOnly,
      setShowFavoritesOnly,
      hideDuplicates,
      setHideDuplicates,
      showBacktest,
      setShowBacktest,
      minCurve,
      setMinCurve,
      tradingMode,
      autoCopyThreshold,
      enableAutoCopy,
      geminiApiKey,
      turboMode,
      enableSound,
      enableAutoFavorite,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
