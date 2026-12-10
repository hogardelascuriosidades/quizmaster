// Weekly event: one star category per week, three goals and an exclusive frame.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon, coin } from '../ui/icons.js';
import { avatar } from '../ui/avatars.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { CATEGORIES } from '../engine/questions.js';
import { currentEvent, eventProgress, goalValue, EVENT_GOALS, EVENT_BONUS_COINS } from '../progression/events.js';

export function timeLeft(ev, now = Date.now()) {
  const ms = Math.max(0, ev.endsAt - now);
  return { d: Math.floor(ms / 86400000), h: Math.floor((ms % 86400000) / 3600000) };
}

export default {
  tab: null,
  render(view) {
    const st = getState();
    const ev = currentEvent();
    const p = eventProgress(st);
    const cat = CATEGORIES.find((c) => c.id === ev.category);
    const catName = t(`categories.${ev.category}`);
    const left = timeLeft(ev);
    view.innerHTML = `
      ${topbar(t('event.title'), { backTo: 'home' })}
      <section class="card hero event-hero col center" style="--c:${cat.color};gap:10px">
        <span class="event-ico">${icon(cat.icon)}</span>
        <span class="kicker">${esc(t('event.kicker'))}</span>
        <h2 class="h1">${esc(t('event.name', { cat: catName }))}</h2>
        <p class="small">${esc(t('event.desc', { cat: catName }))}</p>
        <span class="pill">${icon('calendar')}${esc(t('event.endsIn', left))}</span>
      </section>
      <div class="col" style="gap:10px">
        ${EVENT_GOALS.map((g) => {
          const v = goalValue(p, g.id);
          const done = !!p.done[g.id];
          return `<div class="card goal ${done ? 'done' : ''}">
            <div class="row" style="gap:10px">
              <span class="goal-check">${icon(done ? 'check' : 'target')}</span>
              <b style="flex:1">${esc(t(`event.goals.${g.id}`, { n: g.target, cat: catName }))}</b>
              <span class="pill">${coin(13)}+${g.coins}</span>
            </div>
            <div class="bar thin" style="margin-top:10px"><i style="width:${((v / g.target) * 100).toFixed(1)}%"></i></div>
            <span class="tiny">${v} / ${g.target}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="card row" style="gap:14px">
        ${avatar(st.profile.avatar, ev.frame, 'lg')}
        <p class="small" style="flex:1">${esc(p.complete ? t('event.complete') : t('event.bonus', { n: fmt(EVENT_BONUS_COINS), cat: catName }))}</p>
      </div>
      <button class="btn" data-action="play">${icon('play')}${esc(t('event.play', { cat: catName }))}</button>`;
    return onAction(view, {
      back: (el) => go(el.dataset.to),
      play: () => go('game', { mode: 'category', cat: ev.category, diff: 'any' }),
    });
  },
};
