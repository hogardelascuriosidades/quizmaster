// QuizMaster — everything that happens after a game ends:
// statistics, daily streak, daily challenge, rewards, level, achievements, leaderboard.

import { update, getState, today, dayDiff } from '../storage.js';
import { getMode } from '../modes/index.js';
import { computeRewards } from './rewards.js';
import { levelInfo } from './levels.js';
import { findNewAchievements } from './achievements.js';
import { trackEvent } from './events.js';
import { trackMissions } from './missions.js';
import { recordStory } from './story.js';

const SEEN_KEEP = 25;
const MISTAKES_KEEP = 60;
const HISTORY_DAYS = 30;
const RECENT_KEEP = 30;
const BOARD_KEEP = 10;

export const boardKey = (summary) => (summary.mode === 'category' && summary.category ? `category:${summary.category}` : summary.mode);

/** Record a finished game. Returns what the results screen needs to show. */
export function recordGame(summary, { now = new Date(), story = null } = {}) {
  const day = today(now);
  const mode = getMode(summary.mode);
  const out = { missions: { done: [], coins: 0, xp: 0, bonusItem: null }, story: null, event: { goals: [], frame: null, coins: 0 }, rewards: { xp: 0, coins: 0, parts: [] }, levelBefore: 0, levelAfter: 0, achievements: [], newRecord: false, dailyFirst: false, rank: null };

  update((st) => {
    out.levelBefore = levelInfo(st.progress.xp).level;
    const prevBest = st.stats.byMode[boardKey(summary)]?.best || 0;

    // Seen questions are tracked even for abandoned games, so they do not repeat straight away.
    for (const e of summary.log) {
      const list = (st.seen[e.category] ||= []);
      if (!list.includes(e.id)) list.push(e.id);
      if (list.length > SEEN_KEEP) list.splice(0, list.length - SEEN_KEEP);
    }

    // Story levels count even when lost (so you see your stars), but not when abandoned.
    if (story && (summary.mode === 'story' || summary.mode === 'boss') && !summary.abandoned && summary.answered > 0) {
      out.story = recordStory(st, story.cat, story.lv, summary);
    }

    if (summary.abandoned || summary.answered === 0 || mode.noRecord) return;

    // Mistakes to review: wrong answers go in, right answers come out.
    const mist = st.mistakes;
    for (const e of summary.log) {
      const at = mist.indexOf(e.id);
      if (e.correct) { if (at >= 0) mist.splice(at, 1); }
      else if (at < 0) mist.push(e.id);
    }
    if (mist.length > MISTAKES_KEEP) mist.splice(0, mist.length - MISTAKES_KEEP);

    // Statistics
    const s = st.stats;
    s.games += 1;
    s.answered += summary.answered;
    s.correct += summary.correct;
    s.totalScore += summary.score;
    s.bestStreak = Math.max(s.bestStreak, summary.bestStreak);
    s.timePlayedMs += summary.durationMs;
    for (const [cat, v] of Object.entries(summary.byCategory)) {
      const c = (s.byCategory[cat] ||= { answered: 0, correct: 0, games: 0 });
      c.answered += v.answered;
      c.correct += v.correct;
      c.games += 1;
    }
    const mk = boardKey(summary);
    const m = (s.byMode[mk] ||= { games: 0, best: 0, bestDate: null, correct: 0, answered: 0 });
    m.games += 1;
    m.correct += summary.correct;
    m.answered += summary.answered;
    if (summary.score > m.best) {
      out.newRecord = prevBest > 0;
      m.best = summary.score;
      m.bestDate = day;
    }

    // Day-by-day history and recent games, for the charts in the profile.
    const h = (st.history[day] ||= { games: 0, answered: 0, correct: 0, score: 0 });
    h.games += 1; h.answered += summary.answered; h.correct += summary.correct; h.score += summary.score;
    const days = Object.keys(st.history).sort();
    for (const old of days.slice(0, Math.max(0, days.length - HISTORY_DAYS))) delete st.history[old];
    st.recent.push({ t: now.getTime(), mode: summary.mode, score: summary.score, correct: summary.correct, answered: summary.answered });
    if (st.recent.length > RECENT_KEEP) st.recent.splice(0, st.recent.length - RECENT_KEEP);

    // Daily play streak (any finished game counts for the day)
    const d = st.daily;
    if (d.lastPlayDay !== day) {
      d.streak = d.lastPlayDay && dayDiff(d.lastPlayDay, day) === 1 ? d.streak + 1 : 1;
      d.lastPlayDay = day;
      d.bestStreak = Math.max(d.bestStreak, d.streak);
      d.playedDays.push(day);
      if (d.playedDays.length > 40) d.playedDays.splice(0, d.playedDays.length - 40);
    }

    // Daily challenge: rewarded once per day
    if (summary.mode === 'daily' && d.challenge.day !== day) {
      out.dailyFirst = true;
      d.dailyChallengeStreak = d.lastChallengeDay && dayDiff(d.lastChallengeDay, day) === 1 ? d.dailyChallengeStreak + 1 : 1;
      d.lastChallengeDay = day;
      d.challenge = { day, done: true, score: summary.score, correct: summary.correct };
      // A free power-up for the daily challenge, rotating through the three kinds.
      const kinds = ['fifty', 'time', 'skip'];
      out.bonusItem = kinds[(d.dailyChallengeStreak - 1) % 3];
      st.progress.items[out.bonusItem] = (st.progress.items[out.bonusItem] || 0) + 1;
    }

    // Rewards (with daily fatigue)
    if (st.rewardsToday.day !== day) st.rewardsToday = { day, games: 0 };
    out.rewards = computeRewards(summary, {
      rewardMult: mode.rewardMult,
      gamesRewardedToday: st.rewardsToday.games,
      dailyFirst: out.dailyFirst,
    });
    st.rewardsToday.games += 1;
    st.progress.xp += out.rewards.xp;
    st.progress.coins += out.rewards.coins;

    // Weekly event and daily missions
    out.event = trackEvent(st, summary, now);
    out.missions = trackMissions(st, summary, day);

    // Local leaderboard
    const board = (st.leaderboard[mk] ||= []);
    const entry = { name: st.profile.name || '—', score: summary.score, correct: summary.correct, answered: summary.answered, date: day, t: now.getTime() };
    board.push(entry);
    board.sort((a, b) => b.score - a.score || a.t - b.t);
    if (board.length > BOARD_KEEP) board.length = BOARD_KEEP;
    const pos = board.indexOf(entry);
    out.rank = pos >= 0 ? pos + 1 : null;

    // Achievements (may chain: an achievement's coins can't unlock another in the same pass, by design)
    const fresh = findNewAchievements(st, summary);
    for (const a of fresh) {
      st.achievements[a.id] = day;
      st.progress.coins += a.coins;
    }
    out.achievements = fresh.map((a) => ({ id: a.id, icon: a.icon, coins: a.coins }));

    out.levelAfter = levelInfo(st.progress.xp).level;
  });

  if (!out.levelAfter) out.levelAfter = out.levelBefore;
  return out;
}

/** Recently seen question ids, as a Set for selection. */
export function seenSet() {
  const st = getState();
  return new Set(Object.values(st.seen).flat());
}
