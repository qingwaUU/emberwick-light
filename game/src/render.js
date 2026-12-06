// Emberwick Light — all canvas painting.
// A hand-painted look built only from gradients, soft shapes and warm
// light: dusk blues and oranges, a glowing brass lamp, a sea visible
// through the cottage window. No images are loaded anywhere.

import {
  CANVAS_H,
  CANVAS_W,
  COLORS,
  DIALOGUE_H,
  DIALOGUE_W,
  DIALOGUE_X,
  DIALOGUE_Y,
  HOTSPOTS,
  INVENTORY_H,
  INVENTORY_Y,
  ITEMS,
} from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The window: dusk sky melting into the sea, with a low sun and slow
// waves. When the lamp is lit, dawn breaks and the whole view warms.
function drawWindow(ctx, s, time) {
  const wx = 70;
  const wy = 100;
  const ww = 240;
  const wh = 300;
  const dawn = s.lampLit ? 1 : 0;
  const skyTop = dawn ? COLORS.skyDawnTop : COLORS.skyDuskTop;
  const skyBottom = dawn ? COLORS.skyDawnBottom : COLORS.skyDuskBottom;

  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, skyTop);
  sky.addColorStop(1, skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);

  // Low sun, sinking at dusk and risen at dawn.
  const sunY = dawn ? wy + 70 : wy + 210;
  const sunGlow = ctx.createRadialGradient(wx + 120, sunY, 4, wx + 120, sunY, 90);
  sunGlow.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sunGlow.addColorStop(0.35, 'rgba(255, 170, 90, 0.55)');
  sunGlow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = dawn ? '#fff3c9' : '#ffb347';
  ellipse(ctx, wx + 120, sunY, 26, 26);

  // The sea, darker below the horizon, with slow rolling wave lines.
  const seaTop = wy + 210;
  const sea = ctx.createLinearGradient(0, seaTop, 0, wy + wh);
  sea.addColorStop(0, dawn ? '#f2a56b' : COLORS.seaDusk);
  sea.addColorStop(1, dawn ? '#c97a4e' : '#16283a');
  ctx.fillStyle = sea;
  ctx.fillRect(wx, seaTop, ww, wh - (seaTop - wy));
  ctx.strokeStyle = dawn ? 'rgba(255, 230, 190, 0.5)' : 'rgba(180, 210, 235, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const waveY = seaTop + 18 + i * 20;
    ctx.beginPath();
    for (let px = 0; px <= ww; px += 8) {
      const py = waveY + Math.sin(px * 0.05 + time * 0.9 + i * 1.7) * 3;
      if (px === 0) ctx.moveTo(wx + px, py);
      else ctx.lineTo(wx + px, py);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Wooden window frame and crossbars.
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(wx - 8, wy - 8, ww + 16, 10);
  ctx.fillRect(wx - 8, wy + wh - 2, ww + 16, 10);
  ctx.fillRect(wx - 8, wy - 8, 10, wh + 16);
  ctx.fillRect(wx + ww - 2, wy - 8, 10, wh + 16);
  ctx.fillRect(wx + ww / 2 - 3, wy, 6, wh);
  ctx.fillRect(wx, wy + wh / 2 - 3, ww, 6);
}

// The room itself: dusk walls, plank floor, a woven rug, and the soft
// amber pool of light the lamp throws when it burns.
function drawRoom(ctx, s, time) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, COLORS.wallTop);
  wall.addColorStop(1, COLORS.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, 540);

  ctx.fillStyle = COLORS.floor;
  ctx.fillRect(0, 540, CANVAS_W, CANVAS_H - 540);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (let y = 560; y < CANVAS_H; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  // Woven rug under the lamp and the cat.
  ctx.fillStyle = COLORS.rugRed;
  ellipse(ctx, 640, 600, 330, 42);
  ctx.strokeStyle = COLORS.rugGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 600, 290, 32, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 600, 230, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Warm light pooling on the floor when the lamp is lit.
  if (s.lampLit) {
    const flicker = 0.85 + Math.sin(time * 7) * 0.05 + Math.sin(time * 13.7) * 0.03;
    const glow = ctx.createRadialGradient(830, 320, 20, 830, 320, 420);
    glow.addColorStop(0, `rgba(255, 179, 71, ${0.34 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(380, 0, 900, CANVAS_H);
  }
}

// The table with the logbook, the dried fish, and the high shelf with its
// matches. The fuse box hangs on the far wall, rusted shut until the key.
function drawFurniture(ctx, s) {
  // High shelf with the matchbox.
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(330, 196, 200, 12);
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(340, 150, 40, 46);
  ctx.fillRect(400, 158, 34, 38);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(452, 162, 52, 34);
  if (s.matchesOnShelf) {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(470, 138, 44, 16);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(474, 142, 36, 8);
  }

  // Table.
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(360, 520, 16, 70);
  ctx.fillRect(600, 520, 16, 70);
  ctx.fillStyle = COLORS.wood;
  ctx.fillRect(340, 500, 300, 22);
  ctx.fillStyle = COLORS.woodLight;
  ctx.fillRect(340, 500, 300, 5);

  // The logbook, open, pages catching the last of the daylight.
  ctx.save();
  ctx.translate(452, 478);
  ctx.rotate(-0.04);
  ctx.fillStyle = COLORS.paperEdge;
  ctx.fillRect(-86, -20, 176, 44);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(-82, -17, 84, 38);
  ctx.fillRect(2, -17, 84, 38);
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-76, -8 + i * 9);
    ctx.lineTo(76, -8 + i * 9);
    ctx.stroke();
  }
  ctx.restore();

  // Dried fish on the table, waiting for Pip.
  if (!s.fishTaken) {
    ctx.save();
    ctx.translate(594, 486);
    ctx.fillStyle = '#c9a25e';
    ellipse(ctx, 0, 0, 34, 11);
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.lineTo(48, -12);
    ctx.lineTo(48, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ellipse(ctx, -22, -2, 2.5, 2.5);
    ctx.restore();
  }

  // Rusted fuse box on the far wall, with its little warning chart.
  const fb = HOTSPOTS.fusebox;
  ctx.fillStyle = '#5e4a3a';
  roundRect(ctx, fb.x - 6, fb.y - 6, fb.w + 12, fb.h + 12, 8);
  ctx.fill();
  ctx.fillStyle = s.fuseOpen ? '#3d3226' : '#7a5c40';
  roundRect(ctx, fb.x, fb.y, fb.w, fb.h, 6);
  ctx.fill();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (s.fuseOpen) {
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(fb.x + 12, fb.y + 14, fb.w - 24, 52);
    ctx.fillStyle = '#7ee081';
    ellipse(ctx, fb.x + 26, fb.y + 30, 5, 5);
    ellipse(ctx, fb.x + 26, fb.y + 50, 5, 5);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '11px Georgia, serif';
    ctx.fillText('POWER', fb.x + 42, fb.y + 34);
    ctx.fillText('RESTORED', fb.x + 42, fb.y + 54);
  } else {
    ctx.fillStyle = '#c9a227';
    ellipse(ctx, fb.x + fb.w / 2, fb.y + fb.h / 2, 10, 10);
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(fb.x + fb.w / 2 - 2, fb.y + fb.h / 2 - 2, 4, 12);
  }
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(fb.x + 8, fb.y + fb.h - 34, fb.w - 16, 24);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '10px Georgia, serif';
  ctx.fillText('DANGER — 240V', fb.x + 14, fb.y + fb.h - 18);
}

// The brass tower lamp on its stand. Unlit it is dull brass; oiled it
// gleams; lit it throws a warm glow and a living flame.
function drawLamp(ctx, s, time) {
  const lamp = HOTSPOTS.lamp;
  const cx = lamp.x + lamp.w / 2;

  if (s.lampLit) {
    const flicker = 0.9 + Math.sin(time * 9) * 0.06 + Math.sin(time * 17.3) * 0.04;
    const glow = ctx.createRadialGradient(cx, 210, 10, cx, 210, 260);
    glow.addColorStop(0, `rgba(255, 210, 122, ${0.55 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, 0, 520, 520);
  }

  // Stand and base.
  ctx.fillStyle = COLORS.brassDark;
  ctx.fillRect(cx - 6, 330, 12, 110);
  ctx.fillStyle = COLORS.brass;
  ellipse(ctx, cx, 448, 62, 14);
  ellipse(ctx, cx, 330, 40, 10);

  // Glass housing.
  ctx.fillStyle = s.lampLit ? 'rgba(255, 220, 140, 0.85)' : 'rgba(200, 215, 225, 0.35)';
  roundRect(ctx, cx - 52, 200, 104, 130, 18);
  ctx.fill();
  ctx.strokeStyle = COLORS.brassDark;
  ctx.lineWidth = 4;
  ctx.stroke();

  // The flame itself, swaying gently.
  if (s.lampLit) {
    const swayX = Math.sin(time * 3.1) * 3;
    ctx.fillStyle = COLORS.lampFlame;
    ctx.beginPath();
    ctx.moveTo(cx + swayX, 238);
    ctx.quadraticCurveTo(cx + swayX + 16, 268, cx + swayX, 296);
    ctx.quadraticCurveTo(cx + swayX - 16, 268, cx + swayX, 238);
    ctx.fill();
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath();
    ctx.moveTo(cx + swayX, 262);
    ctx.quadraticCurveTo(cx + swayX + 9, 280, cx + swayX, 294);
    ctx.quadraticCurveTo(cx + swayX - 9, 280, cx + swayX, 262);
    ctx.fill();
  } else if (s.lampOiled) {
    // A gleam of fresh oil inside the housing.
    ctx.fillStyle = 'rgba(201, 162, 39, 0.5)';
    ellipse(ctx, cx, 312, 30, 8);
  }

  // Brass cap, handle and chimney.
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 52, 200);
  ctx.lineTo(cx - 38, 168);
  ctx.lineTo(cx + 38, 168);
  ctx.lineTo(cx + 52, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.brassDark;
  ctx.fillRect(cx - 8, 148, 16, 22);
  ellipse(ctx, cx, 146, 14, 6);
  ctx.strokeStyle = COLORS.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx + 62, 265, 18, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
}

// Mara, the lighthouse keeper: a readable silhouette in a dark red dress
// and a pale shawl, standing by the lamp with her hair in a low bun.
function drawMara(ctx, s, time) {
  const x = 985;
  const breathe = Math.sin(time * 1.4) * 2;
  // Shawl and dress.
  ctx.fillStyle = COLORS.maraDress;
  ctx.beginPath();
  ctx.moveTo(x - 34, 560);
  ctx.lineTo(x - 22, 380 + breathe);
  ctx.lineTo(x + 22, 380 + breathe);
  ctx.lineTo(x + 34, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.maraShawl;
  ctx.beginPath();
  ctx.moveTo(x - 26, 396);
  ctx.quadraticCurveTo(x, 372 + breathe, x + 26, 396);
  ctx.lineTo(x + 18, 430);
  ctx.lineTo(x - 18, 430);
  ctx.closePath();
  ctx.fill();
  // Arms: one resting at her side, one reaching toward the lamp.
  ctx.strokeStyle = COLORS.maraDress;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, 400);
  ctx.lineTo(x - 30, 470);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 16, 402);
  ctx.lineTo(x - 78, 392);
  ctx.stroke();
  // Head, hair and bun.
  ctx.fillStyle = COLORS.maraSkin;
  ellipse(ctx, x, 348, 20, 24);
  ctx.fillStyle = COLORS.maraHair;
  ctx.beginPath();
  ctx.arc(x, 340, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 21, 336, 42, 8);
  ellipse(ctx, x, 322, 10, 9);
  ctx.fillStyle = COLORS.maraSkin;
  ellipse(ctx, x - 20, 352, 4, 6);
}

// Pip the cat: grey, curled on the floor by the window, tail swaying. When
// he is proud — the cat shot — he carries the brass key in his mouth.
function drawPip(ctx, s, time) {
  const px = 218;
  const py = 588;
  const tailSway = Math.sin(time * 2.2) * 6;
  // Tail.
  ctx.strokeStyle = COLORS.catDark;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px - 52, py - 6);
  ctx.quadraticCurveTo(px - 84, py - 26, px - 70 + tailSway, py - 52);
  ctx.stroke();
  // Body and haunches.
  ctx.fillStyle = COLORS.catGrey;
  ellipse(ctx, px, py - 14, 52, 26);
  ellipse(ctx, px + 34, py - 20, 26, 30);
  // Head, ears and face.
  ellipse(ctx, px + 56, py - 44, 22, 20);
  ctx.beginPath();
  ctx.moveTo(px + 40, py - 58);
  ctx.lineTo(px + 44, py - 76);
  ctx.lineTo(px + 54, py - 60);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + 60, py - 60);
  ctx.lineTo(px + 68, py - 76);
  ctx.lineTo(px + 74, py - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.catPink;
  ctx.beginPath();
  ctx.moveTo(px + 45, py - 62);
  ctx.lineTo(px + 47, py - 70);
  ctx.lineTo(px + 51, py - 63);
  ctx.closePath();
  ctx.fill();
  // Eyes: half-closed when friendly, watchful otherwise.
  ctx.fillStyle = '#1c2b1c';
  if (s.pipFriendly) {
    ctx.fillRect(px + 48, py - 48, 8, 2);
    ctx.fillRect(px + 62, py - 48, 8, 2);
  } else {
    ellipse(ctx, px + 52, py - 48, 3.5, 4.5);
    ellipse(ctx, px + 66, py - 48, 3.5, 4.5);
  }
  // The brass key, carried proudly in his mouth.
  if (s.pipHasKey) {
    ctx.save();
    ctx.translate(px + 76, py - 30);
    ctx.rotate(0.35);
    ctx.fillStyle = COLORS.brassLight;
    ctx.fillRect(-14, -3, 26, 6);
    ellipse(ctx, -16, 0, 7, 7);
    ctx.fillRect(8, -3, 5, 12);
    ctx.fillRect(14, -3, 5, 9);
    ctx.restore();
  }
}

// Small item icons drawn in the inventory slots: a brass key, an oil can,
// a matchbox, and a dried fish.
function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = COLORS.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 6);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a7f88';
    roundRect(ctx, -14, -6, 26, 20, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -2);
    ctx.lineTo(22, -12);
    ctx.lineTo(26, -8);
    ctx.lineTo(14, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a4e55';
    ctx.fillRect(-10, -12, 8, 6);
  } else if (id === 'matches') {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(-10, -6, 20, 12);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-8, -4, 16, 2);
  } else if (id === 'fish') {
    ctx.fillStyle = '#c9a25e';
    ellipse(ctx, 0, 0, 16, 6);
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(23, -7);
    ctx.lineTo(23, 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, s) {
  ctx.fillStyle = 'rgba(20, 16, 28, 0.92)';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, INVENTORY_H);
  ctx.fillStyle = 'rgba(201, 162, 39, 0.55)';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, 2);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Satchel', 24, INVENTORY_Y + 30);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = 'rgba(216, 201, 163, 0.6)';
  ctx.fillText('click an item, then click the scene to use it', 24, INVENTORY_Y + 52);

  const slotW = 110;
  const startX = (CANVAS_W - s.inventory.length * slotW) / 2;
  s.inventory.forEach((id, i) => {
    const sx = startX + i * slotW;
    const sy = INVENTORY_Y + 8;
    const selected = s.selected === id;
    ctx.fillStyle = selected ? 'rgba(201, 162, 39, 0.35)' : 'rgba(255, 255, 255, 0.07)';
    roundRect(ctx, sx, sy, slotW - 10, INVENTORY_H - 16, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? COLORS.brassLight : 'rgba(216, 201, 163, 0.35)';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    drawItemIcon(ctx, id, sx + 28, sy + 28);
    ctx.fillStyle = '#f2e6c9';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(ITEMS[id].name, sx + 50, sy + 32);
  });
}

function drawDialogue(ctx, s) {
  if (!s.dialogue) return;
  ctx.fillStyle = 'rgba(16, 12, 24, 0.88)';
  roundRect(ctx, DIALOGUE_X, DIALOGUE_Y, DIALOGUE_W, DIALOGUE_H, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = COLORS.brassLight;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(s.dialogue.speaker, DIALOGUE_X + 22, DIALOGUE_Y + 24);
  ctx.fillStyle = '#f2e6c9';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, s.dialogue.text, DIALOGUE_X + 22, DIALOGUE_Y + 50, DIALOGUE_W - 44, 22);
  ctx.fillStyle = 'rgba(216, 201, 163, 0.6)';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('click to continue', DIALOGUE_X + 22, DIALOGUE_Y + DIALOGUE_H - 10);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  });
  ctx.fillText(line, x, cy);
}

// Deterministic hash in [0, 1) from an integer, so each mote keeps a fixed
// home position while only its drift moves with time.
function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Dust motes drifting in the lamplight, each with a fixed home so the
// scene is stable from frame to frame.
function drawMotes(ctx, s, time) {
  ctx.fillStyle = 'rgba(255, 220, 150, 0.35)';
  for (let i = 0; i < 26; i += 1) {
    const mx = 120 + hash01(i * 2 + 1) * 1040;
    const my = 80 + hash01(i * 2 + 2) * 440;
    const drift = Math.sin(time * 0.4 + i) * 6;
    ellipse(ctx, mx + drift, my + Math.sin(time * 0.3 + i * 2) * 4, 1.8, 1.8);
  }
}

function drawOverlays(ctx, s) {
  // Title overlay on the start shot, and until the first click in real play.
  if (s.shot === 'start' || (!s.shot && !s.started)) {
    ctx.fillStyle = 'rgba(12, 10, 24, 0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#f2e6c9';
    ctx.font = '64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Emberwick Light', CANVAS_W / 2, 260);
    ctx.fillStyle = COLORS.brassLight;
    ctx.font = '20px Georgia, serif';
    ctx.fillText('The last night before the lighthouse is automated.', CANVAS_W / 2, 310);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Click to explore — light the lamp before dawn.', CANVAS_W / 2, 350);
    ctx.textAlign = 'left';
  }

  // Win banner: the lamp is lit and dawn breaks over the sea.
  if (s.won) {
    ctx.fillStyle = 'rgba(255, 200, 120, 0.16)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff3c9';
    ctx.font = '44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The light is lit.', CANVAS_W / 2, 300);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Dawn breaks over Emberwick — the ships will find their way home.', CANVAS_W / 2, 344);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Click anywhere to play again.', CANVAS_W / 2, 384);
    ctx.textAlign = 'left';
  }

  // Lose banner: dawn arrived with the lamp still dark.
  if (s.lost) {
    ctx.fillStyle = 'rgba(10, 10, 26, 0.72)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#f2e6c9';
    ctx.font = '40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Dawn came too soon.', CANVAS_W / 2, 300);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('The lamp stayed dark. Click anywhere to try the night again.', CANVAS_W / 2, 344);
    ctx.textAlign = 'left';
  }

  // Dawn countdown, a thin gold line under the top edge.
  if (!s.shot && !s.won && !s.lost) {
    const frac = 1 - s.dawnElapsed / s.dawnTotal;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(0, 0, CANVAS_W, 8);
    ctx.fillStyle = '#e8c95a';
    ctx.fillRect(0, 0, CANVAS_W * Math.max(0, frac), 8);
  }
}

// Hover highlight and tooltip for the hotspot under the mouse.
function drawHover(ctx, s) {
  if (!s.hover) return;
  const rect = HOTSPOTS[s.hover];
  ctx.strokeStyle = 'rgba(232, 201, 90, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  roundRect(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  const label = HOTSPOTS[s.hover].name;
  ctx.font = '14px Georgia, serif';
  const tw = ctx.measureText(label).width + 20;
  const tx = Math.min(Math.max(s.hoverX + 14, 8), CANVAS_W - tw - 8);
  const ty = Math.max(s.hoverY - 34, 8);
  ctx.fillStyle = 'rgba(16, 12, 24, 0.92)';
  roundRect(ctx, tx, ty, tw, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#f2e6c9';
  ctx.fillText(label, tx + 10, ty + 18);
}

// The single entry point the main loop calls every frame.
export function draw(ctx, world, rng, time) {
  const s = world.state;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawRoom(ctx, s, time);
  drawWindow(ctx, s, time);
  drawFurniture(ctx, s);
  drawLamp(ctx, s, time);
  drawMara(ctx, s, time);
  drawPip(ctx, s, time);
  drawMotes(ctx, s, time);
  drawInventory(ctx, s);
  drawDialogue(ctx, s);
  drawHover(ctx, s);
  drawOverlays(ctx, s);
}
