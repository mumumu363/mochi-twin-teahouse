// HUD and screens: the counter bar over the twin panels, the stage-select
// map with twin-picture thumbnails, and the clear / time-up cards. The
// remaining-count pill and the timer bar are deliberately huge -- they are
// the state of the hunt, readable at a glance.

import { STAGES } from './stage-data.js';
import { drawTwinPanels, drawPicture, VIEW } from './panel-render.js';
import { rr, disc, ellipse, INK } from './scene-painters.js';
import { stageOf, remainingCount, formatTime, starsFor } from './game-state.js';

export const BUTTONS = {
  hint: { x: 1042, y: 14, w: 104, h: 64 },
  menu: { x: 1162, y: 14, w: 94, h: 64 },
  restart: { x: 1136, y: 662, w: 120, h: 46 },
  next: { x: 490, y: 502, w: 300, h: 56 },
  retry: { x: 490, y: 502, w: 300, h: 56 },
  toMenu: { x: 540, y: 570, w: 200, h: 42 },
};

export function stageCardRect(i) {
  return { x: 24 + i * 312, y: 206, w: 292, h: 392 };
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 'bold') + ' ' + size + 'px system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(ctx, rect, label, fill, labelColor, size) {
  ctx.fillStyle = fill;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, size || 21, labelColor || '#ffffff', 'center');
}

function drawHud(ctx, game, t) {
  const stage = stageOf(game);
  const left = remainingCount(game);
  ctx.fillStyle = '#175e63';
  ctx.fillRect(0, 0, VIEW.w, 92);
  ctx.fillStyle = '#0f454a';
  ctx.fillRect(0, 88, VIEW.w, 4);
  text(ctx, 'MOCHI AND THE TWIN TEAHOUSE', 26, 20, 15, '#ffd93d');
  text(ctx, stage.name, 26, 50, 27, '#ffffff');
  // The counter: found under the stage name, still-hiding huge in the pill.
  text(ctx, 'FOUND ' + game.found.size + ' OF ' + stage.diffs.length, 26, 78, 15, '#bfe9e2');
  const pill = { x: 468, y: 12, w: 256, h: 68 };
  ctx.fillStyle = left === 0 ? '#06d6a0' : '#e63946';
  rr(ctx, pill.x, pill.y, pill.w, pill.h, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, left === 0 ? 'ALL FOUND!' : left + ' LEFT', pill.x + pill.w / 2, 36, left === 0 ? 31 : 38, '#ffffff', 'center');
  // one pip per difference: filled as they are found
  stage.diffs.forEach((d, i) => {
    const px = pill.x + pill.w / 2 + (i - (stage.diffs.length - 1) / 2) * 17;
    disc(ctx, px, 66, 5.5, game.found.has(d.id) ? '#ffffff' : 'rgba(255,255,255,0.35)');
  });
  // Timer: number plus a bar that drains and turns red under 30 seconds.
  const frac = Math.max(0, game.timeLeft / game.timeTotal);
  const urgent = game.timeLeft <= 30 && game.screen === 'play';
  text(ctx, formatTime(game.timeLeft), 742, 34, 34, urgent && Math.sin(t * 8) > 0 ? '#ff8fa3' : '#ffffff');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 742, 58, 282, 16, 8); ctx.fill();
  ctx.fillStyle = urgent ? '#e63946' : frac > 0.45 ? '#06d6a0' : '#ffb703';
  if (frac > 0.01) { rr(ctx, 742, 58, Math.max(16, 282 * frac), 16, 8); ctx.fill(); }
  button(ctx, BUTTONS.hint, 'HINT x' + game.hintsLeft, game.hintsLeft > 0 ? '#ffb703' : '#6c757d', INK, 21);
  button(ctx, BUTTONS.menu, 'STAGES', '#2a9d8f', '#ffffff', 19);
}

function drawBottomBar(ctx, game, t) {
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(0, 652, VIEW.w, 68);
  ctx.fillStyle = '#e3cfa8';
  ctx.fillRect(0, 652, VIEW.w, 3);
  const showing = t < game.messageUntil && game.message;
  text(ctx, showing ? game.message : 'Click a difference in either picture. A wrong click costs 5 seconds.',
    26, 687, 21, '#43302b');
  text(ctx, 'SCORE ' + game.score + (game.combo > 1 ? '   COMBO x' + game.combo : ''),
    1118, 687, 21, '#175e63', 'right');
  button(ctx, BUTTONS.restart, 'RESTART', '#b5523c', '#ffffff', 17);
}

function star(ctx, cx, cy, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rad = i % 2 ? r * 0.45 : r;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffb703' : 'rgba(67,48,43,0.18)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#c77d0a' : 'rgba(67,48,43,0.3)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function drawMenu(ctx, game, t) {
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // bunting across the top
  for (let i = 0; i < 16; i++) {
    const x = 20 + i * 80;
    const y = 18 + Math.sin((i / 15) * Math.PI) * 22;
    ctx.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#3a86ff'][i % 4];
    ctx.beginPath();
    ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 34);
    ctx.closePath(); ctx.fill();
  }
  text(ctx, 'Mochi and the Twin Teahouse', VIEW.w / 2, 96, 52, '#175e63', 'center');
  text(ctx, 'Two pictures, almost the same. Find every difference hiding between them.',
    VIEW.w / 2, 140, 23, '#6b4632', 'center', 'normal');
  text(ctx, 'Click either picture  -  wrong clicks cost 5 seconds  -  H for a hint  -  arrows + Enter also play',
    VIEW.w / 2, 172, 19, '#8a5a33', 'center', 'normal');
  STAGES.forEach((stage, i) => {
    const card = stageCardRect(i);
    const locked = i >= game.unlocked;
    ctx.fillStyle = locked ? '#e9e2d0' : '#ffffff';
    rr(ctx, card.x, card.y, card.w, card.h, 18);
    ctx.fill();
    ctx.strokeStyle = locked ? '#c9bfa5' : '#175e63';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // twin thumbnail: both pictures, side by side, like the real hunt
    const thumbY = card.y + 18;
    drawPicture(ctx, stage, 0, { x: card.x + 14, y: thumbY, w: 128, h: 116 }, t);
    drawPicture(ctx, stage, 1, { x: card.x + 150, y: thumbY, w: 128, h: 116 }, t);
    disc(ctx, card.x + card.w / 2, thumbY + 58, 17, '#e63946', '#ffffff');
    text(ctx, 'vs', card.x + card.w / 2, thumbY + 59, 15, '#ffffff', 'center');
    text(ctx, stage.name, card.x + card.w / 2, card.y + 162, 23, locked ? '#8a7d63' : '#43302b', 'center');
    text(ctx, stage.blurb, card.x + card.w / 2, card.y + 192, 15.5, '#6b4632', 'center', 'normal');
    text(ctx, stage.diffs.length + ' differences', card.x + card.w / 2, card.y + 232, 26, '#e63946', 'center');
    text(ctx, formatTime(stage.time) + ' on the clock  -  ' + stage.hints + ' hints',
      card.x + card.w / 2, card.y + 264, 17, '#175e63', 'center', 'normal');
    for (let s = 0; s < 3; s++) star(ctx, card.x + card.w / 2 - 44 + s * 44, card.y + 306, 19, game.stars[i] > s);
    if (locked) {
      text(ctx, 'LOCKED', card.x + card.w / 2, card.y + 352, 22, '#8a7d63', 'center');
      text(ctx, 'clear stage ' + i + ' first', card.x + card.w / 2, card.y + 378, 15, '#8a7d63', 'center', 'normal');
    } else {
      button(ctx, { x: card.x + 56, y: card.y + 330, w: 180, h: 46 },
        game.stars[i] ? 'PLAY AGAIN' : 'PLAY', '#e63946', '#ffffff', 20);
    }
  });
  text(ctx, 'Total score ' + game.totalScore + '    -    differences grow from 10 to 13 as the teahouse gets busier',
    VIEW.w / 2, 640, 20, '#175e63', 'center');
  text(ctx, 'An original spot-the-difference game. Every picture is drawn by the game itself.',
    VIEW.w / 2, 678, 17, '#8a5a33', 'center', 'normal');
}

function drawEndCard(ctx, game, t) {
  const stage = stageOf(game);
  const cleared = game.screen === 'clear';
  ctx.fillStyle = 'rgba(23,40,42,0.45)';
  ctx.fillRect(0, 92, VIEW.w, 560);
  const card = { x: 390, y: 150, w: 500, h: 470 };
  ctx.fillStyle = '#fffaf0';
  rr(ctx, card.x, card.y, card.w, card.h, 24);
  ctx.fill();
  ctx.strokeStyle = '#175e63'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, cleared ? 'STAGE CLEAR!' : 'TIME UP', VIEW.w / 2, card.y + 52, 44,
    cleared ? '#175e63' : '#e63946', 'center');
  text(ctx, stage.name, VIEW.w / 2, card.y + 94, 22, '#6b4632', 'center', 'normal');
  if (cleared) {
    const stars = starsFor(game);
    for (let s = 0; s < 3; s++) {
      star(ctx, VIEW.w / 2 - 74 + s * 74, card.y + 152, 34, stars > s);
    }
  } else {
    text(ctx, remainingCount(game) + ' still hiding', VIEW.w / 2, card.y + 148, 34, '#e63946', 'center');
    text(ctx, 'the blue rings show where they were', VIEW.w / 2, card.y + 186, 18, '#6b4632', 'center', 'normal');
  }
  const rows = [
    ['Found', game.found.size + ' / ' + stage.diffs.length],
    ['Time left', formatTime(game.timeLeft)],
    ['Wrong clicks', String(game.misses)],
    ['Hints used', String(game.hintsUsed)],
    ['Stage score', String(game.score)],
  ];
  rows.forEach(([label, value], i) => {
    const y = card.y + 216 + i * 31;
    text(ctx, label, card.x + 70, y, 20, '#6b4632', 'left', 'normal');
    text(ctx, value, card.x + card.w - 70, y, 21, '#43302b', 'right');
  });
  const isLast = game.stageIndex >= STAGES.length - 1;
  button(ctx, BUTTONS.next,
    cleared ? (isLast ? 'BACK TO STAGES' : 'NEXT STAGE') : 'TRY AGAIN',
    '#e63946', '#ffffff', 24);
  button(ctx, BUTTONS.toMenu, 'ALL STAGES', '#2a9d8f', '#ffffff', 19);
}

// One frame of the whole game, whatever screen it is on.
export function drawGame(ctx, game, t) {
  if (game.screen === 'menu') {
    drawMenu(ctx, game, t);
    return;
  }
  ctx.fillStyle = '#f3e5c8';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawHud(ctx, game, t);
  drawTwinPanels(ctx, game, stageOf(game), t);
  drawBottomBar(ctx, game, t);
  if (game.screen === 'clear' || game.screen === 'fail') drawEndCard(ctx, game, t);
}
