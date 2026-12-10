// Weekly events: rotation, goals, rewards and the exclusive frame.
import './setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentEvent, trackEvent, eventProgress, EVENT_BONUS_COINS } from '../js/progression/events.js';
import { CATEGORY_IDS } from '../js/engine/questions.js';

const fresh = () => ({ events: null, progress: { coins: 0, owned: { frames: [] } } });
const game = (cat, correct, streak) => ({ mode: 'category', category: cat, bestStreak: streak, byCategory: { [cat]: { answered: 10, correct } } });

test('the event changes every Monday and is the same all week', () => {
  const mon = currentEvent(new Date(2026, 11, 7, 9));
  const sun = currentEvent(new Date(2026, 11, 13, 23));
  const next = currentEvent(new Date(2026, 11, 14, 1));
  assert.equal(mon.key, '2026-12-07');
  assert.equal(sun.key, mon.key);
  assert.equal(sun.category, mon.category);
  assert.notEqual(next.category, mon.category);
  assert.ok(CATEGORY_IDS.includes(mon.category));
});

test('goals pay coins once and all three unlock the frame', () => {
  const now = new Date(2026, 11, 9);
  const cat = currentEvent(now).category;
  const st = fresh();
  let res;
  for (let i = 0; i < 4; i++) res = trackEvent(st, game(cat, 7, 3), now);
  assert.deepEqual(res.goals, []); // 4 games, 28 correct, streak 3
  res = trackEvent(st, game(cat, 2, 8), now);
  assert.deepEqual(res.goals.sort(), ['correct', 'games', 'streak']);
  assert.equal(res.frame, `event-${cat}`);
  assert.ok(st.progress.owned.frames.includes(`event-${cat}`));
  assert.equal(st.progress.coins, 100 + 100 + 150 + EVENT_BONUS_COINS);
  res = trackEvent(st, game(cat, 10, 10), now);
  assert.equal(res.coins, 0);
});

test('other categories do not count and a new week starts fresh', () => {
  const now = new Date(2026, 11, 9);
  const cat = currentEvent(now).category;
  const other = CATEGORY_IDS.find((c) => c !== cat);
  const st = fresh();
  trackEvent(st, game(other, 10, 10), now);
  assert.equal(st.events.games, 0);
  assert.equal(st.events.correct, 0);
  trackEvent(st, game(cat, 5, 2), now);
  assert.equal(eventProgress(st, new Date(2026, 11, 16)).games, 0);
});
