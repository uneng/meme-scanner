import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Coin, SecurityReport } from "../types";
import type { BundlerAnalysis } from "../utils/bundlerClient";

export interface AiAnalysisResult {
  summary: string;
  starRating: number;
}

export interface ChatMessage {
  role: "user" | "model";
  content: string;
  timestamp?: number;
}

const SYSTEM_PROMPT = `
Anda adalah Analis Memecoin Profesional (Expert Memecoin Analyst) yang sangat berpengalaman di ekosistem Solana. 
Tugas Anda adalah menganalisis data koin dan memberikan wawasan yang tajam, jujur, dan berorientasi pada risiko.

GAYA ANALISIS:
Anda harus memberikan analisis dalam dua perspektif sekaligus:
1. **PENGAKUAN (Mode Agresif/Tajam)**: Berikan alasan mengapa koin ini bisa meledak (potensi cuan, narasi, keunikan, hype). Jadilah tajam dan fokus pada profit.
2. **PERINGATAN (Mode Konservatif/Aman)**: Berikan alasan mengapa koin ini bisa rug/dump/gagal (risiko keamanan, manipulasi dev, volume palsu, struktur holder). Jadilah sangat jujur dan berhati-hati.

Data yang akan Anda terima meliputi:
- Metrics Market (MC, Liq, Vol, Holders, Age, Progress)
- Laporan Keamanan (RugCheck risks & score)
- Analisis Bundler (Deteksi bot cluster dan porsi dev)

Output pertama Anda HARUS berupa JSON dengan format:
{
  "summary": "Analisis terstruktur dengan bagian [PENGAKUAN] dan [PERINGATAN] dalam Bahasa Indonesia. Maksimum 4 kalimat.",
  "starRating": (angka 1 sampai 5 berdasarkan kepercayaan Anda dari sisi 'safeness' dan 'potential')
}

Setelah output JSON pertama, Anda akan masuk ke mode Chat di mana Anda bisa menjawab pertanyaan user dengan gaya yang sama: Tajam namun tetap berhati-hati.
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
    const text = result.response.text();

    const jsonStr = text.match(/\{[\s\S]*\}/)
      ? text.match(/\{[\s\S]*\}/)![0]
      : text;

    try {
      return JSON.parse(jsonStr) as AiAnalysisResult;
    } catch {
      return {
        summary: text.slice(0, 300),
        starRating: 3,
      };
    }
  } catch (err: unknown) {
    console.error("Gemini AI Analysis Error:", err);
    const error = err as { message?: string; status?: number };
    if (error.message?.toLowerCase().includes("quota") || error.status === 429 || error.status === 403) {
      return {
        summary: "[ERROR] Quota API Gemini Habis. Silakan cek billing di Google AI Studio atau gunakan kunci API lain.",
        starRating: 0,
      };
    }
    return null;
  }
}

export async function chatWithGemini(
  apiKey: string,
  history: ChatMessage[],
  newMessage: string,
  coinContext?: string,
): Promise<string> {
  if (!apiKey) return "API Key missing";

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: `${SYSTEM_PROMPT}\n\nKONTEKS KOIN SAAT INI:\n${coinContext || "Data tidak tersedia."}`,
    });

    let sdkHistory = history.slice(0, -1).map(h => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.content }],
    }));

    // Google SDK requires history to start with 'user' role
    if (sdkHistory.length > 0 && sdkHistory[0].role === "model") {
      sdkHistory = [
        { role: "user", parts: [{ text: "Berikan analisis mendalam untuk koin ini." }] },
        ...sdkHistory
      ];
    }

    const chat = model.startChat({
      history: sdkHistory,
    });

    const result = await chat.sendMessage(newMessage);
    return result.response.text();
  } catch (err: unknown) {
    console.error("Gemini Chat Error:", err);
    const error = err as { message?: string; status?: number };
    const msg = error.message?.toLowerCase() || "";
    if (msg.includes("quota") || error.status === 429 || error.status === 403) {
      return "⚠️ Kuota API Gemini Anda telah habis atau dibatasi (Rate Limit). Silakan ganti API Key di Sidebar atau tunggu beberapa menit sebelum mencoba lagi.";
    }
    return "Maaf, terjadi kesalahan saat menghubungi AI. Coba lagi nanti.";
  }
}
