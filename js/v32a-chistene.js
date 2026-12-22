// ═══════════════════════════════════════════════════════════
// 🧹 ПЛАН 32 · Б2 (22.12.2026) — „Изчисти разговора“
// Отговорът при насилие казва „изтрий разговора, приложението има ПИН“, а бутон нямаше.
// Разговорът живее само на екрана (helper.js не го пише в паметта), но следи остават:
// „↩ Попитай пак“ (bl_ask_last), черновите (bl_draft_ask_*), историята на търсачката (bl_search_hist).
// Бутонът се появява, щом мама е написала нещо, и чисти всичко това наведнъж.
// ПЪТ НАЗАД: махни реда на този файл от index.html (и от sw.js).
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const тежко = т => { try { return !!(window.BL_MOTHERFLAG && window.KB && BL_MOTHERFLAG(т)); } catch (e) { return false; } };

  function изчисти() {
    const чат = $('roChat');
    if (чат) [].slice.call(чат.querySelectorAll('.msg')).forEach(м => м.remove());
    const вход = $('roInput'); if (вход) вход.value = '';
    try {
      localStorage.removeItem('bl_ask_last');
      Object.keys(localStorage).filter(к => к.indexOf('bl_draft_ask_') === 0).forEach(к => localStorage.removeItem(к));
      const и = JSON.parse(localStorage.getItem('bl_search_hist') || '[]');
      if (Array.isArray(и)) localStorage.setItem('bl_search_hist', JSON.stringify(и.filter(т => !тежко(т))));
    } catch (e) {}
    [].slice.call(document.querySelectorAll('.ask-last-row, .ask-last')).forEach(н => н.remove());
    if (чат) {
      const н = document.createElement('div');
      н.className = 'v32-chisto'; н.setAttribute('role', 'status');
      н.textContent = 'Изчистено. Разговорът и последните въпроси вече ги няма на този телефон.';
      чат.appendChild(н);
      setTimeout(() => н.remove(), 6000);
    }
    бутон.hidden = true;
  }

  let бутон = null;
  function сложи() {
    const обвивка = $('roChatWrap'), чат = $('roChat');
    if (!обвивка || !чат || бутон) return;
    бутон = document.createElement('button');
    бутон.type = 'button'; бутон.className = 'v32-chisti'; бутон.hidden = true;
    бутон.textContent = '🧹 Изчисти разговора';
    бутон.setAttribute('aria-label', 'Изчисти разговора от екрана и последните въпроси');
    бутон.addEventListener('click', изчисти);
    обвивка.insertBefore(бутон, чат);
    // видим, щом мама е писала; при празен чат — скрит
    new MutationObserver(() => { бутон.hidden = !чат.querySelector('.msg.user'); }).observe(чат, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', сложи); else сложи();
  window.BL_IZCHISTI_CHATA = изчисти;
})();
