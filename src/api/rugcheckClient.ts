import { apiClient } from "./apiClient";
import type { SecurityReport, RugCheckRisk } from "../types";

export async function getSecurityReportClient(
  mint: string,
): Promise<SecurityReport | null> {
  try {
    const data = await apiClient.get(`/rugcheck/tokens/${mint}/report`);

    // Check if the API returned an error message (like "not found")
    // instead of a report. Rugcheck often returns 400 with this body.
    if (!data || data.error) {
      return {
        score: 0,
        risks: [],
        mint,
        isWhitelisted: false,
        status: "Unknown",
      };
    }

    // Rugcheck score: lower is better
    const score = data.score || 0;

    // Process risks to match our interface
    const risks: RugCheckRisk[] = (data.risks || []).map((r: unknown) => {
      const rr = r as {
        name?: string;
        value?: string;
        description?: string;
        score?: number;
      };
      const sc = rr.score ?? 0;
      return {
        name: rr.name,
        value: rr.value,
        description: rr.description,
        score: sc,
        level: sc >= 500 ? "danger" : sc >= 100 ? "warning" : "info",
      };
    });

    let status: "Good" | "Warning" | "Danger" | "Unknown" = "Good";
    if (score >= 2000) status = "Danger";
    else if (score >= 500 || risks.some((r) => r.level === "danger"))
      status = "Warning";

    return {
      score,
      risks,
      mint,
      isWhitelisted: data.tokenMeta?.isWhitelisted || false,
      status,
    };
  } catch (error: unknown) {
    const e = error as Error;
    console.warn(`[RugCheck] Laporan belum dibuat untuk ${mint}:`, e);
    return {
      score: 0,
      risks: [],
      mint,
      isWhitelisted: false,
      status: "Unknown",
    };
  }
}
