// Screen 4 — Categories: choose a category and difficulty.

import { esc, onAction } from '../ui/dom.js';
import { icon, medalArt } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { CATEGORIES } from '../engine/questions.js';
import { categoryMedal } from '../progression/achievements.js';
import { topbar } from '../ui/parts.js';
import { play } from '../ui/feedback.js';

const DIFFS = ['any', 'easy', 'medium', 'hard'];
let lastDiff = 'any';

export default {
  tab: 'play',
  render(view) {
    const st = getState();
    const draw = () => {
      view.innerHTML = `
        ${topbar(t('categories.title'), { backTo: 'modes' })}
        <div class="seg" role="radiogroup" aria-label="${esc(t('categories.difficulty'))}">
          ${DIFFS.map((d) => `<button role="radio" aria-checked="${d === lastDiff}" class="${d === lastDiff ? 'on' : ''}" data-action="diff" data-d="${d}">${esc(t(`difficulty.${d}`))}</button>`).join('')}
        </div>
        <div class="grid-2">
          ${CATEGORIES.map((c) => {
            const s = st.stats.byCategory[c.id];
            const acc = s && s.answered ? Math.round((s.correct / s.answered) * 100) : null;
            const medal = categoryMedal(st, c.id);
            const pct = medal.next ? Math.min(1, medal.correct / medal.next.correct) : 1;
            return `<button class="cat-tile" data-action="cat" data-id="${c.id}">
              <div class="row"><span class="cat-icon" style="--c:${c.color}">${icon(c.icon)}</span><span class="spacer"></span>
              ${medal.tier !== 'none' ? `<span style="width:26px">${medalArt(medal.tier)}</span>` : ''}</div>
              <b>${esc(t(`categories.${c.id}`))}</b>
              <span class="tiny">${esc(acc === null ? t('categories.notPlayed') : t('categories.accuracy', { n: acc }))}</span>
              <div class="bar thin"><i style="width:${(pct * 100).toFixed(0)}%"></i></div>
            </button>`;
          }).join('')}
        </div>`;
    };
    draw();
    return onAction(view, {
      back: (el) => go(el.dataset.to),
      diff: (el) => { lastDiff = el.dataset.d; play('tap'); draw(); },
      cat: (el) => go('game', { mode: 'category', cat: el.dataset.id, diff: lastDiff }),
    });
  },
};
