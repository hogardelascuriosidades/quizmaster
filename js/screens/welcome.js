// Screen 1 — Welcome: name and avatar on first launch.

import { esc, onAction, $ } from '../ui/dom.js';
import { logo } from '../ui/icons.js';
import { AVATARS, avatar } from '../ui/avatars.js';
import { t, lang, LANGUAGES } from '../i18n.js';
import { getState, update } from '../storage.js';
import { go } from '../router.js';
import { toast, play } from '../ui/feedback.js';

export default {
  tab: null,
  render(view) {
    view.classList.add('no-tabs', 'welcome');
    const st = getState();
    let chosen = st.profile.avatar || 'planet';
    const free = AVATARS.filter((a) => a.level <= 1);

    view.innerHTML = `
      <div class="seg" role="radiogroup" aria-label="${esc(t('welcome.language'))}" style="align-self:center">
        ${LANGUAGES.filter((l) => l.ready).map((l) => `<button type="button" role="radio" aria-checked="${l.code === lang()}" class="${l.code === lang() ? 'on' : ''}" data-action="lang" data-id="${l.code}">${esc(l.name)}</button>`).join('')}
      </div>
      ${logo()}
      <div class="col" style="gap:8px">
        <h1 class="h1">${esc(t('welcome.title'))}</h1>
        <p class="mut">${esc(t('welcome.subtitle'))}</p>
      </div>
      <form class="card col" id="wf" style="text-align:left" novalidate>
        <label class="h3" for="name">${esc(t('welcome.nameLabel'))}</label>
        <input class="input" id="name" name="name" maxlength="18" autocomplete="nickname" placeholder="${esc(t('welcome.namePlaceholder'))}" value="${esc(st.profile.name)}">
        <span class="h3">${esc(t('welcome.avatarLabel'))}</span>
        <div class="avatar-pick" role="radiogroup" aria-label="${esc(t('welcome.avatarLabel'))}">
          ${free.map((a) => `<button type="button" role="radio" aria-checked="${a.id === chosen}" aria-label="${esc(t(a.name))}" class="${a.id === chosen ? 'on' : ''}" data-action="pick" data-id="${a.id}">${avatar(a.id)}</button>`).join('')}
        </div>
        <button class="btn" type="submit">${esc(t('welcome.start'))}</button>
      </form>
      <p class="small">${esc(t('welcome.installTip'))}</p>`;

    const off = onAction(view, {
      lang: (el) => {
        if (el.dataset.id === lang()) return;
        const name = $('#name', view).value.trim().slice(0, 18);
        update((s) => { s.settings.lang = el.dataset.id; s.settings.langChosen = true; s.profile.name = name; s.profile.avatar = chosen; });
        location.reload();
      },
      pick: (el) => {
        chosen = el.dataset.id;
        view.querySelectorAll('.avatar-pick button').forEach((b) => {
          const on = b.dataset.id === chosen;
          b.classList.toggle('on', on);
          b.setAttribute('aria-checked', on);
        });
        play('tap');
      },
    });

    $('#wf', view).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#name', view).value.trim().slice(0, 18);
      if (!name) { toast(t('welcome.nameMissing'), 'info'); $('#name', view).focus(); return; }
      update((s) => { s.profile.name = name; s.profile.avatar = chosen; s.onboarded = true; });
      play('win');
      go('home', {}, { replace: true });
    });
    return off;
  },
};
