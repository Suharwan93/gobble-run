// All sound is synthesized with WebAudio: short oscillator blips, no audio
// files, nothing fetched. The context is created on the first user gesture
// (browsers block sound before that) and every cue is a tiny envelope.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const Ctor = window.AudioContext ?? window.webkitAudioContext;
        context = new Ctor();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, when, length, type, volume) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + when);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + length + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(320, 0, 0.14, 'sine', 0.16);
      tone(520, 0.05, 0.12, 'sine', 0.12);
    },
    corn() {
      // A two-note gobble.
      tone(660, 0, 0.07, 'square', 0.08);
      tone(520, 0.07, 0.09, 'square', 0.08);
    },
    feather() {
      tone(880, 0, 0.1, 'triangle', 0.14);
      tone(1174, 0.09, 0.14, 'triangle', 0.12);
    },
    hit() {
      tone(140, 0, 0.22, 'sawtooth', 0.2);
      tone(90, 0.06, 0.25, 'sawtooth', 0.16);
    },
    caught() {
      tone(392, 0, 0.16, 'triangle', 0.16);
      tone(311, 0.16, 0.16, 'triangle', 0.16);
      tone(233, 0.32, 0.34, 'triangle', 0.16);
    },
    escaped() {
      tone(523, 0, 0.12, 'triangle', 0.15);
      tone(659, 0.12, 0.12, 'triangle', 0.15);
      tone(784, 0.24, 0.12, 'triangle', 0.15);
      tone(1046, 0.36, 0.3, 'triangle', 0.16);
    },
    click() {
      tone(700, 0, 0.05, 'sine', 0.1);
    },
  };
}
