// QuizMaster — XP and coin rewards, with protection against farming.
//
// Rules:
// - XP and coins come only from correct answers (spamming wrong answers earns nothing).
// - A completion bonus needs at least half the answers right.
// - Abandoned games earn nothing.
// - After many rewarded games in one day, rewards shrink (x0.5 after 20, x0.2 after 40).
// - The Daily Challenge bonus is paid once per day.

export const XP_PER_CORRECT = { easy: 10, medium: 15, hard: 20 };
export const COINS_PER_CORRECT = { easy: 3, medium: 4, hard: 5 };
export const COMPLETION_XP = 20;
export const COMPLETION_COINS = 10;
export const PERFECT_COINS = 25;
export const DAILY_BONUS = { xp: 100, coins: 150 };

export function fatigueMultiplier(gamesRewardedToday) {
  if (gamesRewardedToday >= 40) return 0.2;
  if (gamesRewardedToday >= 20) return 0.5;
  return 1;
}

/**
 * summary: from GameSession.summary()
 * opts: { rewardMult, gamesRewardedToday, dailyFirst }
 */
export function computeRewards(summary, { rewardMult = 1, gamesRewardedToday = 0, dailyFirst = false } = {}) {
  if (summary.abandoned || summary.answered === 0) {
    return { xp: 0, coins: 0, fatigue: 1, parts: [] };
  }
  let xp = 0;
  let coins = 0;
  for (const e of summary.log) {
    if (!e.correct) continue;
    xp += XP_PER_CORRECT[e.difficulty] ?? 15;
    coins += COINS_PER_CORRECT[e.difficulty] ?? 4;
  }
  const parts = [];
  const accuracy = summary.correct / summary.answered;
  if (accuracy >= 0.5 && summary.answered >= 5) {
    xp += COMPLETION_XP;
    coins += COMPLETION_COINS;
    parts.push('completion');
  }
  if (summary.perfect) {
    coins += PERFECT_COINS;
    parts.push('perfect');
  }
  const fatigue = fatigueMultiplier(gamesRewardedToday);
  xp = Math.round(xp * rewardMult * fatigue);
  coins = Math.round(coins * rewardMult * fatigue);

  if (dailyFirst) {
    xp += DAILY_BONUS.xp;
    coins += DAILY_BONUS.coins;
    parts.push('daily');
  }
  return { xp, coins, fatigue, parts };
}
