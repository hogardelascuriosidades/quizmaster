// Story mode: a map of worlds (one per category). Each world has four levels and a boss.

import { esc, onAction } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { toast } from '../ui/feedback.js';
import { CATEGORIES } from '../engine/questions.js';
import { WORLDS, LEVELS, LEVEL_COUNT, PASS_CORRECT, storyStars, worldUnlocked, levelUnlocked, totalStars, MAX_STARS } from '../progression/story.js';

const starRow = (n, max = 3) => `<span class="stars" aria-label="${n}/${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`;

function worldList(st) {
  return `
    ${topbar(t('story.title'), { backTo: 'home' })}
    <section class="card hero story-hero col center" style="gap:6px">
      <span class="kicker">${esc(t('story.kicker'))}</span>
      <b class="h2">${esc(t('story.stars', { a: totalStars(st), b: MAX_STARS }))}</b>
      <div class="bar"><i style="width:${((totalStars(st) / MAX_STARS) * 100).toFixed(1)}%"></i></div>
      <p class="small">${esc(t('story.intro'))}</p>
    </section>
    <div class="worlds">
      ${WORLDS.map((cat, i) => {
        const c = CATEGORIES.find((x) => x.id === cat);
        const open = worldUnlocked(st, i);
        const s = storyStars(st, cat);
        const got = s.reduce((a, b) => a + b, 0);
        const beat = s[4] > 0;
        return `<button class="world ${open ? '' : 'locked'} ${beat ? 'beat' : ''}" style="--c:${c.color}" data-action="world" data-id="${cat}" ${open ? '' : 'aria-disabled="true"'}>
          <span class="world-n">${i + 1}</span>
          <span class="world-ico">${icon(open ? c.icon : 'lock')}</span>
          <div style="flex:1;text-align:left"><b>${esc(t('story.world', { n: i + 1, cat: t(`categories.${cat}`) }))}</b><br>
            <span class="tiny">${esc(open ? t('story.worldStars', { a: got, b: LEVELS.length * 3 }) : t('story.lockedWorld', { cat: t(`categories.${WORLDS[i - 1]}`) }))}</span></div>
          ${beat ? icon('crown') : icon('chevron')}
        </button>`;
      }).join('')}
    </div>`;
}

function worldMap(st, cat) {
  const c = CATEGORIES.find((x) => x.id === cat);
  const s = storyStars(st, cat);
  const i = WORLDS.indexOf(cat);
  // Nodes zig-zag down the path; the last one is the boss.
  const xs = [22, 70, 30, 72, 50];
  const nodes = LEVELS.map((lv, j) => {
    const open = levelUnlocked(st, cat, j);
    const label = lv.boss ? t('story.boss') : t('story.level', { n: j + 1 });
    return `<button class="node ${lv.boss ? 'boss' : ''} ${open ? '' : 'locked'} ${s[j] ? 'done' : ''}" style="left:${xs[j]}%;top:${40 + j * 108}px" data-action="level" data-lv="${j}" aria-label="${esc(label)}">
      <span class="node-c">${icon(!open ? 'lock' : lv.boss ? 'crown' : s[j] ? 'check' : 'play')}</span>
      <span class="node-l">${esc(label)}</span>${starRow(s[j])}
    </button>`;
  }).join('');
  const path = xs.map((x, j) => `${j ? 'L' : 'M'}${x} ${68 + j * 108}`).join(' ');
  return `
    ${topbar(t('story.world', { n: i + 1, cat: t(`categories.${cat}`) }), { backTo: 'story' })}
    <div class="map" style="--c:${c.color};height:${LEVELS.length * 108 + 40}px">
      <span class="map-bg" aria-hidden="true">${icon(c.icon)}</span>
      <svg class="map-path" viewBox="0 0 100 ${LEVELS.length * 108 + 40}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>
      ${nodes}
    </div>
    <p class="small center">${esc(t('story.rules', { n: LEVEL_COUNT, k: PASS_CORRECT }))}</p>`;
}

export default {
  tab: 'play',
  render(view, params) {
    const st = getState();
    const cat = params.cat && WORLDS.includes(params.cat) && worldUnlocked(st, WORLDS.indexOf(params.cat)) ? params.cat : null;
    view.innerHTML = cat ? worldMap(st, cat) : worldList(st);
    return onAction(view, {
      back: (el) => go(el.dataset.to),
      world: (el) => {
        const i = WORLDS.indexOf(el.dataset.id);
        if (!worldUnlocked(getState(), i)) return toast(t('story.lockedWorld', { cat: t(`categories.${WORLDS[i - 1]}`) }), 'lock');
        go('story', { cat: el.dataset.id });
      },
      level: (el) => {
        const lv = Number(el.dataset.lv);
        if (!levelUnlocked(getState(), cat, lv)) return toast(t('story.lockedLevel'), 'lock');
        const L = LEVELS[lv];
        if (L.boss) go('game', { mode: 'boss', cat, lv });
        else go('game', { mode: 'story', cat, lv, diff: L.diff });
      },
    });
  },
};

export { starRow };
