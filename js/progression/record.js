// QuizMaster — everything that happens after a game ends:
// statistics, daily streak, daily challenge, rewards, level, achievements, leaderboard.

import { update, getState, today, dayDiff } from '../storage.js';
import { getMode } from '../modes/index.js';
import { computeRewards } from './rewards.js';
import { levelInfo } from './levels.js';
import { findNewAchievements } from './achievements.js';
import { trackEvent } from './events.js';

const SEEN_KEEP = 25;
const BOARD_KEEP = 10;

export const boardKey = (summary) => (summary.mode === 'category' && summary.category ? `category:${summary.category}` : summary.mode);

/** Record a finished game. Returns what the results screen needs to show. */
export function recordGame(summary, { now = new Date() } = {}) {
  const day = today(now);
  const mode = getMode(summary.mode);
  const out = { event: { goals: [], frame: null, coins: 0 }, rewards: { xp: 0, coins: 0, parts: [] }, levelBefore: 0, levelAfter: 0, achievements: [], newRecord: false, dailyFirst: false, rank: null };

  update((st) => {
    out.levelBefore = levelInfo(st.progress.xp).level;
    const prevBest = st.stats.byMode[boardKey(summary)]?.best || 0;

    // Seen questions are tracked even for abandoned games, so they do not repeat straight away.
    for (const e of summary.log) {
      const list = (st.seen[e.category] ||= []);
      if (!list.includes(e.id)) list.push(e.id);
      if (list.length > SEEN_KEEP) list.splice(0, list.length - SEEN_KEEP);
    }

    if (summary.abandoned || summary.answered === 0 || mode.noRecord) return;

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

    // Weekly event
    out.event = trackEvent(st, summary, now);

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
