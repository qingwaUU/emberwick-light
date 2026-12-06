// Emberwick Light — entry point.
// Wires the canvas, the world, input and rendering together, runs the
// animation loop, and synthesises every sound effect with WebAudio —
// no audio files are loaded anywhere.

import { CANVAS_H, CANVAS_W } from './config.js';
import { attachInput } from './input.js';
import { createRng } from './random.js';
import { draw } from './render.js';
import { applyShot, markShotReady, readShotParams } from './shots.js';
import { createWorld } from './world.js';

// ---- Synthesised sound effects -------------------------------------------
// Every effect is built from oscillators and filtered noise at run time.

let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gainValue, when) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue || 0.12, ctx.currentTime + (when || 0));
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (when || 0) + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + (when || 0));
  osc.stop(ctx.currentTime + (when || 0) + dur + 0.02);
}

function noiseBurst(dur, gainValue, filterFreq) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 1200;
  const gain = ctx.createGain();
  gain.gain.value = gainValue || 0.15;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

// Short blip for clicks, a soft rustle for the logbook, a low clunk for
// the fuse box, a bright crackle for the match, and a warm low hum while
// the lamp burns.
function playSound(name) {
  if (name === 'click') {
    tone(660, 0.07, 'triangle', 0.1);
  } else if (name === 'page') {
    noiseBurst(0.18, 0.12, 2400);
  } else if (name === 'clunk') {
    tone(110, 0.18, 'square', 0.14);
    tone(82, 0.22, 'sine', 0.16, 0.02);
  } else if (name === 'pour') {
    noiseBurst(0.5, 0.08, 700);
  } else if (name === 'match') {
    noiseBurst(0.12, 0.2, 3200);
    tone(1800, 0.05, 'sine', 0.08, 0.05);
  } else if (name === 'hum') {
    tone(98, 2.4, 'sine', 0.05);
    tone(147, 2.4, 'sine', 0.03, 0.1);
  }
}

// ---- Boot -----------------------------------------------------------------

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = readShotParams();
const rng = createRng(params.seed);
const world = createWorld(params.seed, playSound);
applyShot(world, params.shot);
attachInput(canvas, world);

let lastTime = performance.now();
let painted = false;

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  world.update(dt);
  draw(ctx, world, rng, world.state.time);
  if (params.shot && !painted) {
    painted = true;
    markShotReady();
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
