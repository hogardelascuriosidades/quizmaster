// Screen 3 — Mode selection.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { MODES, MODE_ORDER, FRIEND_MODES } from '../modes/index.js';
import { levelInfo } from '../progression/levels.js';
import { toast } from '../ui/feedback.js';

export default {
  tab: 'play',
  render(view) {
    const st = getState();
    const lv = levelInfo(st.progress.xp).level;
    view.innerHTML = `
      <h1 class="h1">${esc(t('modes.title'))}</h1>
      <div class="col" style="gap:10px">
      ${MODE_ORDER.map((id) => {
        const m = MODES[id];
        const locked = m.minLevel && lv < m.minLevel;
        const best = st.stats.byMode[id]?.best;
        return `<button class="mode-tile wide ${id === 'expert' ? 'expert' : ''}" style="grid-column:auto" data-action="mode" data-id="${id}" ${locked ? 'aria-disabled="true"' : ''}>
          ${icon(locked ? 'lock' : m.icon)}
          <div style="flex:1"><b>${esc(t(`modes.${id}.name`))}</b><br><span>${esc(t(`modes.${id}.desc`))}</span>
          ${locked ? `<br><span class="gold">${esc(t('modes.expertLocked', { n: m.minLevel }))}</span>` : best ? `<br><span class="gold">${esc(t('modes.best', { n: fmt(best) }))}</span>` : ''}</div>
        </button>`;
      }).join('')}
      </div>
      <h2 class="h3" style="margin-top:8px">${esc(t('modes.moreTitle'))}</h2>
      <div class="col" style="gap:10px">
        <button class="mode-tile wide" style="grid-column:auto" data-action="story">${icon('star')}<div style="flex:1"><b>${esc(t('modes.story.name'))}</b><br><span>${esc(t('modes.story.desc'))}</span></div></button>
        <button class="mode-tile wide" style="grid-column:auto" data-action="review">${icon('target')}<div style="flex:1"><b>${esc(t('modes.review.name'))}</b><br><span>${esc(t('modes.review.desc'))}</span>
          <br><span class="gold">${esc(st.mistakes.length ? t('review.count', { n: st.mistakes.length }) : t('review.none'))}</span></div></button>
      </div>
      <h2 class="h3" style="margin-top:8px">${esc(t('modes.friendsTitle'))}</h2>
      <div class="col" style="gap:10px">
      ${FRIEND_MODES.map((id) => `<button class="mode-tile wide" style="grid-column:auto" data-action="friend" data-id="${id}">
          ${icon(MODES[id].icon)}<div style="flex:1"><b>${esc(t(`modes.${id}.name`))}</b><br><span>${esc(t(`modes.${id}.desc`))}</span></div></button>`).join('')}
      </div>`;

    return onAction(view, {
      friend: (el) => go(el.dataset.id),
      story: () => go('story'),
      review: () => (getState().mistakes.length ? go('game', { mode: 'review' }) : toast(t('review.empty'), 'check')),
      mode: (el) => {
        const id = el.dataset.id;
        const m = MODES[id];
        if (m.minLevel && lv < m.minLevel) return toast(t('modes.expertLocked', { n: m.minLevel }), 'lock');
        if (id === 'category') return go('categories');
        if (id === 'daily') return go('daily');
        go('game', { mode: id });
      },
    });
  },
};
