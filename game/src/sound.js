// Small sounds made from raw oscillators — no audio files, nothing to fetch.
// The audio context is opened on the first sound so browsers allow it.

export function createSound() {
  let context = null;
  let enabled = true;
  let master = null;

  function ensure() {
    if (!enabled) return null;
    if (context === null) {
      const Ctor = typeof window !== 'undefined'
        ? window.AudioContext || window.webkitAudioContext
        : null;
      if (!Ctor) return null;
      context = new Ctor();
      master = context.createGain();
      master.gain.value = 0.22;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  /** One soft tone: frequency, start offset, length, shape, loudness. */
  function tone(freq, at, length, shape = 'sine', level = 1) {
    const ctx = ensure();
    if (ctx === null) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + at;
    const attack = Math.min(0.02, length / 3);
    osc.type = shape;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.5 * level, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  return {
    tick() {
      tone(880, 0, 0.045, 'triangle', 0.35);
    },
    accept() {
      tone(523.25, 0, 0.18, 'sine', 0.9);
      tone(659.25, 0.06, 0.2, 'sine', 0.8);
      tone(783.99, 0.12, 0.26, 'sine', 0.7);
    },
    golden() {
      tone(659.25, 0, 0.14, 'triangle', 0.8);
      tone(830.61, 0.07, 0.14, 'triangle', 0.8);
      tone(987.77, 0.14, 0.16, 'triangle', 0.8);
      tone(1318.51, 0.21, 0.3, 'sine', 0.7);
    },
    reject() {
      tone(110, 0, 0.18, 'sawtooth', 0.6);
      tone(92.5, 0.05, 0.22, 'square', 0.35);
    },
    end() {
      tone(261.63, 0, 0.3, 'sine', 0.8);
      tone(196, 0.16, 0.34, 'sine', 0.8);
      tone(130.81, 0.32, 0.6, 'triangle', 0.7);
    },
    setEnabled(next) {
      enabled = Boolean(next);
      if (!enabled && context !== null && master !== null) {
        master.gain.setValueAtTime(0.0001, context.currentTime);
      } else if (enabled && context !== null && master !== null) {
        master.gain.setValueAtTime(0.22, context.currentTime);
      }
    },
    isEnabled() {
      return enabled;
    },
  };
}
