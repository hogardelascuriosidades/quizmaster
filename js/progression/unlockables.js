// QuizMaster — things the player can unlock by playing: avatars, frames, colour themes, badges.

import { AVATARS, FRAMES } from '../ui/avatars.js';

export const THEMES = [
  { id: 'violet', name: 'theme.violet', color: '#8b5cf6', level: 1, cost: 0 },
  { id: 'ocean', name: 'theme.ocean', color: '#3b82f6', level: 3, cost: 150 },
  { id: 'emerald', name: 'theme.emerald', color: '#10b981', level: 6, cost: 300 },
  { id: 'ruby', name: 'theme.ruby', color: '#e11d48', level: 9, cost: 400 },
  { id: 'aurora', name: 'theme.aurora', color: '#06b6d4', level: 12, cost: 600 },
  { id: 'gold', name: 'theme.gold', color: '#d4a94f', level: 16, cost: 1000 },
];

export const CATALOG = { avatars: AVATARS, frames: FRAMES, themes: THEMES };

/** 'owned' | 'buyable' | 'level' (needs a higher level) */
export function itemStatus(kind, item, state, level) {
  if (item.cost === 0 && level >= item.level) return 'owned';
  if (state.progress.owned[kind]?.includes(item.id)) return 'owned';
  if (item.event) return 'event';
  if (level < item.level) return 'level';
  return 'buyable';
}
