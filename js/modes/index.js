// QuizMaster — game mode definitions. Each mode is plain data read by the game engine.
//
// count         number of questions (null = until the game ends another way)
// questionTime  seconds per question (null = no per-question clock)
// totalTime     seconds for the whole game (Contrarreloj)
// wrongPenalty  seconds lost per wrong answer when totalTime is set
// lives         lives at start (null = no lives)
// mix           difficulty mix for mixed games: [easy, medium, hard] proportions
// difficulty    fixed difficulty filter
// scoreMult     multiplier for points; rewardMult for XP and coins
// explanation   show the explanation after each answer

export const MODES = {
  classic: { id: 'classic', icon: 'bolt', count: 10, questionTime: 15, mix: [3, 4, 3], spread: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  timeattack: { id: 'timeattack', icon: 'clock', count: null, questionTime: null, totalTime: 60, wrongPenalty: 3, spread: true, explanation: false, scoreMult: 1, rewardMult: 1 },
  survival: { id: 'survival', icon: 'heart', count: null, questionTime: 15, lives: 3, ramp: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  daily: { id: 'daily', icon: 'calendar', count: 10, questionTime: 15, mix: [3, 4, 3], spread: true, seeded: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  expert: { id: 'expert', icon: 'crown', count: 10, questionTime: 12, difficulty: 'hard', spread: true, explanation: true, scoreMult: 1.5, rewardMult: 1.5, minLevel: 3 },
  marathon: { id: 'marathon', icon: 'infinity', count: 50, questionTime: 15, spread: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  category: { id: 'category', icon: 'layers', count: 10, questionTime: 15, needsCategory: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  random: { id: 'random', icon: 'shuffle', count: 10, questionTime: 15, spread: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  // Play with friends: both players get exactly the same questions (from a shared seed).
  duel: { id: 'duel', icon: 'users', count: 10, questionTime: 15, mix: [3, 4, 3], spread: true, explanation: true, noPowerups: true, noRecord: true, scoreMult: 1, rewardMult: 1 },
  // Story mode: a level (6 questions of one category) or a boss (8 hard questions, 3 lives).
  story: { id: 'story', icon: 'star', count: 6, questionTime: 15, needsCategory: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  boss: { id: 'boss', icon: 'crown', count: 8, questionTime: 12, lives: 3, mix: [0, 3, 5], needsCategory: true, explanation: true, scoreMult: 1.2, rewardMult: 1.2 },
  // Review: questions you got wrong before, until you answer them right.
  review: { id: 'review', icon: 'target', count: 10, questionTime: 20, review: true, explanation: true, scoreMult: 1, rewardMult: 1 },
  // Online: two phones, the same questions at the same time (needs the online database configured).
  online: { id: 'online', icon: 'globe', count: 10, questionTime: 15, mix: [3, 4, 3], spread: true, explanation: false, noPowerups: true, scoreMult: 1, rewardMult: 1 },
  challenge: { id: 'challenge', icon: 'send', count: 10, questionTime: 15, mix: [3, 4, 3], spread: true, explanation: true, noPowerups: true, scoreMult: 1, rewardMult: 1 },
};

export const MODE_ORDER = ['classic', 'timeattack', 'survival', 'daily', 'expert', 'marathon', 'category', 'random'];
export const FRIEND_MODES = ['duel', 'challenge'];

export const getMode = (id) => MODES[id] || MODES.classic;

// Modes that keep their clock even with the relaxed (no timer) setting on: the clock is the game, or players are compared.
export const ALWAYS_TIMED = new Set(['timeattack', 'duel', 'challenge', 'online']);

/** True when the relaxed setting removes the clock from this mode. */
export const isRelaxed = (id, settings) => !!(settings && settings.relaxed) && !ALWAYS_TIMED.has(id);
