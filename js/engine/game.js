// QuizMaster — game session: the rules of one game, independent of the screen.
// The screen calls answer()/timeout()/next() and reads timeLeft()/totalLeft() to draw clocks.

import { getMode } from '../modes/index.js';
import { selectQuestions, rampByDifficulty, prepareQuestion } from './questions.js';
import { scoreAnswer } from './scoring.js';
import { shuffle } from './rng.js';

/** Pick the questions for a game of `modeId` from the whole bank. */
export function buildQuestionList(modeId, pool, { category = null, difficulty = 'any', seen = new Set(), rand = Math.random } = {}) {
  const mode = getMode(modeId);
  const categories = mode.needsCategory && category ? [category] : null;
  const diff = mode.difficulty || (mode.needsCategory ? difficulty : 'any');

  if (mode.mix && mode.count) {
    // A fixed mix of easy / medium / hard, then shuffled and spread across categories.
    const total = mode.mix.reduce((a, b) => a + b, 0);
    const parts = ['easy', 'medium', 'hard'].map((d, i) =>
      selectQuestions(pool, { categories, difficulty: d, seen, rand, count: Math.round((mode.count * mode.mix[i]) / total) }));
    let list = parts.flat();
    if (list.length < mode.count) {
      const have = new Set(list.map((q) => q.id));
      list = list.concat(selectQuestions(pool.filter((q) => !have.has(q.id)), { categories, seen, rand }).slice(0, mode.count - list.length));
    }
    list = shuffle(list, rand);
    return mode.spread ? selectQuestions(list, { rand: () => 0.5, spread: true }).slice(0, mode.count) : list.slice(0, mode.count);
  }

  let list = selectQuestions(pool, { categories, difficulty: diff, seen, rand, spread: mode.spread });
  if (mode.needsCategory && mode.count && list.length < mode.count) {
    // Not enough questions at that difficulty: complete with the rest of the category.
    const have = new Set(list.map((q) => q.id));
    list = list.concat(selectQuestions(pool, { categories, seen, rand }).filter((q) => !have.has(q.id)));
  }
  if (mode.ramp) list = rampByDifficulty(list);
  return mode.count ? list.slice(0, mode.count) : list;
}

export class GameSession {
  constructor(modeId, questions, { rand = Math.random, clock = () => performance.now(), category = null, difficulty = 'any' } = {}) {
    this.mode = getMode(modeId);
    this.rand = rand;
    this.clock = clock;
    this.category = category;
    this.difficulty = difficulty;
    this.raw = questions;
    this.prepared = questions.map((q) => prepareQuestion(q, rand));
    this.index = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.correctCount = 0;
    this.answered = 0;
    this.lives = this.mode.lives ?? null;
    this.log = [];
    this.phase = 'question';
    this.startedAt = clock();
    this.qStartedAt = this.startedAt;
    this.usedMs = 0; // time spent in question phase (for Contrarreloj)
    this.penaltyMs = 0;
    this.ended = false;
  }

  get total() { return this.mode.count ?? this.prepared.length; }
  current() { return this.prepared[this.index] || null; }

  /** Seconds left for the current question, or null if this mode has no per-question clock. */
  timeLeft() {
    if (!this.mode.questionTime) return null;
    if (this.phase !== 'question') return this._frozenLeft ?? 0;
    return Math.max(0, this.mode.questionTime - (this.clock() - this.qStartedAt) / 1000);
  }

  /** Seconds left in the whole game (Contrarreloj), or null. */
  totalLeft() {
    if (!this.mode.totalTime) return null;
    const running = this.phase === 'question' ? this.clock() - this.qStartedAt : 0;
    return Math.max(0, this.mode.totalTime - (this.usedMs + running + this.penaltyMs) / 1000);
  }

  /** Player picked answer `i` (0-3). Returns the result, or null if not accepted now. */
  answer(i, { timedOut = false } = {}) {
    if (this.phase !== 'question' || this.ended) return null;
    const q = this.current();
    if (!q) return null;
    const now = this.clock();
    const spent = now - this.qStartedAt;
    this.usedMs += spent;
    const timeLeft = this.mode.questionTime ? Math.max(0, this.mode.questionTime - spent / 1000) : null;
    this._frozenLeft = timeLeft;

    const correct = !timedOut && i === q.correctIndex;
    this.answered += 1;
    if (correct) {
      this.streak += 1;
      this.correctCount += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
    } else {
      this.streak = 0;
      if (this.lives !== null) this.lives = Math.max(0, this.lives - 1);
      if (this.mode.totalTime && this.mode.wrongPenalty) this.penaltyMs += this.mode.wrongPenalty * 1000;
    }

    const s = scoreAnswer({
      correct,
      difficulty: q.difficulty,
      timeLeft: timeLeft ?? 0,
      timeLimit: this.mode.questionTime,
      streak: this.streak,
      modeMultiplier: this.mode.scoreMult,
    });
    this.score += s.points;

    const entry = {
      id: q.id, category: q.category, difficulty: q.difficulty,
      picked: timedOut ? -1 : i, correctIndex: q.correctIndex, correct, timedOut,
      points: s.points, ms: Math.round(spent),
      question: q.question, answers: q.answers, explanation: q.explanation,
    };
    this.log.push(entry);
    this.phase = 'feedback';
    return { ...entry, streak: this.streak, score: this.score, lives: this.lives, speed: s.speed, mult: s.mult };
  }

  timeout() { return this.answer(-1, { timedOut: true }); }

  /** Should the game stop now? */
  isOver() {
    if (this.ended) return true;
    if (this.lives !== null && this.lives <= 0) return true;
    if (this.mode.totalTime && this.totalLeft() <= 0) return true;
    if (this.mode.count && this.answered >= this.mode.count) return true;
    if (this.index >= this.prepared.length - 1 && this.phase === 'feedback') return true;
    if (!this.current()) return true;
    return false;
  }

  /** Move to the next question. Returns false when the game is over. */
  next() {
    if (this.isOver()) { this.end(); return false; }
    this.index += 1;
    this.phase = 'question';
    this._frozenLeft = null;
    this.qStartedAt = this.clock();
    return true;
  }

  /** Stop the game (time ran out, player quit, or no questions left). */
  end({ abandoned = false } = {}) {
    if (this.phase === 'question' && !this.ended) this.usedMs += this.clock() - this.qStartedAt;
    this.ended = true;
    this.abandoned = abandoned;
    this.phase = 'over';
  }

  summary() {
    const byCategory = {};
    for (const e of this.log) {
      byCategory[e.category] ??= { answered: 0, correct: 0 };
      byCategory[e.category].answered += 1;
      if (e.correct) byCategory[e.category].correct += 1;
    }
    const answeredMs = this.log.reduce((a, e) => a + e.ms, 0);
    return {
      mode: this.mode.id,
      category: this.category,
      difficulty: this.difficulty,
      score: this.score,
      correct: this.correctCount,
      answered: this.answered,
      total: this.mode.count ?? this.answered,
      bestStreak: this.bestStreak,
      livesLeft: this.lives,
      perfect: this.mode.count ? this.correctCount === this.mode.count : false,
      completed: !this.abandoned,
      abandoned: !!this.abandoned,
      durationMs: Math.round(this.clock() - this.startedAt),
      avgMs: this.answered ? Math.round(answeredMs / this.answered) : 0,
      byCategory,
      log: this.log,
    };
  }
}
