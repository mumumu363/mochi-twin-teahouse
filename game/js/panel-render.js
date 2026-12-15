// Panel rendering: the two twin pictures, found markers, hint ring, miss
// marks, particles and the keyboard cursor. Both panels are drawn by the
// same code path; panel 1 simply receives the difference patches.

import { PANEL, objectInPanel, differenceSpot } from './stage-data.js';
import { paintBackdrop, paintObject, rr, disc, INK } from './scene-painters.js';

export const VIEW = { w: 1280, h: 720 };
export const PANEL_RECTS = [
  { x: 24, y: 104, w: PANEL.w, h: PANEL.h },
  { x: 656, y: 104, w: PANEL.w, h: PANEL.h },
];

export function panelAt(px, py) {
  for (let i = 0; i < PANEL_RECTS.length; i++) {
    const r = PANEL_RECTS[i];
    if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) {
      return { panel: i, x: px - r.x, y: py - r.y };
    }
  }
  return null;
}

// Draw one twin picture into a rect of any size (full panel or menu thumb).
export function drawPicture(ctx, stage, panel, rect, t) {
  ctx.save();
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.clip();
  ctx.translate(rect.x, rect.y);
  ctx.scale(rect.w / PANEL.w, rect.h / PANEL.h);
  paintBackdrop(ctx, stage.theme);
  for (const object of stage.objects) {
    paintObject(ctx, objectInPanel(stage, object, panel), t);
  }
  ctx.restore();
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
}

function panelTag(ctx, rect, text, color) {
  ctx.save();
  ctx.font = 'bold 17px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = color;
  rr(ctx, rect.x + 12, rect.y + 12, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, rect.x + 12 + w / 2, rect.y + 28);
  ctx.restore();
}

// The satisfying mark: a thick vermillion ring with a white keyline and a
// check badge, drawn at the same spot in both panels.
export function drawFoundMarker(ctx, cx, cy, radius, pulse) {
  const r = radius * (1 + pulse * 0.05);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  const bx = cx + r * 0.72;
  const by = cy - r * 0.72;
  disc(ctx, bx, by, 15, '#06d6a0', '#ffffff');
  ctx.beginPath();
  ctx.moveTo(bx - 7, by);
  ctx.lineTo(bx - 2, by + 6);
  ctx.lineTo(bx + 8, by - 7);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, cx, cy, radius, t) {
  const r = radius + 14 + Math.sin(t * 6) * 5;
  ctx.save();
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -t * 40;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 16px system-ui, sans-serif';
  const w = 58;
  ctx.fillStyle = '#ffb703';
  rr(ctx, cx - w / 2, cy - r - 30, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('HINT', cx, cy - r - 16);
  ctx.restore();
}

function drawMissMark(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[1, 1], [1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cx - 16 * dx, cy - 16 * dy);
    ctx.lineTo(cx + 16 * dx, cy + 16 * dy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(ctx, game, rect, panel, t) {
  for (const p of game.particles) {
    if (p.panel !== panel) continue;
    const age = t - p.born;
    if (age < 0 || age > p.life) continue;
    const x = rect.x + p.x + p.vx * age;
    const y = rect.y + p.y + p.vy * age + 130 * age * age;
    ctx.globalAlpha = 1 - age / p.life;
    disc(ctx, x, y, 5.5 - age * 4, p.color);
    ctx.globalAlpha = 1;
  }
}

// Both panels plus everything that belongs on top of them.
export function drawTwinPanels(ctx, game, stage, t) {
  const shake = t < game.shakeUntil ? Math.sin(t * 90) * 4 : 0;
  for (let panel = 0; panel < 2; panel++) {
    const base = PANEL_RECTS[panel];
    const rect = { x: base.x + shake, y: base.y, w: base.w, h: base.h };
    drawPicture(ctx, stage, panel, rect, t);
    panelTag(ctx, rect, panel === 0 ? 'ORIGINAL' : 'THE TWIN', panel === 0 ? '#175e63' : '#b5523c');
    for (const patch of stage.diffs) {
      const spot = differenceSpot(stage, patch);
      const cx = rect.x + spot.x;
      const cy = rect.y + spot.y;
      if (game.found.has(patch.id)) {
        drawFoundMarker(ctx, cx, cy, Math.max(34, Math.min(52, patch.r * 0.92)), Math.sin(t * 3));
      } else if (game.screen === 'fail') {
        // On time-up the hiding places are revealed with a dashed ring.
        ctx.save();
        ctx.setLineDash([9, 7]);
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(34, patch.r * 0.92), 0, Math.PI * 2);
        ctx.strokeStyle = '#3a86ff'; ctx.lineWidth = 5; ctx.stroke();
        ctx.restore();
      } else if (game.hintId === patch.id) {
        drawHintRing(ctx, cx, cy, Math.max(34, patch.r * 0.92), t);
      }
    }
    for (const mark of game.missMarks) {
      if (mark.panel === panel) drawMissMark(ctx, rect.x + mark.x, rect.y + mark.y);
    }
    drawParticles(ctx, game, rect, panel, t);
    if (game.cursor.visible && game.cursor.panel === panel && game.screen === 'play') {
      const cx = rect.x + game.cursor.x;
      const cy = rect.y + game.cursor.y;
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.strokeStyle = '#175e63'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#175e63'; ctx.fill();
      ctx.restore();
    }
  }
}
