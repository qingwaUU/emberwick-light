// Emberwick Light — small seeded random number generator.
// A mulberry32-style generator, implemented from scratch: a 32-bit state
// advanced by a fixed odd constant, then scrambled with shifts and a
// multiply. Given the same seed it always produces the same sequence,
// which keeps the scene deterministic for screenshots.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A tiny wrapper that adds the helpers the scene code actually uses.
export function createRng(seed) {
  const next = makeRng(seed);
  return {
    // Float in [0, 1).
    next,
    // Float in [min, max).
    range(min, max) {
      return min + next() * (max - min);
    },
    // Integer in [min, max] inclusive.
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    // Pick one element from an array.
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
  };
}

// Shuffle a copy of an array without touching the original, using this
// generator's own sequence so the result is reproducible from the seed.
export function seededShuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Smooth pseudo-random value in [-1, 1] for gentle wobble and sway.
export function sway(rng, time, speed) {
  return Math.sin(time * speed + rng.range(0, Math.PI * 2)) * 0.5;
}
