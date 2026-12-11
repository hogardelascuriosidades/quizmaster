// Online — play against someone on another phone, in real time, with the same questions.
// Uses a free Firebase Realtime Database (see js/online/config.js). Hidden until configured.

import { esc, fmt, onAction, $ } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { avatar } from '../ui/avatars.js';
import { t } from '../i18n.js';
import { getState } from '../storage.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { toast, play, buzz } from '../ui/feedback.js';
import { confetti } from '../ui/confetti.js';
import { getPool } from '../engine/bank.js';
import { GameSession, buildQuestionList } from '../engine/game.js';
import { CATEGORIES } from '../engine/questions.js';
import { seeded, hashString } from '../engine/rng.js';
import { recordGame } from '../progression/record.js';
import { onlineReady } from '../online/config.js';
import * as db from '../online/rtdb.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const RING = 2 * Math.PI * 30;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REVEAL_MS = 2200;
const RIVAL_WAIT_MS = 35000;
const ROOM_TTL_MS = 12 * 3600 * 1000; // rooms older than this are treated as closed and removed

const newCode = () => Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
const newSeed = () => Math.random().toString(36).slice(2, 10);
const validCode = (c) => /^[A-Z2-9]{5}$/.test(c);

function playerId() {
  try {
    let id = localStorage.getItem('quizmaster:pid');
    if (!id) { id = Math.random().toString(36).slice(2, 12); localStorage.setItem('quizmaster:pid', id); }
    return id;
  } catch { return 'p'; }
}
function me() {
  const st = getState();
  return { id: playerId(), name: st.profile.name || '—', avatar: st.profile.avatar, frame: st.profile.frame };
}
export const roomLink = (code) => `${location.origin}${location.pathname}#/online?room=${code}`;

function notReady(view) {
  view.innerHTML = `${topbar(t('online.title'), { backTo: 'home' })}
    <section class="card col center" style="gap:10px">${icon('globe')}<b class="h3">${esc(t('online.notReadyTitle'))}</b>
    <p class="small">${esc(t('online.notReady'))}</p></section>`;
  return onAction(view, { back: (el) => go(el.dataset.to) });
}

function menu(view) {
  view.innerHTML = `${topbar(t('online.title'), { backTo: 'home' })}
    <section class="card hero col" style="gap:8px">
      <div class="row" style="gap:10px">${icon('globe')}<p class="small" style="flex:1">${esc(t('online.intro'))}</p></div>
    </section>
    <button class="btn" data-action="create">${icon('sparkle')}${esc(t('online.create'))}</button>
    <section class="card col" style="gap:10px">
      <b class="h3">${esc(t('online.joinTitle'))}</b>
      <input class="input code-input" id="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC23" inputmode="text">
      <button class="btn ghost" data-action="join">${esc(t('online.join'))}</button>
    </section>`;
  return onAction(view, {
    back: (el) => go(el.dataset.to),
    create: async (el) => {
      el.disabled = true;
      try {
        // Tidy up: the previous room this phone created is no longer needed.
        try { const old = localStorage.getItem('quizmaster:lastRoom'); if (old && validCode(old)) await db.remove(`rooms/${old}`); } catch { /* not important */ }
        let code = newCode();
        for (let i = 0; i < 3 && (await db.get(`rooms/${code}`)); i++) code = newCode();
        await db.retrying(() => db.put(`rooms/${code}`, { t: Date.now(), host: me(), round: { n: 0, state: 'lobby' } }));
        try { localStorage.setItem('quizmaster:lastRoom', code); } catch { /* private mode */ }
        go('online', { room: code, role: 'host' }, { replace: true });
      } catch { toast(t('online.netError'), 'info'); el.disabled = false; }
    },
    join: () => {
      const code = $('#code', view).value.trim().toUpperCase();
      if (!validCode(code)) return toast(t('online.badCode'), 'info');
      go('online', { room: code }, { replace: true });
    },
  });
}

export default {
  tab: null,
  async render(view, params) {
    view.classList.add('no-tabs');
    if (!onlineReady()) return notReady(view);
    const code = String(params.room || '').toUpperCase();
    if (!validCode(code)) return menu(view);

    view.innerHTML = `<p class="mut center" style="margin-top:40vh">${esc(t('app.loading'))}</p>`;
    const self = me();
    let role = params.role === 'host' ? 'host' : null;
    try {
      const room = await db.retrying(() => db.get(`rooms/${code}`), 3);
      if (room && Date.now() - (room.t || 0) > ROOM_TTL_MS) { db.remove(`rooms/${code}`).catch(() => {}); toast(t('online.notFound'), 'info'); return menu(view); }
      if (!room) { toast(t('online.notFound'), 'info'); return menu(view); }
      if (room.host?.id === self.id) role = 'host';
      else if (!room.guest || room.guest.id === self.id || room.left?.guest) {
        role = 'guest';
        await db.retrying(() => db.patch(`rooms/${code}`, { guest: self, left: null }));
      }
      else { toast(t('online.full'), 'info'); return menu(view); }
    } catch { view.innerHTML = ''; toast(t('online.netError'), 'info'); return menu(view); }
    const other = role === 'host' ? 'guest' : 'host';

    let pool;
    try { pool = await getPool(); } catch { view.innerHTML = `<p class="empty">${esc(t('app.loadError'))}</p>`; return; }

    let data = null;
    let stopped = false;
    let game = null;        // { n, session, list, phase, waitSince, revealTimer, raf }
    let recorded = new Set();
    let lastScreen = '';

    const rival = () => data?.[other] || null;
    const rivalHere = () => !!rival() && !data?.left?.[other];
    const rivalName = () => rival()?.name || t('online.rival');
    const ans = (n, who) => data?.ans?.[`r${n}`]?.[who] || {};
    const rivalScore = (n) => Object.values(ans(n, other)).reduce((a, x) => a + (x?.p || 0), 0);
    const rivalCorrect = (n) => Object.values(ans(n, other)).reduce((a, x) => a + (x?.c || 0), 0);

    /* ---------- Lobby ---------- */
    function lobby() {
      const g = rivalHere() ? rival() : null;
      const isHost = role === 'host';
      view.innerHTML = `${topbar(t('online.title'), { backTo: 'home' })}
        <section class="card hero col center" style="gap:8px">
          <span class="kicker">${esc(t('online.roomCode'))}</span>
          <b class="room-code">${esc(code)}</b>
          <p class="small">${esc(isHost ? t('online.shareHint') : t('online.waitHost', { name: data?.host?.name || '' }))}</p>
          ${isHost ? `<button class="btn gold" data-action="share">${icon('share')}${esc(t('online.share'))}</button>` : ''}
        </section>
        <div class="versus online-vs">
          <div class="side">${avatar(data?.host?.avatar || 'planet', data?.host?.frame || 'basic')}<span class="small">${esc(data?.host?.name || '')}</span></div>
          <span class="vs">VS</span>
          <div class="side">${g ? avatar(g.avatar, g.frame) : `<span class="avatar wait-dot">${icon('hourglass')}</span>`}<span class="small">${esc(g ? g.name : t('online.waiting'))}</span></div>
        </div>
        ${isHost ? `<button class="btn" data-action="start" ${g ? '' : 'disabled'}>${icon('play')}${esc(t('online.start'))}</button>` : ''}
        <button class="btn ghost" data-action="leave">${esc(t('online.leave'))}</button>`;
    }

    /* ---------- Game ---------- */
    function startRound(n, seed) {
      stopGame();
      const rand = seeded(hashString(`online:${seed}`));
      const list = buildQuestionList('online', pool, { seen: new Set(), rand });
      const session = new GameSession('online', list, { rand });
      game = { n, session, phase: 'question', waitSince: 0, revealTimer: 0, raf: 0, sent: new Set() };
      // Coming back to a game already under way (the page was reloaded): skip the questions already answered.
      const done = ans(n, role);
      while (done[`q${session.index}`] && session.index < session.total - 1) {
        const a = done[`q${session.index}`].a;
        if (a >= 0) session.answer(a); else session.timeout();
        session.next();
      }
      if (done[`q${session.index}`]) {
        const a = done[`q${session.index}`].a;
        game.mine = a >= 0 ? session.answer(a) : session.timeout();
        game.phase = 'wait'; game.waitSince = Date.now();
        drawQuestion();
        $('#answers', view)?.classList.add('locked');
        checkReveal();
        game.raf = requestAnimationFrame(loop);
        return;
      }
      play('go');
      drawQuestion();
      game.raf = requestAnimationFrame(loop);
    }

    function stopGame() {
      if (!game) return;
      cancelAnimationFrame(game.raf);
      clearTimeout(game.revealTimer);
      game = null;
    }

    function headMarkup() {
      const s = game.session;
      const g = rival();
      return `<div class="online-head">
        <div class="op me">${avatar(self.avatar, self.frame)}<div><span class="tiny">${esc(self.name)}</span><b class="num">${fmt(s.score)}</b></div></div>
        <span class="small num">${s.index + 1}/${s.total}</span>
        <div class="op">${g ? avatar(g.avatar, g.frame) : ''}<div><span class="tiny">${esc(rivalName())}</span><b class="num" id="rscore">${fmt(rivalScore(game.n))}</b></div></div>
      </div>`;
    }

    function drawQuestion() {
      const s = game.session;
      const q = s.current();
      const cat = CATEGORIES.find((c) => c.id === q.category);
      view.innerHTML = `${headMarkup()}
        <div class="row"><div class="timer" id="clock"><svg viewBox="0 0 68 68"><circle class="track" cx="34" cy="34" r="30"/><circle class="arc" cx="34" cy="34" r="30" stroke-dasharray="${RING}" stroke-dashoffset="0"/></svg><b id="clock-n">${Math.ceil(s.timeLeft())}</b></div>
          <span class="spacer"></span><span class="pill" style="color:${cat?.color}">${icon(cat?.icon || 'general')}<span>${esc(t(`categories.${q.category}`))}</span></span></div>
        <section class="qcard ${q.image ? 'has-img' : ''}" style="--c:${cat?.color || 'var(--acc-2)'}">
          <span class="qcard-bg" aria-hidden="true">${icon(cat?.icon || 'general')}</span>
          ${q.image ? `<img class="qimg" src="${esc(q.image)}" alt="" width="300" height="200">` : ''}
          <h2 class="question" id="q">${esc(q.question)}</h2>
        </section>
        <div class="answers" id="answers">${q.answers.map((a, i) => `<button class="answer" data-action="answer" data-i="${i}"><span class="k">${LETTERS[i]}</span><span>${esc(a)}</span></button>`).join('')}</div>
        <p class="small center" id="status" aria-live="polite">${esc(ans(game.n, other)[`q${s.index}`] ? t('online.rivalAnswered', { name: rivalName() }) : '')}</p>`;
    }

    function loop() {
      if (!game || stopped) return;
      const s = game.session;
      if (game.phase === 'question') {
        const left = s.timeLeft();
        const el = $('#clock', view);
        if (el) {
          el.querySelector('.arc').setAttribute('stroke-dashoffset', String(RING * (1 - left / s.maxTime())));
          $('#clock-n', view).textContent = Math.ceil(left);
          el.classList.toggle('low', left <= 5);
        }
        if (left <= 0) answer(-1, true);
      } else if (game.phase === 'wait' && Date.now() - game.waitSince > RIVAL_WAIT_MS) {
        game.phase = 'lost';
        const st = $('#status', view);
        if (st) st.innerHTML = `${esc(t('online.rivalGone', { name: rivalName() }))} <button class="btn ghost small" data-action="leave">${esc(t('online.leave'))}</button>`;
      }
      game.raf = requestAnimationFrame(loop);
    }

    function answer(i, timedOut = false) {
      if (!game || game.phase !== 'question') return;
      const r = timedOut ? game.session.timeout() : game.session.answer(i);
      if (!r) return;
      game.phase = 'wait';
      game.waitSince = Date.now();
      game.mine = r;
      const box = $('#answers', view);
      box.classList.add('locked');
      [...box.children].forEach((b, idx) => b.classList.toggle('pick', idx === r.picked));
      play('tap');
      const idx = game.session.index;
      db.retrying(() => db.put(`rooms/${code}/ans/r${game.n}/${role}/q${idx}`, { a: r.picked, p: r.points, c: r.correct ? 1 : 0 }), 6).catch(() => toast(t('online.netError'), 'info'));
      const st = $('#status', view);
      if (st) st.textContent = t('online.waitRival', { name: rivalName() });
      checkReveal();
    }

    function checkReveal() {
      if (!game || game.phase !== 'wait') return;
      const idx = game.session.index;
      const theirs = ans(game.n, other)[`q${idx}`];
      if (!theirs) return;
      game.phase = 'reveal';
      const r = game.mine;
      const box = $('#answers', view);
      [...box.children].forEach((b, k) => {
        if (k === r.correctIndex) b.classList.add('ok');
        else if (k === r.picked) b.classList.add('bad');
        else b.classList.add('dim');
        if (k === theirs.a) b.insertAdjacentHTML('beforeend', `<span class="rival-pick">${esc(rivalName().slice(0, 1).toUpperCase())}</span>`);
      });
      play(r.correct ? 'ok' : 'bad');
      buzz(r.correct ? 15 : [40, 60, 40]);
      const st = $('#status', view);
      const verdict = (ok, name) => (ok ? t('online.gotIt', { name }) : t('online.missed', { name }));
      if (st) st.textContent = `${verdict(r.correct, t('online.you'))} · ${verdict(!!theirs.c, rivalName())}`;
      const rs = $('#rscore', view);
      if (rs) rs.textContent = fmt(rivalScore(game.n));
      game.revealTimer = setTimeout(nextQuestion, REVEAL_MS);
    }

    function nextQuestion() {
      if (!game) return;
      if (game.session.next()) { game.phase = 'question'; drawQuestion(); }
      else finish();
    }

    function finish() {
      const s = game.session;
      if (!s.ended) s.end();
      const summary = s.summary();
      const n = game.n;
      cancelAnimationFrame(game.raf);
      game.phase = 'done';
      if (!recorded.has(n)) { recorded.add(n); recordGame(summary); }
      game.summary = summary;
      results();
    }

    function results() {
      const s = game.summary;
      const n = game.n;
      const theirs = rivalScore(n);
      const finished = Object.keys(ans(n, other)).length >= s.total;
      const win = !finished ? -1 : s.score === theirs ? 0 : s.score > theirs ? 1 : 2;
      const side = (k, name, score, correct, av) => `<div class="side ${win === k ? 'win' : ''}">${av}<span class="small">${esc(name)}</span><b>${fmt(score)}</b><span class="tiny">${esc(t('duel.correct', { n: correct }))}</span></div>`;
      view.innerHTML = `
        <h1 class="h1 center">${esc(win === -1 ? t('online.waitEnd', { name: rivalName() }) : win === 0 ? t('online.tie') : win === 1 ? t('online.youWin') : t('online.theyWin', { name: rivalName() }))}</h1>
        <div class="versus">${side(1, self.name, s.score, s.correct, avatar(self.avatar, self.frame))}<span class="vs">VS</span>${side(2, rivalName(), theirs, rivalCorrect(n), rival() ? avatar(rival().avatar, rival().frame) : '')}</div>
        <button class="btn" data-action="rematch" ${win === -1 ? 'disabled' : ''}>${icon('swords')}${esc(t('online.rematch'))}</button>
        <button class="btn ghost" data-action="leave">${esc(t('online.leave'))}</button>`;
      if (win === 1 && lastScreen !== `won${n}`) { lastScreen = `won${n}`; play('win'); setTimeout(() => confetti(), 200); }
    }

    /* ---------- Room updates ---------- */
    function onRoom(v) {
      if (stopped) return;
      data = v;
      if (!v) { stopGame(); view.innerHTML = `<p class="empty">${esc(t('online.closed'))}</p><button class="btn ghost" data-action="home">${esc(t('common.home'))}</button>`; return; }
      if (v.left?.[other] && lastScreen !== 'left') { lastScreen = 'left'; toast(t('online.rivalLeft', { name: rivalName() }), 'info'); }
      if (!v.left?.[other] && lastScreen === 'left') lastScreen = '';
      const round = v.round || {};
      if (round.state === 'playing' && (!game || game.n !== round.n)) return startRound(round.n, round.seed);
      if (game) {
        if (game.phase === 'wait') checkReveal();
        else if (game.phase === 'question') {
          const st = $('#status', view);
          if (st && ans(game.n, other)[`q${game.session.index}`]) st.textContent = t('online.rivalAnswered', { name: rivalName() });
        } else if (game.phase === 'done') results();
        return;
      }
      lobby();
    }

    const banner = document.createElement('div');
    banner.className = 'net-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = `<span class="spin-dot"></span>${esc(t('online.reconnecting'))}`;
    const stop = db.listen(`rooms/${code}`, onRoom, (status) => {
      if (stopped) return;
      if (status === 'lost') { if (!banner.isConnected) document.body.append(banner); }
      else banner.remove();
    });

    async function leave() {
      const inGame = !!game && game.phase !== 'done';
      stopped = true;
      stop();
      banner.remove();
      stopGame();
      try {
        if (role === 'host') { await db.remove(`rooms/${code}`); try { localStorage.removeItem('quizmaster:lastRoom'); } catch { /* private mode */ } }
        else if (inGame) await db.put(`rooms/${code}/left/${role}`, true);
        else await db.patch(`rooms/${code}`, { guest: null, left: { guest: true } });
      } catch { /* offline: nothing to clean */ }
      go('home');
    }

    const off = onAction(view, {
      back: () => leave(),
      leave: () => leave(),
      home: () => go('home'),
      answer: (el) => answer(Number(el.dataset.i)),
      start: () => db.patch(`rooms/${code}`, { round: { n: 1, seed: newSeed(), state: 'playing' } }).catch(() => toast(t('online.netError'), 'info')),
      rematch: () => db.patch(`rooms/${code}`, { round: { n: (data?.round?.n || 0) + 1, seed: newSeed(), state: 'playing' } }).catch(() => toast(t('online.netError'), 'info')),
      share: async () => {
        const url = roomLink(code);
        const text = t('online.shareText', { code });
        try { if (navigator.share) { await navigator.share({ title: t('app.name'), text, url }); return; } }
        catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(`${text} ${url}`); toast(t('challenge.copied'), 'copy'); }
        catch { window.prompt(t('challenge.copied'), url); }
      },
    });

    return () => { stopped = true; stop(); banner.remove(); stopGame(); off(); };
  },
};
