(function () {
  'use strict';

  /** @type {{ lang?: string, pageTitle?: string, s?: Record<string, string> }} */
  var SL_UI = { s: {} };

  window.__slAgentUi = function () {
    return SL_UI;
  };

  /** @param {string} key */
  window.__slAgentT = function (key) {
    var s = SL_UI.s || {};
    return s[key] != null ? String(s[key]) : '';
  };

  /** @param {{ lang?: string, pageTitle?: string, s?: Record<string, string> }} ui */
  window.__slAgentApplyUi = function (ui) {
    if (!ui) return;
    SL_UI = {
      lang: ui.lang || SL_UI.lang,
      pageTitle: ui.pageTitle || SL_UI.pageTitle,
      s: Object.assign({}, SL_UI.s || {}, ui.s || {}),
    };
    if (ui.pageTitle) {
      document.title = ui.pageTitle;
      var h1 = document.querySelector('.top h1');
      if (h1) h1.textContent = ui.pageTitle;
    }
    if (ui.lang) {
      document.documentElement.lang = ui.lang === 'en' ? 'en' : 'zh-CN';
    }
    var bindKindWeb = document.querySelector('#bind-web-chip .bind-capsule-kind');
    var bindKindNote = document.querySelector('#bind-note-chip .bind-capsule-kind');
    if (bindKindWeb && window.__slAgentT('bindWebKind')) bindKindWeb.textContent = window.__slAgentT('bindWebKind');
    if (bindKindNote && window.__slAgentT('bindNoteKind')) bindKindNote.textContent = window.__slAgentT('bindNoteKind');
    document.querySelectorAll('[data-sl-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-sl-i18n');
      if (!key) return;
      var text = window.__slAgentT(key);
      if (!text) return;
      var attr = el.getAttribute('data-sl-i18n-attr');
      if (attr) el.setAttribute(attr, text);
      else el.textContent = text;
    });
  };
})();
