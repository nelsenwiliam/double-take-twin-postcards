// logic.js — the pure rules of Double Take, with no DOM and no canvas.
// A round wraps one scene: which differences are found, the score, the
// combo streak, wrong guesses and hints. main.js renders it and feeds it
// clicks; tests/logic.test.mjs exercises it directly under Node.

export const POINTS_PER_FIND = 100;
export const COMBO_STEP = 25;
export const COMBO_WINDOW_MS = 7000;
export const WRONG_PENALTY = 25;
export const WRONG_TIME_PENALTY_S = 5;
export const HINT_COST = 150;
export const MAX_HINTS = 3;

export function createRound(scene, nowMs = 0) {
  return {
    scene,
    foundIds: new Set(),
    score: 0,
    strikes: 0,
    hintsUsed: 0,
    combo: 0,
    bestCombo: 0,
    lastFindMs: -Infinity,
    startedMs: nowMs,
    finished: false,
  };
}

export function remainingCount(round) {
  return round.scene.differences.length - round.foundIds.size;
}

export function isComplete(round) {
  return remainingCount(round) === 0;
}

/**
 * The difference a click at (x, y) in panel coordinates belongs to: the
 * nearest centre whose radius contains the point, or null. Nearest-wins
 * keeps overlapping circles (a pennant near a sail) fair.
 */
export function differenceAt(scene, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of scene.differences) {
    const distance = Math.hypot(x - diff.x, y - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Register a guess. Returns one of:
 *   { type: 'found', diff, points, combo, remaining }
 *   { type: 'already', diff }   — clicked a difference already circled
 *   { type: 'wrong', strikes }  — nothing there; score and time suffer
 */
export function markAt(round, x, y, nowMs = 0) {
  const diff = differenceAt(round.scene, x, y);
  if (!diff) {
    round.strikes += 1;
    round.combo = 0;
    round.score = Math.max(0, round.score - WRONG_PENALTY);
    return { type: 'wrong', strikes: round.strikes };
  }
  if (round.foundIds.has(diff.id)) {
    return { type: 'already', diff };
  }
  round.foundIds.add(diff.id);
  round.combo = nowMs - round.lastFindMs <= COMBO_WINDOW_MS ? round.combo + 1 : 1;
  round.bestCombo = Math.max(round.bestCombo, round.combo);
  round.lastFindMs = nowMs;
  const points = POINTS_PER_FIND + COMBO_STEP * (round.combo - 1);
  round.score += points;
  if (isComplete(round)) round.finished = true;
  return { type: 'found', diff, points, combo: round.combo, remaining: remainingCount(round) };
}

/**
 * Spend a hint: returns the unfound difference to pulse, or null when hints
 * are exhausted or nothing remains. The caller shows a shrinking ring on it
 * but does not mark it found — the player still has to click it.
 */
export function useHint(round) {
  if (round.hintsUsed >= MAX_HINTS || isComplete(round)) return null;
  const target = round.scene.differences.find((diff) => !round.foundIds.has(diff.id));
  if (!target) return null;
  round.hintsUsed += 1;
  round.score = Math.max(0, round.score - HINT_COST);
  return target;
}

export function hintsLeft(round) {
  return MAX_HINTS - round.hintsUsed;
}

/** Time bonus banked when a round is completed with seconds to spare. */
export function completionBonus(secondsLeft) {
  return Math.max(0, Math.floor(secondsLeft)) * 5;
}

/** 1–3 stars for a finished round, from time left, strikes and hints. */
export function starRating(round, secondsLeft) {
  const timeFraction = secondsLeft / round.scene.timeLimit;
  let stars = 1;
  if (timeFraction > 0.25 && round.strikes <= 4) stars = 2;
  if (timeFraction > 0.45 && round.strikes <= 2 && round.hintsUsed === 0) stars = 3;
  return stars;
}
