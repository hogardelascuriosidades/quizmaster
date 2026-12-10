// Screen 12 — Settings.

import { esc, onAction, $ } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { t, LANGUAGES, lang } from '../i18n.js';
import { getState, update, resetAll } from '../storage.js';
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
