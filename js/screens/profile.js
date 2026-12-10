// Screen 10 — Profile and statistics.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { avatar } from '../ui/avatars.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { levelInfo } from '../progression/levels.js';
import { CATEGORIES } from '../engine/questions.js';
import { MODE_ORDER } from '../modes/index.js';
import { badgeIcon } from '../ui/parts.js';

function duration(ms) {
  const m = Math.round(ms / 60000);
  return m < 60 ? t('profile.minutes', { n: m }) : t('profile.hours', { h: Math.floor(m / 60), m: m % 60 });
}

export default {
  tab: 'profile',
  render(view) {
    const st = getState();
    const s = st.stats;
    const lv = levelInfo(st.progress.xp);
    const acc = s.answered ? Math.round((s.correct / s.answered) * 100) : 0;
    const best = Math.max(0, ...Object.values(s.byMode).map((m) => m.best || 0));

    view.innerHTML = `
      <div class="row"><h1 class="h1" style="flex:1">${esc(t('profile.title'))}</h1>
        <button class="icon-btn" data-action="go" data-to="settings" aria-label="${esc(t('profile.settings'))}">${icon('gear')}</button></div>
      <section class="profile-head">
        ${avatar(st.profile.avatar, st.profile.frame, 'lg')}
        <div class="row" style="gap:6px"><b class="h2">${esc(st.profile.name)}</b>${badgeIcon(st)}</div>
        <span class="level-ring">${esc(t('common.level', { n: lv.level }))}</span>
        <div class="col" style="width:100%;gap:4px">
          <div class="bar"><i style="width:${(lv.pct * 100).toFixed(1)}%"></i></div>
          <span class="tiny">${esc(t('profile.xpToNext', { a: fmt(lv.into), b: fmt(lv.need), n: lv.level + 1 }))}</span>
        </div>
      </section>
      <div class="grid-3">
        <div class="stat"><b>${fmt(s.games)}</b><span>${esc(t('profile.games'))}</span></div>
        <div class="stat"><b>${acc} %</b><span>${esc(t('profile.accuracy'))}</span></div>
        <div class="stat"><b>${fmt(best)}</b><span>${esc(t('profile.bestScore'))}</span></div>
        <div class="stat"><b>${s.bestStreak}</b><span>${esc(t('profile.bestStreak'))}</span></div>
        <div class="stat"><b>${st.daily.streak}</b><span>${esc(t('profile.dayStreak'))}</span></div>
        <div class="stat"><b>${fmt(s.answered)}</b><span>${esc(t('profile.answered'))}</span></div>
      </div>
      <div class="list">
        <button data-action="go" data-to="customize">${icon('palette')}<span style="flex:1">${esc(t('profile.customize'))}</span>${icon('back', '')}</button>
        <button data-action="go" data-to="leaderboard">${icon('podium')}<span style="flex:1">${esc(t('profile.leaderboard'))}</span>${icon('back', '')}</button>
        <button data-action="go" data-to="settings">${icon('gear')}<span style="flex:1">${esc(t('profile.settings'))}</span>${icon('back', '')}</button>
      </div>
      <section class="card">
        <h2 class="h3" style="margin-bottom:4px">${esc(t('profile.byCategory'))}</h2>
        ${CATEGORIES.map((c) => {
          const v = s.byCategory[c.id];
          const p = v && v.answered ? Math.round((v.correct / v.answered) * 100) : 0;
          return `<div class="cat-stat"><span class="cat-icon" style="--c:${c.color}">${icon(c.icon)}</span>
            <div><div style="font-size:14px;font-weight:600">${esc(t(`categories.${c.id}`))}</div><div class="bar thin" style="margin-top:6px"><i style="width:${p}%"></i></div></div>
            <span class="small num">${v ? `${v.correct}/${v.answered}` : '—'}</span></div>`;
        }).join('')}
      </section>
      <section class="card">
        <h2 class="h3" style="margin-bottom:4px">${esc(t('profile.byMode'))}</h2>
        ${MODE_ORDER.filter((m) => m !== 'category').map((m) => `<div class="cat-stat" style="grid-template-columns:1fr auto"><span style="font-size:14px">${esc(t(`modes.${m}.name`))}</span><span class="num" style="font-weight:700">${s.byMode[m]?.best ? fmt(s.byMode[m].best) : '—'}</span></div>`).join('')}
      </section>
      <p class="small center">${esc(t('profile.timePlayed'))}: ${esc(duration(s.timePlayedMs))}</p>`;

    // Chevron icons point right in lists.
    view.querySelectorAll('.list button > svg:last-child').forEach((svg) => { svg.style.cssText = 'width:18px;height:18px;transform:rotate(180deg);color:var(--dim)'; });

    return onAction(view, { go: (el) => go(el.dataset.to) });
  },
};
