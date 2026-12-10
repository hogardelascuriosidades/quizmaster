// QuizMaster — the loaded question bank for the current language (loaded once, then kept in memory).

import { loadAll } from './questions.js';
import { lang } from '../i18n.js';

let pending = null;
let loadedLang = null;

export function getPool() {
  if (!pending || loadedLang !== lang()) {
    loadedLang = lang();
    pending = loadAll(loadedLang).catch((err) => { pending = null; throw err; });
  }
  return pending;
}
