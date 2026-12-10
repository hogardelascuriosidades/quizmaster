// QuizMaster — story mode: one world per category, four levels and a boss in each.
// Worlds open one after another (beat a boss to open the next world); levels open in order.

import { CATEGORY_IDS } from '../engine/questions.js';

export const LEVELS = [
  { diff: 'easy', coins: 30 },
  { diff: 'easy', coins: 30 },
  { diff: 'medium', coins: 40 },
  { diff: 'hard', coins: 50 },
  { boss: true, coins: 150 }, // the boss: 8 questions, 3 lives, 12 seconds
];
export const LEVEL_COUNT = 6;    // questions in a normal level
export const PASS_CORRECT = 4;   // right answers needed to pass a normal level
export const WORLDS = CATEGORY_IDS;

export function storyStars(st, cat) {
  return st.story?.[cat] || [0, 0, 0, 0, 0];
}

export function worldUnlocked(st, i) {
  return i === 0 || storyStars(st, WORLDS[i - 1])[4] > 0;
}

export function levelUnlocked(st, cat, lv) {
  const i = WORLDS.indexOf(cat);
  if (i < 0 || !worldUnlocked(st, i)) return false;
  return lv === 0 || storyStars(st, cat)[lv - 1] > 0;
}

export const totalStars = (st) => WORLDS.reduce((a, c) => a + storyStars(st, c).reduce((x, y) => x + y, 0), 0);
export const MAX_STARS = WORLDS.length * LEVELS.length * 3;

/** Stars for a finished level (0 = not passed). */
export function starsFor(summary, boss) {
  if (summary.abandoned) return 0;
  if (boss) return summary.livesLeft > 0 ? summary.livesLeft : 0;
  const c = summary.correct;
  return c >= LEVEL_COUNT ? 3 : c >= PASS_CORRECT + 1 ? 2 : c >= PASS_CORRECT ? 1 : 0;
}

/** Save a story result. Mutates st. Returns { stars, best, first, coins, nextWorld }. */
export function recordStory(st, cat, lv, summary) {
  const boss = !!LEVELS[lv]?.boss;
  const stars = starsFor(summary, boss);
  const list = (st.story ||= {})[cat] ||= [0, 0, 0, 0, 0];
  const first = stars > 0 && list[lv] === 0;
  const res = { stars, best: Math.max(list[lv], stars), first, coins: 0, nextWorld: null };
  if (stars > list[lv]) list[lv] = stars;
  if (first) {
    res.coins = LEVELS[lv].coins;
    st.progress.coins += res.coins;
    const i = WORLDS.indexOf(cat);
    if (boss && i < WORLDS.length - 1) res.nextWorld = WORLDS[i + 1];
  }
  return res;
}
