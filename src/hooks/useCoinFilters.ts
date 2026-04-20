import { useCallback, useRef, useMemo } from "react";
import { useEffect } from "react";
import { type Coin } from "../types";
import { useAppContext } from "../context/AppContext";

const applyCoinFilters = (
  coinList: Coin[],
  minScore: number,
  searchTerm: string,
  showFavoritesOnly: boolean,
  favorites: string[],
  hideDuplicates: boolean,
  minCurve: number,
  showPositionsOnly: boolean,
  positions: string[],
): Coin[] => {
  const normalizedTerm = searchTerm.trim().toLowerCase();

  const filtered = coinList.filter((coin) => {
    const isFavorite = favorites.includes(coin.ca);
    const isPosition = positions.includes(coin.ca);
    const matchesSearch =
      !normalizedTerm ||
      coin.name.toLowerCase().includes(normalizedTerm) ||
      coin.symbol.toLowerCase().includes(normalizedTerm);

    if (showPositionsOnly) {
      return isPosition && matchesSearch;
    }

    if (showFavoritesOnly) {
      return isFavorite && matchesSearch;
    }

    const matchesScore = minScore === 0 || coin.score >= minScore;
    const matchesCurve = coin.curveProgress >= minCurve;
    return coin.isOrganic && matchesScore && matchesSearch && matchesCurve;
  });

  if (hideDuplicates) {
    const tickerMap = new Map<string, Coin>();
    filtered.forEach((coin) => {
      const ticker = coin.symbol.toUpperCase();
      const existing = tickerMap.get(ticker);
      // Keep coin if ticker is unique, or if this coin has a higher score
      if (!existing || coin.score > existing.score) {
        tickerMap.set(ticker, coin);
      }
    });
    return Array.from(tickerMap.values());
  }

  return filtered;
};

const sortCoins = (
  coinList: Coin[],
  sortField: keyof Coin,
  sortDirection: "asc" | "desc",
): Coin[] => {
  const sortedCoins = [...coinList];
  const directionFactor = sortDirection === "asc" ? 1 : -1;

  sortedCoins.sort((left, right) => {
    const leftValue = (left[sortField] ?? 0) as unknown as number | string;
    const rightValue = (right[sortField] ?? 0) as unknown as number | string;

    if (leftValue < rightValue) return -1 * directionFactor;
    if (leftValue > rightValue) return 1 * directionFactor;
    return 0;
  });

  return sortedCoins;
};

export function useCoinFilters(coins: Coin[], favorites: string[], positions: string[]) {
  const {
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
    minCurve,
    setMinCurve,
    tradingMode,
    setTradingMode,
    showPositionsOnly,
  } = useAppContext();

  const filteredCoinsRef = useRef<Coin[]>([]);

  const filteredCoins = useMemo(() => {
    const next = sortCoins(
      applyCoinFilters(
        coins,
        minScore,
        searchTerm,
        showFavoritesOnly,
        favorites,
        hideDuplicates,
        minCurve,
        showPositionsOnly,
        positions,
      ),
      sortField,
      sortDirection,
    );
    return next;
  }, [
    coins,
    favorites,
    positions,
    minScore,
    searchTerm,
    sortField,
    sortDirection,
    showFavoritesOnly,
    showPositionsOnly,
    hideDuplicates,
    minCurve,
  ]);

  // Keep a mutable ref in sync after render
  useEffect(() => {
    filteredCoinsRef.current = filteredCoins;
  }, [filteredCoins]);

  const handleFilterScore = useCallback(
    (score: number) => {
      setMinScore(score);
    },
    [setMinScore],
  );

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
    },
    [setSearchTerm],
  );

  const handleSort = useCallback(
    (field: keyof Coin) => {
      const nextDirection =
        sortField === field && sortDirection === "desc" ? "asc" : "desc";
      setSortField(field);
      setSortDirection(nextDirection);
    },
    [sortField, sortDirection, setSortField, setSortDirection],
  );

  const toggleShowFavoritesOnly = useCallback(() => {
    setShowFavoritesOnly(!showFavoritesOnly);
  }, [showFavoritesOnly, setShowFavoritesOnly]);

  const toggleHideDuplicates = useCallback(() => {
    setHideDuplicates(!hideDuplicates);
  }, [hideDuplicates, setHideDuplicates]);

  return {
    filteredCoins,
    filteredCoinsRef,
    minScore,
    searchTerm,
    sortField,
    sortDirection,
    showFavoritesOnly,
    hideDuplicates,
    minCurve,
    setMinCurve,
    tradingMode,
    setTradingMode,
    handleFilterScore,
    handleSearch,
    handleSort,
    toggleShowFavoritesOnly,
    toggleHideDuplicates,
  };
}
