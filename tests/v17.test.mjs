// v1.7: daily missions, story mode, mistakes review and the backup code.
import './setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missionsFor, trackMissions } from '../js/progression/missions.js';
import { recordStory, levelUnlocked, worldUnlocked, starsFor, WORLDS } from '../js/progression/story.js';
import { makeCode, readCode } from '../js/progression/backup.js';
import { recordGame } from '../js/progression/record.js';
import { load, getState, resetAll, defaultState } from '../js/storage.js';

const summary = (o = {}) => ({
  mode: 'classic', category: null, score: 900, correct: 6, answered: 10, bestStreak: 3, livesLeft: null,
  perfect: false, abandoned: false, durationMs: 60000, avgMs: 5000, byCategory: { history: { answered: 10, correct: 6 } },
  powerups: {}, log: [], ...o,
});

test('three different missions a day, the same for everyone on that date', () => {
  const a = missionsFor('2026-12-10');
  assert.equal(a.length, 3);
  assert.equal(new Set(a.map((m) => m.kind)).size, 3);
  assert.deepEqual(missionsFor('2026-12-10'), a);
  const days = ['2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'].map((d) => missionsFor(d).map((m) => m.kind).join());
  assert.ok(days.some((d) => d !== a.map((m) => m.kind).join()));
});

test('missions pay once, and all three give a power-up', () => {
  const day = '2026-12-10';
  const st = { missions: null, progress: { coins: 0, xp: 0, items: { fifty: 0, time: 0, skip: 0 } } };
  const big = summary({ mode: 'timeattack', score: 5000, correct: 30, answered: 30, bestStreak: 30,
    byCategory: Object.fromEntries(WORLDS.map((c) => [c, { answered: 30, correct: 30 }])) });
  // Enough games of every kind to finish any mission.
  let total = { coins: 0, items: 0 };
  for (const mode of ['timeattack', 'review', 'story', 'classic']) {
    const r = trackMissions(st, { ...big, mode }, day);
    total.coins += r.coins;
    if (r.bonusItem) total.items += 1;
  }
  const list = missionsFor(day);
  assert.ok(list.every((m) => st.missions.done[m.id]), JSON.stringify(st.missions));
  assert.equal(total.coins, list.reduce((a, m) => a + m.coins, 0));
  assert.equal(total.items, 1);
  assert.equal(trackMissions(st, big, day).coins, 0);
});

test('story: stars, unlocking levels and worlds, first-clear coins only once', () => {
  const st = { story: {}, progress: { coins: 0 } };
  const [w1, w2] = WORLDS;
  assert.ok(levelUnlocked(st, w1, 0));
  assert.ok(!levelUnlocked(st, w1, 1));
  assert.ok(!worldUnlocked(st, 1));
  assert.equal(starsFor({ correct: 3 }, false), 0);
  assert.equal(starsFor({ correct: 4 }, false), 1);
  assert.equal(starsFor({ correct: 6 }, false), 3);
  assert.equal(starsFor({ livesLeft: 2 }, true), 2);
  assert.equal(starsFor({ livesLeft: 0 }, true), 0);
  let r = recordStory(st, w1, 0, { correct: 4 });
  assert.equal(r.stars, 1); assert.ok(r.first); assert.equal(st.progress.coins, 30);
  r = recordStory(st, w1, 0, { correct: 6 });
  assert.equal(r.stars, 3); assert.ok(!r.first); assert.equal(st.progress.coins, 30);
  assert.ok(levelUnlocked(st, w1, 1));
  for (let lv = 1; lv < 4; lv++) recordStory(st, w1, lv, { correct: 5 });
  r = recordStory(st, w1, 4, { livesLeft: 1 });
  assert.equal(r.nextWorld, w2);
  assert.ok(worldUnlocked(st, 1));
  assert.ok(levelUnlocked(st, w2, 0));
});

test('wrong answers go to the review list and right answers leave it', () => {
  load(); resetAll();
  const log = (id, correct) => ({ id, category: 'history', correct });
  recordGame(summary({ log: [log('his-001', false), log('his-002', false), log('his-003', true)] }));
  assert.deepEqual(getState().mistakes, ['his-001', 'his-002']);
  recordGame(summary({ mode: 'review', log: [log('his-001', true), log('his-002', false)] }));
  assert.deepEqual(getState().mistakes, ['his-002']);
  assert.equal(Object.values(getState().history)[0].games, 2);
  assert.equal(getState().recent.length, 2);
});

test('a backup code restores exactly the same progress', async () => {
  const st = defaultState();
  st.profile.name = 'Joan';
  st.progress.coins = 1234;
  st.story = { geography: [3, 2, 0, 0, 0] };
  const code = await makeCode(st);
  assert.match(code, /^QM[01]\.[A-Za-z0-9_-]+$/);
  const back = await readCode(`  ${code}\n`);
  assert.deepEqual(back, JSON.parse(JSON.stringify(st)));
  await assert.rejects(readCode('hola'));
  await assert.rejects(readCode(`${code.slice(0, 20)}xx`));
});
