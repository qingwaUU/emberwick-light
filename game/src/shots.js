// Emberwick Light — staged screenshot states.
// Reads ?shot= and ?seed= from the URL, applies the matching staged state
// to the world, and tells the screenshot driver the frame is ready once
// it has been painted. Valid shots: start, play, end, cat.

export const SHOT_NAMES = ['start', 'play', 'end', 'cat'];

export function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedRaw = params.get('seed');
  const seed = seedRaw === null ? 1 : Number.parseInt(seedRaw, 10) || 1;
  return {
    shot: SHOT_NAMES.indexOf(shot) !== -1 ? shot : null,
    seed,
  };
}

// Apply the staged state for the requested shot. The world handles the
// exact flags, dialogue and inventory each shot needs.
export function applyShot(world, name) {
  if (!name) return;
  world.applyShot(name);
}

// Called by the main loop after the first frame has been painted, so the
// screenshot driver knows the staged scene is fully on screen.
export function markShotReady() {
  window.__shotReady = true;
}

// Emberwick Light — extra helpers for staged states and debugging.
// A shot can be re-applied from the console for quick checks.
export function describeShot(name) {
  if (SHOT_NAMES.indexOf(name) === -1) return `Unknown shot: ${name}`;
  return `Shot "${name}" is one of: ${SHOT_NAMES.join(', ')}.`;
}
