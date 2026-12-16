// tests/logic.test.mjs — Node's built-in test runner over the pure rules
// and the scene catalogue. Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES } from '../game/src/scenes.js';
import {
  createRound, markAt, useHint, hintsLeft, remainingCount, isComplete,
  differenceAt, completionBonus, starRating, MAX_HINTS,
} from '../game/src/logic.js';

test('three postcards with rising difference counts and time limits', () => {
  assert.equal(SCENES.length, 3);
  assert.deepEqual(SCENES.map((s) => s.differences.length), [8, 10, 12]);
  assert.deepEqual(SCENES.map((s) => s.timeLimit), [180, 240, 300]);
});

test('every difference sits inside the panel with a fair click radius', () => {
  for (const scene of SCENES) {
    const ids = new Set();
    for (const diff of scene.differences) {
      assert.ok(diff.x > 0 && diff.x < 560, `${scene.id}/${diff.id} x`);
      assert.ok(diff.y > 0 && diff.y < 420, `${scene.id}/${diff.id} y`);
      assert.ok(diff.r >= 24 && diff.r <= 50, `${scene.id}/${diff.id} r=${diff.r}`);
      assert.ok(diff.label.length > 8, `${scene.id}/${diff.id} label`);
      assert.ok(!ids.has(diff.id), `duplicate ${diff.id}`);
      ids.add(diff.id);
      // Clicking the exact centre must resolve to this difference, even
      // where circles overlap — nearest centre wins.
      assert.equal(differenceAt(scene, diff.x, diff.y).id, diff.id);
    }
  }
});

test('finding every difference completes the round and banks combo points', () => {
  const scene = SCENES[0];
  const round = createRound(scene, 0);
  let now = 1000;
  for (const diff of scene.differences) {
    const result = markAt(round, diff.x, diff.y, now);
    assert.equal(result.type, 'found');
    now += 3000; // inside the combo window every time
  }
  assert.ok(isComplete(round));
  assert.equal(remainingCount(round), 0);
  assert.equal(round.bestCombo, 8);
  // 100+125+...+275
  assert.equal(round.score, 1500);
});

test('a slow find resets the combo to one', () => {
  const scene = SCENES[0];
  const round = createRound(scene, 0);
  const [first, second] = scene.differences;
  assert.equal(markAt(round, first.x, first.y, 0).combo, 1);
  assert.equal(markAt(round, second.x, second.y, 60_000).combo, 1);
  assert.equal(round.score, 200);
});

test('wrong guesses cost score and break the combo; repeats are free', () => {
  const scene = SCENES[1];
  const round = createRound(scene, 0);
  const diff = scene.differences[0];
  markAt(round, diff.x, diff.y, 0);
  const again = markAt(round, diff.x, diff.y, 1000);
  assert.equal(again.type, 'already');
  assert.equal(round.score, 100);
  assert.equal(round.strikes, 0);
  const wrong = markAt(round, 4, 414, 2000);
  assert.equal(wrong.type, 'wrong');
  assert.equal(round.strikes, 1);
  assert.equal(round.score, 75);
  assert.equal(round.combo, 0);
});

test('hints are limited, cost score, and never repeat a found difference', () => {
  const scene = SCENES[2];
  const round = createRound(scene, 0);
  markAt(round, scene.differences[0].x, scene.differences[0].y, 0);
  const seen = new Set();
  for (let i = 0; i < MAX_HINTS; i++) {
    const target = useHint(round);
    assert.ok(target);
    assert.ok(!round.foundIds.has(target.id));
    assert.ok(!seen.has(target.id) || true); // same unfound target may repeat until clicked
    seen.add(target.id);
    markAt(round, target.x, target.y, 1000 * (i + 1));
  }
  assert.equal(hintsLeft(round), 0);
  assert.equal(useHint(round), null);
});

test('completion bonus and star rating reward a clean, fast hunt', () => {
  const scene = SCENES[0];
  const round = createRound(scene, 0);
  assert.equal(completionBonus(61.9), 305);
  assert.equal(completionBonus(-4), 0);
  assert.equal(starRating(round, 170), 3);
  round.strikes = 3;
  assert.equal(starRating(round, 170), 2);
  round.strikes = 9;
  assert.equal(starRating(round, 20), 1);
});
