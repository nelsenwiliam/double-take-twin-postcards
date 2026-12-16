// audio.js — tiny WebAudio chimes, synthesized live so the game ships no
// sound files. A find rings a rising two-note chime that climbs with the
// combo; a wrong guess thuds; finishing a postcard plays a little arpeggio.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, startIn, duration, type = 'sine', gain = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + startIn;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function playFind(combo = 1) {
  const step = Math.min(combo - 1, 7);
  const base = 659.25 * Math.pow(2, step / 12); // E5, climbing a semitone per combo
  tone(base, 0, 0.32, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.42, 'sine', 0.15);
  tone(base * 2, 0.07, 0.3, 'triangle', 0.06);
}

export function playWrong() {
  tone(146.83, 0, 0.22, 'triangle', 0.14);
  tone(110, 0.05, 0.26, 'triangle', 0.12);
}

export function playHint() {
  tone(987.77, 0, 0.25, 'sine', 0.1);
  tone(1318.5, 0.09, 0.3, 'sine', 0.09);
}

export function playComplete() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => tone(freq, i * 0.11, 0.55, 'sine', 0.15));
}

export function playTimeUp() {
  tone(392, 0, 0.4, 'triangle', 0.13);
  tone(329.63, 0.22, 0.4, 'triangle', 0.13);
  tone(261.63, 0.44, 0.7, 'triangle', 0.13);
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}
