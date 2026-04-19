/**
 * Utility to play notification sounds for the application.
 */

// Professional UI sounds for different trading modes
const SNIPER_URL = "https://assets.mixkit.co/active_storage/sfx/2861/2861-preview.mp3"; // Sharp ping
const HOLD_URL = "https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3"; // Elegant chime

let sniperAudio: HTMLAudioElement | null = null;
let holdAudio: HTMLAudioElement | null = null;

const playSound = (audio: HTMLAudioElement | null, url: string, volume: number = 0.4) => {
  try {
    let activeAudio = audio;
    if (!activeAudio) {
      activeAudio = new Audio(url);
      activeAudio.volume = volume;
    }
    
    activeAudio.currentTime = 0;
    activeAudio.play().catch(err => {
      console.warn("Audio playback blocked or failed:", err);
    });
    return activeAudio;
  } catch (err) {
    console.warn("Notification sound error:", err);
    return null;
  }
};

export const playSniperSound = () => {
  sniperAudio = playSound(sniperAudio, SNIPER_URL, 0.5);
};

export const playHoldSound = () => {
  holdAudio = playSound(holdAudio, HOLD_URL, 0.4);
};

// Legacy support
export const playNotificationSound = playSniperSound;
