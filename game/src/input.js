// Emberwick Light — mouse and keyboard input.
// Translates raw canvas events into game actions: hovering a hotspot shows
// its name and a pointer cursor, clicking acts on it, and clicking an
// inventory item selects it for use. The world object owns all game logic;
// this module only reports where the pointer is and what was pressed.

export function attachInput(canvas, world) {
  // Convert a pointer event into canvas coordinates, accounting for the
  // canvas being scaled to fit the browser window.
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = toCanvas(event);
    world.setHover(pos.x, pos.y);
    const hot = world.hoveredHotspot();
    canvas.style.cursor = hot ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    world.clearHover();
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const pos = toCanvas(event);
    world.clickAt(pos.x, pos.y);
  });

  // Keyboard: Escape clears the selected inventory item, Space or Enter
  // advances the dialogue, and M toggles the sound on and off.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      world.clearSelection();
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      world.advanceDialogue();
    } else if (event.key === 'm' || event.key === 'M') {
      world.toggleMute();
    }
  });

  // Touch devices get the same behaviour through pointer taps.
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    if (!touch) return;
    const pos = toCanvas(touch);
    world.clickAt(pos.x, pos.y);
  }, { passive: true });
}
