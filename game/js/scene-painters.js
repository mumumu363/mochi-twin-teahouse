// Scene painters: the four teahouse backdrops and every little object that
// can hide a difference. All flat vector shapes drawn with canvas paths --
// no images, no fonts beyond the system sans, nothing loaded. Every object
// is painted by one function from its data record, so the left and right
// panels can only differ where a difference patch says they do.

export const INK = '#43302b';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function disc(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width || 3;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Deterministic scatter so both panels (and every frame) agree exactly.
function scatter(seed, count, fn) {
  let s = seed;
  const next = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < count; i++) fn(next(), next(), i);
}

function gradient(ctx, y0, y1, top, bottom) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

function cloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ellipse(ctx, x, y, 42 * s, 17 * s);
  ellipse(ctx, x - 30 * s, y + 5 * s, 28 * s, 13 * s);
  ellipse(ctx, x + 32 * s, y + 5 * s, 30 * s, 14 * s);
}

function roofBand(ctx, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-10, 58); ctx.lineTo(300, 8); ctx.lineTo(610, 58);
  ctx.lineTo(610, 86); ctx.lineTo(300, 40); ctx.lineTo(-10, 86);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (let x = 20; x < 600; x += 44) line(ctx, x, 84 - Math.abs(x - 300) * 0.1, x, 62 - Math.abs(x - 300) * 0.1, 'rgba(0,0,0,0.18)', 4);
}

function deckFloor(ctx, top, plank) {
  ctx.fillStyle = top;
  ctx.fillRect(0, 438, 600, 102);
  for (let x = 0; x <= 600; x += 60) line(ctx, x, 438, x - 18, 540, plank, 3);
  line(ctx, 0, 438, 600, 438, INK, 4);
}

function lowTable(ctx, x, y, w) {
  ctx.fillStyle = '#8a5a33';
  rr(ctx, x, y, w, 16, 6); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillRect(x + 14, y + 16, 12, 30);
  ctx.fillRect(x + w - 26, y + 16, 12, 30);
}

function gardenBackdrop(ctx) {
  ctx.fillStyle = gradient(ctx, 0, 360, '#aee3f5', '#fdf3d8');
  ctx.fillRect(0, 0, 600, 540);
  disc(ctx, 520, 74, 34, '#ffd93d', '#e8a13a');
  cloud(ctx, 130, 66, 1); cloud(ctx, 360, 48, 0.8);
  // distant bamboo grove
  for (let x = 8; x < 600; x += 34) {
    ctx.fillStyle = x % 68 === 8 ? '#7fb069' : '#95c17c';
    ctx.fillRect(x, 168 + (x % 3) * 8, 13, 210);
    line(ctx, x, 220, x + 13, 220, '#5d8a4c', 3);
    line(ctx, x, 300, x + 13, 300, '#5d8a4c', 3);
  }
  // teahouse wall with sliding doors behind the table
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(96, 196, 408, 242);
  ctx.strokeStyle = '#b08968'; ctx.lineWidth = 5; ctx.strokeRect(96, 196, 408, 242);
  for (let i = 0; i < 4; i++) {
    const x = 96 + i * 102;
    ctx.strokeStyle = '#c9a87c'; ctx.lineWidth = 3; ctx.strokeRect(x + 8, 210, 86, 150);
    line(ctx, x + 51, 210, x + 51, 360, '#e3cfa8', 3);
    line(ctx, x + 8, 285, x + 94, 285, '#e3cfa8', 3);
  }
  roofBand(ctx, '#b5523c');
  // grass, path stones, pond corner
  ctx.fillStyle = '#8fce6e';
  ctx.fillRect(0, 438, 600, 102);
  ellipse(ctx, 66, 522, 92, 30, '#7fd1e8');
  ellipse(ctx, 66, 518, 70, 20, '#a5e3f2');
  scatter(41, 46, (a, b) => line(ctx, a * 600, 452 + b * 80, a * 600 + 4, 440 + b * 80, '#5da244', 3));
  scatter(97, 26, (a, b) => disc(ctx, a * 600, 452 + b * 78, 4, ['#ffffff', '#ffd93d', '#ff8fa3'][Math.floor(a * 3) % 3]));
  for (let i = 0; i < 4; i++) ellipse(ctx, 240 + i * 46, 512 - (i % 2) * 8, 24, 10, '#cfd8d3', '#9aa5a1');
  lowTable(ctx, 205, 424, 230);
  // cherry branch top-left
  line(ctx, -6, 30, 150, 92, '#6b4632', 9);
  line(ctx, 60, 58, 118, 34, '#6b4632', 6);
  scatter(7, 22, (a, b) => disc(ctx, a * 180, 18 + b * 84, 9 + a * 7, 'rgba(255,183,197,0.95)'));
}

function porchBackdrop(ctx) {
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(0, 0, 600, 540);
  // window onto the garden
  ctx.fillStyle = gradient(ctx, 60, 300, '#bfe9f7', '#eaf7d8');
  rr(ctx, 356, 58, 204, 216, 8); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 7; ctx.stroke();
  line(ctx, 458, 58, 458, 274, '#8a5a33', 5);
  line(ctx, 356, 166, 560, 166, '#8a5a33', 5);
  disc(ctx, 512, 102, 22, '#ffd93d');
  scatter(31, 16, (a, b) => disc(ctx, 366 + a * 184, 226 + b * 40, 10, '#8fce6e'));
  // sliding door panels left
  for (let i = 0; i < 2; i++) {
    const x = 36 + i * 148;
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(x, 58, 136, 292);
    ctx.strokeStyle = '#b08968'; ctx.lineWidth = 5; ctx.strokeRect(x, 58, 136, 292);
    for (let r = 0; r < 4; r++) line(ctx, x, 131 + r * 73, x + 136, 131 + r * 73, '#e3cfa8', 3);
    line(ctx, x + 68, 58, x + 68, 350, '#e3cfa8', 3);
  }
  // wall shelf with brackets
  ctx.fillStyle = '#8a5a33';
  rr(ctx, 118, 316, 364, 14, 5); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillRect(150, 330, 12, 26); ctx.fillRect(438, 330, 12, 26);
  // tatami floor
  ctx.fillStyle = '#d9c98f';
  ctx.fillRect(0, 438, 600, 102);
  for (let x = 0; x <= 600; x += 150) line(ctx, x, 438, x, 540, '#b3a06b', 5);
  line(ctx, 0, 489, 600, 489, '#b3a06b', 5);
  line(ctx, 0, 438, 600, 438, INK, 4);
  lowTable(ctx, 105, 424, 330);
  roofBand(ctx, '#7a4a35');
}

function festivalBackdrop(ctx) {
  ctx.fillStyle = gradient(ctx, 0, 380, '#ffd9a0', '#fff1d6');
  ctx.fillRect(0, 0, 600, 540);
  disc(ctx, 76, 70, 30, '#ff9f45', '#e07b2a');
  cloud(ctx, 300, 54, 0.85); cloud(ctx, 500, 84, 0.7);
  // striped stall awning
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#fff6e3' : '#d64541';
    ctx.beginPath();
    ctx.moveTo(i * 60, 92); ctx.lineTo(i * 60 + 60, 92);
    ctx.lineTo(i * 60 + 50, 168); ctx.lineTo(i * 60 + 10, 168);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  line(ctx, 0, 92, 600, 92, INK, 4);
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.arc(i * 60 + 30, 168, 20, 0, Math.PI);
    ctx.fillStyle = i % 2 ? '#d64541' : '#fff6e3';
    ctx.fill(); ctx.stroke();
  }
  // stall back wall and shelves
  ctx.fillStyle = '#ffe8c2';
  ctx.fillRect(36, 196, 528, 150);
  ctx.strokeStyle = '#b08968'; ctx.lineWidth = 5; ctx.strokeRect(36, 196, 528, 150);
  line(ctx, 36, 312, 564, 312, '#c9a87c', 5);
  // bunting strings
  for (let row = 0; row < 2; row++) {
    ctx.beginPath();
    ctx.moveTo(-6, 196 + row * 8);
    ctx.quadraticCurveTo(300, 250 + row * 8, 606, 196 + row * 8);
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const x = 36 + i * 66;
      const y = 214 + Math.sin((i / 8) * Math.PI) * 26 + row * 8;
      ctx.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#3a86ff'][i % 4];
      ctx.beginPath();
      ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.lineTo(x, y + 28);
      ctx.closePath(); ctx.fill();
    }
  }
  // counter and ground
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(60, 438, 480, 66);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(60, 438, 480, 66);
  for (let x = 100; x < 540; x += 60) line(ctx, x, 438, x, 504, '#7c4f27', 4);
  ctx.fillStyle = '#e9d8b4';
  ctx.fillRect(0, 504, 600, 36);
  ctx.fillStyle = '#8fce6e';
  ctx.fillRect(0, 438, 60, 102); ctx.fillRect(540, 438, 60, 102);
  lowTable(ctx, 150, 424, 320);
}

function snowBackdrop(ctx) {
  ctx.fillStyle = '#f3e9d2';
  ctx.fillRect(0, 0, 600, 540);
  // big window onto a snowy garden
  ctx.fillStyle = gradient(ctx, 48, 360, '#cfeaf7', '#ffffff');
  rr(ctx, 70, 48, 460, 312, 10); ctx.fill();
  ctx.strokeStyle = '#7a4a35'; ctx.lineWidth = 8; ctx.stroke();
  line(ctx, 300, 48, 300, 360, '#7a4a35', 6);
  line(ctx, 70, 204, 530, 204, '#7a4a35', 6);
  disc(ctx, 452, 100, 26, '#ffd93d');
  // snowy pines outside
  for (const [x, s] of [[140, 1], [228, 0.75], [398, 0.85]]) {
    ctx.fillStyle = '#2d6a4f';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - (52 - i * 13) * s, 330 - i * 52 * s);
      ctx.lineTo(x + (52 - i * 13) * s, 330 - i * 52 * s);
      ctx.lineTo(x, 252 - i * 52 * s);
      ctx.closePath(); ctx.fill();
      ellipse(ctx, x, 326 - i * 52 * s, (40 - i * 10) * s, 9 * s, '#ffffff');
    }
  }
  ellipse(ctx, 300, 368, 300, 42, '#ffffff');
  scatter(53, 60, (a, b) => disc(ctx, 80 + a * 440, 58 + b * 290, 3.5, 'rgba(255,255,255,0.95)'));
  // warm floor and rug
  deckFloor(ctx, '#c98d54', '#a9713f');
  ellipse(ctx, 300, 500, 230, 36, '#d64541');
  ellipse(ctx, 300, 500, 196, 27, '#e8836b');
  lowTable(ctx, 105, 430, 150);
  lowTable(ctx, 390, 430, 150);
  roofBand(ctx, '#5d4037');
}

export function paintBackdrop(ctx, theme) {
  if (theme === 'porch') porchBackdrop(ctx);
  else if (theme === 'festival') festivalBackdrop(ctx);
  else if (theme === 'snow') snowBackdrop(ctx);
  else gardenBackdrop(ctx);
}

// ---- object painters (drawn around origin, roughly 70px tall at s=1) ----

function patternOverlay(ctx, o, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  if (o.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let x = -w / 2; x < w / 2; x += 16) ctx.fillRect(x, -h / 2, 7, h);
  } else if (o.pattern === 'dots') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let y = -h / 2 + 8; y < h / 2; y += 18)
      for (let x = -w / 2 + 8; x < w / 2; x += 18) disc(ctx, x, y, 4.5);
  }
  ctx.restore();
}

function paintMochi(ctx, o, t) {
  const bob = Math.sin(t * 2.2) * 3;
  ellipse(ctx, 0, 52, 46, 12, 'rgba(0,0,0,0.16)');
  ellipse(ctx, 0, 6 + bob, 52, 50, '#fffdf6', INK);
  ellipse(ctx, -34, 22 + bob, 15, 22, '#fffdf6', INK);
  ellipse(ctx, 34, 22 + bob, 15, 22, '#fffdf6', INK);
  // leaf sprout on top
  ctx.fillStyle = '#57a773';
  ellipse(ctx, -8, -48 + bob, 13, 7);
  ellipse(ctx, 9, -50 + bob, 13, 7);
  line(ctx, 0, -42 + bob, 0, -52 + bob, '#3f7d54', 4);
  // face
  disc(ctx, -17, -8 + bob, 5, INK);
  disc(ctx, 17, -8 + bob, 5, INK);
  disc(ctx, -15, -10 + bob, 1.8, '#ffffff');
  disc(ctx, 19, -10 + bob, 1.8, '#ffffff');
  ellipse(ctx, -30, 4 + bob, 9, 6, '#ffb7c5');
  ellipse(ctx, 30, 4 + bob, 9, 6, '#ffb7c5');
  ctx.beginPath();
  ctx.arc(0, 2 + bob, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  // scarf -- the colour that changes between panels
  ctx.fillStyle = o.color;
  rr(ctx, -38, 22 + bob, 76, 17, 8); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, 16, 36 + bob, 17, 30, 6); ctx.fill(); ctx.stroke();
  line(ctx, 20, 60 + bob, 20, 68 + bob, o.color, 4);
  line(ctx, 28, 60 + bob, 28, 68 + bob, o.color, 4);
  ellipse(ctx, -24, 54, 15, 8, '#fffdf6', INK);
  ellipse(ctx, 24, 54, 15, 8, '#fffdf6', INK);
}

function paintCat(ctx, o, t) {
  ellipse(ctx, 0, 34, 38, 9, 'rgba(0,0,0,0.16)');
  ctx.beginPath(); // tail
  ctx.moveTo(28, 22);
  ctx.quadraticCurveTo(58, 10 + Math.sin(t * 3) * 4, 52, -22);
  ctx.strokeStyle = o.color; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, 0, 12, 34, 26, o.color, INK);
  disc(ctx, -18, -16, 24, o.color, INK);
  for (const dx of [-34, -4]) { // ears
    ctx.beginPath();
    ctx.moveTo(dx, -30); ctx.lineTo(dx + 8, -50); ctx.lineTo(dx + 18, -32);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }
  if (o.pattern === 'stripes') {
    for (let i = 0; i < 3; i++) line(ctx, 2 + i * 11, -8, 2 + i * 11, 8, 'rgba(67,48,43,0.55)', 5);
  } else if (o.pattern === 'dots') {
    disc(ctx, 8, 2, 7, '#43302b'); disc(ctx, 22, 18, 6, '#43302b');
  }
  disc(ctx, -26, -18, 3.5, INK); disc(ctx, -10, -18, 3.5, INK);
  ctx.beginPath(); ctx.arc(-18, -8, 6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ellipse(ctx, -20, 36, 12, 7, o.color, INK);
  ellipse(ctx, 16, 36, 12, 7, o.color, INK);
}

function paintLantern(ctx, o) {
  line(ctx, 0, -58, 0, -34, INK, 3);
  ellipse(ctx, 0, 0, 30, 36, o.color, INK);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 36, 0, 0, Math.PI * 2); ctx.clip();
  if (o.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let y = -36; y < 36; y += 15) ctx.fillRect(-30, y, 60, 6);
  } else if (o.pattern === 'dots') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let y = -24; y <= 24; y += 16)
      for (let x = -18; x <= 18; x += 18) disc(ctx, x, y, 4.5);
  }
  ellipse(ctx, -11, -14, 8, 15, 'rgba(255,255,255,0.45)');
  ctx.restore();
  ctx.fillStyle = '#43302b';
  rr(ctx, -13, -42, 26, 9, 3); ctx.fill();
  rr(ctx, -13, 33, 26, 9, 3); ctx.fill();
  line(ctx, 0, 42, 0, 56, '#d64541', 4);
  disc(ctx, 0, 60, 5, '#ffd93d', INK);
}

function paintWindchime(ctx, o, t) {
  line(ctx, 0, -56, 0, -30, INK, 3);
  ctx.beginPath();
  ctx.arc(0, -18, 20, Math.PI, 0);
  ctx.lineTo(20, -6); ctx.lineTo(-20, -6); ctx.closePath();
  ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  disc(ctx, 0, -12, 5, '#ffffff');
  const sway = Math.sin(t * 2.6) * 5;
  line(ctx, 0, -6, sway, 18, INK, 2.5);
  ctx.fillStyle = '#ffffff';
  rr(ctx, sway - 11, 18, 22, 34, 3); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  line(ctx, sway - 6, 28, sway + 6, 28, o.color, 3);
  line(ctx, sway - 6, 38, sway + 6, 38, o.color, 3);
}

function paintBird(ctx, o) {
  ellipse(ctx, 0, 26, 24, 6, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = o.color; // tail
  ctx.beginPath();
  ctx.moveTo(-20, 2); ctx.lineTo(-44, -12); ctx.lineTo(-40, 10); ctx.lineTo(-20, 14);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ellipse(ctx, 0, 2, 27, 21, o.color, INK);
  ellipse(ctx, 6, 10, 16, 11, '#ffffff');
  ellipse(ctx, -4, -2, 15, 10, 'rgba(0,0,0,0.18)');
  disc(ctx, 20, -16, 15, o.color, INK);
  ctx.beginPath(); // beak
  ctx.moveTo(33, -18); ctx.lineTo(48, -12); ctx.lineTo(33, -6);
  ctx.closePath(); ctx.fillStyle = '#ff9f45'; ctx.fill(); ctx.stroke();
  disc(ctx, 24, -19, 3.5, INK);
  line(ctx, -4, 22, -4, 30, '#e07b2a', 3);
  line(ctx, 8, 22, 8, 30, '#e07b2a', 3);
}

function paintKite(ctx, o) {
  ctx.beginPath();
  ctx.moveTo(0, -42); ctx.lineTo(30, -6); ctx.lineTo(0, 34); ctx.lineTo(-30, -6);
  ctx.closePath();
  ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, 0, -42, 0, 34, 'rgba(255,255,255,0.8)', 3);
  line(ctx, -30, -6, 30, -6, 'rgba(255,255,255,0.8)', 3);
  disc(ctx, 0, -6, 7, '#ffffff', INK);
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.quadraticCurveTo(16, 52, 2, 70);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  for (const [x, y] of [[9, 48], [4, 62]]) {
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath();
    ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 9);
    ctx.closePath(); ctx.fill();
  }
}

function paintSign(ctx, o) {
  ctx.fillStyle = '#6b4632';
  ctx.fillRect(-5, 8, 10, 44);
  ctx.fillStyle = o.color;
  rr(ctx, -36, -40, 72, 52, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#fff6e3';
  rr(ctx, -28, -32, 56, 36, 5); ctx.fill();
  // a little teacup pictogram instead of writing
  ctx.fillStyle = '#2a9d8f';
  rr(ctx, -14, -18, 28, 15, 5); ctx.fill();
  ctx.beginPath(); ctx.arc(17, -11, 7, -1.2, 1.2); ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 4; ctx.stroke();
  line(ctx, -6, -26, -6, -20, '#9aa5a1', 3);
  line(ctx, 5, -26, 5, -20, '#9aa5a1', 3);
}

function paintFan(ctx, o) {
  ctx.save();
  ctx.rotate(o.flip ? 0.5 : -0.5);
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.arc(0, 26, 44, Math.PI * 1.12, Math.PI * 1.88);
  ctx.closePath();
  ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI * (1.16 + i * 0.17);
    line(ctx, 0, 26, Math.cos(a) * 42, 26 + Math.sin(a) * 42, 'rgba(67,48,43,0.5)', 2.5);
  }
  disc(ctx, 0, -2, 10, '#ffffff');
  disc(ctx, 0, 26, 5, '#8a5a33', INK);
  ctx.restore();
}

function paintBook(ctx, o) {
  ctx.fillStyle = o.color;
  rr(ctx, -24, -34, 48, 68, 5); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(14, -28, 7, 56);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  rr(ctx, -16, -24, 24, 20, 3); ctx.fill();
  line(ctx, -12, 6, 6, 6, 'rgba(255,255,255,0.85)', 4);
  line(ctx, -12, 16, 6, 16, 'rgba(255,255,255,0.85)', 4);
  line(ctx, -24, -34, -24, 34, 'rgba(0,0,0,0.25)', 5);
}

function paintUmbrella(ctx, o) {
  line(ctx, 0, -6, 0, 52, '#6b4632', 5);
  ctx.beginPath();
  ctx.arc(0, 4, 52, Math.PI, 0);
  for (let i = 0; i < 4; i++) ctx.arc(-39 + i * 26, 4, 13, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  if (o.pattern === 'stripes') {
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let x = -52; x < 52; x += 26) ctx.fillRect(x, -52, 12, 58);
    ctx.restore();
  } else if (o.pattern === 'dots') {
    for (const [x, y] of [[-30, -22], [0, -34], [30, -22], [-14, -12], [16, -12]]) disc(ctx, x, y, 6, '#ffffff');
  }
  line(ctx, 0, -48, 0, -60, INK, 4);
  disc(ctx, 0, -62, 5, '#ffd93d', INK);
}

function paintFlower(ctx, o) {
  ellipse(ctx, 0, 36, 30, 8, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = '#b5651d';
  ctx.beginPath();
  ctx.moveTo(-24, 8); ctx.lineTo(24, 8); ctx.lineTo(17, 38); ctx.lineTo(-17, 38);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, -27, -2, 54, 13, 4); ctx.fill(); ctx.stroke();
  const spots = [[-20, -22], [0, -34], [20, -22], [-11, -12], [12, -12]];
  for (let i = 0; i < Math.min(o.count, spots.length); i++) {
    const [x, y] = spots[i];
    line(ctx, x * 0.4, 0, x, y + 6, '#3f7d54', 3.5);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      disc(ctx, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, o.color);
    }
    disc(ctx, x, y, 5.5, '#ffd93d', INK);
  }
}

function paintPlant(ctx, o) {
  ellipse(ctx, 0, 38, 28, 8, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.moveTo(-22, 10); ctx.lineTo(22, 10); ctx.lineTo(16, 38); ctx.lineTo(-16, 38);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    ellipse(ctx, Math.cos(a) * 20, 4 + Math.sin(a) * 22, 15, 7, i % 2 ? '#57a773' : o.color);
  }
  const blooms = [[-18, -18], [2, -30], [20, -16], [-8, -8], [14, -4]];
  for (let i = 0; i < Math.min(o.count, blooms.length); i++) {
    disc(ctx, blooms[i][0], blooms[i][1], 7, '#ff8fa3', INK);
    disc(ctx, blooms[i][0], blooms[i][1], 2.8, '#ffd93d');
  }
}

function paintCake(ctx, o) {
  ellipse(ctx, 0, 34, 36, 8, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = '#8a5a33';
  rr(ctx, -38, 24, 76, 10, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const spots = [[-20, 12], [20, 12], [0, -8], [-12, -26], [14, -26]];
  const n = Math.max(2, Math.min(o.count + 2, spots.length));
  for (let i = 0; i < n; i++) {
    ellipse(ctx, spots[i][0], spots[i][1], 19, 15, o.color, INK);
    ellipse(ctx, spots[i][0] - 6, spots[i][1] - 6, 6, 4, 'rgba(255,255,255,0.7)');
  }
  disc(ctx, 0, -40, 6, '#d64541', INK);
}

function paintJar(ctx, o) {
  ellipse(ctx, 0, 38, 28, 8, 'rgba(0,0,0,0.14)');
  ctx.beginPath();
  ctx.moveTo(-14, -32);
  ctx.quadraticCurveTo(-32, -8, -27, 18);
  ctx.quadraticCurveTo(-24, 38, 0, 38);
  ctx.quadraticCurveTo(24, 38, 27, 18);
  ctx.quadraticCurveTo(32, -8, 14, -32);
  ctx.closePath();
  ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.clip();
  if (o.pattern === 'dots') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let y = -14; y < 34; y += 17)
      for (let x = -18; x <= 18; x += 18) disc(ctx, x, y, 4.5);
  } else if (o.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let y = -20; y < 38; y += 16) ctx.fillRect(-32, y, 64, 6);
  }
  ellipse(ctx, -12, -4, 7, 18, 'rgba(255,255,255,0.4)');
  ctx.restore();
  ctx.fillStyle = '#8a5a33';
  rr(ctx, -16, -42, 32, 12, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
}

function paintDango(ctx, o) {
  ellipse(ctx, 0, 40, 30, 7, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = '#457b9d';
  ellipse(ctx, 0, 34, 32, 10, '#457b9d', INK);
  line(ctx, 0, 34, 0, -46, '#c9a87c', 5);
  const colors = [o.color, '#ffffff', '#8ac926', '#ffd166'];
  for (let i = 0; i < o.count; i++) {
    const y = 16 - i * 27;
    disc(ctx, 0, y, 17, colors[i % colors.length], INK);
    ellipse(ctx, -6, y - 6, 5, 4, 'rgba(255,255,255,0.75)');
  }
}

function paintTeapot(ctx, o) {
  ellipse(ctx, 0, 32, 34, 8, 'rgba(0,0,0,0.14)');
  ctx.beginPath(); // spout
  ctx.moveTo(24, -2); ctx.lineTo(48, -20); ctx.lineTo(52, -10); ctx.lineTo(30, 12);
  ctx.closePath(); ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); // handle
  ctx.arc(-32, 0, 16, Math.PI * 0.6, Math.PI * 1.7);
  ctx.strokeStyle = o.color; ctx.lineWidth = 8; ctx.stroke();
  ellipse(ctx, 0, 6, 34, 27, o.color, INK);
  ellipse(ctx, -12, -4, 10, 7, 'rgba(255,255,255,0.45)');
  ctx.fillStyle = o.color;
  rr(ctx, -16, -26, 32, 10, 5); ctx.fill(); ctx.stroke();
  disc(ctx, 0, -30, 6, '#ffd93d', INK);
  line(ctx, -8, -40, -8, -48, 'rgba(120,140,150,0.8)', 3.5);
  line(ctx, 8, -40, 8, -50, 'rgba(120,140,150,0.8)', 3.5);
}

function paintTeacup(ctx, o) {
  ellipse(ctx, 0, 26, 30, 7, 'rgba(0,0,0,0.14)');
  ellipse(ctx, 0, 22, 32, 9, '#ffffff', INK);
  ctx.beginPath();
  ctx.moveTo(-24, -14); ctx.lineTo(24, -14);
  ctx.quadraticCurveTo(22, 16, 0, 18);
  ctx.quadraticCurveTo(-22, 16, -24, -14);
  ctx.closePath();
  ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ellipse(ctx, 0, -14, 24, 7, '#a9713f', INK);
  ctx.beginPath(); ctx.arc(27, 0, 10, -1.25, 1.25);
  ctx.strokeStyle = o.color; ctx.lineWidth = 6; ctx.stroke();
  disc(ctx, 0, 4, 6, 'rgba(255,255,255,0.9)');
  line(ctx, -7, -28, -7, -38, 'rgba(120,140,150,0.85)', 3.5);
  line(ctx, 7, -28, 7, -40, 'rgba(120,140,150,0.85)', 3.5);
}

function paintBucket(ctx, o) {
  ellipse(ctx, 0, 36, 30, 8, 'rgba(0,0,0,0.14)');
  ctx.beginPath();
  ctx.arc(0, -8, 27, Math.PI, 0);
  ctx.strokeStyle = '#6b4632'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-27, -12); ctx.lineTo(27, -12); ctx.lineTo(21, 36); ctx.lineTo(-21, 36);
  ctx.closePath();
  ctx.fillStyle = o.color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  line(ctx, -25, 2, 25, 2, 'rgba(0,0,0,0.25)', 5);
  line(ctx, -23, 22, 23, 22, 'rgba(0,0,0,0.25)', 5);
  ellipse(ctx, 0, -12, 27, 7, '#7fd1e8', INK);
}

function paintCushion(ctx, o) {
  ellipse(ctx, 0, 26, 40, 9, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = o.color;
  rr(ctx, -40, -22, 80, 46, 16); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.save();
  rr(ctx, -40, -22, 80, 46, 16); ctx.clip();
  patternOverlay(ctx, o, 80, 46);
  ctx.restore();
  disc(ctx, 0, 1, 6, '#ffd93d', INK);
}

function paintStone(ctx, o) {
  ellipse(ctx, 0, 40, 30, 8, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = o.color;
  rr(ctx, -9, 8, 18, 32, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, -24, -22, 48, 32, 6); ctx.fill(); ctx.stroke();
  rr(ctx, -13, -14, 26, 17, 4);
  ctx.fillStyle = '#ffd93d'; ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-34, -22); ctx.lineTo(0, -46); ctx.lineTo(34, -22);
  ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); ctx.stroke();
  disc(ctx, 0, -50, 7, o.color, INK);
}

function paintBamboo(ctx, o) {
  ellipse(ctx, 0, 52, 26, 7, 'rgba(0,0,0,0.14)');
  for (const dx of [-14, 0, 14]) {
    ctx.fillStyle = o.color;
    rr(ctx, dx - 6, -56, 12, 106, 6); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    line(ctx, dx - 6, -22, dx + 6, -22, '#3f7d54', 3);
    line(ctx, dx - 6, 14, dx + 6, 14, '#3f7d54', 3);
    ellipse(ctx, dx + 14, -48, 14, 6, '#57a773');
    ellipse(ctx, dx - 14, -34, 14, 6, '#7fb069');
  }
}

function paintScroll(ctx, o) {
  ctx.fillStyle = o.color;
  rr(ctx, -30, -52, 60, 104, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  if (o.pattern === 'stripes') {
    ctx.fillStyle = '#d64541';
    ctx.fillRect(-30, -52, 60, 13);
    ctx.fillRect(-30, 39, 60, 13);
  }
  // ink pine sketch
  line(ctx, 0, 34, 0, -6, '#43302b', 5);
  for (const [x, y, r] of [[-14, -18, 15], [14, -26, 16], [0, -40, 15]]) {
    ellipse(ctx, x, y, r, r * 0.55, '#2d6a4f');
  }
  disc(ctx, 16, 22, 8, '#d64541');
  ctx.fillStyle = '#8a5a33';
  rr(ctx, -36, -58, 72, 9, 4); ctx.fill();
  rr(ctx, -36, 49, 72, 9, 4); ctx.fill();
}

function paintClock(ctx, o) {
  disc(ctx, 0, 0, 34, o.color, INK);
  disc(ctx, 0, 0, 27, '#fffaf0');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, Math.cos(a) * 21, Math.sin(a) * 21, Math.cos(a) * 25, Math.sin(a) * 25, INK, 3);
  }
  line(ctx, 0, 0, 0, -18, INK, 4.5);
  line(ctx, 0, 0, 14, 7, INK, 4.5);
  disc(ctx, 0, 0, 4.5, '#d64541', INK);
  disc(ctx, 0, -40, 7, o.color, INK);
}

function paintMask(ctx, o) {
  ctx.save();
  ctx.rotate(o.flip ? 0.22 : -0.22);
  ellipse(ctx, 0, 0, 27, 34, o.color, INK);
  // fox ears
  for (const dx of [-20, 20]) {
    ctx.beginPath();
    ctx.moveTo(dx - 9, -24); ctx.lineTo(dx, -48); ctx.lineTo(dx + 11, -24);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dx - 4, -28); ctx.lineTo(dx, -41); ctx.lineTo(dx + 5, -28);
    ctx.closePath(); ctx.fillStyle = '#d64541'; ctx.fill();
  }
  ellipse(ctx, -11, -6, 6, 3.5, INK);
  ellipse(ctx, 11, -6, 6, 3.5, INK);
  ellipse(ctx, -17, 8, 7, 5, '#ffb7c5');
  ellipse(ctx, 17, 8, 7, 5, '#ffb7c5');
  ctx.beginPath(); ctx.arc(0, 12, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#d64541'; ctx.lineWidth = 3.5; ctx.stroke();
  disc(ctx, 0, -22, 5, '#d64541');
  ctx.restore();
}

function paintDrum(ctx, o) {
  ellipse(ctx, 0, 44, 42, 9, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = '#6b4632';
  ctx.fillRect(-30, 26, 10, 20); ctx.fillRect(20, 26, 10, 20);
  disc(ctx, 0, 0, 42, o.color, INK);
  disc(ctx, 0, 0, 33, '#fff6e3', INK);
  if (o.pattern === 'dots') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      disc(ctx, Math.cos(a) * 22, Math.sin(a) * 22, 5, o.color);
    }
  }
  disc(ctx, 0, 0, 11, o.color, INK);
  line(ctx, -46, -44, -18, -18, '#c9a87c', 6);
  line(ctx, 46, -44, 18, -18, '#c9a87c', 6);
  disc(ctx, -48, -46, 7, '#ffd93d', INK);
  disc(ctx, 48, -46, 7, '#ffd93d', INK);
}

function paintSnowman(ctx, o) {
  ellipse(ctx, 0, 48, 40, 9, 'rgba(0,0,0,0.14)');
  disc(ctx, 0, 22, 32, '#ffffff', INK);
  disc(ctx, 0, -24, 23, '#ffffff', INK);
  line(ctx, -26, 8, -50, -14, '#6b4632', 5);
  line(ctx, 26, 8, 50, -18, '#6b4632', 5);
  disc(ctx, -8, -28, 3.5, INK); disc(ctx, 8, -28, 3.5, INK);
  ctx.beginPath();
  ctx.moveTo(0, -22); ctx.lineTo(20, -18); ctx.lineTo(0, -14);
  ctx.closePath(); ctx.fillStyle = '#ff9f45'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = o.color;
  rr(ctx, -24, -8, 48, 13, 6); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, 8, 4, 14, 26, 5); ctx.fill(); ctx.stroke();
  disc(ctx, -6, 18, 4, INK); disc(ctx, -6, 32, 4, INK);
}

const PAINTERS = {
  mochi: paintMochi, cat: paintCat, lantern: paintLantern,
  windchime: paintWindchime, bird: paintBird, kite: paintKite,
  sign: paintSign, fan: paintFan, book: paintBook, umbrella: paintUmbrella,
  flower: paintFlower, plant: paintPlant, cake: paintCake, jar: paintJar,
  dango: paintDango, teapot: paintTeapot, teacup: paintTeacup,
  bucket: paintBucket, cushion: paintCushion, stone: paintStone,
  bamboo: paintBamboo, scroll: paintScroll, clock: paintClock,
  mask: paintMask, drum: paintDrum, snowman: paintSnowman,
};

export function paintObject(ctx, view, t) {
  if (view.hidden) return;
  const painter = PAINTERS[view.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(view.x, view.y);
  ctx.scale(view.s * (view.flip && view.kind !== 'fan' && view.kind !== 'mask' ? -1 : 1), view.s);
  painter(ctx, view, t || 0);
  ctx.restore();
}
