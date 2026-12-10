// QuizMaster — pieces of interface shared by several screens.

import { esc, fmt } from './dom.js';
import { icon, coin, flame } from './icons.js';
import { avatar } from './avatars.js';
import { t } from '../i18n.js';
import { levelInfo } from '../progression/levels.js';
import { ACHIEVEMENTS } from '../progression/achievements.js';

export function topbar(title, { backTo = 'home', right = '' } = {}) {
  return `<header class="topbar">
    <button class="icon-btn" data-action="back" data-to="${esc(backTo)}" aria-label="${esc(t('common.back'))}">${icon('back')}</button>
    <h1 class="h2">${esc(title)}</h1>${right}
  </header>`;
}

export function badgeIcon(state) {
  const id = state.profile.badge;
  if (!id || !state.achievements[id]) return '';
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  return a ? `<span class="gold" title="${esc(t(`achievements.${id}.name`))}" style="display:inline-flex;width:16px;height:16px">${icon(a.icon)}</span>` : '';
}

export function playerRow(state) {
  const lv = levelInfo(state.progress.xp);
  return `<div class="player">
    ${avatar(state.profile.avatar, state.profile.frame)}
    <div style="flex:1">
      <div class="row" style="gap:6px"><span class="name">${esc(state.profile.name)}</span>${badgeIcon(state)}</div>
      <div class="tiny">${esc(t('common.level', { n: lv.level }))} · <span class="num">${fmt(lv.into)} / ${fmt(lv.need)} XP</span></div>
    </div>
    <span class="pill" title="${esc(t('common.coins'))}">${coin(15)}<span class="num">${fmt(state.progress.coins)}</span></span>
  </div>
  <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(lv.pct * 100)}"><i style="width:${(lv.pct * 100).toFixed(1)}%"></i></div>`;
}

export function streakPill(n) {
  return `<span class="pill">${flame(15)}<span>${esc(t('home.streak', { n }))}</span></span>`;
}

/** Handle data-action="back" buttons. */
export function backHandler(go) {
  return { back: (el) => go(el.dataset.to || 'home') };
}
