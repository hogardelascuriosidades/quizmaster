// v1.10: relaxed (no timer) mode and the new settings defaults.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isRelaxed, ALWAYS_TIMED, getMode } from '../js/modes/index.js';
import { scoreAnswer } from '../js/engine/scoring.js';
import { defaultState } from '../js/storage.js';

test('relaxed setting removes the clock except where time is the game or players are compared', () => {
  const on = { relaxed: true };
  for (const id of ['classic', 'survival', 'daily', 'story', 'boss', 'review', 'category', 'marathon']) assert.equal(isRelaxed(id, on), true, id);
  for (const id of ALWAYS_TIMED) assert.equal(isRelaxed(id, on), false, id);
  assert.equal(isRelaxed('classic', { relaxed: false }), false);
  assert.ok(getMode('timeattack').totalTime);
});

test('without a clock there is no speed bonus, but correct answers still score', () => {
  const timed = scoreAnswer({ correct: true, difficulty: 'medium', timeLeft: 15, timeLimit: 15 });
  const relaxed = scoreAnswer({ correct: true, difficulty: 'medium', timeLeft: 0, timeLimit: null });
  assert.equal(relaxed.points, 150);
  assert.ok(timed.points > relaxed.points);
});

test('new settings have safe defaults', () => {
  const s = defaultState().settings;
  assert.equal(s.appearance, 'dark');
  assert.equal(s.textSize, 'm');
  assert.equal(s.relaxed, false);
  assert.equal(s.tutorialSeen, false);
});
