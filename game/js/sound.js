// Tiny WebAudio sound effects, synthesised on the spot: a happy two-note
// chime for a find, a low buzz for a miss, a sparkle for a hint and a short
// fanfare for a clear. No audio files, nothing loaded.

let audio = null;

function ensureAudio() {
  if (audio) return audio;
  try {
    const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (Ctx) audio = new Ctx();
  } catch (err) { audio = null; }
  return audio;
}

function tone(freq, at, dur, type, gain) {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const start = ctx.currentTime + at;
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain || 0.12, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export function playFound(combo) {
  const base = 660 + Math.min(combo, 8) * 40;
  tone(base, 0, 0.16, 'sine', 0.14);
  tone(base * 1.5, 0.09, 0.22, 'sine', 0.14);
}

export function playMiss() {
  tone(160, 0, 0.22, 'square', 0.06);
  tone(120, 0.05, 0.22, 'square', 0.05);
}

export function playHint() {
  tone(990, 0, 0.14, 'triangle', 0.1);
  tone(1320, 0.1, 0.18, 'triangle', 0.1);
}

export function playClear() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.13));
}

export function playFail() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.1));
}

export function playClick() {
  tone(520, 0, 0.07, 'triangle', 0.07);
}
