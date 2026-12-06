let audioCtx = null;
let soundMuted = false;

export function setSoundMuted(muted) {
  soundMuted = Boolean(muted);
}

/**
 * Plays a subtle mechanical keycap click using Web Audio API.
 * Safe against browser autoplay policies.
 */
export function playKeyClickSound(isHighlighted = false) {
  if (soundMuted) return;

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(isHighlighted ? 520 : 390, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.045);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  } catch {
    // Ignore audio errors if blocked by browser
  }
}
