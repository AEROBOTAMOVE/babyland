// ⚡ 26.12 (v1066) · КОЕ Е ОТВОРЕНО — като клас на <html>, вместо :has() в стиловете.
//   МЕРЕНО (dev/proba/stil_cena.js --liniya 1 --prichini 1, CPU ×4): 26 правила питаха „html:has(…)“ / „body:has(…)“. При всяка смяна на
//   клас, hidden или елемент КЪДЕТО И ДА Е браузърът смяташе наново стила на ЦЯЛАТА страница (480–570 елемента) — до 14 пъти на едно
//   отваряне на стая. Клас на <html> буди само елемента, който правилото наистина сменя.
//   Наблюдателите са на самите слоеве (не на цялата страница) и работят преди рисуването → видът е същият в същия кадър.
//   Тежестта на правилата е запазена с „:is(*, #bl-x…)“ — съвпада винаги, само тежи колкото старото :has().
//   ПЪТ НАЗАД: git show 1755d55:css/… (dark, pl-dostap, pl-start, pl-tarsene, pl-zdrave, premium, rooms, touch) и махни този файл.
(function () {
  'use strict';
  var к = document.documentElement.classList;
  function сложи(име, да) { if (к.contains(име) !== да) к.toggle(име, да); }
  function гледай(е, име, атрибути, провери) {
    if (!е) return; var f = function () { сложи(име, !!провери(е)); }; f();
    new MutationObserver(f).observe(е, { attributes: true, attributeFilter: атрибути });
  }
  var ид = function (x) { return document.getElementById(x); }, видим = function (е) { return !е.hidden; };
  function почни() {
    гледай(ид('roomOverlay'), 'h-staya', ['hidden'], видим);
    гледай(ид('artOverlay'), 'h-statiya', ['hidden'], видим);
    гледай(ид('sosOverlay'), 'h-sos', ['hidden'], видим);
    гледай(ид('onbOverlay'), 'h-onb', ['hidden'], видим);
    гледай(ид('searchOverlay'), 'h-tarsene', ['hidden'], видим);
    гледай(ид('searchOverlay'), 'h-tarsene-ts', ['hidden', 'data-pl-ts'], function (е) { return !е.hidden && е.hasAttribute('data-pl-ts'); });
    гледай(document.querySelector('#roomOverlay .ro-panel'), 'h-zelena', ['class'], function (е) { return е.classList.contains('ro-green'); });
    // слоевете, които се раждат и махат направо в <body>: профилът, стартовият екран, SOS
    var sos = ид('sosOverlay');
    function преки() {
      var профил = false, старт = false;
      for (var е = document.body.firstElementChild; е; е = е.nextElementSibling) { if (е.classList.contains('prof-overlay')) профил = true; else if (е.id === 'blSplash') старт = true; }
      сложи('h-profil', профил); сложи('h-splash', старт);
      var с = ид('sosOverlay'); if (с !== sos) { sos = с; if (с) гледай(с, 'h-sos', ['hidden'], видим); else сложи('h-sos', false); }
    }
    преки(); new MutationObserver(преки).observe(document.body, { childList: true });
    // „Числата от кутията“ в „Днес“ и картата за седмицата на началото
    var днес = ид('todaySection');
    if (днес) { var ч = function () { сложи('h-kutiya', !!днес.querySelector('.ch-row .ch-set:not([hidden])')); }; ч(); new MutationObserver(ч).observe(днес, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] }); }
    var дом = null;
    function начало() { var н = ид('plHome'); if (!н || н === дом) return !!н; дом = н; var б = function () { сложи('h-sedmitsa', !!н.querySelector('.pl-preg-w')); }; б(); new MutationObserver(б).observe(н, { subtree: true, childList: true }); return true; }
    if (!начало()) { var чака = new MutationObserver(function () { if (начало()) чака.disconnect(); }); чака.observe(document.body, { childList: true, subtree: true }); }
  }
  if (document.body && document.readyState !== 'loading') почни(); else document.addEventListener('DOMContentLoaded', почни, { once: true });
})();
