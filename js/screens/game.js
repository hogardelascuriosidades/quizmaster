// Screen 5 — Game: questions, answers, timer, lives, score and explanations.

import { esc, fmt, onAction, $ } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { getState, today } from '../storage.js';
import { go } from '../router.js';
import { getPool } from '../engine/bank.js';
import { GameSession, buildQuestionList } from '../engine/game.js';
import { CATEGORIES } from '../engine/questions.js';
import { seeded, hashString } from '../engine/rng.js';
import { getMode } from '../modes/index.js';
import { recordGame, seenSet } from '../progression/record.js';
import { confirmDialog, play } from '../ui/feedback.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const RING = 2 * Math.PI * 30;
const AUTO_NEXT_MS = 650; // Contrarreloj moves on by itself

export default {
  tab: null,
  async render(view, params) {
    view.classList.add('no-tabs', 'game');
    view.innerHTML = `<p class="mut center" style="margin-top:40vh">${esc(t('app.loading'))}</p>`;

    const mode = getMode(params.mode);
    let pool;
    try {
      pool = await getPool();
    } catch {
      view.innerHTML = `<p class="empty">${esc(t('app.loadError'))}</p><button class="btn ghost" data-action="home">${esc(t('common.home'))}</button>`;
      return onAction(view, { home: () => go('home') });
    }

    const day = today();
    const rand = mode.seeded ? seeded(hashString(`daily:${day}`)) : Math.random;
    const list = buildQuestionList(mode.id, pool, {
      category: params.cat || null,
      difficulty: params.diff || 'any',
      seen: mode.seeded ? new Set() : seenSet(),
      rand,
    });
    const minNeeded = mode.count ? Math.min(mode.count, 5) : 5;
    if (list.length < minNeeded) {
      view.innerHTML = `<p class="empty">${esc(t('game.notEnough'))}</p><button class="btn ghost" data-action="home">${esc(t('common.home'))}</button>`;
      return onAction(view, { home: () => go('home') });
    }

    const session = new GameSession(mode.id, list, { rand, category: params.cat || null, difficulty: params.diff || 'any' });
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
        return `<div class="timer" id="clock"><svg viewBox="0 0 68 68"><circle class="track" cx="34" cy="34" r="30"/><circle class="arc" cx="34" cy="34" r="30" stroke-dasharray="${RING}" stroke-dashoffset="0"/></svg><b id="clock-n">${mode.questionTime}</b></div>`;
      }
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

    function draw() {
      const q = session.current();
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
        <h2 class="question" id="q">${esc(q.question)}</h2>
        <div class="answers" id="answers" role="group" aria-labelledby="q">
          ${q.answers.map((a, i) => `<button class="answer" data-action="answer" data-i="${i}"><span class="k">${LETTERS[i]}</span><span>${esc(a)}</span></button>`).join('')}
        </div>
        <div id="after" class="col" aria-live="polite"></div>`;
      lastTick = null;
    }

    function updateClock() {
      const el = $('#clock', view);
      if (!el) return;
      let left;
      let max;
      if (mode.totalTime) { left = session.totalLeft(); max = mode.totalTime; }
      else { left = session.timeLeft(); max = mode.questionTime; }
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

    function onAnswer(i, timedOut = false) {
      const r = timedOut ? session.timeout() : session.answer(i);
      if (!r) return;
      const box = $('#answers', view);
      box.classList.add('locked');
      [...box.children].forEach((b, idx) => {
        if (idx === r.correctIndex) b.classList.add('ok');
        else if (idx === r.picked) b.classList.add('bad');
        else b.classList.add('dim');
        if (idx === r.picked && r.correct) b.classList.add('pick');
      });
      play(r.correct ? 'ok' : 'bad');
      $('#score', view).textContent = fmt(session.score);
      $('#streak', view).textContent = session.streak >= 2 ? t('game.streak', { n: session.streak }) : '';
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
      const record = recordGame(summary);
      play(summary.correct / Math.max(1, summary.answered) >= 0.5 ? 'win' : 'tap');
      go('results', { mode: mode.id, cat: params.cat, diff: params.diff }, { replace: true, state: { summary, record } });
    }

    draw();
    raf = requestAnimationFrame(loop);

    const off = onAction(view, {
      answer: (el) => onAnswer(Number(el.dataset.i)),
      next: () => advance(),
      quit: async () => {
        const ok = await confirmDialog(t('game.quitTitle'), t('game.quitBody'), t('game.quitOk'), true);
        if (!ok || finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        session.end({ abandoned: true });
        recordGame(session.summary());
        go('home');
      },
      home: () => go('home'),
    });

    return () => {
      finished = true;
      cancelAnimationFrame(raf);
      clearTimeout(autoTimer);
      off();
    };
  },
};
