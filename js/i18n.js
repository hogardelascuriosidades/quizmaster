// QuizMaster — central translation system.
// All interface text lives in /i18n/<lang>.json. Screens call t('key') and never hard-code text.

export const LANGUAGES = [
  { code: 'es', name: 'Español', ready: true },
  { code: 'ca', name: 'Català', ready: false },
  { code: 'en', name: 'English', ready: false },
];

const FALLBACK = 'es';
let dict = {};
let fallbackDict = {};
let current = FALLBACK;

async function loadDict(lang) {
  const res = await fetch(`i18n/${lang}.json`);
  if (!res.ok) throw new Error(`i18n ${lang}: ${res.status}`);
  return res.json();
}

export async function initI18n(lang = FALLBACK) {
  fallbackDict = await loadDict(FALLBACK);
  const want = LANGUAGES.find((l) => l.code === lang && l.ready) ? lang : FALLBACK;
  dict = want === FALLBACK ? fallbackDict : await loadDict(want).catch(() => fallbackDict);
  current = want;
  document.documentElement.lang = current;
}

export const lang = () => current;

function lookup(obj, key) {
  return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
}

/**
 * Translate a key. Params replace {name} placeholders.
 * A value may be { one, other } for plurals, chosen by params.n.
 */
export function t(key, params = {}) {
  let v = lookup(dict, key);
  if (v === undefined) v = lookup(fallbackDict, key);
  if (v === undefined) return key;
  if (typeof v === 'object' && 'other' in v) v = params.n === 1 ? v.one : v.other;
  return String(v).replace(/\{(\w+)\}/g, (_, k) => (params[k] ?? `{${k}}`));
}
