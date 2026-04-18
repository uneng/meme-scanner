/**
 * centralizes all "magic numbers" used for scoring and red-flag calculation.
 */

export const SCORING_CONFIG = {
  VERSION: 'heuristic-v4-modular',

  AGE_THRESHOLDS: {
    NEWBIE: 10,  // minutes
    FRESH: 25,
    ESTABLISHED: 45,
    MATURE: 70,
    END_OF_LIFE: 80,
  },

  AGE_POINTS: {
    NEWBIE: 18,
    FRESH: 13,
    ESTABLISHED: 8,
    MATURE: 3,
    PENALTY_OLD: -10,
  },

  MCAP_THRESHOLDS: {
    TINY: 25000,   // USD
    SMALL_CAP: 60000,
    MID_CAP: 150000,
    HIGH_CAP: 400000,
  },

  MCAP_POINTS: {
    TINY: 22,
    SMALL_CAP: 18,
    MID_CAP: 13,
    HIGH_CAP: 6,
  },

  HOLDERS_THRESHOLDS: {
    CROWD: 500,
    COMMUNITY: 250,
    STARTUP: 100,
    ORGANIC: 40,
    MIN_SAFE: 60,
    DANGER_ZONE: 25,
  },

  HOLDERS_POINTS: {
    CROWD: 19,
    COMMUNITY: 14,
    STARTUP: 9,
    ORGANIC: 4,
  },

  SOCIAL_POINTS: {
    FULL_STACK: 15, // TG + X
    TELEGRAM_ONLY: 9,
    X_ONLY: 6,
    HIGH_ENGAGEMENT: 8, // > 50 replies
    MEDIUM_ENGAGEMENT: 4, // > 15 replies
  },

  MOMENTUM_MULTIPLIERS: {
    LIQ_RATIO: 0.9,
    LIQ_RATIO_MAX: 22,
    VOL_MC_RATIO: 33,
    VOL_MC_RATIO_MAX: 25,
    CURVE_PROGRESS: 0.23,
    CURVE_PROGRESS_MAX: 20,
  },

  PRICE_CHANGE_POINTS: {
    PUMP_5M: 4,    // > 15%
    DUMP_5M: -6,   // < -12%
  },

  RISK_PENALTIES: {
    SEVERITY_HIGH: 7,
    SEVERITY_MEDIUM: 3,
    MAYHEM: 20,
  },

  LIQUIDITY_CONSTRAINTS: {
    RED_FLAG_RATIO: 6,   // % of MC
    ORANGE_FLAG_RATIO: 10,
  },

  HOLDER_CONCENTRATION: {
    RED_FLAG_TOP1: 20, // %
    ORANGE_FLAG_TOP1: 12,
  },

  BACKTEST_ADJUSTMENTS: {
    MAX_AWARD: 8,
    MIN_PENALTY: -8,
    ROI_HIGH: 35,    // %
    ROI_MEDIUM: 15,
    ROI_NEGATIVE: -15,
    ROI_WEAK: -5,
  },
};
