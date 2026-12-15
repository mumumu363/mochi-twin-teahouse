// Entry point: canvas loop, mouse and keyboard input, screen flow, and the
// staged scenes used for the entry screenshots (?shot=cover and friends).
// The screenshots are this same drawGame() rendered at 1280x720.

import { STAGES } from './stage-data.js';
import {
  createGame, startStage, clickPanel, useHint, tickClock, loadProgress,
} from './game-state.js';
import { drawGame, BUTTONS, stageCardRect } from './hud-screens.js';
import { panelAt, VIEW } from './panel-render.js';
import { playFound, playMiss, playHint, playClear, playFail, playClick } from './sound.js';

export { createGame, drawGame };

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

// Screenshot staging: put the game into a representative moment of play.
// Cover = stage 1 mid-hunt with four markers down and six still hiding.
export function stageShot(game, name, now) {
  const t = now || 0;
  if (name === 'cover') {
    startStage(game, 0, t - 40);
    game.timeLeft = 104;
    game.score = 560;
    game.combo = 2;
    for (const id of ['g-lantern', 'g-dango', 'g-cushion', 'g-jar']) game.found.add(id);
    game.message = 'Found it! +140  Blue jar is gone  -  6 to go';
    game.messageUntil = t + 99;
  } else if (name === 'festival') {
    game.unlocked = 4;
    game.stars = [3, 2, 0, 0];
    startStage(game, 2, t - 70);
    game.timeLeft = 86;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.score = 840;
    game.combo = 3;
    for (const id of ['f-lantern-b', 'f-mask', 'f-dango', 'f-cake', 'f-flower']) game.found.add(id);
    game.hintId = 'f-drum';
    game.hintUntil = t + 99;
    game.message = 'Hint: look inside the glowing ring.';
    game.messageUntil = t + 99;
  } else if (name === 'stages') {
    game.screen = 'menu';
    game.unlocked = 3;
    game.stars = [3, 2, 0, 0];
    game.totalScore = 4820;
  } else if (name === 'clear') {
    game.unlocked = 4;
    game.stars = [3, 2, 2, 0];
    startStage(game, 1, t - 90);
    for (const d of STAGES[1].diffs) game.found.add(d.id);
    game.timeLeft = 74;
    game.misses = 2;
    game.hintsUsed = 0;
    game.hintsLeft = 3;
    game.score = 2145;
    game.screen = 'clear';
    game.message = 'All 11 found with 1:14 to spare.';
    game.messageUntil = t + 99;
  }
  return game;
}

function bootBrowser() {
  const canvas = document.getElementById('game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const game = createGame();
  loadProgress(game);
  const shot = new URLSearchParams(location.search).get('shot');
  const start = performance.now() / 1000;
  if (shot) stageShot(game, shot, 0);
  let last = performance.now() / 1000;
  let paused = false;

  function now() { return performance.now() / 1000 - start; }

  function frame() {
    const t = now();
    const dt = Math.min(0.05, performance.now() / 1000 - last);
    last = performance.now() / 1000;
    if (!paused && !shot) tickClock(game, dt, t);
    drawGame(ctx, game, shot ? 2.4 : t);
    if (paused) {
      ctx.fillStyle = 'rgba(23,40,42,0.55)';
      ctx.fillRect(0, 0, VIEW.w, VIEW.h);
      ctx.font = 'bold 54px system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', VIEW.w / 2, VIEW.h / 2);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (VIEW.w / rect.width),
      y: (event.clientY - rect.top) * (VIEW.h / rect.height),
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toGameCoords(event);
    const t = now();
    if (game.screen === 'menu') {
      for (let i = 0; i < STAGES.length; i++) {
        if (i < game.unlocked && inRect(x, y, stageCardRect(i))) {
          playClick();
          startStage(game, i, t);
          return;
        }
      }
      return;
    }
    if (game.screen === 'clear' || game.screen === 'fail') {
      if (inRect(x, y, BUTTONS.next)) {
        playClick();
        if (game.screen === 'clear' && game.stageIndex < STAGES.length - 1) {
          startStage(game, game.stageIndex + 1, t);
        } else if (game.screen === 'fail') {
          startStage(game, game.stageIndex, t);
        } else {
          game.screen = 'menu';
        }
      } else if (inRect(x, y, BUTTONS.toMenu)) {
        playClick();
        game.screen = 'menu';
      }
      return;
    }
    if (inRect(x, y, BUTTONS.hint)) {
      if (useHint(game, t)) playHint();
      return;
    }
    if (inRect(x, y, BUTTONS.menu)) { playClick(); game.screen = 'menu'; return; }
    if (inRect(x, y, BUTTONS.restart)) { playClick(); startStage(game, game.stageIndex, t); return; }
    const hit = panelAt(x, y);
    if (hit) {
      game.cursor = { panel: hit.panel, x: hit.x, y: hit.y, visible: false };
      const before = game.screen;
      const result = clickPanel(game, hit.panel, hit.x, hit.y, t);
      if (result === 'found') {
        if (game.screen === 'clear' && before === 'play') playClear();
        else playFound(game.combo);
      } else if (result === 'miss') {
        if (game.screen === 'fail') playFail();
        else playMiss();
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const t = now();
    const key = event.key.toLowerCase();
    if (game.screen === 'menu') {
      const n = parseInt(key, 10);
      if (n >= 1 && n <= STAGES.length && n - 1 < game.unlocked) startStage(game, n - 1, t);
      return;
    }
    if (key === 'escape') { game.screen = 'menu'; return; }
    if (key === 'p') { paused = !paused; return; }
    if (game.screen !== 'play') {
      if (key === 'enter' || key === ' ') {
        if (game.screen === 'clear' && game.stageIndex < STAGES.length - 1) {
          startStage(game, game.stageIndex + 1, t);
        } else if (game.screen === 'fail') startStage(game, game.stageIndex, t);
        else game.screen = 'menu';
      }
      return;
    }
    const step = event.shiftKey ? 42 : 16;
    const cursor = game.cursor;
    if (key.startsWith('arrow')) {
      cursor.visible = true;
      if (key === 'arrowleft') cursor.x -= step;
      if (key === 'arrowright') cursor.x += step;
      if (key === 'arrowup') cursor.y -= step;
      if (key === 'arrowdown') cursor.y += step;
      if (cursor.x < 0 && cursor.panel === 1) { cursor.panel = 0; cursor.x += 600; }
      if (cursor.x > 600 && cursor.panel === 0) { cursor.panel = 1; cursor.x -= 600; }
      cursor.x = Math.max(8, Math.min(592, cursor.x));
      cursor.y = Math.max(8, Math.min(532, cursor.y));
      event.preventDefault();
    } else if (key === 'enter' || key === ' ') {
      cursor.visible = true;
      const result = clickPanel(game, cursor.panel, cursor.x, cursor.y, t);
      if (result === 'found') playFound(game.combo);
      else if (result === 'miss') playMiss();
      event.preventDefault();
    } else if (key === 'h') {
      if (useHint(game, t)) playHint();
    } else if (key === 'r') {
      startStage(game, game.stageIndex, t);
    }
  });
}

if (typeof document !== 'undefined') bootBrowser();
