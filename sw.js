// QuizMaster — service worker: makes the app work offline after the first visit.
// When any app file changes, bump VERSION so iPhones download the new files.

const VERSION = 'qm-v1.9.0';

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/base.css',
  'css/components.css',
  'css/screens.css',
  'css/tokens.css',
  'js/app.js',
  'js/engine/bank.js',
  'js/engine/game.js',
  'js/engine/questions.js',
  'js/engine/rng.js',
  'js/engine/scoring.js',
  'js/i18n.js',
  'js/modes/index.js',
  'js/online/config.js',
  'js/online/rtdb.js',
  'js/progression/achievements.js',
  'js/progression/backup.js',
  'js/progression/events.js',
  'js/progression/levels.js',
  'js/progression/missions.js',
  'js/progression/powerups.js',
  'js/progression/record.js',
  'js/progression/rewards.js',
  'js/progression/story.js',
  'js/progression/unlockables.js',
  'js/router.js',
  'js/screens/achievements.js',
  'js/screens/categories.js',
  'js/screens/challenge.js',
  'js/screens/customize.js',
  'js/screens/daily.js',
  'js/screens/duel.js',
  'js/screens/event.js',
  'js/screens/game.js',
  'js/screens/home.js',
  'js/screens/leaderboard.js',
  'js/screens/modes.js',
  'js/screens/online.js',
  'js/screens/profile.js',
  'js/screens/results.js',
  'js/screens/settings.js',
  'js/screens/story.js',
  'js/screens/welcome.js',
  'js/storage.js',
  'js/theme.js',
  'js/ui/avatars.js',
  'js/ui/charts.js',
  'js/ui/confetti.js',
  'js/ui/dom.js',
  'js/ui/feedback.js',
  'js/ui/icons.js',
  'js/ui/parts.js',
  'i18n/ca.json',
  'i18n/en.json',
  'i18n/es.json',
  'data/questions/ca/books.json',
  'data/questions/ca/film.json',
  'data/questions/ca/general.json',
  'data/questions/ca/geography.json',
  'data/questions/ca/history.json',
  'data/questions/ca/math.json',
  'data/questions/ca/music.json',
  'data/questions/ca/science.json',
  'data/questions/ca/sports.json',
  'data/questions/en/books.json',
  'data/questions/en/film.json',
  'data/questions/en/general.json',
  'data/questions/en/geography.json',
  'data/questions/en/history.json',
  'data/questions/en/math.json',
  'data/questions/en/music.json',
  'data/questions/en/science.json',
  'data/questions/en/sports.json',
  'data/questions/es/books.json',
  'data/questions/es/film.json',
  'data/questions/es/general.json',
  'data/questions/es/geography.json',
  'data/questions/es/history.json',
  'data/questions/es/math.json',
  'data/questions/es/music.json',
  'data/questions/es/science.json',
  'data/questions/es/sports.json',
  'assets/fonts/manrope-latin-400-normal.woff2',
  'assets/fonts/manrope-latin-600-normal.woff2',
  'assets/fonts/manrope-latin-700-normal.woff2',
  'assets/fonts/sora-latin-600-normal.woff2',
  'assets/fonts/sora-latin-700-normal.woff2',
  'assets/icons/apple-touch-icon.png',
  'assets/icons/favicon-32.png',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
  'assets/q/flags/at.svg',
  'assets/q/flags/bd.svg',
  'assets/q/flags/be.svg',
  'assets/q/flags/ch.svg',
  'assets/q/flags/cl.svg',
  'assets/q/flags/co.svg',
  'assets/q/flags/de.svg',
  'assets/q/flags/dk.svg',
  'assets/q/flags/ee.svg',
  'assets/q/flags/fi.svg',
  'assets/q/flags/fr.svg',
  'assets/q/flags/gr.svg',
  'assets/q/flags/hu.svg',
  'assets/q/flags/ie.svg',
  'assets/q/flags/is.svg',
  'assets/q/flags/it.svg',
  'assets/q/flags/jp.svg',
  'assets/q/flags/nl.svg',
  'assets/q/flags/no.svg',
  'assets/q/flags/pl.svg',
  'assets/q/flags/ru.svg',
  'assets/q/flags/se.svg',
  'assets/q/flags/tr.svg',
  'assets/q/flags/ua.svg',
  'assets/q/flags/vn.svg',
  'assets/q/logic/angle-90.svg',
  'assets/q/logic/clock-0430.svg',
  'assets/q/logic/clock-0915.svg',
  'assets/q/logic/clock-1150.svg',
  'assets/q/logic/dice-sum.svg',
  'assets/q/logic/fraction-grid.svg',
  'assets/q/logic/fraction-pie.svg',
  'assets/q/logic/magic-square.svg',
  'assets/q/logic/odd-shape.svg',
  'assets/q/logic/pyramid.svg',
  'assets/q/logic/sequence-arrows.svg',
  'assets/q/logic/sequence-dots.svg',
  'assets/q/logic/sequence-shapes.svg',
  'assets/q/logic/squares-2.svg',
  'assets/q/logic/squares-3.svg',
  'assets/q/logic/triangles-10.svg',
  'assets/q/logic/triangles-6.svg',
  'assets/q/maps/ar.svg',
  'assets/q/maps/au.svg',
  'assets/q/maps/br.svg',
  'assets/q/maps/cl.svg',
  'assets/q/maps/cn.svg',
  'assets/q/maps/cu.svg',
  'assets/q/maps/de.svg',
  'assets/q/maps/eg.svg',
  'assets/q/maps/es.svg',
  'assets/q/maps/fr.svg',
  'assets/q/maps/gb.svg',
  'assets/q/maps/gr.svg',
  'assets/q/maps/ie.svg',
  'assets/q/maps/in.svg',
  'assets/q/maps/is.svg',
  'assets/q/maps/it.svg',
  'assets/q/maps/jp.svg',
  'assets/q/maps/kr.svg',
  'assets/q/maps/mg.svg',
  'assets/q/maps/mx.svg',
  'assets/q/maps/no.svg',
  'assets/q/maps/nz.svg',
  'assets/q/maps/pe.svg',
  'assets/q/maps/pt.svg',
  'assets/q/maps/tr.svg',
  'assets/q/maps/ua.svg',
  'assets/q/maps/us.svg',
  'assets/q/maps/za.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(PRECACHE.map((p) => new Request(p, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // Pages: try the network first (fresh content), fall back to the cached app when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('index.html', { ignoreSearch: true })),
    );
    return;
  }

  // Everything else: cached copy first, network as backup (and keep a copy).
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
      }
      return res;
    })),
  );
});
