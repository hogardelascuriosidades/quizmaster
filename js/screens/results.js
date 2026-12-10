// Screen 6 — Results: score, record, rewards, level up, achievements and answer review.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon, coin, medalArt } from '../ui/icons.js';
import { t, lang } from '../i18n.js';
import { go } from '../router.js';
import { toast, play } from '../ui/feedback.js';

function verdict(summary) {
  const acc = summary.answered ? summary.correct / summary.answered : 0;
  if (summary.perfect || (acc === 1 && summary.answered >= 5)) return { title: 'perfect', medal: 'gold' };
  if (acc >= 0.7) return { title: 'great', medal: acc >= 0.9 ? 'gold' : 'silver' };
  if (acc >= 0.4) return { title: 'good', medal: 'bronze' };
  return { title: 'keep', medal: 'none' };
}

export default {
  tab: null,
  render(view, params, state) {
    if (!state || !state.summary) { go('home', {}, { replace: true }); return; }
    view.classList.add('no-tabs', 'results');
    const { summary: s, record: r } = state;
    const v = verdict(s);
    const modeName = t(`modes.${s.mode}.name`) + (s.category ? ` · ${t(`categories.${s.category}`)}` : '');
    const avg = (s.avgMs / 1000).toLocaleString(lang(), { maximumFractionDigits: 1 });

    view.innerHTML = `
      <p class="small">${esc(t('results.finished', { mode: modeName }))}</p>
      ${medalArt(v.medal, 'medal')}
      <h1 class="h1">${esc(t(`results.titles.${v.title}`))}</h1>
      <div class="big-score">${fmt(s.score)}</div>
      ${r.newRecord ? `<p class="gold" style="font-weight:700">${esc(t('results.newRecord'))}</p>` : ''}
      ${r.rank ? `<p class="small">${esc(t('results.rank', { n: r.rank }))}</p>` : ''}
      <div class="grid-3">
        <div class="stat"><b>${s.correct}/${s.answered}</b><span>${esc(t('results.correct'))}</span></div>
        <div class="stat"><b>${s.bestStreak}</b><span>${esc(t('results.bestStreak'))}</span></div>
        <div class="stat"><b>${esc(avg)} s</b><span>${esc(t('results.avgTime'))}</span></div>
      </div>
      <div class="rewards" aria-label="${esc(t('results.rewards'))}">
        <span class="pill acc">+${fmt(r.rewards.xp)} XP</span>
        <span class="pill">${coin(15)}+${fmt(r.rewards.coins)}</span>
      </div>
      ${r.levelAfter > r.levelBefore ? `<div class="card hero"><b class="h3">${esc(t('results.levelUp', { n: r.levelAfter }))}</b></div>` : ''}
      ${r.dailyFirst ? `<p class="small gold">${esc(t('results.dailyBonus'))}</p>` : ''}
      ${r.rewards.fatigue && r.rewards.fatigue < 1 ? `<p class="small">${esc(t('results.fatigue'))}</p>` : ''}
      ${r.achievements.map((a) => `<div class="ach got"><span class="badge">${icon(a.icon)}</span><div style="text-align:left;flex:1"><b>${esc(t(`achievements.${a.id}.name`))}</b><span class="tiny">${esc(t(`achievements.${a.id}.desc`))}</span></div><span class="pill">${coin(13)}+${a.coins}</span></div>`).join('')}
      <button class="btn" data-action="again">${esc(t('common.playAgain'))}</button>
      <button class="btn ghost" data-action="home">${esc(t('common.home'))}</button>
      <details class="card review">
        <summary class="h3">${esc(t('results.review'))}</summary>
        <ul>${s.log.map((e, i) => `<li>
          <div class="q">${i + 1}. ${esc(e.question)}</div>
          <div class="a-ok">${icon('check', '')} ${esc(e.answers[e.correctIndex])}</div>
          ${e.correct ? '' : `<div class="a-bad">${esc(e.picked < 0 ? t('results.noAnswer') : t('results.yourAnswer', { a: e.answers[e.picked] }))}</div>`}
          <div class="tiny" style="margin-top:4px">${esc(e.explanation)}</div>
        </li>`).join('')}</ul>
      </details>`;

    // Inline icons inside review rows are too big by default.
    view.querySelectorAll('.review svg').forEach((svg) => { svg.style.cssText = 'width:15px;height:15px;display:inline;vertical-align:-2px'; });

    if (r.levelAfter > r.levelBefore) setTimeout(() => play('level'), 400);
    r.achievements.forEach((a, i) => setTimeout(() => toast(t('results.achievement', { name: t(`achievements.${a.id}.name`) }), a.icon), 600 + i * 900));

    return onAction(view, {
      again: () => {
        if (s.mode === 'daily') return go('daily');
        go('game', { mode: s.mode, cat: params.cat, diff: params.diff }, { replace: true });
      },
      home: () => go('home'),
    });
  },
};
