import type {
  Coin,
  HoldersData,
  DexscreenerData,
  RiskFlag,
  SecurityReport,
} from "../types";
import type { BundlerAnalysis } from "./bundlerClient";
import { SCORING_CONFIG as CFG } from "../config/scoringConfig";

export const SCORE_MODEL_VERSION = CFG.VERSION;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const getScoreBucketLabel = (score: number) => {
  if (score >= 80) return "80+";
  if (score >= 70) return "70-79";
  return "<70";
};

interface ScoringContext {
  holdersData?: Partial<HoldersData>;
  dexsData?: Partial<DexscreenerData>;
  backtestSummary?: unknown;
  bundlerAnalysis?: BundlerAnalysis | null;
  securityReport?: SecurityReport | null;
  tradingMode?: "sniper" | "hold";
  isDevOut?: boolean;
}

export const computeRiskFlags = (
  coin: Coin,
  context: ScoringContext = {},
): RiskFlag[] => {
  const holdersData = context.holdersData || {};
  const bundlerAnalysis = context.bundlerAnalysis;
  const flags: RiskFlag[] = [];
  const liqRatioPct = coin.mc > 0 ? (coin.liq / coin.mc) * 100 : 0;
  const priceChange5m =
    coin.priceChange5m ?? context.dexsData?.priceChange5m ?? null;
  const topHolderPercent =
    holdersData.topHolderPercent ??
    (coin as unknown as { topHolderPercent?: number }).topHolderPercent ??
    null;

  if (coin.mayhem !== "none")
    flags.push({ label: "Mayhem active", severity: "high" });

  if (
    liqRatioPct > 0 &&
    liqRatioPct < CFG.LIQUIDITY_CONSTRAINTS.RED_FLAG_RATIO
  ) {
    flags.push({ label: "Liquidity tipis", severity: "high" });
  } else if (liqRatioPct < CFG.LIQUIDITY_CONSTRAINTS.ORANGE_FLAG_RATIO) {
    flags.push({ label: "Liquidity sedang", severity: "medium" });
  }

  if (coin.holders < CFG.HOLDERS_THRESHOLDS.DANGER_ZONE) {
    flags.push({ label: "Holder sangat sedikit", severity: "high" });
  } else if (coin.holders < CFG.HOLDERS_THRESHOLDS.MIN_SAFE) {
    flags.push({ label: "Holder masih tipis", severity: "medium" });
  }

  if (!coin.hasTG && !coin.hasX)
    flags.push({ label: "Tanpa sosial", severity: "medium" });

  // Bundler Specific Flags
  if (bundlerAnalysis?.riskLevel === "high") {
    flags.push({ label: "Bundler detected", severity: "high" });
  } else if (bundlerAnalysis && bundlerAnalysis.totalBundledShare > 10) {
    flags.push({ label: "Suspek Bot Cluster", severity: "medium" });
  }

  if (bundlerAnalysis && bundlerAnalysis.devShare > 8) {
    flags.push({ label: "Dev Hoarding", severity: "high" });
  }

  if (
    typeof topHolderPercent === "number" &&
    topHolderPercent >= CFG.HOLDER_CONCENTRATION.RED_FLAG_TOP1
  ) {
    flags.push({ label: "Top holder besar", severity: "high" });
  } else if (
    typeof topHolderPercent === "number" &&
    topHolderPercent >= CFG.HOLDER_CONCENTRATION.ORANGE_FLAG_TOP1
  ) {
    flags.push({ label: "Konsentrasi holder", severity: "medium" });
  }

  if (typeof priceChange5m === "number" && priceChange5m <= -20) {
    flags.push({ label: "Dump 5m tajam", severity: "high" });
  } else if (typeof priceChange5m === "number" && priceChange5m <= -10) {
    flags.push({ label: "Momentum 5m lemah", severity: "medium" });
  }

  if (coin.replyCount < 3 && coin.ageMinutes > 20) {
    flags.push({ label: "Komunitas sepi", severity: "medium" });
  }

  if (coin.curveProgress < 12 && coin.ageMinutes > 35) {
    flags.push({ label: "Progress bonding lambat", severity: "medium" });
  }

  if ((coin.vol5m || 0) < 1500 && coin.ageMinutes > 20) {
    flags.push({ label: "Volume 5m kecil", severity: "medium" });
  }

  // RugCheck Specific Flags
  if (context.securityReport) {
    const sr = context.securityReport;
    if (sr.status === "Danger" || sr.score > 1500) {
      flags.push({ label: "RugCheck Danger", severity: "high" });
    } else if (sr.status === "Warning" || sr.score > 800) {
      flags.push({ label: "RugCheck Warning", severity: "medium" });
    }
  }

  return flags;
};

const getRiskPenalty = (riskFlags: RiskFlag[]) =>
  riskFlags.reduce((penalty, flag) => {
    if (flag.severity === "high")
      return penalty + CFG.RISK_PENALTIES.SEVERITY_HIGH;
    if (flag.severity === "medium")
      return penalty + CFG.RISK_PENALTIES.SEVERITY_MEDIUM;
    return penalty;
  }, 0);

export const getBacktestAdjustment = (
  score: number,
  backtestSummary: unknown,
) => {
  const bs = backtestSummary as { buckets?: unknown[] } | undefined;
  if (!bs?.buckets?.length) return 0;

  const bucket = bs.buckets!.find(
    (entry: unknown) =>
      (entry as { label?: string }).label === getScoreBucketLabel(score),
  );

  if (!bucket || (bucket as { resolved?: number }).resolved! < 5) return 0;

  let adjustment = 0;

  const b = bucket as {
    avgReturnPct?: number;
    positiveWinRatePct?: number;
    coveragePct?: number;
    resolved?: number;
  };
  if ((b.avgReturnPct ?? 0) >= CFG.BACKTEST_ADJUSTMENTS.ROI_HIGH)
    adjustment += 4;
  else if ((b.avgReturnPct ?? 0) >= CFG.BACKTEST_ADJUSTMENTS.ROI_MEDIUM)
    adjustment += 2;
  else if ((b.avgReturnPct ?? 0) <= CFG.BACKTEST_ADJUSTMENTS.ROI_NEGATIVE)
    adjustment -= 4;
  else if ((b.avgReturnPct ?? 0) <= CFG.BACKTEST_ADJUSTMENTS.ROI_WEAK)
    adjustment -= 2;

  if ((b.positiveWinRatePct ?? 0) >= 65) adjustment += 3;
  else if ((b.positiveWinRatePct ?? 0) <= 40) adjustment -= 3;

  if ((b.coveragePct ?? 0) >= 75) adjustment += 1;

  return clamp(
    adjustment,
    CFG.BACKTEST_ADJUSTMENTS.MIN_PENALTY,
    CFG.BACKTEST_ADJUSTMENTS.MAX_AWARD,
  );
};

export const calculateLongTermScore = (
  coin: Coin,
  context: ScoringContext = {},
) => {
  let score = 42;

  const mode = context.tradingMode || "hold";

  if (coin.ageMinutes <= CFG.AGE_THRESHOLDS.NEWBIE) {
    score += mode === "sniper" ? CFG.AGE_POINTS.NEWBIE : -5; // Hold mode ignores brand new
  } else if (coin.ageMinutes <= CFG.AGE_THRESHOLDS.FRESH) {
    score += mode === "sniper" ? CFG.AGE_POINTS.FRESH : 5;
  } else if (coin.ageMinutes <= CFG.AGE_THRESHOLDS.ESTABLISHED) {
    score +=
      mode === "hold"
        ? CFG.AGE_POINTS.ESTABLISHED + 10
        : CFG.AGE_POINTS.ESTABLISHED;
  } else if (coin.ageMinutes <= CFG.AGE_THRESHOLDS.MATURE) {
    score +=
      mode === "hold" ? CFG.AGE_POINTS.MATURE + 15 : CFG.AGE_POINTS.MATURE;
  }

  if (coin.mc < CFG.MCAP_THRESHOLDS.TINY) score += CFG.MCAP_POINTS.TINY;
  else if (coin.mc < CFG.MCAP_THRESHOLDS.SMALL_CAP)
    score += CFG.MCAP_POINTS.SMALL_CAP;
  else if (coin.mc < CFG.MCAP_THRESHOLDS.MID_CAP)
    score += CFG.MCAP_POINTS.MID_CAP;
  else if (coin.mc < CFG.MCAP_THRESHOLDS.HIGH_CAP)
    score += CFG.MCAP_POINTS.HIGH_CAP;

  const liqRatio = coin.mc > 0 ? (coin.liq / coin.mc) * 100 : 0;
  const liqMultiplier =
    mode === "hold"
      ? CFG.MOMENTUM_MULTIPLIERS.LIQ_RATIO * 1.5
      : CFG.MOMENTUM_MULTIPLIERS.LIQ_RATIO;
  score += Math.min(
    CFG.MOMENTUM_MULTIPLIERS.LIQ_RATIO_MAX,
    Math.max(0, liqRatio * liqMultiplier),
  );

  const momentum = coin.mc > 0 ? coin.vol5m / coin.mc : 0;
  score += Math.min(
    CFG.MOMENTUM_MULTIPLIERS.VOL_MC_RATIO_MAX,
    momentum * CFG.MOMENTUM_MULTIPLIERS.VOL_MC_RATIO,
  );

  if (coin.holders > CFG.HOLDERS_THRESHOLDS.CROWD)
    score += CFG.HOLDERS_POINTS.CROWD;
  else if (coin.holders > CFG.HOLDERS_THRESHOLDS.COMMUNITY)
    score += CFG.HOLDERS_POINTS.COMMUNITY;
  else if (coin.holders > CFG.HOLDERS_THRESHOLDS.STARTUP)
    score += CFG.HOLDERS_POINTS.STARTUP;
  else if (coin.holders > CFG.HOLDERS_THRESHOLDS.ORGANIC)
    score += CFG.HOLDERS_POINTS.ORGANIC;

  const curveBonus =
    mode === "sniper"
      ? CFG.MOMENTUM_MULTIPLIERS.CURVE_PROGRESS * 1.2
      : CFG.MOMENTUM_MULTIPLIERS.CURVE_PROGRESS;
  score += Math.min(
    CFG.MOMENTUM_MULTIPLIERS.CURVE_PROGRESS_MAX,
    coin.curveProgress * curveBonus,
  );

  let socialScore = 0;
  if (coin.hasTG && coin.hasX) socialScore += CFG.SOCIAL_POINTS.FULL_STACK;
  else if (coin.hasTG) socialScore += CFG.SOCIAL_POINTS.TELEGRAM_ONLY;
  else if (coin.hasX) socialScore += CFG.SOCIAL_POINTS.X_ONLY;

  if (coin.replyCount > 50) socialScore += CFG.SOCIAL_POINTS.HIGH_ENGAGEMENT;
  else if (coin.replyCount > 15)
    socialScore += CFG.SOCIAL_POINTS.MEDIUM_ENGAGEMENT;

  score += socialScore;

  if (typeof coin.priceChange5m === "number" && coin.priceChange5m > 15) {
    score += CFG.PRICE_CHANGE_POINTS.PUMP_5M;
  }
  if (typeof coin.priceChange5m === "number" && coin.priceChange5m < -12) {
    score += CFG.PRICE_CHANGE_POINTS.DUMP_5M;
  }
  if (coin.isGraduated) score += 3;

  if (coin.mayhem !== "none") score -= CFG.RISK_PENALTIES.MAYHEM;
  if (coin.ageMinutes > CFG.AGE_THRESHOLDS.END_OF_LIFE)
    score += CFG.AGE_POINTS.PENALTY_OLD;

  const riskFlags = computeRiskFlags(coin, context);
  score -= getRiskPenalty(riskFlags);
  score += getBacktestAdjustment(score, context.backtestSummary);

  // Direct RugCheck Score Adjustment (Deep Analysis ONLY)
  if (context.securityReport) {
    const sr = context.securityReport;
    if (sr.status === "Danger") score -= 25;
    if (sr.status === "Warning") score -= mode === "hold" ? 20 : 12; // Hold is more allergic to warnings
    if (sr.isWhitelisted) score += 5;
  }

  if (context.isDevOut && mode === "hold") {
    score += 15; // Major bonus for CTO potential in hold mode
  }

  return clamp(Math.round(score), 18, 98);
};

export const calculateWinRate = (avgScore: number) => {
  if (avgScore >= 90) return 78;
  if (avgScore >= 85) return 72;
  if (avgScore >= 80) return 65;
  if (avgScore >= 75) return 58;
  if (avgScore >= 70) return 49;
  return 35;
};

export const calculateEstROI = (avgScore: number) => {
  const base = Math.floor(80 + (avgScore - 50) * 2.4);
  return `+${Math.max(0, base)}%`;
};

export type Factor = { label: string; value: number; color: string };

export const computeFactors = (
  coin: Coin,
  holdersData: Partial<HoldersData>,
  backtestSummary: unknown,
): Factor[] => {
  const backtestAdjustment = getBacktestAdjustment(coin.score, backtestSummary);

  return [
    {
      label: "Bonding Curve",
      value: coin.curveProgress,
      color:
        coin.curveProgress >= 80
          ? "emerald"
          : coin.curveProgress >= 40
            ? "amber"
            : "red",
    },
    {
      label: "Top Holder %",
      value: Math.max(10, 100 - (holdersData.topHolderPercent || 0) * 2.8),
      color: (holdersData.topHolderPercent || 0) < 15 ? "emerald" : "red",
    },
    {
      label: "Community Strength",
      value:
        coin.hasTG && coin.hasX ? 88 : coin.hasTG ? 68 : coin.hasX ? 45 : 25,
      color: "yellow",
    },
    {
      label: "Social Activity",
      value: coin.replyCount > 100 ? 85 : coin.replyCount > 30 ? 60 : 30,
      color: "amber",
    },
    {
      label: "Momentum Volume",
      value: Math.min(100, Math.round((coin.vol5m / (coin.mc || 1)) * 40)),
      color: "emerald",
    },
    {
      label: "Liquidity Ratio",
      value: Math.round((coin.liq / (coin.mc || 1)) * 80),
      color: "amber",
    },
    {
      label: "Holders Count",
      value: Math.min(100, Math.floor(coin.holders / 5)),
      color: "emerald",
    },
    {
      label: "5M Price Change",
      value: clamp(Math.round(((coin.priceChange5m ?? 0) + 30) * 1.6), 0, 100),
      color: (coin.priceChange5m ?? 0) >= 0 ? "emerald" : "red",
    },
    {
      label: "Backtest Boost",
      value: clamp(50 + backtestAdjustment * 6, 0, 100),
      color: backtestAdjustment >= 0 ? "emerald" : "red",
    },
    {
      label: "Dev Risk",
      value: coin.mayhem === "none" ? 85 : 40,
      color: coin.mayhem === "none" ? "emerald" : "red",
    },
  ];
};
