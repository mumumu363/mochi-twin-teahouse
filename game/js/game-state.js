// Game state and rules for the twin-picture hunt: starting a stage, judging
// a click on either panel, hints, the clock, scoring and stars. Pure logic
// with no drawing, so the rules can be tested headlessly.

import { STAGES, differenceSpot } from './stage-data.js';

export const MISS_PENALTY_SECONDS = 5;
export const HINT_SECONDS = 2.6;

export function createGame() {
  return {
    screen: 'menu', // menu | play | clear | fail
    stageIndex: 0,
    found: new Set(),
    hintsLeft: 3,
    hintsUsed: 0,
    misses: 0,
    combo: 0,
    score: 0,
    totalScore: 0,
    timeLeft: 0,
    timeTotal: 0,
    hintId: null,
    hintUntil: 0,
    message: '',
    messageUntil: 0,
    particles: [],
    missMarks: [],
    shakeUntil: 0,
    cursor: { panel: 0, x: 300, y: 270, visible: false },
    stars: [0, 0, 0, 0],
    unlocked: 1,
    lastFoundAt: 0,
  };
}

export function stageOf(game) {
  return STAGES[game.stageIndex];
}

export function startStage(game, index, now) {
  game.stageIndex = Math.max(0, Math.min(STAGES.length - 1, index));
  const stage = stageOf(game);
  game.screen = 'play';
  game.found = new Set();
  game.hintsLeft = stage.hints;
  game.hintsUsed = 0;
  game.misses = 0;
  game.combo = 0;
  game.score = 0;
  game.timeLeft = stage.time;
  game.timeTotal = stage.time;
  game.hintId = null;
  game.particles = [];
  game.missMarks = [];
  game.message = 'Find ' + stage.diffs.length + ' differences. Click either picture.';
  game.messageUntil = now + 3.2;
  game.lastFoundAt = now;
  return stage;
}

export function remainingCount(game) {
  return stageOf(game).diffs.length - game.found.size;
}

// Judge a click given in panel coordinates. Returns 'found', 'already',
// 'miss' or null when the click was not on a panel at all.
export function clickPanel(game, panel, x, y, now) {
  if (game.screen !== 'play') return null;
  const stage = stageOf(game);
  let nearest = null;
  let nearestDist = Infinity;
  for (const patch of stage.diffs) {
    const spot = differenceSpot(stage, patch);
    const dist = Math.hypot(x - spot.x, y - spot.y);
    if (dist < nearestDist) { nearestDist = dist; nearest = patch; }
  }
  if (nearest && nearestDist <= nearest.r + 8) {
    if (game.found.has(nearest.id)) {
      game.message = 'Already found: ' + nearest.label;
      game.messageUntil = now + 1.6;
      return 'already';
    }
    game.found.add(nearest.id);
    game.combo += 1;
    const gained = 100 + game.combo * 20;
    game.score += gained;
    game.lastFoundAt = now;
    if (game.hintId === nearest.id) game.hintId = null;
    const spot = differenceSpot(stage, nearest);
    burst(game, panel, spot.x, spot.y, now);
    burst(game, 1 - panel, spot.x, spot.y, now);
    const left = remainingCount(game);
    game.message = 'Found it! +' + gained + '  ' + nearest.label + (left ? '  -  ' + left + ' to go' : '');
    game.messageUntil = now + 2.4;
    if (left === 0) finishStage(game, now);
    return 'found';
  }
  game.misses += 1;
  game.combo = 0;
  game.timeLeft = Math.max(0, game.timeLeft - MISS_PENALTY_SECONDS);
  game.shakeUntil = now + 0.35;
  game.missMarks.push({ panel, x, y, until: now + 0.9 });
  game.message = 'Not there. -' + MISS_PENALTY_SECONDS + ' seconds';
  game.messageUntil = now + 1.6;
  if (game.timeLeft <= 0) failStage(game);
  return 'miss';
}

function burst(game, panel, x, y, now) {
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    game.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * (46 + (i % 4) * 18),
      vy: Math.sin(angle) * (46 + (i % 3) * 16) - 26,
      born: now, life: 0.75,
      color: ['#ffd93d', '#ef476f', '#06d6a0', '#ffffff'][i % 4],
    });
  }
}

// A well-behaved hint: it circles one unfound difference for a moment and
// costs score, instead of marking it found.
export function useHint(game, now) {
  if (game.screen !== 'play') return null;
  if (game.hintsLeft <= 0) {
    game.message = 'No hints left. Trust your eyes.';
    game.messageUntil = now + 1.8;
    return null;
  }
  const unfound = stageOf(game).diffs.filter((d) => !game.found.has(d.id));
  if (!unfound.length) return null;
  // Hint the difference the player has gone longest without progress on:
  // simply the first unfound in stage order keeps it predictable and fair.
  const pick = unfound[0];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 50);
  game.hintId = pick.id;
  game.hintUntil = now + HINT_SECONDS;
  game.message = 'Hint: look inside the glowing ring.';
  game.messageUntil = now + 2;
  return pick;
}

export function tickClock(game, dt, now) {
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  game.missMarks = game.missMarks.filter((m) => now < m.until);
  if (game.hintId && now > game.hintUntil) game.hintId = null;
  if (game.screen !== 'play') return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    failStage(game);
  }
}

export function starsFor(game) {
  const stage = stageOf(game);
  const timeFrac = game.timeLeft / stage.time;
  let stars = 1;
  if (timeFrac > 0.22 && game.misses <= 6) stars = 2;
  if (timeFrac > 0.42 && game.misses <= 3 && game.hintsUsed === 0) stars = 3;
  return stars;
}

function finishStage(game, now) {
  const stage = stageOf(game);
  const timeBonus = Math.round(game.timeLeft) * 5;
  const hintBonus = game.hintsLeft * 75;
  game.score += timeBonus + hintBonus;
  game.totalScore += game.score;
  game.stars[game.stageIndex] = Math.max(game.stars[game.stageIndex], starsFor(game));
  game.unlocked = Math.max(game.unlocked, Math.min(STAGES.length, game.stageIndex + 2));
  game.screen = 'clear';
  game.message = 'All ' + stage.diffs.length + ' found with ' + formatTime(game.timeLeft) + ' to spare.';
  game.messageUntil = now + 99;
  saveProgress(game);
}

function failStage(game) {
  if (game.screen !== 'play') return;
  game.screen = 'fail';
  game.message = 'Time up. ' + remainingCount(game) + ' differences were still hiding.';
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

const SAVE_KEY = 'twin-teahouse-progress-v1';

export function saveProgress(game) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        stars: game.stars, unlocked: game.unlocked, totalScore: game.totalScore,
      }));
    }
  } catch (err) { /* private mode: progress simply does not persist */ }
}

export function loadProgress(game) {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.stars)) game.stars = data.stars.slice(0, 4);
    if (data.unlocked) game.unlocked = Math.max(1, Math.min(4, data.unlocked));
    if (data.totalScore) game.totalScore = data.totalScore;
  } catch (err) { /* a corrupt save should never block play */ }
}
