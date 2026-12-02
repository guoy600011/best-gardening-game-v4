// Meadowbrook Garden — audio: small procedural sounds, no audio files.
// One clear job: plant, water, harvest and day-end sounds from WebAudio.

let ctx = null;

function audioContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function blip(freq, dur, type, gain, when = 0) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function splash() {
  const ac = audioContext();
  if (!ac) return;
  const dur = 0.35;
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  const g = ac.createGain();
  g.gain.value = 0.12;
  src.connect(filter);
  filter.connect(g);
  g.connect(ac.destination);
  src.start();
}

// Call this on the first user gesture so the browser allows sound.
export function unlockAudio() {
  audioContext();
}

export function playSound(game, name) {
  if (!game || game.muted) return;
  if (name === 'plant') blip(520, 0.12, 'sine', 0.15);
  else if (name === 'water') splash();
  else if (name === 'harvest') {
    blip(660, 0.1, 'triangle', 0.15);
    blip(880, 0.12, 'triangle', 0.15, 0.09);
    blip(1174, 0.16, 'triangle', 0.12, 0.18);
  } else if (name === 'coin') {
    blip(988, 0.08, 'square', 0.06);
    blip(1318, 0.12, 'square', 0.06, 0.07);
  } else if (name === 'day') {
    blip(392, 0.15, 'sine', 0.12);
    blip(523, 0.2, 'sine', 0.12, 0.14);
  } else if (name === 'error') blip(180, 0.15, 'sawtooth', 0.06);
  else if (name === 'season') {
    blip(523, 0.12, 'triangle', 0.12);
    blip(659, 0.12, 'triangle', 0.12, 0.11);
    blip(784, 0.2, 'triangle', 0.12, 0.22);
  }
}
