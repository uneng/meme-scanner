import { useEffect, useRef, useState } from "react";
import type { Coin } from "../types";
import { useAppContext } from "../context/AppContext";

export function useWorkflowAutomation(coins: Coin[]) {
  const { autoCopyThreshold, enableAutoCopy } = useAppContext();
  const copiedCasRef = useRef<Set<string>>(new Set());
  const [lastCopied, setLastCopied] = useState<{
    symbol: string;
    ca: string;
    timestamp: number;
  } | null>(null);

  useEffect(() => {
    if (!enableAutoCopy || coins.length === 0) return;

    // We only care about high score coins
    const highScorers = coins.filter((c) => c.score >= autoCopyThreshold);

    highScorers.forEach((coin) => {
      // If we haven't copied this CA yet in this session
      if (!copiedCasRef.current.has(coin.ca)) {
        void copyToClipboard(coin.ca).then((success) => {
          if (success) {
            copiedCasRef.current.add(coin.ca);
            setLastCopied({
              symbol: coin.symbol,
              ca: coin.ca,
              timestamp: Date.now(),
            });

            // Clear the "Last Copied" toast after 3 seconds
            setTimeout(() => {
              setLastCopied((current) =>
                current?.ca === coin.ca ? null : current,
              );
            }, 3000);
          }
        });
      }
    });
  }, [coins, autoCopyThreshold, enableAutoCopy]);

  return { lastCopied };
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback for non-secure contexts or older browsers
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
