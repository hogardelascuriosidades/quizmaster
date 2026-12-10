// QuizMaster — apply the player's colour theme and motion preference to the page.

import { getState } from './storage.js';

export const APP_VERSION = '1.1.0';

export function applyTheme() {
  const st = getState();
  const root = document.documentElement;
  if (st.profile.accent && st.profile.accent !== 'violet') root.dataset.accent = st.profile.accent;
  else delete root.dataset.accent;
  root.classList.toggle('reduce-motion', !!st.settings.reduceMotion);
}
