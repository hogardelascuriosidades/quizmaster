// QuizMaster — experience and levels.
// XP needed to go from level n to n+1 grows gently: 100, 160, 220, 280…

export const MAX_LEVEL = 99;

export const xpToNext = (level) => 100 + (level - 1) * 60;

/** Total XP needed to reach `level` from zero. */
export function xpForLevel(level) {
  let sum = 0;
  for (let l = 1; l < level; l++) sum += xpToNext(l);
  return sum;
}

/** Level info from total XP. */
export function levelInfo(xp) {
  let level = 1;
  let rest = Math.max(0, Math.floor(xp));
  while (level < MAX_LEVEL && rest >= xpToNext(level)) {
    rest -= xpToNext(level);
    level += 1;
  }
  const need = level >= MAX_LEVEL ? 0 : xpToNext(level);
  return { level, into: rest, need, pct: need ? rest / need : 1 };
}
