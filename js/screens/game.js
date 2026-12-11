// Screen 5 — Game: questions, answers, timer, lives, score and explanations.

import { esc, fmt, onAction, $ } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState, today } from '../storage.js';
import { go } from '../router.js';
import { getPool } from '../engine/bank.js';
import { GameSession, buildQuestionList } from '../engine/game.js';
import { CATEGORIES, selectQuestions } from '../engine/questions.js';
import { seeded, hashString, shuffle } from '../engine/rng.js';
import { getMode, isRelaxed } from '../modes/index.js';
import { recordGame, seenSet } from '../progression/record.js';
import { confirmDialog, play, toast, buzz } from '../ui/feedback.js';
import { POWERUPS, stock, consume } from '../progression/powerups.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const RING = 2 * Math.PI * 30;
const AUTO_NEXT_MS = 650; // Contrarreloj moves on by itself

export default {
  tab: null,
  async render(view, params, carried) {
    view.classList.add('no-tabs', 'game');
    view.innerHTML = `<p class="mut center" style="margin-top:40vh">${esc(t('app.loading'))}</p>`;

    const relaxed = isRelaxed(getMode(params.mode).id, getState().settings);
    const mode = relaxed ? { ...getMode(params.mode), questionTime: null, relaxed: true } : getMode(params.mode);
    let pool;
    try {
      pool = await getPool();
    } catch {
      view.innerHTML = `<p class="empty">${esc(t('app.loadError'))}</p><button class="btn ghost" data-action="home">${esc(t('common.home'))}</button>`;
      return onAction(view, { home: () => go('home') });
    }

    const day = today();
    const rand = params.seed ? seeded(hashString(`seed:${params.seed}`))
      : mode.seeded ? seeded(hashString(`daily:${day}`)) : Math.random;
    let list;
    if (mode.review) {
      // Review: only questions answered wrong before (ids are the same in every language).
      const wrong = new Set(getState().mistakes);
      list = shuffle(pool.filter((q) => wrong.has(q.id)), rand).slice(0, mode.count);
    } else {
      list = buildQuestionList(mode.id, pool, {
        category: params.cat || null,
        difficulty: params.diff || 'any',
        seen: mode.seeded || params.seed ? new Set() : seenSet(),
        rand,
      });
    }
    const minNeeded = mode.review ? 1 : mode.count ? Math.min(mode.count, 5) : 5;
    if (list.length < minNeeded) {
      view.innerHTML = `<p class="empty">${esc(t(mode.review ? 'review.empty' : 'game.notEnough'))}</p><button class="btn ghost" data-action="home">${esc(t('common.home'))}</button>`;
      return onAction(view, { home: () => go('home') });
    }

    const ids = new Set(list.map((q) => q.id));
    const spares = mode.noPowerups ? [] : selectQuestions(pool.filter((q) => !ids.has(q.id) && (!params.cat || q.category === params.cat)), { seen: seenSet(), count: 6 });
    let session = null;
    let raf = 0;
    let autoTimer = 0;
    let lastTick = null;
    let finished = false;

    const catName = (id) => t(`categories.${id}`);
    const catColor = (id) => CATEGORIES.find((c) => c.id === id)?.color || 'var(--acc-2)';

    function progressMarkup() {
      if (mode.count && mode.count <= 15) {
        return `<div class="steps" aria-hidden="true">${Array.from({ length: mode.count }, (_, i) => {
          const e = session.log[i];
          const cls = e ? (e.correct ? 'ok' : 'bad') : i === session.index ? 'now' : '';
          return `<i class="${cls}"></i>`;
        }).join('')}</div>`;
      }
      if (mode.count) {
        return `<div class="bar thin"><i style="width:${((session.answered / mode.count) * 100).toFixed(1)}%"></i></div>`;
      }
      return '';
    }

    function clockMarkup() {
      if (mode.totalTime) {
        return `<div class="timer" id="clock"><svg viewBox="0 0 68 68"><circle class="track" cx="34" cy="34" r="30"/><circle class="arc" cx="34" cy="34" r="30" stroke-dasharray="${RING}" stroke-dashoffset="0"/></svg><b id="clock-n">${Math.ceil(session.totalLeft())}</b></div>`;
      }
      if (mode.questionTime) {
        return `<div class="timer" id="clock"><svg viewBox="0 0 68 68"><circle class="track" cx="34" cy="34" r="30"/><circle class="arc" cx="34" cy="34" r="30" stroke-dasharray="${RING}" stroke-dashoffset="0"/></svg><b id="clock-n">${Math.ceil(session.timeLeft())}</b></div>`;
      }
      if (mode.relaxed) return `<span class="pill relaxed-pill" title="${esc(t('settings.relaxed'))}">${icon('hourglass')}<span>${esc(t('game.relaxed'))}</span></span>`;
      return '';
    }

    function livesMarkup() {
      if (session.lives === null) return '';
      return `<div class="lives" aria-label="${esc(t('game.lives'))}: ${session.lives}">${Array.from({ length: mode.lives }, (_, i) => icon('heartFill', i < session.lives ? '' : 'lost')).join('')}</div>`;
    }

    function counterText() {
      return mode.count
        ? t('game.question', { n: session.answered + (session.phase === 'question' ? 1 : 0), total: mode.count })
        : t('game.questionN', { n: session.answered + (session.phase === 'question' ? 1 : 0) });
    }

    function powerupsMarkup() {
      if (mode.noPowerups) return '';
      return `<div class="powerups" id="powerups">${POWERUPS.map((p) => {
        const n = stock(p.id);
        const ok = session.canUse(p.id) && n > 0;
        return `<button class="pu" data-action="pu" data-id="${p.id}" ${ok ? '' : 'disabled'} aria-label="${esc(t(`powerups.${p.id}Desc`))}">${icon(p.icon)}<span>${esc(t(`powerups.${p.id}`))}</span><i>${n}</i></button>`;
      }).join('')}</div>`;
    }

    function draw() {
      const q = session.current();
      const cat = CATEGORIES.find((c) => c.id === q.category);
      view.innerHTML = `
        <div class="game-head">
          <button class="icon-btn" data-action="quit" aria-label="${esc(t('game.quit'))}">${icon('close')}</button>
          <span class="pill" style="color:${catColor(q.category)}">${icon(CATEGORIES.find((c) => c.id === q.category)?.icon || 'general')}<span>${esc(catName(q.category))}</span></span>
          <span class="spacer"></span>
          <span class="small num" id="counter">${esc(counterText())}</span>
        </div>
        ${progressMarkup()}
        <div class="row">
          ${clockMarkup()}
          ${livesMarkup()}
          <span class="spacer"></span>
          <div class="score-box"><span class="tiny">${esc(t('game.points'))}</span><b id="score">${fmt(session.score)}</b><div class="streak" id="streak">${session.streak >= 2 ? esc(t('game.streak', { n: session.streak })) : ''}</div></div>
        </div>
        ${params.turnName ? `<p class="small gold center">${esc(t('game.turnOf', { name: params.turnName }))}</p>` : ''}
        <section class="qcard ${q.image ? 'has-img' : ''}" style="--c:${cat?.color || 'var(--acc-2)'}">
          <span class="qcard-bg" aria-hidden="true">${icon(cat?.icon || 'general')}</span>
          ${q.image ? `<img class="qimg" src="${esc(q.image)}" alt="" width="300" height="200">` : ''}
          <h2 class="question" id="q">${esc(q.question)}</h2>
        </section>
        <div class="answers" id="answers" role="group" aria-labelledby="q">
          ${q.answers.map((a, i) => `<button class="answer" data-action="answer" data-i="${i}"><span class="k">${LETTERS[i]}</span><span>${esc(a)}</span></button>`).join('')}
        </div>
        ${powerupsMarkup()}
        <div id="after" class="col" aria-live="polite"></div>`;
      lastTick = null;
    }

    function updateClock() {
      const el = $('#clock', view);
      if (!el) return;
      let left;
      let max;
      if (mode.totalTime) { left = session.totalLeft(); max = Math.max(mode.totalTime, left); }
      else { left = session.timeLeft(); max = session.maxTime(); }
      const arc = el.querySelector('.arc');
      arc.setAttribute('stroke-dashoffset', String(RING * (1 - left / max)));
      const n = Math.ceil(left);
      $('#clock-n', view).textContent = n;
      const low = left <= (mode.totalTime ? 10 : 5);
      el.classList.toggle('low', low);
      if (low && session.phase === 'question' && n !== lastTick && n > 0) { lastTick = n; play('tick'); }
    }

    function loop() {
      if (finished) return;
      if (session.phase === 'question') {
        if (mode.totalTime && session.totalLeft() <= 0) { session.end(); return finish(); }
        if (mode.questionTime && session.timeLeft() <= 0) { onAnswer(-1, true); }
      }
      updateClock();
      raf = requestAnimationFrame(loop);
    }

    function bump(el, cls = 'bump') {
      if (!el) return;
      el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    }

    function onAnswer(i, timedOut = false) {
      const r = timedOut ? session.timeout() : session.answer(i);
      if (!r) return;
      const box = $('#answers', view);
      box.classList.add('locked');
      view.querySelectorAll('.pu').forEach((b) => { b.disabled = true; });
      [...box.children].forEach((b, idx) => {
        if (idx === r.correctIndex) b.classList.add('ok');
        else if (idx === r.picked) b.classList.add('bad');
        else b.classList.add('dim');
        if (idx === r.picked && r.correct) b.classList.add('pick');
      });
      play(r.correct ? 'ok' : 'bad');
      buzz(r.correct ? 15 : [40, 60, 40]);
      if (r.correct && session.streak >= 3 && session.streak % 3 === 0) setTimeout(() => play('streak', session.streak), 220);
      $('#score', view).textContent = fmt(session.score);
      $('#streak', view).textContent = session.streak >= 2 ? t('game.streak', { n: session.streak }) : '';
      if (r.correct) {
        const picked = box.children[r.picked];
        if (picked) picked.insertAdjacentHTML('beforeend', `<span class="burst" aria-hidden="true">${'<i></i>'.repeat(10)}</span>`);
        bump($('#score', view));
        if (session.streak >= 3 && session.streak % 3 === 0) bump($('#streak', view), 'pop');
      }
      const lives = view.querySelector('.lives');
      if (lives) lives.outerHTML = livesMarkup();
      const steps = view.querySelector('.steps, .bar.thin');
      if (steps) steps.outerHTML = progressMarkup();

      const after = $('#after', view);
      const verdict = r.timedOut ? t('game.timeout') : r.correct ? t('game.correct') : t('game.wrong');
      let gain = '';
      if (r.correct) gain = `<span class="gain">${esc(t('game.gain', { n: fmt(r.points) }))}</span>`;
      else if (mode.totalTime && mode.wrongPenalty) gain = `<span class="gain" style="color:#fca5a5">${esc(t('game.penalty', { n: mode.wrongPenalty }))}</span>`;

      const over = session.isOver();
      if (!mode.explanation) {
        after.innerHTML = `<div class="row"><span class="verdict ${r.correct ? 'ok' : 'bad'}">${esc(verdict)}</span>${gain}</div>`;
        autoTimer = setTimeout(advance, AUTO_NEXT_MS);
        return;
      }
      after.innerHTML = `
        <div class="row"><span class="verdict ${r.correct ? 'ok' : 'bad'}">${esc(verdict)}</span><span class="spacer"></span>${gain}</div>
        ${!r.correct ? `<p class="small">${esc(t('game.theAnswerWas', { a: r.answers[r.correctIndex] }))}</p>` : ''}
        <div class="explain"><b>${esc(t('game.didYouKnow'))}:</b> ${esc(r.explanation)}</div>
        <button class="btn" data-action="next">${esc(over ? t('game.finish') : t('game.next'))}</button>`;
      after.querySelector('.btn').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function advance() {
      clearTimeout(autoTimer);
      if (session.next()) {
        draw();
        updateClock();
      } else {
        finish();
      }
    }

    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      clearTimeout(autoTimer);
      if (!session.ended) session.end();
      const summary = session.summary();
      if (mode.id === 'duel') {
        play('win');
        const base = { seed: params.seed, p1: params.p1, p2: params.p2 };
        if (params.turn === '1') return go('duel', { ...base, step: 'handoff' }, { replace: true, state: { s1: summary } });
        return go('duel', { ...base, step: 'result' }, { replace: true, state: { s1: carried?.s1, s2: summary } });
      }
      const story = (mode.id === 'story' || mode.id === 'boss') && params.cat ? { cat: params.cat, lv: Number(params.lv) || 0 } : null;
      const record = recordGame(summary, { story });
      play(summary.correct / Math.max(1, summary.answered) >= 0.5 ? 'win' : 'tap');
      go('results', { mode: mode.id, cat: params.cat, diff: params.diff, lv: params.lv, seed: params.seed, from: params.from, fs: params.fs, fc: params.fc }, { replace: true, state: { summary, record } });
    }

    function begin() {
      if (finished) return;
      session = new GameSession(mode.id, list, { rand, category: params.cat || null, difficulty: params.diff || 'any', spares, relaxed });
      draw();
      raf = requestAnimationFrame(loop);
    }

    // 3, 2, 1… countdown before the first question.
    view.innerHTML = `<div class="countdown" aria-live="assertive"><span class="small">${esc(params.turnName ? t('game.turnOf', { name: params.turnName }) : t(`modes.${mode.id}.name`))}</span><b id="cd">3</b><span class="mut">${esc(t('game.ready'))}</span></div>`;
    let n = 3;
    play('tick');
    const cdTimer = setInterval(() => {
      n -= 1;
      const el = $('#cd', view);
      if (!el) { clearInterval(cdTimer); return; }
      if (n > 0) { el.textContent = n; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; play('tick'); }
      else if (n === 0) { el.textContent = t('game.go'); el.classList.add('go'); play('go'); }
      else { clearInterval(cdTimer); begin(); }
    }, 650);

    function usePowerup(id) {
      if (!session || !session.canUse(id)) return;
      if (stock(id) <= 0) { toast(t('powerups.none'), 'info'); return; }
      if (id === 'fifty') {
        const hide = session.fifty();
        if (!hide) return;
        consume(id);
        hide.forEach((i) => { const b = view.querySelector(`.answer[data-i="${i}"]`); if (b) { b.classList.add('gone'); b.disabled = true; } });
      } else if (id === 'time') {
        if (!session.addTime(10)) return;
        consume(id);
        lastTick = null;
      } else if (id === 'skip') {
        if (!session.skip()) return;
        consume(id);
        draw();
      }
      play('power');
      const bar = $('#powerups', view);
      if (bar) bar.outerHTML = powerupsMarkup();
    }

    const off = onAction(view, {
      pu: (el) => usePowerup(el.dataset.id),
      answer: (el) => onAnswer(Number(el.dataset.i)),
      next: () => advance(),
      quit: async () => {
        const ok = await confirmDialog(t('game.quitTitle'), t('game.quitBody'), t('game.quitOk'), true);
        if (!ok || finished) return;
        finished = true;
        clearInterval(cdTimer);
        cancelAnimationFrame(raf);
        if (session) { session.end({ abandoned: true }); if (!mode.noRecord) recordGame(session.summary()); }
        go('home');
      },
      home: () => go('home'),
    });

    return () => {
      finished = true;
      clearInterval(cdTimer);
      cancelAnimationFrame(raf);
      clearTimeout(autoTimer);
      off();
    };
  },
};
