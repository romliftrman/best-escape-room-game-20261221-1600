// audio.js — every sound in the glasshouse is synthesized with WebAudio:
// rain hiss, drips, clicks with weight, the clunk of locks giving way.
// No audio files, no network.

let ctx = null;
let rainGain = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startRain();
  return ctx;
}

function startRain() {
  // Looped filtered noise: rain on the glass dome, kept very low.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04; // brown-ish
    data[i] = last * 2.4;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.045;
  src.connect(filter).connect(rainGain).connect(ctx.destination);
  src.start();
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, freq, gain) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(1400, 0.05, "square", 0.03); noiseBurst(0.03, 3000, 0.05); },
  keyBeep() { tone(880, 0.09, "sine", 0.06); },
  dialTurn() { noiseBurst(0.08, 700, 0.12); tone(180, 0.1, "triangle", 0.08, 130); },
  snip() { noiseBurst(0.05, 4200, 0.16); setTimeout(() => noiseBurst(0.05, 3600, 0.14), 90); },
  denied() { tone(160, 0.22, "sawtooth", 0.05, 110); },
  pickup() { tone(660, 0.12, "sine", 0.06); setTimeout(() => tone(990, 0.16, "sine", 0.06), 80); },
  unlock() {
    noiseBurst(0.12, 500, 0.2);
    tone(220, 0.3, "triangle", 0.1, 165);
    setTimeout(() => tone(523, 0.35, "sine", 0.07), 120);
    setTimeout(() => tone(784, 0.45, "sine", 0.07), 240);
  },
  drip() { tone(1200, 0.14, "sine", 0.025, 500); },
  doorOpen() {
    noiseBurst(0.9, 240, 0.16);
    tone(90, 1.1, "triangle", 0.12, 60);
    [392, 523, 659, 784].forEach((f, i) =>
      setTimeout(() => tone(f, 0.7, "sine", 0.07), 350 + i * 160));
  },
};
