// QuizMaster — daily missions: three small goals that change every day (the same for everyone on that date).
// Each finished mission pays coins and XP; finishing all three gives a free power-up.

import { CATEGORY_IDS } from '../engine/questions.js';
import { seeded, hashString, shuffle } from '../engine/rng.js';

// kind: what is counted. target: how much. needs cat: the mission names a category.
export const MISSION_KINDS = [
  { kind: 'games', target: 3, coins: 40, xp: 30 },
  { kind: 'correct', target: 25, coins: 50, xp: 40 },
  { kind: 'catCorrect', target: 5, coins: 50, xp: 40, cat: true },
  { kind: 'streak', target: 5, coins: 60, xp: 40 },
  { kind: 'score', target: 1200, coins: 60, xp: 50 },
  { kind: 'perfect', target: 1, coins: 80, xp: 60 },
  { kind: 'timeattack', target: 1, coins: 40, xp: 30 },
  { kind: 'review', target: 1, coins: 40, xp: 30 },
  { kind: 'story', target: 1, coins: 50, xp: 40 },
];
export const MISSION_BONUS_ITEMS = ['fifty', 'time', 'skip'];

/** The three missions of a day, picked from the list with a seed made from the date. */
export function missionsFor(day) {
  const rand = seeded(hashString(`missions:${day}`));
  const picked = shuffle(MISSION_KINDS, rand).slice(0, 3);
  return picked.map((m, i) => ({
    id: `${m.kind}${m.cat ? `-${i}` : ''}`,
    ...m,
    cat: m.cat ? CATEGORY_IDS[Math.floor(rand() * CATEGORY_IDS.length)] : null,
  }));
}

/** Saved progress for today (fresh if the day changed). */
export function missionProgress(st, day) {
  const p = st.missions;
  if (p && p.day === day) return p;
  return { day, values: {}, done: {}, bonus: false };
}

function gain(m, summary) {
  switch (m.kind) {
    case 'games': return 1;
    case 'correct': return summary.correct;
    case 'catCorrect': return summary.byCategory?.[m.cat]?.correct || 0;
    case 'streak': return summary.bestStreak; // best value, not a sum
    case 'score': return summary.score;       // best value, not a sum
    case 'perfect': return summary.answered >= 5 && summary.correct === summary.answered ? 1 : 0;
    case 'timeattack': return summary.mode === 'timeattack' ? 1 : 0;
    case 'review': return summary.mode === 'review' ? 1 : 0;
    case 'story': return summary.mode === 'story' || summary.mode === 'boss' ? 1 : 0;
    default: return 0;
  }
}
const BEST_KINDS = new Set(['streak', 'score']);

/** Update today's missions with a finished game. Mutates st. Returns what was completed. */
export function trackMissions(st, summary, day) {
  const p = missionProgress(st, day);
  st.missions = p;
  const res = { done: [], coins: 0, xp: 0, bonusItem: null };
  for (const m of missionsFor(day)) {
    if (p.done[m.id]) continue;
    const g = gain(m, summary);
    p.values[m.id] = BEST_KINDS.has(m.kind) ? Math.max(p.values[m.id] || 0, g) : (p.values[m.id] || 0) + g;
    if (p.values[m.id] >= m.target) {
      p.done[m.id] = true;
      res.done.push(m.id);
      res.coins += m.coins;
      res.xp += m.xp;
    }
  }
  const all = missionsFor(day);
  if (!p.bonus && all.every((m) => p.done[m.id])) {
    p.bonus = true;
    res.bonusItem = MISSION_BONUS_ITEMS[Math.floor(seeded(hashString(`bonus:${day}`))() * 3)];
    st.progress.items[res.bonusItem] = (st.progress.items[res.bonusItem] || 0) + 1;
  }
  st.progress.coins += res.coins;
  st.progress.xp += res.xp;
  return res;
}
