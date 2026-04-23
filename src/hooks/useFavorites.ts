import { useCallback, useRef, useEffect } from 'react';
import { type Coin } from '../types';
import { useAppContext } from '../context/AppContext';
import { UI_CONFIG } from '../config/uiConfig';

export function useFavorites() {
  const { favorites, setFavorites, toggleFavorite } = useAppContext();
  const favoritesRef = useRef(favorites);

  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  /**
   * Remove coins that are older than the configured limit (default 90m)
   */
  const purgeOldFavorites = useCallback((allScoredCoins: Coin[], currentPositions: string[] = []) => {
    const currentFavorites = favoritesRef.current;
    if (currentFavorites.length === 0) return;

    // We only purge coins that we have "age" data for.
    // useCoinFeed fetches details for all favorites, so they should be in allScoredCoins.
    const expiredCas = allScoredCoins
      .filter((coin) => {
        if (!currentFavorites.includes(coin.ca)) return false;
        
        // JANGAN hapus jika koin ada dalam daftar "POSISI SAYA"
        if (currentPositions.includes(coin.ca)) return false;

        const isTooOld = coin.ageMinutes > UI_CONFIG.MAX_FAVORITE_AGE_MINUTES;
        const isTooSmall = coin.mc < UI_CONFIG.MIN_FAVORITE_MCAP;
        
        return isTooOld || isTooSmall;
      })
      .map((coin) => coin.ca);

    if (expiredCas.length > 0) {
      console.log(`[Auto-Purge] Cleaning ${expiredCas.length} favorites. (Criteria: Age > 3h or Mcap < $2.5K)`);
      const nextFavorites = currentFavorites.filter((ca) => !expiredCas.includes(ca));
      setFavorites(nextFavorites);
    }
  }, [setFavorites]);

  return {
    favorites,
    favoritesRef,
    toggleFavorite,
    purgeOldFavorites,
  };
}
