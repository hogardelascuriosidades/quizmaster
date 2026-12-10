// Screen 11 — Customisation: avatars, frames, colour themes and badges.

import { esc, fmt, onAction } from '../ui/dom.js';
import { icon, coin } from '../ui/icons.js';
import { avatar } from '../ui/avatars.js';
import { t } from '../i18n.js';
import { getState, update } from '../storage.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { levelInfo } from '../progression/levels.js';
import { CATALOG, itemStatus } from '../progression/unlockables.js';
import { ACHIEVEMENTS } from '../progression/achievements.js';
import { confirmDialog, toast, play } from '../ui/feedback.js';
import { applyTheme } from '../theme.js';
import { POWERUPS, MAX_STOCK, buy } from '../progression/powerups.js';

const itemName = (item) => t(item.name, { cat: item.cat ? t(`categories.${item.cat}`) : '' });

const FIELD = { avatars: 'avatar', frames: 'frame', themes: 'accent' };

function preview(kind, item, st) {
  if (kind === 'avatars') return avatar(item.id, st.profile.frame);
  if (kind === 'frames') return avatar(st.profile.avatar, item.id);
  return `<span class="swatch" style="background:radial-gradient(circle at 30% 30%, #fff6, transparent 45%), ${item.color}"></span>`;
}

export default {
  tab: 'profile',
  render(view) {
    const draw = () => {
      const st = getState();
      const lv = levelInfo(st.progress.xp).level;
      const section = (kind) => `
        <h2 class="h3">${esc(t(`customize.${kind}`))}</h2>
        <div class="shop-grid">
          ${CATALOG[kind].map((item) => {
            const status = itemStatus(kind, item, st, lv);
            const on = st.profile[FIELD[kind]] === item.id;
            const foot = on ? t('common.inUse')
              : status === 'owned' ? t('common.use')
              : status === 'level' ? t('common.unlockAtLevel', { n: item.level })
              : status === 'event' ? t('customize.eventOnly')
              : '';
            return `<button class="shop-item ${on ? 'on' : ''} ${status !== 'owned' ? 'locked' : ''}" data-action="item" data-kind="${kind}" data-id="${item.id}" aria-pressed="${on}">
              ${status !== 'owned' ? icon('lock', 'lock') : ''}
              ${preview(kind, item, st)}
              <span>${esc(itemName(item))}</span>
              ${status === 'buyable' ? `<span class="cost">${coin(12)}${fmt(item.cost)}</span>` : `<span class="tiny">${esc(foot)}</span>`}
            </button>`;
          }).join('')}
        </div>`;

      const badges = ACHIEVEMENTS.filter((a) => st.achievements[a.id]);
      view.innerHTML = `
        ${topbar(t('customize.title'), { backTo: 'profile', right: `<span class="pill">${coin(15)}<span class="num">${fmt(st.progress.coins)}</span></span>` })}
        <h2 class="h3">${esc(t('powerups.title'))}</h2>
        <p class="small">${esc(t('powerups.shopHint'))}</p>
        <div class="shop-grid">
          ${POWERUPS.map((p) => `<button class="shop-item" data-action="pu" data-id="${p.id}" aria-label="${esc(t(`powerups.${p.id}Desc`))}">
            <span class="pu-ico">${icon(p.icon)}</span><span>${esc(t(`powerups.${p.id}`))}</span>
            <span class="tiny">${esc(t('powerups.have', { n: st.progress.items?.[p.id] || 0 }))}</span>
            <span class="cost">${coin(12)}${fmt(p.cost)}</span></button>`).join('')}
        </div>
        ${section('avatars')}
        ${section('frames')}
        ${section('themes')}
        <h2 class="h3">${esc(t('customize.badges'))}</h2>
        <p class="small">${esc(t('customize.badgesHint'))}</p>
        <div class="shop-grid">
          <button class="shop-item ${!st.profile.badge ? 'on' : ''}" data-action="badge" data-id=""><span class="badge-big" style="background:var(--s2);color:var(--dim)">${icon('x')}</span><span>${esc(t('customize.noBadge'))}</span></button>
          ${ACHIEVEMENTS.map((a) => {
            const has = badges.includes(a);
            const on = st.profile.badge === a.id;
            return `<button class="shop-item ${on ? 'on' : ''} ${has ? '' : 'locked'}" data-action="badge" data-id="${a.id}" ${has ? '' : 'disabled'}>
              <span class="badge-big">${icon(has ? a.icon : 'lock')}</span><span>${esc(t(`achievements.${a.id}.name`))}</span></button>`;
          }).join('')}
        </div>`;
    };
    draw();

    return onAction(view, {
      back: (el) => go(el.dataset.to),
      pu: (el) => {
        const id = el.dataset.id;
        const p = POWERUPS.find((x) => x.id === id);
        const res = buy(id);
        if (res === 'coins') return toast(t('customize.notEnough', { n: fmt(p.cost - getState().progress.coins) }), 'info');
        if (res === 'full') return toast(t('powerups.full', { n: MAX_STOCK }), 'info');
        toast(`${t('powerups.bought')}: ${t(`powerups.${id}`)}`, p.icon);
        play('coin');
        draw();
      },
      badge: (el) => {
        update((s) => { s.profile.badge = el.dataset.id || null; });
        play('tap');
        draw();
      },
      item: async (el) => {
        const { kind, id } = el.dataset;
        const st = getState();
        const lv = levelInfo(st.progress.xp).level;
        const item = CATALOG[kind].find((x) => x.id === id);
        const status = itemStatus(kind, item, st, lv);
        if (status === 'level') return toast(t('customize.needLevel', { n: item.level }), 'lock');
        if (status === 'event') return toast(t('customize.eventOnlyLong'), 'calendar');
        if (status === 'buyable') {
          if (st.progress.coins < item.cost) return toast(t('customize.notEnough', { n: fmt(item.cost - st.progress.coins) }), 'info');
          const ok = await confirmDialog(
            t('customize.buyTitle', { name: itemName(item) }),
            t('customize.buyBody', { n: fmt(item.cost), have: fmt(st.progress.coins) }),
            t('common.buy'),
          );
          if (!ok) return;
          // Re-check inside the update in case anything changed while the dialog was open.
          let bought = false;
          update((s) => {
            if (s.progress.coins >= item.cost && !s.progress.owned[kind].includes(id)) {
              s.progress.coins -= item.cost;
              s.progress.owned[kind].push(id);
              bought = true;
            }
          });
          if (!bought) return;
          toast(t('customize.unlocked', { name: itemName(item) }), 'sparkle');
          play('win');
        }
        update((s) => { s.profile[FIELD[kind]] = id; });
        if (kind === 'themes') applyTheme();
        play('tap');
        draw();
      },
    });
  },
};
