// Friends — challenge by link: play 10 seeded questions, share a link, the rival plays the same ones.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';

const newSeed = () => Math.random().toString(36).slice(2, 10);

/** Read a challenge link's values; returns null when anything is wrong. */
export function parseChallenge(p) {
  const s = String(p.s || '');
  const n = String(p.n || '').trim().slice(0, 16);
  const score = Number(p.p);
  const correct = Number(p.c);
  if (!/^[a-z0-9]{4,16}$/.test(s) || !n) return null;
  if (!Number.isInteger(score) || score < 0 || score > 100000) return null;
  if (!Number.isInteger(correct) || correct < 0 || correct > 10) return null;
  return { seed: s, name: n, score, correct };
}

export function challengeLink(seed, name, score, correct) {
  const q = new URLSearchParams({ s: seed, n: name, p: String(score), c: String(correct) });
  return `${location.origin}${location.pathname}#/challenge?${q}`;
}

export default {
  tab: null,
  render(view, params) {
    const incoming = params.s ? parseChallenge(params) : null;
    const bad = params.s && !incoming;
    view.innerHTML = `
      ${topbar(t('challenge.title'), { backTo: 'home' })}
      ${incoming ? `
        <section class="card hero col center" style="gap:10px;padding:26px 18px">
          ${icon('swords')}
          <h2 class="h1">${esc(t('challenge.incoming', { name: incoming.name }))}</h2>
          <p class="small">${esc(t('challenge.incomingScore', { score: fmt(incoming.score), correct: incoming.correct }))}</p>
        </section>
        <button class="btn" data-action="accept">${esc(t('challenge.accept'))}</button>` : `
        ${bad ? `<p class="small" style="color:var(--bad)">${esc(t('challenge.invalid'))}</p>` : ''}
        <section class="card hero col" style="gap:10px">
          <div class="row" style="gap:10px">${icon('send')}<p class="small" style="flex:1">${esc(t('challenge.intro'))}</p></div>
        </section>
        <button class="btn" data-action="start">${esc(t('challenge.start'))}</button>`}`;
    view.querySelectorAll('.hero > svg').forEach((s) => { s.style.cssText = 'width:52px;height:52px;margin:0 auto;color:var(--gold)'; });
    return onAction(view, {
      back: (el) => go(el.dataset.to),
      start: () => go('game', { mode: 'challenge', seed: newSeed() }),
      accept: () => go('game', { mode: 'challenge', seed: incoming.seed, from: incoming.name, fs: incoming.score, fc: incoming.correct }),
    });
  },
};
