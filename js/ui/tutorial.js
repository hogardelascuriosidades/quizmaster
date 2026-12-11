// QuizMaster — short welcome tutorial (a few cards), shown once before the first game.

import { esc } from './dom.js';
import { icon } from './icons.js';
import { t } from '../i18n.js';
import { update } from '../storage.js';
import { play } from './feedback.js';

const STEPS = [
  { id: 's1', icon: 'brain', color: '#a78bfa' },
  { id: 's2', icon: 'bolt', color: '#f59e0b' },
  { id: 's3', icon: 'fifty', color: '#22d3ee' },
  { id: 's4', icon: 'star', color: '#e6c27a' },
  { id: 's5', icon: 'gear', color: '#34d399' },
];

export function showTutorial() {
  if (document.querySelector('.tutorial')) return Promise.resolve();
  return new Promise((resolve) => {
    let i = 0;
    const back = document.createElement('div');
    back.className = 'modal-backdrop tutorial';
    const draw = () => {
      const s = STEPS[i];
      const last = i === STEPS.length - 1;
      back.innerHTML = `<div class="modal tut-card" role="dialog" aria-modal="true" aria-labelledby="tut-title">
        <span class="tut-ico" style="--c:${s.color}">${icon(s.icon)}</span>
        <h2 class="h2 center" id="tut-title">${esc(t(`tutorial.${s.id}.title`))}</h2>
        <p class="mut center">${esc(t(`tutorial.${s.id}.text`))}</p>
        <div class="tut-dots" aria-label="${esc(t('tutorial.step', { n: i + 1, total: STEPS.length }))}">${STEPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <button class="btn" data-id="next">${esc(last ? t('tutorial.start') : t('tutorial.next'))}</button>
        ${last ? '' : `<button class="btn ghost" data-id="skip">${esc(t('tutorial.skip'))}</button>`}
      </div>`;
      back.querySelector('[data-id=next]').focus();
    };
    const close = () => {
      update((st) => { st.settings.tutorialSeen = true; });
      back.remove();
      resolve();
    };
    back.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-id]');
      if (!b) return;
      play('tap');
      if (b.dataset.id === 'skip') return close();
      if (i < STEPS.length - 1) { i += 1; draw(); } else close();
    });
    draw();
    document.body.appendChild(back);
  });
}
