// QuizMaster — question bank: loading, validation and selection.
// Questions live in /data/questions/<lang>/<category>.json, one file per category.

import { shuffle } from './rng.js';

export const CATEGORIES = [
  { id: 'geography', icon: 'geography', color: '#60a5fa' },
  { id: 'sports', icon: 'sports', color: '#34d399' },
  { id: 'film', icon: 'film', color: '#f472b6' },
  { id: 'science', icon: 'science', color: '#22d3ee' },
  { id: 'history', icon: 'history', color: '#e6c27a' },
  { id: 'music', icon: 'music', color: '#c084fc' },
  { id: 'math', icon: 'math', color: '#fb923c' },
  { id: 'general', icon: 'general', color: '#a3e635' },
  { id: 'books', icon: 'books', color: '#f87171' },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const DIFFICULTIES = ['easy', 'medium', 'hard'];
const DEFAULT_LANG = 'es';

const cache = new Map(); // `${lang}/${cat}` -> questions[]

/** Check a question has everything the game needs. Returns a list of problems (empty = valid). */
export function validateQuestion(q) {
  const errs = [];
  if (!q || typeof q !== 'object') return ['not an object'];
  if (typeof q.id !== 'string' || !q.id) errs.push('id');
  if (!CATEGORY_IDS.includes(q.category)) errs.push('category');
  if (!DIFFICULTIES.includes(q.difficulty)) errs.push('difficulty');
  if (typeof q.lang !== 'string' || !q.lang) errs.push('lang');
  if (typeof q.question !== 'string' || q.question.trim().length < 8) errs.push('question');
  if (!Array.isArray(q.answers) || q.answers.length !== 4) errs.push('answers');
  else {
    if (q.answers.some((a) => typeof a !== 'string' || !a.trim())) errs.push('answers-empty');
    const norm = q.answers.map((a) => String(a).trim().toLowerCase());
    if (new Set(norm).size !== 4) errs.push('answers-duplicate');
  }
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) errs.push('correct');
  if (typeof q.explanation !== 'string' || q.explanation.trim().length < 10) errs.push('explanation');
  if (q.image !== undefined && (typeof q.image !== 'string' || !/^assets\/q\/[\w/-]+\.(svg|png|webp|jpg)$/.test(q.image))) errs.push('image');
  return errs;
}

async function fetchCategory(cat, lang) {
  const res = await fetch(`data/questions/${lang}/${cat}.json`);
  if (!res.ok) throw new Error(`questions ${lang}/${cat}: ${res.status}`);
  const data = await res.json();
  return (data.questions || []).filter((q) => validateQuestion(q).length === 0);
}

/** Load one category in a language, falling back to Spanish where a translation is missing. */
export async function loadCategory(cat, lang = DEFAULT_LANG) {
  const key = `${lang}/${cat}`;
  if (cache.has(key)) return cache.get(key);
  let qs = [];
  try {
    qs = await fetchCategory(cat, lang);
  } catch (err) {
    if (lang === DEFAULT_LANG) throw err;
  }
  if (lang !== DEFAULT_LANG) {
    // Fill untranslated questions from Spanish so every category stays complete.
    const base = await loadCategory(cat, DEFAULT_LANG);
    const have = new Set(qs.map((q) => q.id));
    qs = qs.concat(base.filter((q) => !have.has(q.id)));
  }
  cache.set(key, qs);
  return qs;
}

export async function loadAll(lang = DEFAULT_LANG) {
  const lists = await Promise.all(CATEGORY_IDS.map((c) => loadCategory(c, lang)));
  return lists.flat();
}

/** For tests: put questions straight into the cache. */
export function primeCache(lang, cat, questions) {
  cache.set(`${lang}/${cat}`, questions);
}

/**
 * Choose questions from a pool.
 * - filters by categories and difficulty
 * - prefers questions not in `seen` (recently played)
 * - `spread`: interleave categories so mixed games feel varied
 */
export function selectQuestions(pool, { categories, difficulty, count, seen = new Set(), rand = Math.random, spread = false } = {}) {
  let list = pool;
  if (categories && categories.length) list = list.filter((q) => categories.includes(q.category));
  if (difficulty && difficulty !== 'any') list = list.filter((q) => q.difficulty === difficulty);

  const fresh = shuffle(list.filter((q) => !seen.has(q.id)), rand);
  const old = shuffle(list.filter((q) => seen.has(q.id)), rand);
  let ordered = fresh.concat(old);

  if (spread) ordered = interleave(ordered);
  return count ? ordered.slice(0, count) : ordered;
}

/** Reorder so the same category does not appear twice in a row when avoidable. */
function interleave(list) {
  const buckets = new Map();
  for (const q of list) {
    if (!buckets.has(q.category)) buckets.set(q.category, []);
    buckets.get(q.category).push(q);
  }
  const out = [];
  let last = null;
  while (out.length < list.length) {
    const keys = [...buckets.keys()].filter((k) => buckets.get(k).length);
    keys.sort((a, b) => buckets.get(b).length - buckets.get(a).length);
    const k = keys.find((x) => x !== last) ?? keys[0];
    out.push(buckets.get(k).shift());
    last = k;
  }
  return out;
}

/** Order a list easy → medium → hard (Survival gets harder as you go). */
export function rampByDifficulty(list) {
  const rank = { easy: 0, medium: 1, hard: 2 };
  const bands = [[], [], []];
  list.forEach((q) => bands[rank[q.difficulty]].push(q));
  return bands.flat();
}

/** Shuffle a question's answers for display. Returns a new object with `correctIndex`. */
export function prepareQuestion(q, rand = Math.random) {
  const order = shuffle([0, 1, 2, 3], rand);
  return {
    id: q.id,
    category: q.category,
    difficulty: q.difficulty,
    question: q.question,
    answers: order.map((i) => q.answers[i]),
    correctIndex: order.indexOf(q.correct),
    explanation: q.explanation,
    image: q.image || null,
  };
}
