import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Coin, SecurityReport } from "../types";
import type { BundlerAnalysis } from "../utils/bundlerClient";

export interface AiAnalysisResult {
  summary: string;
  starRating: number;
}

const SYSTEM_PROMPT = `
Anda adalah Analis Memecoin Profesional (Expert Memecoin Analyst). 
Tugas Anda adalah menganalisis data koin dan memberikan wawasan yang tajam, jujur, dan berorientasi pada risiko.

Data yang akan Anda terima meliputi:
- Metrics Market (MC, Liq, Vol, Holders, Age, Progress)
- Laporan Keamanan (RugCheck risks & score)
- Analisis Bundler (Deteksi bot cluster dan porsi dev)

Output Anda HARUS berupa JSON dengan format:
{
  "summary": "Analisis 2-3 kalimat dalam Bahasa Indonesia yang padat dan informatif. Fokus pada keaslian koin, risiko kunci, dan potensi ledakan.",
  "starRating": (angka 1 sampai 5 berdasarkan kepercayaan Anda pada koin ini dari sisi 'safeness' dan 'potential')
}

Gunakan nada bicara yang profesional namun tajam dan praktis.
`;

export async function analyzeCoinWithGemini(
  apiKey: string,
  coin: Coin,
  securityReport: SecurityReport | null,
  bundlerAnalysis: BundlerAnalysis | null,
): Promise<AiAnalysisResult | null> {
  if (!apiKey) return null;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
    });

    const inputData = {
      coin: {
        name: coin.name,
        symbol: coin.symbol,
        ca: coin.ca,
        mc: coin.mc,
        liq: coin.liq,
        holders: coin.holders,
        vol5m: coin.vol5m,
        age: coin.displayAge,
        curve: coin.curveProgress,
        mayhem: coin.mayhem,
        creator: coin.creator,
      },
      security: securityReport
        ? {
            score: securityReport.score,
            status: securityReport.status,
            risks: securityReport.risks.map((r) => ({
              label: r.name,
              severity: r.level,
            })),
          }
        : "No Audit Data",
      bundler: bundlerAnalysis
        ? {
            level: bundlerAnalysis.riskLevel,
            bundledShare: bundlerAnalysis.totalBundledShare,
            devShare: bundlerAnalysis.devShare,
          }
        : "No Bundler Data",
    };

    const prompt = `Analisis koin ini sekarang: ${JSON.stringify(inputData)}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean JSON if needed (sometimes model adds markdown blocks)
    const jsonStr = text.match(/\{[\s\S]*\}/)
      ? text.match(/\{[\s\S]*\}/)![0]
      : text;

    try {
      return JSON.parse(jsonStr) as AiAnalysisResult;
    } catch (e) {
      console.warn("AI Response semi-invalid, extracting text only", e);
      return {
        summary: text.slice(0, 300),
        starRating: 3,
      };
    }
  } catch (err) {
    console.error("Gemini AI Analysis Error:", err);
    return null;
  }
}
