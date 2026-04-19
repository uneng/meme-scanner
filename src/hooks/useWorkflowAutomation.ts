import { useEffect, useState } from "react";
import type { Coin } from "../types";
import { useAppContext } from "../context/AppContext";
import { storage } from "../utils/storage";

const COPIED_CAS_STORAGE_KEY = "automation_copied_cas";
const MAX_COPIES_PER_BATCH = 3;

export function useWorkflowAutomation(coins: Coin[]) {
  const { 
    autoCopyThreshold, 
    enableAutoCopy, 
    enableAutoFavorite, 
    favorites, 
    toggleFavorite 
  } = useAppContext();
  
  // Persistent state for copied CAs
  const [copiedCas, setCopiedCas] = useState<string[]>(() => 
    storage.get(COPIED_CAS_STORAGE_KEY, [])
  );
  
  const [lastCopied, setLastCopied] = useState<{
    symbol: string;
    ca: string;
    timestamp: number;
  } | null>(null);

  const [lastFavorited, setLastFavorited] = useState<{
    symbol: string;
    ca: string;
    timestamp: number;
  } | null>(null);

  // Auto-Copy Logic
  useEffect(() => {
    if (!enableAutoCopy || coins.length === 0) return;

    const highScorers = coins.filter((c) => c.score >= autoCopyThreshold);
    const newScorers = highScorers.filter(c => !copiedCas.includes(c.ca));
    if (newScorers.length === 0) return;

    const toCopy = newScorers.slice(0, MAX_COPIES_PER_BATCH);
    
    const executeCopies = async () => {
       const sessionNewlyCopied: string[] = [];
       for (const coin of toCopy) {
         const success = await copyToClipboard(coin.ca);
         if (success) {
           sessionNewlyCopied.push(coin.ca);
           setLastCopied({
             symbol: coin.symbol,
             ca: coin.ca,
             timestamp: Date.now(),
           });
         }
       }

       if (sessionNewlyCopied.length > 0) {
         const updatedCas = [...copiedCas, ...sessionNewlyCopied];
         const trimmed = updatedCas.slice(-100);
         setCopiedCas(trimmed);
         storage.set(COPIED_CAS_STORAGE_KEY, trimmed);
         setTimeout(() => setLastCopied(null), 3000);
       }
    };

    executeCopies();
  }, [coins, autoCopyThreshold, enableAutoCopy, copiedCas]);

  // Auto-Favorite Logic
  useEffect(() => {
    if (!enableAutoFavorite || coins.length === 0) return;

    const elitePicks = coins.filter((c) => {
      // User Criteria: score >85, bonding >50%, mcap >$5K, Sosial min. 1 (Security removed for entry)
      const hasSocials = c.hasTG || c.hasX;
      
      return (
        c.score > 85 &&
        c.curveProgress > 50 &&
        c.mc > 5000 &&
        hasSocials
      );
    });

    const newElite = elitePicks.filter(c => !favorites.includes(c.ca));
    
    if (newElite.length > 0) {
      newElite.forEach(coin => {
        toggleFavorite(coin.ca);
        setLastFavorited({
          symbol: coin.symbol,
          ca: coin.ca,
          timestamp: Date.now(),
        });
      });

      // Clear toast after 4s (slightly longer than copy)
      setTimeout(() => setLastFavorited(null), 4000);
    }
  }, [coins, enableAutoFavorite, favorites, toggleFavorite]);

  return { lastCopied, lastFavorited };
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (err) {
    console.error("Failed to copy Address:", err);
    return false;
  }
}
