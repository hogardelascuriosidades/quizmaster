// QuizMaster — scoring rules (pure functions, covered by tests).

export const BASE_POINTS = { easy: 100, medium: 150, hard: 200 };
export const SPEED_MAX = 100; // extra points for answering instantly
export const STREAK_STEP = 0.1; // +10% per answer in a streak…
export const STREAK_CAP = 5; // …up to +50%

/** Streak multiplier for the answer that makes the streak `streak` long. */
export function streakMultiplier(streak) {
  if (streak < 2) return 1;
  return 1 + Math.min(streak - 1, STREAK_CAP) * STREAK_STEP;
}

/**
 * Points for one answer.
 * timeLeft / timeLimit in seconds (timeLimit null = no per-question clock, no speed bonus).
 */
export function scoreAnswer({ correct, difficulty, timeLeft = 0, timeLimit = null, streak = 0, modeMultiplier = 1 }) {
  if (!correct) return { points: 0, base: 0, speed: 0, mult: 1 };
  const base = BASE_POINTS[difficulty] ?? BASE_POINTS.medium;
  const speed = timeLimit
    ? Math.round((SPEED_MAX * Math.max(0, Math.min(timeLeft, timeLimit))) / timeLimit / 5) * 5
    : 0;
  const mult = streakMultiplier(streak) * modeMultiplier;
  return { points: Math.round((base + speed) * mult), base, speed, mult };
}
