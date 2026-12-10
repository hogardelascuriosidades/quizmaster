// Screen 12 — Settings.

import { esc, onAction, $ } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t, LANGUAGES, lang } from '../i18n.js';
import { getState, update, resetAll, replaceAll } from '../storage.js';
import { makeCode, readCode } from '../progression/backup.js';
import { go } from '../router.js';
import { topbar } from '../ui/parts.js';
import { confirmDialog, toast } from '../ui/feedback.js';
import { applyTheme, APP_VERSION } from '../theme.js';
import { getPool } from '../engine/bank.js';

export default {
  tab: 'profile',
  render(view) {
    const st = getState();
    view.innerHTML = `
      ${topbar(t('settings.title'), { backTo: 'profile' })}
      <h2 class="h3">${esc(t('settings.player'))}</h2>
      <form class="card row" id="nf" style="gap:8px">
        <label class="sr-only" for="pname">${esc(t('settings.name'))}</label>
        <input class="input" id="pname" maxlength="18" value="${esc(st.profile.name)}" autocomplete="nickname">
        <button class="btn small" type="submit">${esc(t('settings.save'))}</button>
      </form>
      <h2 class="h3">${esc(t('settings.game'))}</h2>
      <div class="list">
        <label>${icon('sound')}<span style="flex:1">${esc(t('settings.sound'))}</span><span class="switch"><input type="checkbox" id="snd" ${st.settings.sound ? 'checked' : ''}><span></span></span></label>
        <label>${icon('motion')}<span style="flex:1">${esc(t('settings.reduceMotion'))}</span><span class="switch"><input type="checkbox" id="rm" ${st.settings.reduceMotion ? 'checked' : ''}><span></span></span></label>
        <div>${icon('globe')}<span style="flex:1">${esc(t('settings.language'))}</span>
          <select class="input" id="lng" style="width:auto;min-height:40px;padding:6px 10px">
            ${LANGUAGES.map((l) => `<option value="${l.code}" ${l.code === lang() ? 'selected' : ''} ${l.ready ? '' : 'disabled'}>${esc(l.name)}${l.ready ? '' : ` (${esc(t('common.soon'))})`}</option>`).join('')}
          </select></div>
      </div>
      <h2 class="h3">${esc(t('settings.install'))}</h2>
      <p class="small">${esc(t('settings.installSteps'))}</p>
      <h2 class="h3">${esc(t('settings.data'))}</h2>
      <p class="small">${esc(t('settings.dataInfo'))}</p>
      <section class="card col backup" style="gap:10px">
        <div class="row" style="gap:10px">${icon('shield')}<b class="h3" style="flex:1">${esc(t('backup.title'))}</b></div>
        <p class="small">${esc(t('backup.info'))}</p>
        <button class="btn" data-action="makeCode">${icon('copy')}${esc(t('backup.make'))}</button>
        <textarea class="input code" id="code" rows="3" placeholder="${esc(t('backup.placeholder'))}" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
        <button class="btn ghost" data-action="restore">${icon('download')}${esc(t('backup.restore'))}</button>
      </section>
      <button class="btn danger" data-action="reset">${icon('trash')}${esc(t('settings.reset'))}</button>
      <h2 class="h3">${esc(t('settings.about'))}</h2>
      <p class="small">QuizMaster · ${esc(t('settings.version', { v: APP_VERSION }))} · <span id="qcount"></span></p>`;

    getPool().then((p) => { const el = $('#qcount', view); if (el) el.textContent = t('settings.questionsCount', { n: p.length }); }).catch(() => {});

    $('#nf', view).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#pname', view).value.trim().slice(0, 18);
      if (!name) return;
      update((s) => { s.profile.name = name; });
      toast(t('settings.saved'), 'check');
    });
    $('#snd', view).addEventListener('change', (e) => update((s) => { s.settings.sound = e.target.checked; }));
    $('#rm', view).addEventListener('change', (e) => { update((s) => { s.settings.reduceMotion = e.target.checked; }); applyTheme(); });
    $('#lng', view).addEventListener('change', (e) => { update((s) => { s.settings.lang = e.target.value; s.settings.langChosen = true; }); location.reload(); });

    return onAction(view, {
      back: (el) => go(el.dataset.to),
      makeCode: async () => {
        const code = await makeCode(getState());
        const box = $('#code', view);
        box.value = code;
        try {
          if (navigator.share) { await navigator.share({ title: t('backup.shareTitle'), text: code }); return; }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(code); toast(t('backup.copied'), 'copy'); }
        catch { box.select(); toast(t('backup.selectIt'), 'copy'); }
      },
      restore: async () => {
        const box = $('#code', view);
        let data;
        try { data = await readCode(box.value); }
        catch { toast(t('backup.invalid'), 'info'); return; }
        const ok = await confirmDialog(t('backup.confirmTitle'), t('backup.confirmBody', { name: data.profile.name || '—' }), t('backup.confirmOk'), true);
        if (!ok) return;
        replaceAll(data);
        toast(t('backup.done'), 'check');
        setTimeout(() => location.replace(location.pathname + '#/home'), 400);
        setTimeout(() => location.reload(), 450);
      },
      reset: async () => {
        const ok = await confirmDialog(t('settings.resetTitle'), t('settings.resetBody'), t('settings.resetOk'), true);
        if (!ok) return;
        resetAll();
        applyTheme();
        toast(t('settings.resetDone'), 'trash');
        go('welcome', {}, { replace: true });
      },
    });
  },
};
