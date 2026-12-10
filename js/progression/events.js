// QuizMaster — weekly events: each week (Monday to Sunday) one category is the star.
// Three goals give coins; completing all three unlocks that category's exclusive frame.

import { CATEGORY_IDS } from '../engine/questions.js';

export const EVENT_GOALS = [
  { id: 'games', target: 5, coins: 100 },   // finish 5 games of the event category
  { id: 'correct', target: 30, coins: 100 }, // 30 correct answers in that category (any mode)
  { id: 'streak', target: 8, coins: 150 },   // a streak of 8 in an event-category game
];
export const EVENT_BONUS_COINS = 200;

const pad = (n) => String(n).padStart(2, '0');
const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The current week's event: its key (Monday's date), category and end time. */
export function currentEvent(now = new Date()) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const end = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
  const weekNo = Math.floor(Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate()) / 86400000 / 7);
  const category = CATEGORY_IDS[((weekNo % CATEGORY_IDS.length) + CATEGORY_IDS.length) % CATEGORY_IDS.length];
  return { key: localDay(monday), category, frame: `event-${category}`, endsAt: end.getTime() };
}

/** The saved progress for this week's event (a fresh one if the week changed). */
export function eventProgress(st, now = new Date()) {
  const ev = currentEvent(now);
  const p = st.events;
  if (p && p.key === ev.key) return p;
  return { key: ev.key, category: ev.category, games: 0, correct: 0, streak: 0, done: {}, complete: false };
}

export function goalValue(p, id) {
  return Math.min(p[id] || 0, EVENT_GOALS.find((g) => g.id === id).target);
}

/** Update the event with a finished game. Mutates st. Returns { goals: [...ids], frame }. */
export function trackEvent(st, summary, now = new Date()) {
  const ev = currentEvent(now);
  const p = eventProgress(st, now);
  st.events = p;
  const res = { goals: [], frame: null, coins: 0 };
  const cat = ev.category;
  const inCat = summary.mode === 'category' && summary.category === cat;
  if (inCat) {
    p.games += 1;
    p.streak = Math.max(p.streak, summary.bestStreak || 0);
  }
  p.correct += summary.byCategory?.[cat]?.correct || 0;

  for (const g of EVENT_GOALS) {
    if (!p.done[g.id] && (p[g.id] || 0) >= g.target) {
      p.done[g.id] = true;
      res.goals.push(g.id);
      res.coins += g.coins;
    }
  }
  if (!p.complete && EVENT_GOALS.every((g) => p.done[g.id])) {
    p.complete = true;
    res.coins += EVENT_BONUS_COINS;
    if (!st.progress.owned.frames.includes(ev.frame)) {
      st.progress.owned.frames.push(ev.frame);
      res.frame = ev.frame;
    }
  }
  st.progress.coins += res.coins;
  return res;
}
