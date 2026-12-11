// About screen: the game, its creator, the version and credits.

import { esc, fmt, onAction, $ } from '../ui/dom.js';
import { t } from '../i18n.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { icon, logo } from '../ui/icons.js';
import { APP_VERSION } from '../theme.js';
import { getPool } from '../engine/bank.js';
import { CATEGORIES } from '../engine/questions.js';
import { toast } from '../ui/feedback.js';

export const CREATOR = 'Joan';
const APP_URL = 'https://hogardelascuriosidades.github.io/quizmaster/';

export default {
  tab: 'profile',
  render(view) {
    view.innerHTML = `
      ${topbar(t('about.title'), { backTo: 'settings' })}
      <section class="about-hero">
        ${logo('logo about-logo')}
        <h2 class="h1">QuizMaster</h2>
        <p class="small">${esc(t('settings.version', { v: APP_VERSION }))}</p>
        <p class="about-by">${esc(t('about.createdBy', { name: CREATOR }))}</p>
      </section>
      <div class="about-stats">
        <div><b id="aq">—</b><span>${esc(t('about.questions'))}</span></div>
        <div><b>${CATEGORIES.length}</b><span>${esc(t('about.categories'))}</span></div>
        <div><b>3</b><span>${esc(t('about.languages'))}</span></div>
      </div>
      <ul class="list about-list">
        <li>${icon('shield')}<span>${esc(t('about.noAds'))}</span></li>
        <li>${icon('download')}<span>${esc(t('about.offline'))}</span></li>
        <li>${icon('users')}<span>${esc(t('about.online'))}</span></li>
      </ul>
      <button class="btn" data-action="shareApp">${icon('share')}${esc(t('about.share'))}</button>
      <p class="tiny about-credits">${esc(t('about.credits'))}</p>`;
    getPool().then((p) => { const el = $('#aq', view); if (el) el.textContent = fmt(p.length); }).catch(() => {});
    return onAction(view, {
      back: (el) => go(el.dataset.to),
      shareApp: async () => {
        try {
          if (navigator.share) { await navigator.share({ title: 'QuizMaster', text: t('about.shareText'), url: APP_URL }); return; }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(APP_URL); toast(t('backup.copied'), 'copy'); } catch { /* nothing else to do */ }
      },
    });
  },
};
