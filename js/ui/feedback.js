// QuizMaster — toasts, modal dialogs and sound effects.

import { esc } from './dom.js';
import { icon } from './icons.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';

/* ---------- Toasts ---------- */

export function toast(text, iconName = 'star') {
  let box = document.querySelector('.toasts');
  if (!box) {
    box = document.createElement('div');
    box.className = 'toasts';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="gold">${icon(iconName)}</span><span>${esc(text)}</span>`;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 2800);
}

/* ---------- Modal dialog ---------- */

/**
 * Show a bottom-sheet dialog. Resolves with the id of the button pressed, or null.
 * buttons: [{ id, label, kind: 'primary'|'ghost'|'danger' }]
 */
export function dialog({ title, body = '', buttons = [] }) {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <h2 class="h2" id="dlg-title">${esc(title)}</h2>
      ${body ? `<p class="mut">${esc(body)}</p>` : ''}
      ${buttons.map((b) => `<button class="btn ${b.kind === 'primary' ? '' : b.kind || 'ghost'}" data-id="${esc(b.id)}">${esc(b.label)}</button>`).join('')}
    </div>`;
    const done = (v) => { back.remove(); resolve(v); };
    back.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-id]');
      if (b) done(b.dataset.id);
      else if (e.target === back) done(null);
    });
    document.body.appendChild(back);
    back.querySelector('button')?.focus();
  });
}

export const confirmDialog = (title, body, okLabel = t('common.confirm'), danger = false) =>
  dialog({
    title, body,
    buttons: [
      { id: 'ok', label: okLabel, kind: danger ? 'danger' : 'primary' },
      { id: 'cancel', label: t('common.cancel'), kind: 'ghost' },
    ],
  }).then((v) => v === 'ok');

/* ---------- Sound (Web Audio, no files needed) ---------- */

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + start);
  o.stop(a.currentTime + start + dur + 0.05);
}

const SOUNDS = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.04),
  ok: () => { tone(660, 0, 0.12, 'triangle'); tone(990, 0.09, 0.2, 'triangle'); },
  bad: () => { tone(220, 0, 0.18, 'sawtooth', 0.05); tone(165, 0.12, 0.25, 'sawtooth', 0.05); },
  tick: () => tone(1200, 0, 0.04, 'square', 0.025),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.07)),
  level: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, 'sine', 0.08)),
};

export function play(name) {
  try {
    if (!getState().settings.sound) return;
    SOUNDS[name]?.();
  } catch { /* sound is optional */ }
}
