// Screen 2 — Home: player, daily challenge, quick modes.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon, coin } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState, today } from '../storage.js';
import { go } from '../router.js';
import { playerRow, streakPill } from '../ui/parts.js';
import { MODES } from '../modes/index.js';
import { DAILY_BONUS } from '../progression/rewards.js';
import { levelInfo } from '../progression/levels.js';
import { CATEGORIES } from '../engine/questions.js';
import { currentEvent, eventProgress, EVENT_GOALS } from '../progression/events.js';
import { missionsFor, missionProgress } from '../progression/missions.js';
import { onlineReady } from '../online/config.js';
import { totalStars, MAX_STARS, WORLDS, storyStars, worldUnlocked } from '../progression/story.js';
import { showTutorial } from '../ui/tutorial.js';

function missionsCard(st) {
  const day = today();
  const p = missionProgress(st, day);
  const list = missionsFor(day);
  return `<section class="card missions">
    <div class="row"><span class="kicker">${esc(t('missions.kicker'))}</span><span class="spacer"></span>
      <span class="tiny">${esc(p.bonus ? t('missions.allDone') : t('missions.bonusHint'))}</span></div>
    ${list.map((m) => {
      const v = Math.min(p.values[m.id] || 0, m.target);
      const done = !!p.done[m.id];
      return `<div class="mission ${done ? 'done' : ''}">
        <span class="goal-check">${icon(done ? 'check' : 'target')}</span>
        <div style="flex:1"><div class="small" style="color:var(--ink)">${esc(t(`missions.kinds.${m.kind}`, { n: fmt(m.target), cat: m.cat ? t(`categories.${m.cat}`) : '' }))}</div>
          <div class="bar thin"><i style="width:${((v / m.target) * 100).toFixed(0)}%"></i></div></div>
        <span class="pill">${coin(13)}${m.coins}</span>
      </div>`;
    }).join('')}
  </section>`;
}

function storyCard(st) {
  // The furthest open world is the one shown.
  let w = 0;
  WORLDS.forEach((c, i) => { if (worldUnlocked(st, i)) w = i; });
  const cat = CATEGORIES.find((c) => c.id === WORLDS[w]);
  const got = storyStars(st, cat.id).filter((x) => x > 0).length;
  return `<button class="card story-card" data-action="go" data-to="story" style="--c:${cat.color}">
    <span class="story-orb">${icon(cat.icon)}</span>
    <div style="flex:1;text-align:left"><span class="kicker">${esc(t('story.kicker'))}</span><br>
      <b class="h3">${esc(t('story.world', { n: w + 1, cat: t(`categories.${cat.id}`) }))}</b>
      <div class="tiny">${esc(t('story.homeLine', { a: got, b: 5, s: totalStars(st), m: MAX_STARS }))}</div></div>
    ${icon('chevron')}
  </button>`;
}

function eventCard(st) {
  const ev = currentEvent();
  const p = eventProgress(st);
  const cat = CATEGORIES.find((c) => c.id === ev.category);
  const done = EVENT_GOALS.filter((g) => p.done[g.id]).length;
  return `<button class="card event-card" data-action="go" data-to="event" style="--c:${cat.color}">
    <span class="event-ico">${icon(cat.icon)}</span>
    <div style="flex:1"><span class="kicker">${esc(t('event.kicker'))}</span><br>
      <b>${esc(t('event.name', { cat: t(`categories.${ev.category}`) }))}</b>
      <div class="tiny">${esc(p.complete ? t('event.completeShort') : t('event.progress', { a: done, b: EVENT_GOALS.length }))}</div>
      <div class="bar thin"><i style="width:${((done / EVENT_GOALS.length) * 100).toFixed(0)}%"></i></div></div>
    ${icon('chevron')}
  </button>`;
}

function tile(id, st, extra = '') {
  const m = MODES[id];
  const best = st.stats.byMode[id]?.best;
  const lv = levelInfo(st.progress.xp).level;
  const locked = m.minLevel && lv < m.minLevel;
  const sub = locked ? t('modes.expertLocked', { n: m.minLevel }) : best ? t('modes.best', { n: fmt(best) }) : t(`modes.${id}.desc`).split('.')[0];
  return `<button class="mode-tile ${extra}" data-action="mode" data-id="${id}">
    ${icon(locked ? 'lock' : m.icon)}<b>${esc(t(`modes.${id}.name`))}</b><span>${esc(sub)}</span></button>`;
}

export default {
  tab: 'home',
  render(view) {
    const st = getState();
    if (!st.settings.tutorialSeen && !st.stats.games) setTimeout(() => showTutorial(), 450);
    const done = st.daily.challenge.day === today();
    view.innerHTML = `
      ${playerRow(st)}
      <section class="card hero col" style="gap:8px">
        <div class="row"><span class="kicker">${esc(t('home.dailyKicker'))}</span><span class="spacer"></span>${streakPill(st.daily.streak)}</div>
        <h2 class="h2">${esc(t('home.dailyTitle'))}</h2>
        <p class="small">${esc(done ? t('home.dailyDone', { score: fmt(st.daily.challenge.score) }) : t('home.dailyReward', { coins: DAILY_BONUS.coins, xp: DAILY_BONUS.xp }))}</p>
        <button class="btn ${done ? 'ghost' : ''}" data-action="daily" style="margin-top:6px">${esc(done ? t('home.dailyView') : t('home.dailyCta'))}</button>
      </section>
      ${storyCard(st)}
      ${missionsCard(st)}
      ${eventCard(st)}
      <section class="friends">
        <h2 class="h3">${icon('users')}${esc(t('home.friendsTitle'))}</h2>
        <button data-action="go" data-to="duel">${icon('swords')}${esc(t('home.friendsDuel'))}</button>
        <button data-action="go" data-to="challenge">${icon('send')}${esc(t('home.friendsChallenge'))}</button>
        ${onlineReady() ? `<button class="online-btn" data-action="go" data-to="online">${icon('globe')}${esc(t('online.homeButton'))}</button>` : ''}
      </section>
      <div class="row" style="margin-top:4px"><h2 class="h3" style="flex:1">${esc(t('home.modesTitle'))}</h2>
        <button class="btn ghost small" data-action="modes">${esc(t('home.allModes'))}</button></div>
      <div class="grid-2">
        ${tile('classic', st)}${tile('timeattack', st)}${tile('survival', st)}${tile('expert', st, 'expert')}
        <button class="mode-tile wide review-tile" data-action="review">${icon('target')}<div><b>${esc(t('modes.review.name'))}</b><br><span>${esc(st.mistakes.length ? t('review.count', { n: st.mistakes.length }) : t('review.none'))}</span></div></button>
        <button class="mode-tile wide" data-action="cats">${icon('layers')}<div><b>${esc(t('modes.category.name'))}</b><br><span>${esc(t('modes.category.desc'))}</span></div></button>
      </div>
      <div class="quick">
        <button data-action="go" data-to="leaderboard">${icon('podium')}${esc(t('home.quickRanking'))}</button>
        <button data-action="go" data-to="customize">${icon('palette')}${esc(t('home.quickCustomize'))}</button>
        <button data-action="go" data-to="settings">${icon('gear')}${esc(t('home.quickSettings'))}</button>
      </div>`;

    return onAction(view, {
      daily: () => go('daily'),
      modes: () => go('modes'),
      cats: () => go('categories'),
      review: () => (getState().mistakes.length ? go('game', { mode: 'review' }) : go('modes')),
      go: (el) => go(el.dataset.to),
      mode: (el) => {
        const m = MODES[el.dataset.id];
        if (m.minLevel && levelInfo(getState().progress.xp).level < m.minLevel) return go('modes');
        go('game', { mode: el.dataset.id });
      },
    });
  },
};
