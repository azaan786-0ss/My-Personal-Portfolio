export function createAudioFoley() {
  let ctx = null;
  let enabled = true;
  let lastImpactAt = 0;

  function ensureContext() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTick() {
    const audio = ensureContext();
    if (!audio || audio.state !== 'running') return;
    const now = audio.currentTime;

    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const filter = audio.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.Q.setValueAtTime(2.5, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.038, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + 0.03);
  }

  function playImpact(strength = 0.5, pitch = 1.0) {
    const audio = ensureContext();
    if (!audio || audio.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - lastImpactAt < 45) return;
    lastImpactAt = nowMs;

    const clamped = Math.min(1, Math.max(0.08, strength));
    const now = audio.currentTime;

    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = 'sine';
    const baseFreq = (130 + clamped * 110) * pitch;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09 * clamped, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playReassemble() {
    const audio = ensureContext();
    if (!audio || audio.state !== 'running') return;
    const now = audio.currentTime;

    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.22);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  function setEnabled(next) {
    enabled = Boolean(next);
  }

  function unlock() {
    ensureContext();
  }

  function dispose() {
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
    ctx = null;
  }

  return {
    playTick,
    playImpact,
    playReassemble,
    setEnabled,
    unlock,
    dispose,
  };
}
