// QuizMaster — achievements (logros) and category medals.
// Names and descriptions are in i18n under achievements.<id>.

import { CATEGORY_IDS } from '../engine/questions.js';
import { levelInfo } from './levels.js';

export const MEDAL_TIERS = [
  { id: 'bronze', correct: 20 },
  { id: 'silver', correct: 60 },
  { id: 'gold', correct: 150 },
];

/** Medal tier for a category: 'none' | 'bronze' | 'silver' | 'gold', plus progress to next. */
export function categoryMedal(state, cat) {
  const c = state.stats.byCategory[cat]?.correct || 0;
  let tier = 'none';
  let next = MEDAL_TIERS[0];
  for (const m of MEDAL_TIERS) {
    if (c >= m.correct) { tier = m.id; next = MEDAL_TIERS[MEDAL_TIERS.indexOf(m) + 1] || null; }
  }
  return { tier, correct: c, next };
}

const s = (summary, mode) => summary && summary.mode === mode && !summary.abandoned;

export const ACHIEVEMENTS = [
  { id: 'first_game', icon: 'play', coins: 20, check: (st) => st.stats.games >= 1 },
  { id: 'games_10', icon: 'target', coins: 50, check: (st) => st.stats.games >= 10 },
  { id: 'games_50', icon: 'target', coins: 150, check: (st) => st.stats.games >= 50 },
  { id: 'games_200', icon: 'target', coins: 400, check: (st) => st.stats.games >= 200 },
  { id: 'correct_100', icon: 'check', coins: 60, check: (st) => st.stats.correct >= 100 },
  { id: 'correct_500', icon: 'check', coins: 200, check: (st) => st.stats.correct >= 500 },
  { id: 'correct_1000', icon: 'check', coins: 400, check: (st) => st.stats.correct >= 1000 },
  { id: 'perfect_classic', icon: 'star', coins: 100, check: (st, sm) => s(sm, 'classic') && sm.perfect },
  { id: 'streak_5', icon: 'flame', coins: 30, check: (st, sm) => sm && sm.bestStreak >= 5 },
  { id: 'streak_10', icon: 'flame', coins: 80, check: (st, sm) => sm && sm.bestStreak >= 10 },
  { id: 'streak_20', icon: 'flame', coins: 200, check: (st, sm) => sm && sm.bestStreak >= 20 },
  { id: 'speed', icon: 'bolt', coins: 30, check: (st, sm) => !!sm && sm.log.some((e) => e.correct && e.ms < 2000) },
  { id: 'timeattack_15', icon: 'clock', coins: 100, check: (st, sm) => s(sm, 'timeattack') && sm.correct >= 15 },
  { id: 'survival_15', icon: 'heart', coins: 100, check: (st, sm) => s(sm, 'survival') && sm.correct >= 15 },
  { id: 'survival_30', icon: 'shield', coins: 250, check: (st, sm) => s(sm, 'survival') && sm.correct >= 30 },
  { id: 'expert_7', icon: 'crown', coins: 150, check: (st, sm) => s(sm, 'expert') && sm.correct >= 7 },
  { id: 'marathon_done', icon: 'infinity', coins: 150, check: (st, sm) => s(sm, 'marathon') && sm.answered >= 50 },
  { id: 'marathon_40', icon: 'rocket', coins: 300, check: (st, sm) => s(sm, 'marathon') && sm.correct >= 40 },
  { id: 'daily_first', icon: 'calendar', coins: 30, check: (st) => !!st.daily.challenge.done },
  { id: 'daily_7', icon: 'calendar', coins: 200, check: (st) => st.daily.dailyChallengeStreak >= 7 },
  { id: 'days_7', icon: 'flame', coins: 100, check: (st) => st.daily.streak >= 7 },
  { id: 'days_30', icon: 'flame', coins: 500, check: (st) => st.daily.streak >= 30 },
  { id: 'all_categories', icon: 'layers', coins: 80, check: (st) => CATEGORY_IDS.every((c) => (st.stats.byCategory[c]?.answered || 0) > 0) },
  { id: 'first_medal', icon: 'medal', coins: 60, check: (st) => CATEGORY_IDS.some((c) => categoryMedal(st, c).tier !== 'none') },
  { id: 'gold_medal', icon: 'medal', coins: 300, check: (st) => CATEGORY_IDS.some((c) => categoryMedal(st, c).tier === 'gold') },
  { id: 'level_5', icon: 'sparkle', coins: 50, check: (st) => levelInfo(st.progress.xp).level >= 5 },
  { id: 'level_10', icon: 'sparkle', coins: 120, check: (st) => levelInfo(st.progress.xp).level >= 10 },
  { id: 'level_25', icon: 'sparkle', coins: 400, check: (st) => levelInfo(st.progress.xp).level >= 25 },
];

/** Returns achievements newly earned (not yet in state.achievements). Does not change state. */
export function findNewAchievements(state, summary) {
  return ACHIEVEMENTS.filter((a) => !state.achievements[a.id] && a.check(state, summary));
}
