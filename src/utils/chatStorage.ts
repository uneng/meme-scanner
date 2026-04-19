import type { AiAnalysisResult, ChatMessage } from "../api/geminiClient";

export interface PersistentChat {
  ca: string;
  history: ChatMessage[];
  lastAnalysis?: AiAnalysisResult;
}

const STORAGE_KEY = "meme_scanner_ai_chats";

export const chatStorage = {
  saveChat: (ca: string, history: ChatMessage[], analysis?: AiAnalysisResult) => {
    try {
      const allChats = chatStorage.getAllChats();
      allChats[ca] = { ca, history, lastAnalysis: analysis };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allChats));
    } catch {
      console.error("Failed to save chat to storage");
    }
  },

  getChat: (ca: string): PersistentChat | null => {
    try {
      const allChats = chatStorage.getAllChats();
      return allChats[ca] || null;
    } catch {
      return null;
    }
  },

  deleteChat: (ca: string) => {
    try {
      const allChats = chatStorage.getAllChats();
      delete allChats[ca];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allChats));
    } catch {
      console.error("Failed to delete chat");
    }
  },

  clearAll: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  getAllChats: (): Record<string, PersistentChat> => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  },
};
