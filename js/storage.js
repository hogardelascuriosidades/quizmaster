// QuizMaster — local saved progress (localStorage, versioned).
// Everything the player earns lives on their own device. Nothing is sent anywhere.

const KEY = 'quizmaster:save';
export const SAVE_VERSION = 1;

export function defaultState() {
  return {
    v: SAVE_VERSION,
    onboarded: false,
    profile: { name: '', avatar: 'planet', frame: 'basic', badge: null, accent: 'violet', createdAt: Date.now() },
    settings: { sound: true, reduceMotion: false, lang: 'es', langChosen: false, appearance: 'dark', textSize: 'm', relaxed: false, tutorialSeen: false },
    progress: {
      xp: 0,
      coins: 0,
      owned: { avatars: [], frames: [], themes: [] },
      items: { fifty: 1, time: 1, skip: 1 },
    },
    stats: {
      games: 0,
      answered: 0,
      correct: 0,
      bestStreak: 0,
      totalScore: 0,
      timePlayedMs: 0,
      byCategory: {},
      byMode: {},
    },
    achievements: {},
    daily: {
      lastPlayDay: null,
      streak: 0,
      bestStreak: 0,
      playedDays: [],
      challenge: { day: null, done: false, score: 0, correct: 0 },
      dailyChallengeStreak: 0,
      lastChallengeDay: null,
    },
    rewardsToday: { day: null, games: 0 },
    leaderboard: {},
    seen: {},
    events: null,
    missions: null,
    story: {},
    mistakes: [],
    history: {},
    recent: [],
  };
}

let state = null;

/** Merge saved data over defaults so new fields added in later versions always exist. */
function deepMerge(base, saved) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return saved === undefined ? base : saved;
  const out = { ...base };
  for (const k of Object.keys(saved || {})) {
    out[k] = k in base ? deepMerge(base[k], saved[k]) : saved[k];
  }
  return out;
}

function migrate(saved) {
  // Future: if (saved.v === 1) { ...convert to v2... saved.v = 2; }
  return deepMerge(defaultState(), saved);
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? migrate(JSON.parse(raw)) : defaultState();
  } catch {
    state = defaultState();
  }
  return state;
}

export function getState() {
  return state || load();
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* storage full or blocked: keep playing in memory */ }
}

/** Change the state with a function, then save. */
export function update(fn) {
  fn(getState());
  save();
  return state;
}

/** Replace the whole save with restored data (from a backup code). */
export function replaceAll(saved) {
  state = migrate(saved);
  save();
  return state;
}

export function resetAll() {
  state = defaultState();
  save();
  return state;
}

/** Local date as YYYY-MM-DD (never UTC, so the day changes at local midnight). */
export function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function dayDiff(a, b) {
  const pa = a.split('-').map(Number);
  const pb = b.split('-').map(Number);
  const ta = Date.UTC(pa[0], pa[1] - 1, pa[2]);
  const tb = Date.UTC(pb[0], pb[1] - 1, pb[2]);
  return Math.round((tb - ta) / 86400000);
}
