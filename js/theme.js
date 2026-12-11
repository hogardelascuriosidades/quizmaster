// QuizMaster — apply the player's look: colour theme, light/dark mode, text size and motion preference.

import { getState } from './storage.js';

export const APP_VERSION = '1.10.1';

const lightQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: light)') : null;
let listening = false;

/** 'light' or 'dark', resolving the 'auto' setting with the phone's own setting. */
export function currentMode() {
  const a = getState().settings.appearance || 'dark';
  if (a === 'auto') return lightQuery && lightQuery.matches ? 'light' : 'dark';
  return a;
}

export function applyTheme() {
  const st = getState();
  const root = document.documentElement;
  if (st.profile.accent && st.profile.accent !== 'violet') root.dataset.accent = st.profile.accent;
  else delete root.dataset.accent;
  root.classList.toggle('reduce-motion', !!st.settings.reduceMotion);
  const mode = currentMode();
  if (mode === 'light') root.dataset.mode = 'light'; else delete root.dataset.mode;
  const size = st.settings.textSize || 'm';
  if (size !== 'm') root.dataset.text = size; else delete root.dataset.text;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'light' ? '#f4f3fb' : '#07080f');
  if (!listening && lightQuery && lightQuery.addEventListener) {
    listening = true;
    lightQuery.addEventListener('change', () => { if ((getState().settings.appearance || 'dark') === 'auto') applyTheme(); });
  }
}
