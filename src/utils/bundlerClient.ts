import type { AdvancedHolder } from '../types';

export interface BundlerAnalysis {
  devAddress: string | null;
  devShare: number;
  botShare: number;
  totalBundledShare: number;
  clusteredWallets: string[];
  riskLevel: 'low' | 'medium' | 'high';
  riskReason: string;
}

const BONDING_CURVE_PREFIX = '6EF';

export function analyzeBundles(
  holders: AdvancedHolder[] | undefined,
  creator: string | undefined
): BundlerAnalysis {
  const result: BundlerAnalysis = {
    devAddress: creator || null,
    devShare: 0,
    botShare: 0,
    totalBundledShare: 0,
    clusteredWallets: [],
    riskLevel: 'low',
    riskReason: 'Distribusi terlihat organik.',
  };

  if (!holders || holders.length === 0) return result;

  // Filter out bonding curve
  const organicHolders = holders.filter(h => !h.address.startsWith(BONDING_CURVE_PREFIX));

  // 1. Dev Hoarding check
  if (creator) {
    const devWallet = organicHolders.find(h => h.address === creator);
    if (devWallet) {
      result.devShare = devWallet.percentage || 0;
    }
  }

  // 2. Cluster Detection (Identical Amounts or Identical Percentages)
  // Bots often split exactly equal amounts or equal percentages.
  const amountGroups: Record<string, string[]> = {};
  const percentGroups: Record<string, string[]> = {};

  organicHolders.forEach(h => {
    const amtStr = h.amount.toFixed(2); // Reduced precision slightly to catch minor rounding diffs
    const pctStr = (h.percentage || 0).toFixed(2);
    
    if (!amountGroups[amtStr]) amountGroups[amtStr] = [];
    amountGroups[amtStr].push(h.address);

    if (!percentGroups[pctStr]) percentGroups[pctStr] = [];
    percentGroups[pctStr].push(h.address);
  });

  const processedAddresses = new Set<string>();
  let maxClusterShare = 0;

  const processGroups = (groups: Record<string, string[]>) => {
    Object.entries(groups).forEach(([, addresses]) => {
      if (addresses.length >= 3) {
        const uniqueNewAddresses = addresses.filter(addr => !processedAddresses.has(addr));
        if (uniqueNewAddresses.length >= 2) {
          const clusterShare = organicHolders
            .filter(h => uniqueNewAddresses.includes(h.address))
            .reduce((sum, h) => sum + (h.percentage || 0), 0);
          
          result.totalBundledShare += clusterShare;
          result.clusteredWallets.push(...uniqueNewAddresses);
          uniqueNewAddresses.forEach(addr => processedAddresses.add(addr));
          
          if (clusterShare > maxClusterShare) maxClusterShare = clusterShare;
        }
      }
    });
  };

  processGroups(amountGroups);
  processGroups(percentGroups);

  // 3. Risk Assessment
  if (result.devShare > 10 || result.totalBundledShare > 20) {
    result.riskLevel = 'high';
    result.riskReason = result.devShare > 10 
      ? `Developer memegang ${result.devShare.toFixed(1)}% suplai. Risiko Slow Rug tinggi.`
      : `Terdeteksi Bundle Bot sebesar ${result.totalBundledShare.toFixed(1)}%. Pengembang mengontrol suplai secara tersembunyi.`;
  } else if (result.devShare > 5 || result.totalBundledShare > 10) {
    result.riskLevel = 'medium';
    result.riskReason = 'Konsentrasi wallet top cukup tinggi atau ada indikasi bot kecil.';
  }

  return result;
}
