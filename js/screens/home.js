// Screen 2 — Home: player, daily challenge, quick modes.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState, today } from '../storage.js';
import { go } from '../router.js';
import { playerRow, streakPill } from '../ui/parts.js';
import { MODES } from '../modes/index.js';
import { DAILY_BONUS } from '../progression/rewards.js';
import { levelInfo } from '../progression/levels.js';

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
    const done = st.daily.challenge.day === today();
    view.innerHTML = `
      ${playerRow(st)}
      <section class="card hero col" style="gap:8px">
        <div class="row"><span class="kicker">${esc(t('home.dailyKicker'))}</span><span class="spacer"></span>${streakPill(st.daily.streak)}</div>
        <h2 class="h2">${esc(t('home.dailyTitle'))}</h2>
        <p class="small">${esc(done ? t('home.dailyDone', { score: fmt(st.daily.challenge.score) }) : t('home.dailyReward', { coins: DAILY_BONUS.coins, xp: DAILY_BONUS.xp }))}</p>
        <button class="btn ${done ? 'ghost' : ''}" data-action="daily" style="margin-top:6px">${esc(done ? t('home.dailyView') : t('home.dailyCta'))}</button>
      </section>
      <section class="friends">
        <h2 class="h3">${icon('users')}${esc(t('home.friendsTitle'))}</h2>
        <button data-action="go" data-to="duel">${icon('swords')}${esc(t('home.friendsDuel'))}</button>
        <button data-action="go" data-to="challenge">${icon('send')}${esc(t('home.friendsChallenge'))}</button>
      </section>
      <div class="row" style="margin-top:4px"><h2 class="h3" style="flex:1">${esc(t('home.modesTitle'))}</h2>
        <button class="btn ghost small" data-action="modes">${esc(t('home.allModes'))}</button></div>
      <div class="grid-2">
        ${tile('classic', st)}${tile('timeattack', st)}${tile('survival', st)}${tile('expert', st, 'expert')}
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
      go: (el) => go(el.dataset.to),
      mode: (el) => {
        const m = MODES[el.dataset.id];
        if (m.minLevel && levelInfo(getState().progress.xp).level < m.minLevel) return go('modes');
        go('game', { mode: el.dataset.id });
      },
    });
  },
};
