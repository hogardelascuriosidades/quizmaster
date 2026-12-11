// Screen 9 — Achievements and category medals.

import { esc, onAction } from '../ui/dom.js';
import { shareCard, badgeArt } from '../ui/share.js';
import { icon, coin, medalArt } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { ACHIEVEMENTS, categoryMedal } from '../progression/achievements.js';
import { CATEGORIES } from '../engine/questions.js';

export default {
  tab: 'achievements',
  render(view) {
    const st = getState();
    const got = ACHIEVEMENTS.filter((a) => st.achievements[a.id]).length;
    const sorted = [...ACHIEVEMENTS].sort((a, b) => (st.achievements[b.id] ? 1 : 0) - (st.achievements[a.id] ? 1 : 0));
    view.innerHTML = `
      <h1 class="h1">${esc(t('achievementsScreen.title'))}</h1>
      <div class="col" style="gap:6px">
        <p class="small">${esc(t('achievementsScreen.progress', { a: got, b: ACHIEVEMENTS.length }))}</p>
        <div class="bar gold"><i style="width:${((got / ACHIEVEMENTS.length) * 100).toFixed(1)}%"></i></div>
      </div>
      <h2 class="h3">${esc(t('achievementsScreen.medals'))}</h2>
      <div class="medal-row">
        ${CATEGORIES.map((c) => {
          const m = categoryMedal(st, c.id);
          const sub = m.next ? t('achievementsScreen.medalNext', { n: m.next.correct - m.correct }) : t('achievementsScreen.medalMax');
          return `<div class="medal-cell">${medalArt(m.tier)}<b style="color:var(--ink);font-size:11.5px">${esc(t(`categories.${c.id}`))}</b><span>${esc(t(`medal.${m.tier}`))}</span><span>${esc(sub)}</span></div>`;
        }).join('')}
      </div>
      <h2 class="h3">${esc(t('achievementsScreen.list'))}</h2>
      <div class="col" style="gap:8px">
        ${sorted.map((a) => {
          const has = !!st.achievements[a.id];
          const inner = `<span class="badge">${icon(has ? a.icon : 'lock')}</span>
            <div style="flex:1"><b>${esc(t(`achievements.${a.id}.name`))}</b><span class="tiny">${esc(t(`achievements.${a.id}.desc`))}</span></div>
            ${has ? `<span class="ach-share" aria-hidden="true">${icon('share')}</span>` : `<span class="pill" style="font-size:12px">${coin(13)}${a.coins}</span>`}`;
          return has
            ? `<button class="ach got" data-action="shareAch" data-id="${a.id}" aria-label="${esc(t('share.achievementLabel', { name: t(`achievements.${a.id}.name`) }))}">${inner}</button>`
            : `<div class="ach locked">${inner}</div>`;
        }).join('')}
      </div>`;
    return onAction(view, {
      shareAch: (el) => {
        const a = ACHIEVEMENTS.find((x) => x.id === el.dataset.id);
        if (!a) return;
        const name = t(`achievements.${a.id}.name`);
        shareCard({
          kicker: t('share.unlocked'),
          art: badgeArt(icon(a.icon)),
          title: name,
          sub: t(`achievements.${a.id}.desc`),
          stats: [[`${got}/${ACHIEVEMENTS.length}`, t('share.achievementsStat')]],
          color: '#e6c27a',
        }, t('share.achievementText', { name }), 'quizmaster-logro.png');
      },
    });
  },
};
