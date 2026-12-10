// QuizMaster — app start-up: load saved progress, translations, screens and the offline worker.

import { load, getState } from './storage.js';
import { initI18n, t } from './i18n.js';
import { register, onRoute, start, parse, go } from './router.js';
import { applyTheme } from './theme.js';
import { icon } from './ui/icons.js';
import { esc } from './ui/dom.js';
import { getPool } from './engine/bank.js';

import welcome from './screens/welcome.js';
import home from './screens/home.js';
import modes from './screens/modes.js';
import categories from './screens/categories.js';
import game from './screens/game.js';
import results from './screens/results.js';
import daily from './screens/daily.js';
import leaderboard from './screens/leaderboard.js';
import achievements from './screens/achievements.js';
import profile from './screens/profile.js';
import customize from './screens/customize.js';
import settings from './screens/settings.js';
import duel from './screens/duel.js';
import challenge from './screens/challenge.js';
import event from './screens/event.js';
import story from './screens/story.js';
import online from './screens/online.js';

const SCREENS = { welcome, home, modes, categories, game, results, daily, leaderboard, achievements, profile, customize, settings, duel, challenge, event, story, online };

const TABS = [
  { id: 'home', route: 'home', icon: 'home' },
  { id: 'play', route: 'modes', icon: 'play' },
  { id: 'achievements', route: 'achievements', icon: 'trophy' },
  { id: 'profile', route: 'profile', icon: 'user' },
];

function buildTabbar() {
  const nav = document.getElementById('tabbar');
  nav.setAttribute('aria-label', t('app.name'));
  nav.innerHTML = TABS.map((tb) => `<a href="#/${tb.route}" data-tab="${tb.id}">${icon(tb.icon)}<span>${esc(t(`nav.${tb.id}`))}</span></a>`).join('');
}

function setTab(screen) {
  const nav = document.getElementById('tabbar');
  nav.hidden = !screen.tab;
  nav.querySelectorAll('a').forEach((a) => {
    const on = a.dataset.tab === screen.tab;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

async function boot() {
  load();
  // First launch on a phone set to Catalan or English: start in that language.
  const st0 = getState();
  if (!st0.onboarded && !st0.settings.langChosen) {
    const nav = navigator.language || '';
    if (/^ca\b/i.test(nav)) st0.settings.lang = 'ca';
    else if (/^en\b/i.test(nav)) st0.settings.lang = 'en';
  }
  applyTheme();
  await initI18n(getState().settings.lang);
  document.title = t('app.name');
  buildTabbar();

  for (const [name, screen] of Object.entries(SCREENS)) register(name, screen);
  onRoute((name, screen) => setTab(screen));

  // First launch goes to the welcome screen.
  const { name } = parse();
  if (!getState().onboarded && name !== 'welcome') {
    history.replaceState(null, '', '#/welcome');
  } else if (getState().onboarded && (name === 'welcome' || name === 'results' || name === 'game' || (name === 'duel' && parse().params.step))) {
    history.replaceState(null, '', '#/home');
  }
  await start();

  getPool().catch(() => {}); // start loading questions in the background

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

boot().catch((err) => {
  console.error(err);
  document.getElementById('view').innerHTML = '<p class="empty">QuizMaster no ha podido arrancar. Cierra y vuelve a abrir la app.</p>';
});

export { go };
