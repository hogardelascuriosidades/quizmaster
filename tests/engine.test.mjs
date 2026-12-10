// Game engine: scoring, timer, lives, every mode's start and finish.
import './setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { scoreAnswer, streakMultiplier } from '../js/engine/scoring.js';
import { GameSession, buildQuestionList } from '../js/engine/game.js';
import { prepareQuestion, selectQuestions } from '../js/engine/questions.js';
import { MODES, MODE_ORDER } from '../js/modes/index.js';
import { seeded, hashString } from '../js/engine/rng.js';

const dir = new URL('../data/questions/es/', import.meta.url);
const pool = readdirSync(dir).flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).questions);

function fakeClock() {
  let t = 0;
  const clock = () => t;
  clock.advance = (ms) => { t += ms; };
  return clock;
}

test('scoring: base, speed and streak', () => {
  assert.deepEqual(scoreAnswer({ correct: false, difficulty: 'hard', timeLeft: 15, timeLimit: 15, streak: 0 }).points, 0);
  assert.equal(scoreAnswer({ correct: true, difficulty: 'easy', timeLeft: 0, timeLimit: 15, streak: 1 }).points, 100);
  assert.equal(scoreAnswer({ correct: true, difficulty: 'medium', timeLeft: 15, timeLimit: 15, streak: 1 }).points, 250);
  assert.equal(scoreAnswer({ correct: true, difficulty: 'hard', timeLeft: 7.5, timeLimit: 15, streak: 1 }).points, 250);
  assert.equal(streakMultiplier(1), 1);
  assert.equal(streakMultiplier(2), 1.1);
  assert.equal(streakMultiplier(6), 1.5);
  assert.equal(streakMultiplier(30), 1.5);
  assert.equal(scoreAnswer({ correct: true, difficulty: 'easy', timeLeft: 0, timeLimit: 15, streak: 3 }).points, 120);
  assert.equal(scoreAnswer({ correct: true, difficulty: 'easy', timeLeft: 0, timeLimit: null, streak: 1, modeMultiplier: 1.5 }).points, 150);
});

test('answers are shuffled but the correct one is tracked', () => {
  const q = pool[0];
  for (let i = 0; i < 20; i++) {
    const p = prepareQuestion(q);
    assert.equal(p.answers[p.correctIndex], q.answers[q.correct]);
    assert.deepEqual([...p.answers].sort(), [...q.answers].sort());
  }
});

test('selection prefers questions not seen recently', () => {
  const geo = pool.filter((q) => q.category === 'geography');
  const seen = new Set(geo.slice(0, 40).map((q) => q.id));
  const got = selectQuestions(pool, { categories: ['geography'], seen, count: 10 });
  assert.equal(got.filter((q) => seen.has(q.id)).length, 0);
});

for (const id of MODE_ORDER) {
  test(`mode ${id}: builds a game that starts and finishes`, () => {
    const mode = MODES[id];
    const list = buildQuestionList(id, pool, { category: 'science', difficulty: 'any' });
    if (mode.count) assert.equal(list.length, mode.count, `${id} question count`);
    else assert.ok(list.length >= 50);
    assert.equal(new Set(list.map((q) => q.id)).size, list.length, 'no repeated questions in a game');
    if (mode.difficulty) assert.ok(list.every((q) => q.difficulty === mode.difficulty));
    if (mode.needsCategory) assert.ok(list.every((q) => q.category === 'science'));

    const clock = fakeClock();
    const s = new GameSession(id, list, { clock });
    let guard = 0;
    while (!s.ended && guard++ < 500) {
      clock.advance(2000);
      const q = s.current();
      const pickRight = guard % 3 !== 0;
      const r = s.answer(pickRight ? q.correctIndex : (q.correctIndex + 1) % 4);
      assert.ok(r, 'answer accepted');
      assert.equal(r.correct, pickRight);
      assert.equal(s.answer(0), null, 'second answer to the same question is ignored');
      s.next();
    }
    assert.ok(s.ended, `${id} ended`);
    const sum = s.summary();
    assert.equal(sum.mode, id);
    assert.equal(sum.answered, s.log.length);
    assert.equal(sum.correct, s.log.filter((e) => e.correct).length);
    assert.equal(sum.score, s.log.reduce((a, e) => a + e.points, 0));
    if (mode.count) assert.equal(sum.answered, mode.count);
    if (mode.lives) assert.equal(sum.livesLeft, 0);
    if (mode.totalTime) assert.ok(s.totalLeft() <= 0);
  });
}

test('per-question timer runs out and counts as a wrong answer', () => {
  const clock = fakeClock();
  const list = buildQuestionList('classic', pool);
  const s = new GameSession('classic', list, { clock });
  assert.equal(s.timeLeft(), 15);
  clock.advance(10_000);
  assert.equal(Math.round(s.timeLeft()), 5);
  clock.advance(6_000);
  assert.equal(s.timeLeft(), 0);
  const r = s.timeout();
  assert.equal(r.correct, false);
  assert.equal(r.timedOut, true);
  assert.equal(r.points, 0);
  assert.equal(s.streak, 0);
});

test('time attack: clock pauses between questions and wrong answers cost 3 s', () => {
  const clock = fakeClock();
  const list = buildQuestionList('timeattack', pool);
  const s = new GameSession('timeattack', list, { clock });
  clock.advance(5_000);
  s.answer((s.current().correctIndex + 1) % 4); // wrong
  assert.equal(Math.round(s.totalLeft()), 60 - 5 - 3);
  clock.advance(10_000); // feedback time does not count
  assert.equal(Math.round(s.totalLeft()), 52);
  s.next();
  clock.advance(52_000);
  assert.equal(s.totalLeft(), 0);
  assert.ok(s.isOver());
});

test('survival: three mistakes end the game', () => {
  const clock = fakeClock();
  const s = new GameSession('survival', buildQuestionList('survival', pool), { clock });
  for (let i = 0; i < 3; i++) {
    const q = s.current();
    s.answer((q.correctIndex + 1) % 4);
    if (i < 2) { assert.equal(s.isOver(), false); s.next(); }
  }
  assert.equal(s.lives, 0);
  assert.equal(s.next(), false);
  assert.ok(s.ended);
});

test('survival gets harder: easy questions come first', () => {
  const list = buildQuestionList('survival', pool);
  const rank = { easy: 0, medium: 1, hard: 2 };
  for (let i = 1; i < list.length; i++) assert.ok(rank[list[i].difficulty] >= rank[list[i - 1].difficulty]);
});

test('daily challenge is identical for the same day and different on another day', () => {
  const a = buildQuestionList('daily', pool, { rand: seeded(hashString('daily:2026-12-10')) }).map((q) => q.id);
  const b = buildQuestionList('daily', pool, { rand: seeded(hashString('daily:2026-12-10')) }).map((q) => q.id);
  const c = buildQuestionList('daily', pool, { rand: seeded(hashString('daily:2026-12-11')) }).map((q) => q.id);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  const cats = new Set(buildQuestionList('daily', pool, { rand: seeded(1) }).map((q) => q.category));
  assert.ok(cats.size >= 5, 'daily mixes categories');
});

test('category mode with a difficulty only uses that category and difficulty', () => {
  const list = buildQuestionList('category', pool, { category: 'history', difficulty: 'hard' });
  assert.equal(list.length, 10);
  assert.ok(list.every((q) => q.category === 'history' && q.difficulty === 'hard'));
});

test('abandoned game is marked as such', () => {
  const s = new GameSession('classic', buildQuestionList('classic', pool), { clock: fakeClock() });
  s.answer(s.current().correctIndex);
  s.end({ abandoned: true });
  assert.equal(s.summary().abandoned, true);
  assert.equal(s.summary().completed, false);
});
