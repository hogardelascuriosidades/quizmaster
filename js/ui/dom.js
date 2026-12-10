// QuizMaster — small DOM helpers.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text before it goes into an HTML string. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Format a number the Spanish way (1.234). */
export function fmt(n, lang = 'es') {
  return new Intl.NumberFormat(lang).format(Math.round(n || 0));
}

/** Delegate clicks on elements with [data-action] inside root. */
export function onAction(root, handlers) {
  const fn = (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !root.contains(el)) return;
    const h = handlers[el.dataset.action];
    if (h) h(el, e);
  };
  root.addEventListener('click', fn);
  return () => root.removeEventListener('click', fn);
}
