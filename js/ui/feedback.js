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

let master = null;
function out(a) {
  // One soft compressor + gentle echo so every sound feels rounder and never clips.
  if (master) return master;
  const comp = a.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 4;
  const delay = a.createDelay(); delay.delayTime.value = 0.09;
  const fb = a.createGain(); fb.gain.value = 0.18;
  const wet = a.createGain(); wet.gain.value = 0.22;
  master = a.createGain(); master.gain.value = 0.9;
  master.connect(comp); master.connect(delay); delay.connect(fb).connect(delay); delay.connect(wet).connect(comp);
  comp.connect(a.destination);
  return master;
}

/** One note: a main oscillator plus a quiet octave partial, with a smooth envelope. */
function tone(freq, start, dur, type = 'sine', gain = 0.08, { slide = 0, partial = 0.25 } = {}) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + start;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(out(a));
  [[1, 1], [2, partial]].forEach(([mult, level]) => {
    if (!level) return;
    const o = a.createOscillator();
    const lg = a.createGain();
    lg.gain.value = level;
    o.type = mult === 1 ? type : 'sine';
    o.frequency.setValueAtTime(freq * mult, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * mult * slide, t0 + dur);
    o.connect(lg).connect(g);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  });
}

/** Short filtered noise burst (used for whooshes and sparkles). */
function noise(start, dur, freq = 3000, gain = 0.05) {
  const a = audio();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(out(a));
  src.start(a.currentTime + start);
}

const SOUNDS = {
  tap: () => tone(880, 0, 0.05, 'sine', 0.035, { partial: 0 }),
  ok: () => { tone(784, 0, 0.16, 'triangle', 0.07); tone(1175, 0.08, 0.28, 'triangle', 0.07); noise(0.05, 0.12, 6000, 0.015); },
  bad: () => { tone(330, 0, 0.32, 'triangle', 0.08, { slide: 0.7 }); tone(247, 0.1, 0.34, 'sine', 0.05, { slide: 0.75 }); },
  tick: () => tone(1400, 0, 0.035, 'sine', 0.03, { partial: 0 }),
  go: () => { [523, 784, 1047].forEach((f) => tone(f, 0, 0.35, 'triangle', 0.05)); noise(0, 0.25, 2500, 0.03); },
  streak: (n = 3) => { const base = 523 * 2 ** (Math.min(n, 10) / 12); [0, 4, 7, 12].forEach((s, i) => tone(base * 2 ** (s / 12), i * 0.05, 0.18, 'triangle', 0.045)); },
  coin: () => { tone(988, 0, 0.08, 'square', 0.025, { partial: 0 }); tone(1319, 0.07, 0.25, 'square', 0.025, { partial: 0 }); },
  power: () => { tone(400, 0, 0.3, 'sine', 0.06, { slide: 3 }); noise(0, 0.3, 4000, 0.025); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.32, 'triangle', 0.06)); tone(1319, 0.42, 0.6, 'sine', 0.05); noise(0.4, 0.4, 7000, 0.02); },
  level: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.4, 'triangle', 0.06)); [523, 659, 784].forEach((f) => tone(f * 2, 0.55, 0.9, 'sine', 0.035)); noise(0.5, 0.6, 8000, 0.025); },
  achievement: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.35, 'sine', 0.05)); noise(0.2, 0.4, 9000, 0.02); },
};

/** Short vibration where the browser allows it (Android). iPhone Safari ignores it. */
export function buzz(pattern) {
  try { if (getState().settings.sound && navigator.vibrate) navigator.vibrate(pattern); } catch { /* optional */ }
}

export function play(name, arg) {
  try {
    if (!getState().settings.sound) return;
    SOUNDS[name]?.(arg);
  } catch { /* sound is optional */ }
}
