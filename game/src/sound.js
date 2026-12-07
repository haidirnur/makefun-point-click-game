// All sound is synthesized with WebAudio — no audio files, no network.
// A soft click, a pickup chime, a door creak, a lamp hum and a win chord,
// over a quiet wash of waves that never waits on anything to load.

let ctx = null;
let master = null;
let waves = null;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWaves();
  } catch {
    ctx = null;
  }
  return ctx;
}

function startWaves() {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03; // brown-ish wash, like surf through a wall
    data[i] = last * 2.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  waves = ctx.createGain();
  waves.gain.value = 0.05;
  src.connect(filter);
  filter.connect(waves);
  waves.connect(master);
  src.start();
  // Slow swell, in and out like the tide.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(waves.gain);
  lfo.start();
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, freq, when = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

/** Play one named cue. Safe to call before any gesture — it just arms the context. */
export function play(name, muted) {
  if (muted) return;
  if (!ensure()) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  switch (name) {
    case 'pickup':
      tone(660, 0.16, 'sine', 0.22);
      tone(990, 0.28, 'sine', 0.2, 0.09);
      tone(1320, 0.34, 'sine', 0.12, 0.18);
      break;
    case 'tap':
      tone(220, 0.08, 'triangle', 0.14);
      break;
    case 'locked':
      tone(140, 0.12, 'square', 0.1);
      tone(110, 0.16, 'square', 0.1, 0.1);
      break;
    case 'creak':
      tone(180, 0.7, 'sawtooth', 0.05, 0, 90);
      noiseBurst(0.5, 0.08, 500);
      break;
    case 'talk':
      tone(392, 0.1, 'sine', 0.1);
      tone(330, 0.12, 'sine', 0.09, 0.08);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.9, 'sine', 0.16, i * 0.12));
      tone(131, 1.6, 'sine', 0.12, 0.1); // the lamp's low hum, settling in
      tone(196, 1.6, 'sine', 0.08, 0.1);
      break;
    default:
      break;
  }
}

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : 0.5;
}
