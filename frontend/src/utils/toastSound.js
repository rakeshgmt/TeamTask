let sharedAudioCtx = null;

export const playDropSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }

    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }

    const now = sharedAudioCtx.currentTime;
    const oscillator = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    // Soft water-drop chime: quick upward-to-downward pitch glide with fast decay
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(520, now);
    oscillator.frequency.exponentialRampToValueAtTime(980, now + 0.045);
    oscillator.frequency.exponentialRampToValueAtTime(640, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    oscillator.connect(gain);
    gain.connect(sharedAudioCtx.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.23);
  } catch {
    // Ignore audio errors when browser blocks autoplay
  }
};
