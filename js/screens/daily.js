// Screen 7 — Daily challenge.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState, today } from '../storage.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { DAILY_BONUS } from '../progression/rewards.js';

export default {
  tab: 'home',
  render(view) {
    const WEEKDAYS = t('daily.weekdays').split(',');
    const st = getState();
    const day = today();
    const done = st.daily.challenge.day === day;
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const mins = Math.max(0, Math.round((midnight - now) / 60000));

    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
      const key = today(d);
      const on = st.daily.playedDays.includes(key);
      return `<div class="${i === 6 ? 'today' : ''}"><i class="${on ? 'on' : ''}">${on ? icon('check') : ''}</i>${WEEKDAYS[d.getDay()]}</div>`;
    }).join('');

    view.innerHTML = `
      ${topbar(t('daily.title'))}
      <section class="card hero daily-hero">
        ${icon('calendar', 'cal')}
        <p class="mut">${esc(t('daily.subtitle'))}</p>
        ${done
          ? `<b class="h3">${esc(t('daily.done'))}</b><p class="small">${esc(t('daily.doneScore', { score: fmt(st.daily.challenge.score), correct: st.daily.challenge.correct }))}</p><p class="small">${esc(t('daily.nextIn', { h: Math.floor(mins / 60), m: mins % 60 }))}</p>`
          : `<b class="gold">${esc(t('daily.reward', { coins: DAILY_BONUS.coins, xp: DAILY_BONUS.xp }))}</b>`}
      </section>
      <div class="card col">
        <div class="row"><b class="h3" style="flex:1">${esc(t('daily.week'))}</b><span class="small">${esc(t('daily.streak', { n: st.daily.dailyChallengeStreak || 0 }))}</span></div>
        <div class="week">${week}</div>
      </div>
      <button class="btn ${done ? 'ghost' : 'gold'}" data-action="start">${esc(done ? t('daily.replay') : t('daily.start'))}</button>`;

    return onAction(view, {
      back: (el) => go(el.dataset.to),
      start: () => go('game', { mode: 'daily' }),
    });
  },
};
