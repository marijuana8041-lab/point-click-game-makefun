// Every picture the game shows, drawn on one canvas with plain canvas paths and
// gradients — a painted dusk, the cottage, the lighthouse, Mira and Barnaby.
// Nothing here knows the rules: it only reads world.state and draws it.
import { FIELD, FONT, MIRA, PALETTE, UI_FONT } from './config.js';
import { HOTSPOTS, ITEMS } from './story.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WIN = 2;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * FIELD.width,
  y: rand() * 260,
  r: 0.6 + rand() * 1.4,
  tw: rand() * Math.PI * 2,
}));
const GRASS = Array.from({ length: 70 }, () => ({
  x: 20 + rand() * 1240,
  y: 585 + rand() * 55,
  h: 6 + rand() * 10,
}));
const WAVES = Array.from({ length: 14 }, (_, i) => ({
  x: rand() * FIELD.width,
  y: 300 + i * 9,
  len: 40 + rand() * 90,
  speed: 6 + rand() * 10,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawSky(ctx, t, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 340);
  // stars fade in as the light fades out
  for (const s of STARS) {
    const a = 0.35 + 0.3 * Math.sin(t * 0.7 + s.tw) + (lit ? 0.25 : 0);
    ctx.globalAlpha = Math.max(0.1, Math.min(0.9, a));
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // low sun, sinking
  const sunX = 240;
  const sunY = 268;
  const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
  sg.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  sg.addColorStop(0.4, 'rgba(242, 140, 80, 0.55)');
  sg.addColorStop(1, 'rgba(242, 140, 80, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(sunX - 90, sunY - 90, 180, 180);
  ctx.fillStyle = '#ffe3a1';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 280, 0, 400);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 280, FIELD.width, 120);
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.lineWidth = 2;
  for (const w of WAVES) {
    const x = ((w.x + t * w.speed) % (FIELD.width + 120)) - 60;
    ctx.beginPath();
    ctx.moveTo(x, w.y);
    ctx.quadraticCurveTo(x + w.len / 2, w.y - 4, x + w.len, w.y);
    ctx.stroke();
  }
  // the ship, far out, waiting for the light
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.moveTo(1060, 330);
  ctx.lineTo(1120, 330);
  ctx.lineTo(1110, 344);
  ctx.lineTo(1070, 344);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1086, 306, 4, 26);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(1092, 312, 12, 8);
}

function drawCliffAndGround(ctx) {
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(300, 360, 640, 395);
  ctx.quadraticCurveTo(980, 425, 1280, 390);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  // grassy top
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(300, 360, 640, 395);
  ctx.quadraticCurveTo(980, 425, 1280, 390);
  ctx.lineTo(1280, 420);
  ctx.quadraticCurveTo(980, 450, 640, 420);
  ctx.quadraticCurveTo(300, 390, 0, 428);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.grassLight;
  for (const tuft of GRASS) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x - 3, tuft.y - tuft.h);
    ctx.lineTo(tuft.x + 3, tuft.y - tuft.h);
    ctx.closePath();
    ctx.fill();
  }
  // the path from the cottage to the lighthouse
  ctx.fillStyle = PALETTE.path;
  ctx.beginPath();
  ctx.moveTo(330, 560);
  ctx.quadraticCurveTo(640, 520, 1080, 560);
  ctx.lineTo(1080, 585);
  ctx.quadraticCurveTo(640, 548, 330, 585);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.pathLight;
  for (let i = 0; i < 9; i += 1) {
    const x = 380 + i * 75;
    const y = 566 - Math.sin((i / 8) * Math.PI) * 8;
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCottage(ctx, t) {
  const x = 120;
  const y = 330;
  // walls
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(x, y + 60, 260, 170);
  // stone courses
  ctx.strokeStyle = 'rgba(90, 60, 40, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + 90 + i * 30);
    ctx.lineTo(x + 260, y + 90 + i * 30);
    ctx.stroke();
  }
  // roof
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 66);
  ctx.lineTo(x + 130, y - 6);
  ctx.lineTo(x + 278, y + 66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(x + 20 + i * 62, y + 30 - i * 8, 52, 6);
  }
  // chimney + smoke
  ctx.fillStyle = '#7a6a5e';
  ctx.fillRect(x + 210, y - 2, 30, 50);
  ctx.fillStyle = 'rgba(220, 210, 200, 0.5)';
  for (let i = 0; i < 3; i += 1) {
    const sy = y - 14 - i * 14 - ((t * 12 + i * 30) % 42);
    ctx.beginPath();
    ctx.arc(x + 225 + Math.sin(t + i * 2) * 6, sy, 7 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // warm windows
  for (const wx of [x + 30, x + 190]) {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(wx - 4, y + 100, 56, 62);
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.fillRect(wx, y + 104, 48, 54);
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx + 24, y + 104);
    ctx.lineTo(wx + 24, y + 158);
    ctx.moveTo(wx, y + 131);
    ctx.lineTo(wx + 48, y + 131);
    ctx.stroke();
    // window glow spilling out
    const wg = ctx.createRadialGradient(wx + 24, y + 131, 4, wx + 24, y + 131, 70);
    wg.addColorStop(0, 'rgba(255, 210, 122, 0.28)');
    wg.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = wg;
    ctx.fillRect(wx - 46, y + 61, 140, 140);
  }
  // door + doormat
  ctx.fillStyle = PALETTE.cottageDoor;
  roundRect(ctx, x + 108, y + 120, 52, 110, 6);
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(x + 152, y + 178, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  roundRect(ctx, x + 100, y + 228, 68, 12, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 100, y + 228, 68, 12);
}

function drawShed(ctx, open) {
  const x = 470;
  const y = 420;
  ctx.fillStyle = '#5e4632';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 30);
  ctx.lineTo(x + 60, y - 12);
  ctx.lineTo(x + 128, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(x, y + 30, 120, 110);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 30, y + 30);
    ctx.lineTo(x + i * 30, y + 140);
    ctx.stroke();
  }
  if (open) {
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x + 14, y + 44, 92, 96);
    ctx.fillStyle = '#ffd27a';
    ctx.font = '11px ' + UI_FONT;
    ctx.fillText('LAMP OIL', x + 22, y + 58);
  } else {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x + 48, y + 70, 26, 44);
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.arc(x + 61, y + 82, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x + 58, y + 80, 6, 6);
  }
}

function drawLighthouse(ctx, t, lit) {
  const x = 1020;
  const y = 60;
  // tower: tapered, red and white bands
  const bands = [PALETTE.lighthouseWhite, PALETTE.lighthouseRed, PALETTE.lighthouseWhite, PALETTE.lighthouseRed];
  for (let i = 0; i < 4; i += 1) {
    const by = y + 130 + i * 62;
    const topW = 96 - i * 8;
    const botW = 104 - i * 8;
    ctx.fillStyle = bands[i];
    ctx.beginPath();
    ctx.moveTo(x + (130 - topW) / 2, by);
    ctx.lineTo(x + (130 - topW) / 2 + topW, by);
    ctx.lineTo(x + (130 - botW) / 2 + botW, by + 62);
    ctx.lineTo(x + (130 - botW) / 2, by + 62);
    ctx.closePath();
    ctx.fill();
  }
  // gallery + lamp room
  ctx.fillStyle = PALETTE.lighthouseTop;
  ctx.fillRect(x + 8, y + 96, 114, 14);
  ctx.fillStyle = '#1d1a24';
  ctx.fillRect(x + 22, y + 34, 86, 64);
  ctx.fillStyle = lit ? PALETTE.lensGlow : '#3a3f52';
  ctx.fillRect(x + 30, y + 42, 70, 48);
  ctx.strokeStyle = '#1d1a24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 65, y + 42);
  ctx.lineTo(x + 65, y + 90);
  ctx.stroke();
  // cap
  ctx.fillStyle = PALETTE.lighthouseTop;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 36);
  ctx.lineTo(x + 65, y + 2);
  ctx.lineTo(x + 116, y + 36);
  ctx.closePath();
  ctx.fill();
  // the beam, when lit — it turns slowly
  if (lit) {
    const angle = Math.sin(t * 0.4) * 0.5;
    ctx.save();
    ctx.translate(x + 65, y + 66);
    ctx.rotate(angle);
    const bg = ctx.createLinearGradient(0, 0, 420, 0);
    bg.addColorStop(0, 'rgba(255, 233, 168, 0.75)');
    bg.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(420, -70);
    ctx.lineTo(420, 70);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(x + 65, y + 66, 4, x + 65, y + 66, 130);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.6)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 65, y - 64, 260, 260);
  }
  // door
  ctx.fillStyle = '#2e2118';
  roundRect(ctx, x + 42, y + 330, 46, 78, 6);
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(x + 80, y + 372, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawCat(ctx, x, y, t) {
  // Barnaby, sitting, tail curling
  ctx.fillStyle = PALETTE.catGrey;
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, y, 15, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 10);
  ctx.lineTo(x - 14, y - 26);
  ctx.lineTo(x - 2, y - 16);
  ctx.closePath();
  ctx.moveTo(x + 14, y - 10);
  ctx.lineTo(x + 18, y - 26);
  ctx.lineTo(x + 6, y - 16);
  ctx.closePath();
  ctx.fill();
  // tail, slow sway
  ctx.strokeStyle = PALETTE.catGrey;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 34);
  ctx.quadraticCurveTo(x - 46, y + 30 + Math.sin(t * 1.4) * 4, x - 40, y + 8);
  ctx.stroke();
  // stripes + eyes
  ctx.strokeStyle = PALETTE.catDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 18 + i * 12, y + 12);
    ctx.lineTo(x - 16 + i * 12, y + 22);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(x - 4, y - 2, 2.6, 0, Math.PI * 2);
  ctx.arc(x + 8, y - 2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1a24';
  ctx.beginPath();
  ctx.arc(x - 4, y - 2, 1.2, 0, Math.PI * 2);
  ctx.arc(x + 8, y - 2, 1.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawMira(ctx, x, y, face, bob, walking) {
  const bounce = walking ? Math.abs(Math.sin(bob)) * 4 : Math.sin(bob * 0.2) * 1;
  const base = y - bounce;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const swing = walking ? Math.sin(bob) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(x, base - 34);
  ctx.lineTo(x - 6 + swing, base);
  ctx.moveTo(x, base - 34);
  ctx.lineTo(x + 6 - swing, base);
  ctx.stroke();
  // coat — a red cloak that reads by silhouette
  ctx.fillStyle = PALETTE.miraCoat;
  ctx.beginPath();
  ctx.moveTo(x - 13, base - 62);
  ctx.quadraticCurveTo(x - 19, base - 30, x - 14, base - 30);
  ctx.lineTo(x + 14, base - 30);
  ctx.quadraticCurveTo(x + 19, base - 30, x + 13, base - 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b83a2c';
  ctx.fillRect(x - 13, base - 34, 26, 5);
  // arms
  ctx.strokeStyle = PALETTE.miraCoat;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 11, base - 56);
  ctx.lineTo(x - 17, base - 38);
  ctx.moveTo(x + 11, base - 56);
  ctx.lineTo(x + 17, base - 38);
  ctx.stroke();
  // head + hair
  ctx.fillStyle = PALETTE.miraSkin;
  ctx.beginPath();
  ctx.arc(x, base - 72, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.miraHair;
  ctx.beginPath();
  ctx.arc(x, base - 74, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 11, base - 76, 5, 18);
  ctx.fillRect(x + 6, base - 76, 5, 14);
  // a brass lantern in her hand
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(x + face * 16 - 3, base - 44, 7, 10);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + face * 16 - 1, base - 42, 3, 6);
}

function drawHotspotMarkers(ctx, state, t) {
  const list = HOTSPOTS[state.scene];
  for (const h of list) {
    if (h.background) continue;
    if (h.needs && !state.flags[Object.keys(h.needs)[0]]) continue;
    if (h.id === 'oilcan' && state.flags.hasOil) continue;
    if (h.id === 'doormat' && state.flags.hasKey) continue;
    if (h.id === 'bucket' && state.inventory.includes('fish')) continue;
    const cx = h.x + h.w / 2;
    const cy = h.y + 6;
    const pulse = 0.55 + 0.3 * Math.sin(t * 2 + h.x);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 10 + Math.sin(t * 2 + h.x) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // hover ring + name
  const hover = state.hover;
  if (hover) {
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(hover.x - 3, hover.y - 3, hover.w + 6, hover.h + 6);
    ctx.setLineDash([]);
  }
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -8, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(12, 10);
    ctx.moveTo(8, 6);
    ctx.lineTo(12, 2);
    ctx.moveTo(12, 10);
    ctx.lineTo(16, 6);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a8f98';
    roundRect(ctx, -12, -8, 22, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#6b6f7a';
    ctx.fillRect(-14, -12, 6, 6);
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(18, -12);
    ctx.lineTo(18, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 9px ' + UI_FONT;
    ctx.fillText('OIL', -9, 6);
  } else if (id === 'fish') {
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(20, -6);
    ctx.lineTo(20, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1a24';
    ctx.beginPath();
    ctx.arc(-8, -1, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#b8452f';
    roundRect(ctx, -12, -8, 24, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(-12, -8, 24, 5);
    ctx.strokeStyle = '#f2ead8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-8 + i * 8, 2);
      ctx.lineTo(-6 + i * 8, 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  const y = 636;
  ctx.fillStyle = 'rgba(20, 14, 32, 0.88)';
  roundRect(ctx, 16, y, FIELD.width - 32, 68, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px ' + UI_FONT;
  ctx.fillText('INVENTORY', 32, y + 22);
  const items = state.inventory;
  if (items.length === 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = 'italic 13px ' + UI_FONT;
    ctx.fillText('Empty pockets — click the world to find what Mira needs.', 130, y + 40);
  }
  items.forEach((id, i) => {
    const sx = 130 + i * 150;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 210, 122, 0.25)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, sx, y + 10, 140, 48, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawItemIcon(ctx, id, sx + 28, y + 34, 34);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '13px ' + UI_FONT;
    ctx.fillText(ITEMS[id].name, sx + 52, y + 30);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px ' + UI_FONT;
    ctx.fillText(selected ? 'Selected — click a hotspot' : 'Click to select', sx + 52, y + 46);
  });
  // objective, right side
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 13px ' + UI_FONT;
  ctx.textAlign = 'right';
  ctx.fillText(state.flags.won ? '✓ ' + state.objective : '◈ ' + state.objective, FIELD.width - 32, y + 24);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px ' + UI_FONT;
  ctx.fillText(`Dusk ${Math.floor(state.elapsed / 60)}:${String(Math.floor(state.elapsed % 60)).padStart(2, '0')}`, FIELD.width - 32, y + 44);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const y = 540;
  ctx.fillStyle = 'rgba(20, 14, 32, 0.88)';
  roundRect(ctx, 240, y, 800, 88, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // speaker portrait dot
  ctx.fillStyle = d.speaker === 'Barnaby' ? PALETTE.catGrey : PALETTE.miraCoat;
  ctx.beginPath();
  ctx.arc(272, y + 26, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px ' + UI_FONT;
  ctx.textAlign = 'center';
  ctx.fillText(d.speaker === 'Barnaby' ? '🐱' : 'M', 272, y + 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 14px ' + UI_FONT;
  ctx.fillText(d.speaker, 296, y + 26);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '15px ' + FONT;
  const lines = wrapText(ctx, d.text, 720);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, 296, y + 50 + i * 19);
  });
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20, 14, 32, 0.55)';
  roundRect(ctx, 16, 12, 470, 54, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 20px ' + FONT;
  ctx.fillText('The Last Light of Gull Rock', 30, 36);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px ' + UI_FONT;
  ctx.fillText('A point & click adventure — click to walk, click again to act', 30, 56);
  if (state.flags.won) {
    ctx.fillStyle = 'rgba(20, 14, 32, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.lensGlow;
    ctx.font = 'bold 44px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('The Lamp Is Lit', FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '18px ' + FONT;
    ctx.fillText('The beam turns across the dark water. Dawn will find the ship safe.', FIELD.width / 2, 340);
    ctx.font = '15px ' + UI_FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Gull Rock shines again — thanks, keeper.', FIELD.width / 2, 372);
    ctx.textAlign = 'left';
  }
}

function drawLampRoom(ctx, state, t) {
  // interior: dark stone, warm brass
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#241d33');
  g.addColorStop(1, '#171221');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // arched window with the night sea
  ctx.fillStyle = '#0e1a2e';
  ctx.beginPath();
  ctx.moveTo(120, 380);
  ctx.lineTo(120, 220);
  ctx.quadraticCurveTo(210, 140, 300, 220);
  ctx.lineTo(300, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#274b6d';
  ctx.fillRect(140, 250, 140, 110);
  for (const s of STARS.slice(0, 20)) {
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(140 + (s.x % 140), 250 + (s.y % 100), 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3a2f45';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(210, 160);
  ctx.lineTo(210, 380);
  ctx.moveTo(120, 270);
  ctx.lineTo(300, 270);
  ctx.stroke();
  // stone floor
  ctx.fillStyle = '#332a40';
  ctx.fillRect(0, 560, FIELD.width, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 590 + i * 22);
    ctx.lineTo(FIELD.width, 590 + i * 22);
    ctx.stroke();
  }
  // the great Fresnel lens
  const cx = 640;
  const cy = 330;
  const lit = state.flags.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 320, cy - 320, 640, 640);
  }
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(cx - 130, cy + 130, 260, 40);
  ctx.fillStyle = '#8a6f4d';
  ctx.fillRect(cx - 110, cy + 120, 220, 14);
  // lens rings
  for (let r = 120; r > 0; r -= 18) {
    ctx.fillStyle = lit ? 'rgba(255, 233, 168, 0.9)' : 'rgba(160, 190, 220, 0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 40, 20, 0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = lit ? '#fff3c4' : '#c8d6e2';
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
  // brass lamp belly
  ctx.fillStyle = '#b08a3e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 118, 46, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.lampFilled && !lit) {
    ctx.fillStyle = '#7a5a20';
    ctx.font = '12px ' + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText('oil sloshes inside', cx, cy + 192);
    ctx.textAlign = 'left';
  }
  // logbook table
  ctx.fillStyle = '#5e4632';
  ctx.fillRect(880, 500, 200, 14);
  ctx.fillRect(900, 514, 10, 46);
  ctx.fillRect(1050, 514, 10, 46);
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(980, 500);
  ctx.rotate(-0.06);
  ctx.fillRect(-55, -18, 110, 36);
  ctx.strokeStyle = '#8a7a5e';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-45, -8 + i * 8);
    ctx.lineTo(45, -8 + i * 8);
    ctx.stroke();
  }
  ctx.restore();
  // ladder down
  ctx.strokeStyle = '#7a5a3c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1010, 380);
  ctx.lineTo(1010, 560);
  ctx.moveTo(1090, 380);
  ctx.lineTo(1090, 560);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1010, 400 + i * 28);
    ctx.lineTo(1090, 400 + i * 28);
    ctx.stroke();
  }
}

function drawCursor(ctx, mouse) {
  if (!mouse) return;
  const { x, y, label } = mouse;
  ctx.fillStyle = '#1d1a24';
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.arc(x, y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    ctx.font = 'bold 13px ' + UI_FONT;
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(20, 14, 32, 0.9)';
    roundRect(ctx, x + 14, y - 10, w, 22, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(label, x + 22, y + 5);
  }
}

/** Draw one frame. `screen` is SCREEN_TITLE / SCREEN_PLAY / SCREEN_WIN. */
export function draw(ctx, world, screen, mouse, t) {
  const state = world.state;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (state.scene === 'lamp') {
    drawLampRoom(ctx, state, t);
    drawMira(ctx, state.mira.x, state.mira.y, state.mira.face, state.mira.bob, state.mira.walking);
    drawHotspotMarkers(ctx, state, t);
  } else {
    drawSky(ctx, t, state.flags.lampLit);
    drawSea(ctx, t);
    drawCliffAndGround(ctx);
    drawCottage(ctx, t);
    drawShed(ctx, state.flags.shedOpen);
    drawLighthouse(ctx, t, state.flags.lampLit);
    // fish bucket
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.moveTo(400, 520);
    ctx.lineTo(470, 520);
    ctx.lineTo(462, 560);
    ctx.lineTo(408, 560);
    ctx.closePath();
    ctx.fill();
    if (!state.inventory.includes('fish')) {
      ctx.fillStyle = '#c98a4b';
      ctx.beginPath();
      ctx.ellipse(435, 516, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // oil can on the shed shelf, once the shed is open
    if (state.flags.shedOpen && !state.flags.hasOil) {
      drawItemIcon(ctx, 'oil', 530, 500, 44);
    }
    // brass key under the doormat, glinting
    if (!state.flags.hasKey) {
      ctx.save();
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3);
      drawItemIcon(ctx, 'key', 300, 516, 30);
      ctx.restore();
    }
    drawCat(ctx, 372, 512, t);
    drawMira(ctx, state.mira.x, state.mira.y, state.mira.face, state.mira.bob, state.mira.walking);
    drawHotspotMarkers(ctx, state, t);
  }
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawTitle(ctx, state);
  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(12, 8, 24, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.lensGlow;
    ctx.font = 'bold 52px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('The Last Light of Gull Rock', FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '19px ' + FONT;
    ctx.fillText('A point & click adventure on a lighthouse island at dusk', FIELD.width / 2, 340);
    ctx.font = '16px ' + UI_FONT;
    ctx.fillStyle = PALETTE.accent;
    ctx.fillText('Click anywhere to begin — click to walk, click again to act', FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }
  drawCursor(ctx, mouse);
}
