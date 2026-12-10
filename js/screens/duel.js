// Friends — duel on the same phone: two players answer the same 10 questions in turns.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { toast, play } from '../ui/feedback.js';
import { confetti } from '../ui/confetti.js';

const newSeed = () => Math.random().toString(36).slice(2, 10);
const clean = (s) => String(s || '').trim().slice(0, 16);

function setup(view, params) {
  const p1 = params.p1 || getState().profile.name || '';
  const p2 = params.p2 || '';
  view.innerHTML = `
    ${topbar(t('duel.title'), { backTo: 'home' })}
    <section class="card hero col" style="gap:10px">
      <div class="row" style="gap:10px">${icon('users')}<p class="small" style="flex:1">${esc(t('duel.intro'))}</p></div>
    </section>
    <label class="col" style="gap:6px"><span class="small">${esc(t('duel.player1'))}</span>
      <input class="input" id="p1" maxlength="16" autocomplete="off" value="${esc(p1)}"></label>
    <label class="col" style="gap:6px"><span class="small">${esc(t('duel.player2'))}</span>
      <input class="input" id="p2" maxlength="16" autocomplete="off" value="${esc(p2)}"></label>
    <button class="btn" data-action="start">${icon('swords')}${esc(t('duel.start'))}</button>
    <p class="tiny center">${esc(t('duel.noRewards'))}</p>`;
  return onAction(view, {
    back: (el) => go(el.dataset.to),
    start: () => {
      const a = clean(view.querySelector('#p1').value);
      const b = clean(view.querySelector('#p2').value);
      if (!a || !b) return toast(t('duel.namesMissing'), 'info');
      go('game', { mode: 'duel', seed: newSeed(), turn: '1', p1: a, p2: b, turnName: a });
    },
  });
}

function handoff(view, params, state) {
  const s1 = state.s1;
  view.classList.add('no-tabs');
  view.innerHTML = `<div class="handoff">
    ${icon('swords', 'big')}
    <h1 class="h1">${esc(t('duel.handoffTitle', { name: params.p2 }))}</h1>
    <p class="small">${esc(t('duel.handoffBody', { prev: params.p1, score: fmt(s1.score), name: params.p2 }))}</p>
    <button class="btn" data-action="go">${esc(t('duel.handoffGo'))}</button>
  </div>`;
  return onAction(view, {
    go: () => go('game', { mode: 'duel', seed: params.seed, turn: '2', p1: params.p1, p2: params.p2, turnName: params.p2 }, { replace: true, state: { s1 } }),
  });
}

function result(view, params, state) {
  const { s1, s2 } = state;
  view.classList.add('no-tabs');
  const win = s1.score === s2.score ? 0 : s1.score > s2.score ? 1 : 2;
  const side = (n, name, s) => `<div class="side ${win === n ? 'win' : ''}">
    <span class="small">${esc(name)}</span><b>${fmt(s.score)}</b>
    <span class="tiny">${esc(t('duel.correct', { n: s.correct }))}</span></div>`;
  view.innerHTML = `
    <div class="col center" style="gap:6px;margin-top:20px">${icon('swords', 'big')}
      <h1 class="h1">${esc(win ? t('duel.winner', { name: win === 1 ? params.p1 : params.p2 }) : t('duel.tie'))}</h1></div>
    <div class="versus">${side(1, params.p1, s1)}<span class="vs">VS</span>${side(2, params.p2, s2)}</div>
    <button class="btn" data-action="rematch">${esc(t('duel.rematch'))}</button>
    <button class="btn ghost" data-action="home">${esc(t('duel.home'))}</button>
    <p class="tiny center">${esc(t('duel.noRewards'))}</p>`;
  view.querySelectorAll('svg.big').forEach((s) => { s.style.cssText = 'width:64px;height:64px;margin:0 auto;color:var(--gold)'; });
  setTimeout(() => { play('win'); confetti(); }, 250);
  return onAction(view, {
    // Rematch: player 2 starts this time.
    rematch: () => go('game', { mode: 'duel', seed: newSeed(), turn: '1', p1: params.p2, p2: params.p1, turnName: params.p2 }),
    home: () => go('home'),
  });
}

export default {
  tab: null,
  render(view, params, state) {
    if (params.step === 'handoff' && state?.s1) return handoff(view, params, state);
    if (params.step === 'result' && state?.s1 && state?.s2) return result(view, params, state);
    return setup(view, params);
  },
};
