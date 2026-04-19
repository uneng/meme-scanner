/**
 * Utility to play notification sounds for the application.
 */

// Use a high-quality notification sound URL. 
// Standard professional UI ping sounds.
const PING_URL = "https://assets.mixkit.co/active_storage/sfx/2861/2861-preview.mp3";

let audioCache: HTMLAudioElement | null = null;

export const playNotificationSound = () => {
  try {
    if (!audioCache) {
      audioCache = new Audio(PING_URL);
      audioCache.volume = 0.4; // Subtle volume
    }
    
    // Reset and play
    audioCache.currentTime = 0;
    audioCache.play().catch(err => {
      console.warn("Audio playback blocked or failed:", err);
    });
  } catch (err) {
    console.warn("Notification sound error:", err);
  }
};
