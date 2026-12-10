// Progression: levels, rewards, anti-farming, daily streak, achievements, leaderboard.
import './setup.mjs';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { levelInfo, xpForLevel, xpToNext } from '../js/progression/levels.js';
import { computeRewards, fatigueMultiplier, DAILY_BONUS } from '../js/progression/rewards.js';
import { recordGame } from '../js/progression/record.js';
import { resetAll, getState, load, today, dayDiff } from '../js/storage.js';
import { categoryMedal } from '../js/progression/achievements.js';

function summary(over = {}) {
  const log = over.log || Array.from({ length: 10 }, (_, i) => ({ id: `geo-${i}`, category: 'geography', difficulty: 'medium', correct: i < 8, ms: 3000 }));
  const correct = log.filter((e) => e.correct).length;
  return { mode: 'classic', category: null, score: 2000, correct, answered: log.length, total: 10, bestStreak: 5, perfect: correct === 10, abandoned: false, completed: true, durationMs: 60000, avgMs: 3000, byCategory: { geography: { answered: log.length, correct } }, log, ...over };
}

beforeEach(() => { localStorage.clear(); resetAll(); });

test('levels grow gently and are consistent', () => {
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(99).level, 1);
  assert.equal(levelInfo(100).level, 2);
  assert.equal(xpForLevel(3), xpToNext(1) + xpToNext(2));
  for (let l = 1; l < 50; l++) assert.equal(levelInfo(xpForLevel(l)).level, l);
});

test('rewards come only from correct answers', () => {
  const allWrong = summary({ log: Array.from({ length: 10 }, (_, i) => ({ id: `x${i}`, category: 'math', difficulty: 'hard', correct: false, ms: 500 })) });
  const r = computeRewards(allWrong);
  assert.equal(r.xp, 0);
  assert.equal(r.coins, 0);
});

test('abandoned games earn nothing', () => {
  assert.deepEqual(computeRewards(summary({ abandoned: true })).xp, 0);
});

test('rewards shrink after many games in one day', () => {
  assert.equal(fatigueMultiplier(0), 1);
  assert.equal(fatigueMultiplier(20), 0.5);
  assert.equal(fatigueMultiplier(40), 0.2);
  const a = computeRewards(summary(), { gamesRewardedToday: 0 });
  const b = computeRewards(summary(), { gamesRewardedToday: 25 });
  assert.ok(b.xp < a.xp && b.coins < a.coins);
});

test('recording a game updates statistics, XP, coins and the leaderboard', () => {
  const out = recordGame(summary(), { now: new Date(2026, 11, 10, 12) });
  const st = getState();
  assert.equal(st.stats.games, 1);
  assert.equal(st.stats.correct, 8);
  assert.equal(st.stats.answered, 10);
  assert.equal(st.stats.byCategory.geography.correct, 8);
  assert.equal(st.stats.byMode.classic.best, 2000);
  assert.ok(st.progress.xp > 0 && st.progress.coins > 0);
  assert.equal(st.leaderboard.classic.length, 1);
  assert.equal(out.rank, 1);
  assert.ok(out.achievements.some((a) => a.id === 'first_game'));
  assert.equal(out.newRecord, false, 'first game is not a "new record"');
  const again = recordGame(summary({ score: 2500 }), { now: new Date(2026, 11, 10, 13) });
  assert.equal(again.newRecord, true);
  assert.equal(again.rank, 1);
});

test('progress survives a reload', () => {
  recordGame(summary(), { now: new Date(2026, 11, 10, 12) });
  const xp = getState().progress.xp;
  load();
  assert.equal(getState().progress.xp, xp);
  assert.equal(getState().stats.games, 1);
});

test('abandoned games do not count but mark questions as seen', () => {
  recordGame(summary({ abandoned: true }), { now: new Date(2026, 11, 10, 12) });
  const st = getState();
  assert.equal(st.stats.games, 0);
  assert.equal(st.progress.xp, 0);
  assert.ok(st.seen.geography.length > 0);
});

test('daily streak: consecutive days grow it, a gap resets it', () => {
  recordGame(summary(), { now: new Date(2026, 11, 8, 20) });
  recordGame(summary(), { now: new Date(2026, 11, 9, 9) });
  recordGame(summary(), { now: new Date(2026, 11, 9, 10) });
  assert.equal(getState().daily.streak, 2);
  recordGame(summary(), { now: new Date(2026, 11, 12, 10) });
  assert.equal(getState().daily.streak, 1);
  assert.equal(getState().daily.bestStreak, 2);
});

test('daily challenge bonus is paid once per day', () => {
  const first = recordGame(summary({ mode: 'daily' }), { now: new Date(2026, 11, 10, 9) });
  const second = recordGame(summary({ mode: 'daily' }), { now: new Date(2026, 11, 10, 18) });
  assert.equal(first.dailyFirst, true);
  assert.equal(second.dailyFirst, false);
  assert.ok(first.rewards.coins >= DAILY_BONUS.coins);
  assert.ok(second.rewards.coins < DAILY_BONUS.coins);
  const next = recordGame(summary({ mode: 'daily' }), { now: new Date(2026, 11, 11, 9) });
  assert.equal(next.dailyFirst, true);
  assert.equal(getState().daily.dailyChallengeStreak, 2);
});

test('achievements are awarded once', () => {
  const a = recordGame(summary(), { now: new Date(2026, 11, 10, 9) });
  const b = recordGame(summary(), { now: new Date(2026, 11, 10, 10) });
  assert.ok(a.achievements.some((x) => x.id === 'first_game'));
  assert.ok(!b.achievements.some((x) => x.id === 'first_game'));
});

test('category medals follow correct answers', () => {
  const st = getState();
  st.stats.byCategory.music = { answered: 100, correct: 65, games: 10 };
  assert.equal(categoryMedal(st, 'music').tier, 'silver');
  assert.equal(categoryMedal(st, 'history').tier, 'none');
});

test('local dates', () => {
  assert.equal(today(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(dayDiff('2026-02-28', '2026-03-01'), 1);
  assert.equal(dayDiff('2026-12-31', '2027-01-01'), 1);
});
