// Screen 8 — Local leaderboard (best games on this device, per mode).

import { esc, fmt, onAction } from '../ui/dom.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { MODE_ORDER } from '../modes/index.js';

let current = 'classic';

export default {
  tab: 'profile',
  render(view) {
    const st = getState();
    const modes = MODE_ORDER.filter((m) => m !== 'category');
    const draw = () => {
      const board = st.leaderboard[current] || [];
      view.innerHTML = `
        ${topbar(t('leaderboard.title'), { backTo: 'profile' })}
        <p class="small">${esc(t('leaderboard.subtitle'))}</p>
        <div class="seg" style="overflow-x:auto;scrollbar-width:none">
          ${modes.map((m) => `<button class="${m === current ? 'on' : ''}" style="flex:none;padding:0 12px" data-action="tab" data-m="${m}">${esc(t(`modes.${m}.name`))}</button>`).join('')}
        </div>
        <div class="list" style="display:block">
          ${board.length ? board.map((e, i) => `<div class="rank ${i === 0 ? 'top1' : ''}"><span class="pos">${i + 1}</span>
            <div style="flex:1"><b>${esc(e.name)}</b><div class="tiny">${esc(e.date.split('-').reverse().join('/'))} · ${e.correct}/${e.answered}</div></div>
            <span class="pts">${esc(t('leaderboard.pts', { n: fmt(e.score) }))}</span></div>`).join('')
            : `<p class="empty">${esc(t('leaderboard.empty'))}</p>`}
        </div>`;
      view.querySelector('.seg .on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
    };
    draw();
    return onAction(view, {
      back: (el) => go(el.dataset.to),
      tab: (el) => { current = el.dataset.m; draw(); },
    });
  },
};
