// QuizMaster — power-ups (comodines): bought with coins, used during a game.

import { getState, update } from '../storage.js';

export const POWERUPS = [
  { id: 'fifty', icon: 'fifty', cost: 40 },
  { id: 'time', icon: 'hourglass', cost: 30 },
  { id: 'skip', icon: 'skip', cost: 50 },
];

export const MAX_STOCK = 9;

export const stock = (id) => getState().progress.items?.[id] || 0;

/** Spend one power-up. Returns false if none left. */
export function consume(id) {
  let ok = false;
  update((s) => {
    if ((s.progress.items[id] || 0) > 0) { s.progress.items[id] -= 1; ok = true; }
  });
  return ok;
}

/** Buy one power-up with coins. Returns 'ok' | 'coins' | 'full'. */
export function buy(id) {
  const p = POWERUPS.find((x) => x.id === id);
  let res = 'ok';
  update((s) => {
    const have = s.progress.items[id] || 0;
    if (have >= MAX_STOCK) { res = 'full'; return; }
    if (s.progress.coins < p.cost) { res = 'coins'; return; }
    s.progress.coins -= p.cost;
    s.progress.items[id] = have + 1;
  });
  return res;
}
