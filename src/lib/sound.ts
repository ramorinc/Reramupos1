// Lightweight Web Audio API chimes (no external audio files required)

function playTone(frequencies: number[], durationSec = 0.12, volume = 0.08) {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    let start = ctx.currentTime;

    for (const freq of frequencies) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationSec);
      start += durationSec * 0.85;
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
  } catch {
    // Ignore autoplay or Web Audio restrictions
  }
}

export function playSuccessChime(): void {
  playTone([587.33, 880], 0.13, 0.09); // D5 -> A5
}

export function playNewBillChime(): void {
  playTone([523.25, 659.25, 783.99], 0.11, 0.08); // C5 -> E5 -> G5
}
