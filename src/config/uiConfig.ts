/**
 * global UI configuration and constants.
 */

export const UI_CONFIG = {
  APP_NAME: 'Memecoin Scanner',
  
  // Simulation constants
  ALLOCATION_RATIO: 0.28,
  DEFAULT_MODAL_AMOUNT: 450000,
  
  // Theme & Visuals
  COLORS: {
    EMERALD: '#10b981',
    AMBER: '#f59e0b',
    RED: '#ef4444',
    YELLOW: '#facc15',
    ZINC: {
      950: '#09090b',
      900: '#18181b',
      800: '#27272a',
      700: '#3f3f46',
      600: '#52525b',
      500: '#71717a',
    }
  },

  // Components
  PLACEHOLDER_IMAGE: 'https://placehold.co/56x56/27272a/fcd34d?text=?',
  
  // Table
  ROWS_PER_PAGE: 15,
  AUTO_REFRESH_INTERVAL_MS: 60000,
  LIVE_METRICS_POLL_MS: 30000,
  
  // Favorites
  MAX_FAVORITE_AGE_MINUTES: 180, // 3 Hours
  // MAX_FAVORITE_AGE_MINUTES: 1440, // 24 Hours
};
