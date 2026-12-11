// Screen 6 — Results: score, record, rewards, level up, achievements and answer review.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon, coin, medalArt } from '../ui/icons.js';
import { t, lang } from '../i18n.js';
import { go } from '../router.js';
import { toast, play } from '../ui/feedback.js';
import { confetti } from '../ui/confetti.js';
import { getState, today } from '../storage.js';
import { parseChallenge, challengeLink } from './challenge.js';
import { starRow } from './story.js';
import { LEVELS, WORLDS } from '../progression/story.js';
import { missionsFor } from '../progression/missions.js';
import { shareCard } from '../ui/share.js';
import { CATEGORIES } from '../engine/questions.js';

function storyBlock(r) {
  if (!r.story) return '';
  const st = r.story;
  return `<div class="card hero story-result ${st.stars ? 'won' : 'lost'} col center" style="gap:6px">
    <b class="h2">${esc(st.stars ? t('story.passed') : t('story.failed'))}</b>
    ${starRow(st.stars)}
    ${st.first ? `<span class="pill">${coin(15)}+${fmt(st.coins)}</span>` : ''}
    ${st.nextWorld ? `<p class="small gold">${esc(t('story.newWorld', { cat: t(`categories.${st.nextWorld}`) }))}</p>` : ''}
  </div>`;
}

function missionLines(r) {
  const m = r.missions;
  if (!m || !m.done.length) return '';
  const list = missionsFor(today());
  return m.done.map((id) => {
    const x = list.find((y) => y.id === id);
    return x ? `<p class="small gold">${esc(t('missions.doneLine', { m: t(`missions.kinds.${x.kind}`, { n: fmt(x.target), cat: x.cat ? t(`categories.${x.cat}`) : '' }) }))}</p>` : '';
  }).join('') + `<span class="pill">${coin(15)}+${fmt(m.coins)} · +${fmt(m.xp)} XP</span>`
    + (m.bonusItem ? `<p class="small gold">${esc(t('missions.bonusLine', { name: t(`powerups.${m.bonusItem}`) }))}</p>` : '');
}

function challengeBlock(s, params) {
  if (s.mode !== 'challenge') return '';
  const rival = params.from ? parseChallenge({ s: params.seed, n: params.from, p: params.fs, c: params.fc }) : null;
  let head = '';
  if (rival) {
    const win = s.score === rival.score ? 0 : s.score > rival.score ? 1 : 2;
    const side = (n, name, score, correct) => `<div class="side ${win === n ? 'win' : ''}"><span class="small">${esc(name)}</span><b>${fmt(score)}</b><span class="tiny">${esc(t('duel.correct', { n: correct }))}</span></div>`;
    head = `<h2 class="h2">${esc(win === 1 ? t('results.challengeWin') : win === 2 ? t('results.challengeLose', { name: rival.name }) : t('results.challengeTie'))}</h2>
      <div class="versus" style="width:100%">${side(1, t('results.challengeYou'), s.score, s.correct)}<span class="vs">VS</span>${side(2, rival.name, rival.score, rival.correct)}</div>`;
  }
  return `${head}<button class="btn gold" data-action="share">${icon('share')}${esc(rival ? t('results.challengeReturn') : t('results.challengeShare'))}</button>`;
}

function storyButtons(r, params) {
  const lv = Number(params.lv) || 0;
  const next = r.story.stars > 0 && lv < LEVELS.length - 1;
  return `${next ? `<button class="btn" data-action="nextLevel">${esc(t('story.next'))}</button>` : ''}
    ${r.story.nextWorld ? `<button class="btn" data-action="map" data-cat="${r.story.nextWorld}">${esc(t('story.goWorld'))}</button>` : ''}
    <button class="btn ${next || r.story.nextWorld ? 'ghost' : ''}" data-action="again">${esc(r.story.stars ? t('story.retry') : t('story.tryAgain'))}</button>
    <button class="btn ghost" data-action="map" data-cat="${esc(params.cat)}">${esc(t('story.backMap'))}</button>`;
}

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
      ${storyBlock(r)}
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
      ${r.bonusItem ? `<p class="small gold">${esc(t('results.bonusItem', { name: t(`powerups.${r.bonusItem}`) }))}</p>` : ''}
      ${(r.event?.goals || []).map((g) => `<p class="small gold">${esc(t('results.eventGoal', { goal: t(`event.goalsShort.${g}`) }))}</p>`).join('')}
      ${r.event?.coins ? `<span class="pill">${coin(15)}+${fmt(r.event.coins)} · ${esc(t('event.title'))}</span>` : ''}
      ${r.event?.frame ? `<div class="card hero"><b class="h3">${esc(t('results.eventFrame'))}</b></div>` : ''}
      ${missionLines(r)}
      ${challengeBlock(s, params)}
      ${r.levelAfter > r.levelBefore ? `<div class="card hero"><b class="h3">${esc(t('results.levelUp', { n: r.levelAfter }))}</b></div>` : ''}
      ${r.dailyFirst ? `<p class="small gold">${esc(t('results.dailyBonus'))}</p>` : ''}
      ${r.rewards.fatigue && r.rewards.fatigue < 1 ? `<p class="small">${esc(t('results.fatigue'))}</p>` : ''}
      ${r.achievements.map((a) => `<div class="ach got"><span class="badge">${icon(a.icon)}</span><div style="text-align:left;flex:1"><b>${esc(t(`achievements.${a.id}.name`))}</b><span class="tiny">${esc(t(`achievements.${a.id}.desc`))}</span></div><span class="pill">${coin(13)}+${a.coins}</span></div>`).join('')}
      ${r.story ? storyButtons(r, params) : `<button class="btn" data-action="again">${esc(t('common.playAgain'))}</button>`}
      ${s.mode !== 'challenge' && s.answered ? `<button class="btn ghost" data-action="shareResult">${icon('share')}${esc(t('share.result'))}</button>` : ''}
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

    // The big score counts up from zero.
    const big = view.querySelector('.big-score');
    if (big && s.score > 0 && !document.documentElement.classList.contains('reduce-motion')) {
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 900);
        big.textContent = fmt(s.score * (1 - (1 - k) ** 3));
        if (k < 1 && big.isConnected) requestAnimationFrame(step);
      };
      big.textContent = '0';
      requestAnimationFrame(step);
    }
    if (r.levelAfter > r.levelBefore) setTimeout(() => play('level'), 400);
    const rivalLost = s.mode === 'challenge' && params.from && s.score > Number(params.fs);
    if (r.story?.stars === 3 || r.story?.nextWorld || v.title === 'perfect' || v.title === 'great' || r.event?.frame || r.levelAfter > r.levelBefore || r.newRecord || rivalLost) setTimeout(() => confetti(), 300);
    r.achievements.forEach((a, i) => setTimeout(() => { play('achievement'); toast(t('results.achievement', { name: t(`achievements.${a.id}.name`) }), a.icon); }, 900 + i * 900));
    if (r.rewards.coins > 0) setTimeout(() => play('coin'), 650);

    return onAction(view, {
      shareResult: async (el) => {
        el.disabled = true;
        try {
          const cat = s.category ? CATEGORIES.find((c) => c.id === s.category) : null;
          await shareCard({
            kicker: modeName,
            art: medalArt(v.medal === 'none' ? 'bronze' : v.medal),
            title: t(`results.titles.${v.title}`),
            big: fmt(s.score),
            sub: t('share.points'),
            stats: [[`${s.correct}/${s.answered}`, t('results.correct')], [s.bestStreak, t('results.bestStreak')], [`${avg} s`, t('results.avgTime')]],
            color: cat ? cat.color : '#a78bfa',
          }, t('share.resultText', { score: fmt(s.score), mode: modeName }), 'quizmaster-resultado.png');
        } finally { el.disabled = false; }
      },
      again: () => {
        if (s.mode === 'daily') return go('daily');
        if (s.mode === 'challenge') return go('challenge');
        go('game', { mode: s.mode, cat: params.cat, diff: params.diff, lv: params.lv }, { replace: true });
      },
      nextLevel: () => {
        const lv = (Number(params.lv) || 0) + 1;
        const L = LEVELS[lv];
        go('game', L.boss ? { mode: 'boss', cat: params.cat, lv } : { mode: 'story', cat: params.cat, lv, diff: L.diff }, { replace: true });
      },
      map: (el) => go('story', { cat: WORLDS.includes(el.dataset.cat) ? el.dataset.cat : undefined }),
      home: () => go('home'),
      share: async () => {
        const name = getState().profile.name || t('results.challengeYou');
        const url = challengeLink(params.seed, name, s.score, s.correct);
        const text = t('challenge.shareText', { score: fmt(s.score), correct: s.correct });
        try {
          if (navigator.share) { await navigator.share({ title: t('app.name'), text, url }); return; }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(`${text} ${url}`); toast(t('challenge.copied'), 'copy'); }
        catch { window.prompt(t('challenge.copied'), url); }
      },
    });
  },
};
