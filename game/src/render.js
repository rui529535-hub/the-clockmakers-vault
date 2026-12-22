// Canvas rendering for The Clockmaker's Vault: one room, one frame.
// Everything is drawn with code — no images, no fonts loaded, fully offline.
import { ITEMS, locksOpen } from './state.js';

export const W = 1280;
export const H = 800;

// Clickable regions, in canvas coordinates. main.js hit-tests against these.
export const HOTSPOTS = [
  { id: 'painting', x: 70, y: 110, w: 300, h: 210, label: 'Painting' },
  { id: 'clock', x: 86, y: 340, w: 130, h: 300, label: 'Grandfather clock' },
  { id: 'desk', x: 250, y: 470, w: 250, h: 150, label: 'Desk drawer' },
  { id: 'shelf', x: 420, y: 130, w: 210, h: 170, label: 'Shelf of jars' },
  { id: 'safe', x: 560, y: 400, w: 190, h: 220, label: 'Keypad safe' },
  { id: 'lamp', x: 690, y: 180, w: 90, h: 190, label: 'Lamp' },
  { id: 'door', x: 880, y: 120, w: 330, h: 520, label: 'Vault door' },
  { id: 'vaultWheel', x: 960, y: 300, w: 170, h: 170, label: 'Vault wheel' },
  { id: 'oilSpot', x: 1015, y: 355, w: 60, h: 60, label: 'Wheel hub' },
  { id: 'rug', x: 300, y: 640, w: 420, h: 70, label: 'Rug' },
];

// Keypad buttons inside the safe drawing.
export const KEYPAD = [];
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 3; c++) {
    const label = r < 3 ? String(r * 3 + c + 1) : ['C', '0', 'E'][c];
    KEYPAD.push({ label, x: 592 + c * 44, y: 492 + r * 30, w: 38, h: 25 });
  }
}

const INK = '#e8ddc4';
const BRASS = '#c9973f';
const BRASS_D = '#8a6425';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function gear(ctx, cx, cy, radius, teeth, color, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-radius * 0.16, -radius * 1.18, radius * 0.32, radius * 0.42);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b2436';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function moon(ctx, cx, cy, r) {
  ctx.fillStyle = '#e9e2c8';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22304d';
  ctx.beginPath();
  ctx.arc(cx + r * 0.45, cy - r * 0.2, r * 0.82, 0, Math.PI * 2);
  ctx.fill();
}

function star(ctx, cx, cy, r) {
  ctx.fillStyle = '#ffd873';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawRoom(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, '#2a3350');
  wall.addColorStop(0.7, '#1d2742');
  wall.addColorStop(1, '#161f36');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 640);
  // wainscot line + floorboards
  ctx.fillStyle = '#10182b';
  ctx.fillRect(0, 626, W, 14);
  const floor = ctx.createLinearGradient(0, 640, 0, 720);
  floor.addColorStop(0, '#4a3421');
  floor.addColorStop(1, '#2e1f13');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 640, W, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 640);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
  // lamp glow
  const flicker = 0.9 + 0.1 * Math.sin(t / 180) * Math.sin(t / 47);
  const glow = ctx.createRadialGradient(735, 250, 10, 735, 250, 420);
  glow.addColorStop(0, `rgba(255,196,96,${0.34 * flicker})`);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(300, 0, 900, 640);
}

function drawPainting(ctx) {
  ctx.fillStyle = '#6d4c1e';
  rr(ctx, 62, 102, 316, 226, 6); ctx.fill();
  ctx.fillStyle = BRASS;
  rr(ctx, 70, 110, 300, 210, 4); ctx.fill();
  const sky = ctx.createLinearGradient(0, 118, 0, 312);
  sky.addColorStop(0, '#22304d');
  sky.addColorStop(1, '#141d33');
  ctx.fillStyle = sky;
  ctx.fillRect(80, 120, 280, 190);
  // the clue, in plain sight: 4 gears, 8 moons, 2 stars
  gear(ctx, 130, 262, 26, 9, '#d9a84e', 0.3);
  gear(ctx, 196, 278, 19, 8, '#b9832f', 1.1);
  gear(ctx, 252, 258, 23, 10, '#e3b45c', 2.0);
  gear(ctx, 312, 280, 16, 8, '#c9973f', 0.7);
  const moonPos = [[112, 152], [152, 138], [192, 156], [230, 140], [268, 158], [304, 142], [336, 164], [132, 196]];
  for (const [x, y] of moonPos) moon(ctx, x, y, 13);
  star(ctx, 300, 200, 15);
  star(ctx, 168, 208, 12);
  ctx.fillStyle = INK;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('"gears, moons, stars"', 220, 306);
}

function drawClock(ctx, state, t) {
  ctx.fillStyle = '#3d2a17';
  rr(ctx, 86, 340, 130, 300, 8); ctx.fill();
  ctx.fillStyle = '#54391d';
  rr(ctx, 96, 350, 110, 280, 6); ctx.fill();
  // face, stopped at 4:82 — the code in disguise
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath(); ctx.arc(151, 412, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS_D; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(151, 412, 44, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#33270f';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('XII', 151, 384);
  ctx.fillText('VI', 151, 450);
  const hourA = ((4 + 82 / 120) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (82 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#33270f'; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(151, 412); ctx.lineTo(151 + Math.cos(hourA) * 24, 412 + Math.sin(hourA) * 24); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(151, 412); ctx.lineTo(151 + Math.cos(minA) * 36, 412 + Math.sin(minA) * 36); ctx.stroke();
  // pendulum case
  ctx.fillStyle = '#241809';
  rr(ctx, 112, 472, 78, 140, 4); ctx.fill();
  const swing = state.clockOpened ? Math.sin(t / 500) * 0.28 : 0.18;
  const px = 151 + Math.sin(swing) * 92;
  const py = 480 + Math.cos(swing) * 92;
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(151, 480); ctx.lineTo(px, py); ctx.stroke();
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(px, py, 15, 0, Math.PI * 2); ctx.fill();
  if (state.clockOpened) {
    ctx.fillStyle = '#0f0a04';
    rr(ctx, 196, 480, 14, 120, 3); ctx.fill();
  }
}

function drawDesk(ctx, state) {
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(242, 462, 266, 18);
  ctx.fillStyle = '#3a2512';
  ctx.fillRect(254, 480, 242, 140);
  // drawer front
  const open = state.drawerOpen;
  ctx.fillStyle = open ? '#2a1a0b' : '#54391d';
  rr(ctx, 272, 496, 206, 64, 4); ctx.fill();
  ctx.strokeStyle = BRASS_D; ctx.lineWidth = 2;
  rr(ctx, 272, 496, 206, 64, 4); ctx.stroke();
  if (open) {
    ctx.fillStyle = '#e8ddc4';
    ctx.fillRect(292, 512, 90, 34);
    ctx.fillStyle = '#5a4632';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('gears, moons,', 337, 527);
    ctx.fillText('stars', 337, 543);
    ctx.fillStyle = '#6d4c1e';
    ctx.fillRect(272, 552, 206, 14);
  } else {
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(375, 528, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241809';
    ctx.fillRect(372, 528, 6, 12);
  }
  // papers and a loupe on top
  ctx.fillStyle = '#ddd0ac';
  ctx.save(); ctx.translate(300, 452); ctx.rotate(-0.06); ctx.fillRect(-42, -8, 84, 14); ctx.restore();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(448, 452, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(458, 462); ctx.lineTo(474, 476); ctx.stroke();
}

function drawShelf(ctx) {
  ctx.fillStyle = '#3a2512';
  ctx.fillRect(414, 196, 222, 12);
  ctx.fillRect(414, 288, 222, 12);
  const jars = [
    [438, 148], [488, 140], [542, 150], [592, 142],
    [452, 240], [508, 232], [566, 242],
  ];
  for (const [x, y] of jars) {
    ctx.fillStyle = 'rgba(170,200,220,0.28)';
    rr(ctx, x - 20, y, 40, 48, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(220,235,245,0.5)'; ctx.lineWidth = 2;
    rr(ctx, x - 20, y, 40, 48, 6); ctx.stroke();
    gear(ctx, x, y + 28, 11, 8, '#a87c33', x);
    ctx.fillStyle = '#6d4c1e';
    ctx.fillRect(x - 14, y - 7, 28, 8);
  }
}

function drawSafe(ctx, state) {
  ctx.fillStyle = '#232b3a';
  rr(ctx, 560, 400, 190, 220, 10); ctx.fill();
  ctx.strokeStyle = '#46536e'; ctx.lineWidth = 3;
  rr(ctx, 560, 400, 190, 220, 10); ctx.stroke();
  ctx.fillStyle = '#2e3850';
  rr(ctx, 574, 414, 162, 192, 8); ctx.fill();
  if (state.safeOpen) {
    ctx.fillStyle = '#0c1019';
    rr(ctx, 590, 430, 130, 160, 6); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty', 655, 516);
    // swung door
    ctx.fillStyle = '#39445e';
    ctx.beginPath();
    ctx.moveTo(736, 414); ctx.lineTo(792, 444); ctx.lineTo(792, 586); ctx.lineTo(736, 606);
    ctx.closePath(); ctx.fill();
  } else {
    // display
    ctx.fillStyle = '#0a1a12';
    rr(ctx, 592, 428, 126, 44, 5); ctx.fill();
    ctx.fillStyle = '#7de8a8';
    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.textAlign = 'center';
    const shown = (state.keypad + '---').slice(0, 3).split('').join(' ');
    ctx.fillText(shown, 655, 461);
    for (const b of KEYPAD) {
      ctx.fillStyle = '#1a2130';
      rr(ctx, b.x, b.y, b.w, b.h, 4); ctx.fill();
      ctx.strokeStyle = '#54637f'; ctx.lineWidth = 1;
      rr(ctx, b.x, b.y, b.w, b.h, 4); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 18);
    }
  }
  ctx.fillStyle = BRASS;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.safeOpen ? 'SAFE · OPEN' : 'SAFE · 3 DIGITS', 655, 396);
}

function drawLamp(ctx, t) {
  ctx.strokeStyle = '#2c2114'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(735, 368); ctx.lineTo(735, 268); ctx.stroke();
  ctx.fillStyle = '#2c2114';
  ctx.beginPath(); ctx.ellipse(735, 372, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  const flicker = 0.92 + 0.08 * Math.sin(t / 160);
  const shade = ctx.createLinearGradient(0, 190, 0, 268);
  shade.addColorStop(0, '#e8b45c');
  shade.addColorStop(1, '#b97f2e');
  ctx.fillStyle = shade;
  ctx.globalAlpha = flicker;
  ctx.beginPath();
  ctx.moveTo(706, 196); ctx.lineTo(764, 196); ctx.lineTo(782, 268); ctx.lineTo(688, 268);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(735, 252, 12, 0, Math.PI * 2); ctx.fill();
}

function drawVault(ctx, state, t) {
  // frame and door
  ctx.fillStyle = '#141a28';
  rr(ctx, 868, 108, 354, 544, 14); ctx.fill();
  const doorGrad = ctx.createLinearGradient(880, 0, 1210, 0);
  doorGrad.addColorStop(0, '#39445e');
  doorGrad.addColorStop(0.5, '#2c3549');
  doorGrad.addColorStop(1, '#232c40');
  ctx.fillStyle = state.bolts === 0 ? '#1a2233' : doorGrad;
  rr(ctx, 884, 124, 322, 512, 10); ctx.fill();
  ctx.strokeStyle = '#57678a'; ctx.lineWidth = 3;
  rr(ctx, 884, 124, 322, 512, 10); ctx.stroke();
  if (state.bolts === 0) {
    // open doorway: night outside
    const night = ctx.createLinearGradient(0, 124, 0, 636);
    night.addColorStop(0, '#0a1226');
    night.addColorStop(1, '#1d2c4d');
    ctx.fillStyle = night;
    rr(ctx, 900, 140, 290, 496, 8); ctx.fill();
    moon(ctx, 1108, 214, 30);
    star(ctx, 972, 196, 10); star(ctx, 1030, 262, 8); star(ctx, 1140, 320, 9);
    ctx.fillStyle = '#0d1526';
    ctx.beginPath();
    ctx.moveTo(900, 636); ctx.lineTo(900, 540); ctx.lineTo(990, 500); ctx.lineTo(1080, 548); ctx.lineTo(1190, 512); ctx.lineTo(1190, 636);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd873';
    ctx.fillRect(1018, 560, 12, 16); ctx.fillRect(1112, 574, 10, 13);
    ctx.fillStyle = INK;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.stage === 'escaped' ? 'YOU ESCAPED!' : 'THE WAY OUT', 1045, 430);
    return;
  }
  // rivets
  ctx.fillStyle = '#57678a';
  for (const [x, y] of [[908, 148], [1182, 148], [908, 612], [1182, 612], [908, 380], [1182, 380]]) {
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  }
  // three bolts on the left edge
  for (let i = 0; i < 3; i++) {
    const y = 210 + i * 150;
    const held = i < state.bolts;
    ctx.fillStyle = held ? BRASS : '#39445e';
    rr(ctx, 884, y, held ? 74 : 30, 30, 5); ctx.fill();
    ctx.fillStyle = held ? '#5a3f10' : '#57678a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(held ? 'BOLT' : 'free', 884 + (held ? 37 : 15), y + 20);
  }
  // the great wheel
  const cx = 1045, cy = 385, r = 84;
  const angle = state.turns * (Math.PI * 2 / 3) + (state.crankFitted ? 0 : 0.4);
  ctx.strokeStyle = state.oiled ? '#d9a84e' : '#6b5732';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    const a = angle + (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.fillStyle = state.oiled ? BRASS : '#6b5732';
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241809';
  ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
  if (state.crankFitted) {
    const a = angle - Math.PI / 2;
    const hx = cx + Math.cos(a) * (r + 26);
    const hy = cy + Math.sin(a) * (r + 26);
    ctx.strokeStyle = '#a87c33'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE VAULT', 1045, 168);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#b9c4da';
  ctx.fillText(state.crankFitted ? `turns ${state.turns} / 3` : (state.oiled ? 'hub oiled — fit the crank' : 'hub rusted dry'), 1045, 520);
}

function drawRug(ctx, state) {
  ctx.save();
  ctx.translate(510, 676);
  ctx.transform(1, 0, -0.18, 0.42, 0, 0);
  ctx.fillStyle = '#6e2434';
  rr(ctx, -210, -78, 420, 156, 10); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 5;
  rr(ctx, -196, -64, 392, 128, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,151,63,0.55)'; ctx.lineWidth = 3;
  rr(ctx, -160, -40, 320, 80, 6); ctx.stroke();
  if (state.rugLifted) {
    ctx.fillStyle = '#571c29';
    ctx.beginPath();
    ctx.moveTo(210, -78); ctx.lineTo(120, -78); ctx.lineTo(210, 10);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawItemGlyph(ctx, glyph, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = BRASS;
  ctx.fillStyle = BRASS;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (glyph === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.12, 0); ctx.lineTo(s * 0.75, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.45, 0); ctx.lineTo(s * 0.45, s * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.72, 0); ctx.lineTo(s * 0.72, s * 0.42); ctx.stroke();
  } else if (glyph === 'driver') {
    ctx.save(); ctx.rotate(-0.7);
    ctx.fillStyle = '#8a3b2e';
    rr(ctx, -s * 0.85, -s * 0.2, s * 0.75, s * 0.4, 6); ctx.fill();
    ctx.strokeStyle = '#cfd6e4';
    ctx.beginPath(); ctx.moveTo(-s * 0.1, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke();
    ctx.restore();
  } else if (glyph === 'crank') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.62, -s * 0.62); ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.arc(s * 0.68, -s * 0.68, s * 0.24, 0, Math.PI * 2); ctx.fill();
  } else if (glyph === 'oil') {
    ctx.fillStyle = '#7d8aa5';
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.7); ctx.lineTo(-s * 0.5, -s * 0.1); ctx.lineTo(0, -s * 0.55);
    ctx.lineTo(s * 0.18, -s * 0.95); ctx.lineTo(s * 0.34, -s * 0.9); ctx.lineTo(s * 0.3, -s * 0.4);
    ctx.lineTo(s * 0.5, -s * 0.05); ctx.lineTo(s * 0.5, s * 0.7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd873';
    ctx.beginPath(); ctx.arc(0, s * 0.3, s * 0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, state, focusId) {
  // title bar
  ctx.fillStyle = 'rgba(10,14,24,0.88)';
  ctx.fillRect(0, 0, W, 74);
  ctx.fillStyle = INK;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("The Clockmaker's Vault", 28, 47);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#b9c4da';
  ctx.fillText('an escape room in one frame', 410, 47);
  // lock pips
  const open = locksOpen(state);
  ctx.textAlign = 'right';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = INK;
  ctx.fillText(`LOCKS ${open} / 3`, 1252, 34);
  for (let i = 0; i < 3; i++) {
    const x = 1136 + i * 40;
    ctx.fillStyle = i < open ? '#7de8a8' : '#46536e';
    rr(ctx, x, 44, 26, 20, 4); ctx.fill();
    ctx.strokeStyle = i < open ? '#7de8a8' : '#8b99b5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (i < open) ctx.arc(x + 13, 44, 8, Math.PI, Math.PI * 1.85);
    else ctx.arc(x + 13, 44, 8, Math.PI, 0);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#8b99b5';
  ctx.fillText(`moves ${state.moves} · hints ${state.hintsUsed}`, 28, 96);

  // focus ring for keyboard play
  if (focusId) {
    const spot = HOTSPOTS.find((h) => h.id === focusId);
    if (spot) {
      ctx.strokeStyle = 'rgba(255,216,115,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffd873';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(spot.label, spot.x, spot.y - 12);
    }
  }

  // message + inventory bar
  ctx.fillStyle = 'rgba(10,14,24,0.92)';
  ctx.fillRect(0, 720, W, 80);
  ctx.fillStyle = INK;
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 28, 752, 820);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#8b99b5';
  ctx.fillText('click to explore · 1-4 select item · H hint · R restart · arrows + Enter', 28, 780);

  // inventory slots
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#b9c4da';
  ctx.fillText('INVENTORY', 884, 740);
  for (let i = 0; i < 4; i++) {
    const x = 884 + i * 92;
    const item = state.inventory[i];
    ctx.fillStyle = item && state.selected === item ? '#3d4a68' : '#1a2130';
    rr(ctx, x, 746, 84, 46, 7); ctx.fill();
    ctx.strokeStyle = item && state.selected === item ? '#ffd873' : '#46536e';
    ctx.lineWidth = 2;
    rr(ctx, x, 746, 84, 46, 7); ctx.stroke();
    if (item) {
      drawItemGlyph(ctx, ITEMS[item].glyph, x + 20, 769, 15);
      ctx.fillStyle = INK;
      ctx.font = '11px Georgia, serif';
      const words = ITEMS[item].name.split(' ');
      words.forEach((word, wi) => ctx.fillText(word, x + 38, 764 + wi * 14));
    }
  }
}

export function draw(ctx, state, focusId, t) {
  drawRoom(ctx, t);
  drawPainting(ctx);
  drawShelf(ctx);
  drawClock(ctx, state, t);
  drawDesk(ctx, state);
  drawLamp(ctx, t);
  drawSafe(ctx, state);
  drawVault(ctx, state, t);
  drawRug(ctx, state);
  drawHud(ctx, state, focusId);
}
