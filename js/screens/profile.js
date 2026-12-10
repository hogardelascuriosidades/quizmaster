// Screen 10 — Profile and statistics.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { avatar } from '../ui/avatars.js';
import { t, lang } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { levelInfo } from '../progression/levels.js';
import { CATEGORIES } from '../engine/questions.js';
import { MODE_ORDER } from '../modes/index.js';
import { badgeIcon } from '../ui/parts.js';
import { columns, line } from '../ui/charts.js';
import { today } from '../storage.js';

function chartsMarkup(st) {
  const days = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = today(d);
    const h = st.history[key];
    const label = d.toLocaleDateString(lang(), { day: 'numeric', month: 'short' });
    days.push({ label, value: h ? h.correct : 0, tip: t('stats.dayTip', { d: label, n: h ? h.correct : 0, g: h ? h.games : 0 }) });
  }
  const recent = st.recent.slice(-15);
  const anyDays = days.some((d) => d.value > 0);
  return `<section class="card">
      <h2 class="h3">${esc(t('stats.daysTitle'))}</h2>
      <p class="tiny">${esc(t('stats.daysSub'))}</p>
      ${anyDays ? columns(days) : `<p class="small">${esc(t('stats.noData'))}</p>`}
    </section>
    <section class="card">
      <h2 class="h3">${esc(t('stats.scoreTitle'))}</h2>
      <p class="tiny">${esc(t('stats.scoreSub', { n: recent.length }))}</p>
      ${recent.length >= 2 ? line(recent.map((r, i) => ({ value: r.score, tip: t('stats.gameTip', { i: i + 1, mode: t(`modes.${r.mode}.name`), s: fmt(r.score), c: r.correct, a: r.answered }) }))) : `<p class="small">${esc(t('stats.noData'))}</p>`}
    </section>
    <p class="small center" id="tip" aria-live="polite">${esc(t('stats.tapHint'))}</p>`;
}

function duration(ms) {
  const m = Math.round(ms / 60000);
  return m < 60 ? t('profile.minutes', { n: m }) : t('profile.hours', { h: Math.floor(m / 60), m: m % 60 });
}

function catRows(s) {
  const rows = CATEGORIES.map((c) => {
    const v = s.byCategory[c.id];
    return { c, v, p: v && v.answered ? Math.round((v.correct / v.answered) * 100) : null };
  });
  const played = rows.filter((r) => r.p !== null && r.v.answered >= 5);
  const best = played.length >= 2 ? played.reduce((a, b) => (b.p > a.p ? b : a)) : null;
  const worst = played.length >= 2 ? played.reduce((a, b) => (b.p < a.p ? b : a)) : null;
  rows.sort((a, b) => (b.p ?? -1) - (a.p ?? -1));
  return rows.map(({ c, v, p }) => `<div class="cat-stat"><span class="cat-icon" style="--c:${c.color}">${icon(c.icon)}</span>
    <div><div style="font-size:14px;font-weight:600">${esc(t(`categories.${c.id}`))}
      ${best && best.c === c ? `<span class="tag ok">${esc(t('stats.best'))}</span>` : ''}${worst && worst.c === c ? `<span class="tag warn">${esc(t('stats.worst'))}</span>` : ''}</div>
      <div class="bar thin" style="margin-top:6px"><i style="width:${p ?? 0}%"></i></div></div>
    <span class="small num" style="text-align:right">${p === null ? '—' : `${p} %`}<br><span class="tiny">${v ? `${v.correct}/${v.answered}` : ''}</span></span></div>`).join('');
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
      ${chartsMarkup(st)}
      <section class="card">
        <h2 class="h3" style="margin-bottom:4px">${esc(t('profile.byCategory'))}</h2>
        <p class="tiny">${esc(t('stats.catSub'))}</p>
        ${catRows(s)}
      </section>
      <section class="card">
        <h2 class="h3" style="margin-bottom:4px">${esc(t('profile.byMode'))}</h2>
        ${MODE_ORDER.filter((m) => m !== 'category').map((m) => `<div class="cat-stat" style="grid-template-columns:1fr auto"><span style="font-size:14px">${esc(t(`modes.${m}.name`))}</span><span class="num" style="font-weight:700">${s.byMode[m]?.best ? fmt(s.byMode[m].best) : '—'}</span></div>`).join('')}
      </section>
      <p class="small center">${esc(t('profile.timePlayed'))}: ${esc(duration(s.timePlayedMs))}</p>`;

    // Chevron icons point right in lists.
    view.querySelectorAll('.list button > svg:last-child').forEach((svg) => { svg.style.cssText = 'width:18px;height:18px;transform:rotate(180deg);color:var(--dim)'; });

    return onAction(view, {
      go: (el) => go(el.dataset.to),
      tip: (el) => {
        const tip = view.querySelector('#tip');
        if (tip) tip.textContent = el.dataset.tip;
        view.querySelectorAll('.chart .mark.on').forEach((m) => m.classList.remove('on'));
        el.classList.add('on');
      },
    });
  },
};
