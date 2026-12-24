/* ═══════════════════════════════════════════════════════════════════════════════
   🧵 СТИКЕРИТЕ · емоджито в началото на бутона отива в кремав кръг (css/pl-ui.css .pl-em)
   МЕРЕНО (dom_emoji.js): 792 бутона в 9-те стаи започват с емоджи, 317 различни — дълга опашка,
   плюшена рисунка за всяко е невъзможна; кръгът ги прави ЕДИН език с плюшените иконки.
   Честите (📍 251, 🎤 33, ➤) са линейни иконки в CSS — тук не се пипат.
   КАК: само първият текстов възел на бутона, само ако започва с емоджи. textContent остава
   СЪЩИЯТ (емоджито е в <span>), значи код, който чете текста на бутона, не забелязва нищо.
   Код, който пише наново текста (textContent = …), маха кръга → наблюдателят го връща.
   🪤 Писането е мутация → обработеният бутон се маркира (data-plem) и пак се проверява
   само дали кръгът още е там — иначе вечен кръг от мутации.
   ПЪТ НАЗАД: махни <script src="js/pl-ui.js">.
   ═══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.BL_PL_UI) return;
  const КЛАСОВЕ = '.jr-chip, .jr-btn, .ro-chip, .wt-o, .set-tgl, .plus-item, .shm-btn, .fa-chip, .hs-chip, .toc-b, .jr-winbtn, .onb-sexbtn, .bb-sexbtn, .sos-big, .gr-open, .td-chip, .t8-chip, .ch-add-b';
  const ЕМ = /^(\s*)(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier}|️⃣)*)/u;
  // 🪤 textContent трябва да остане БАЙТ В БАЙТ същият („🌱 8с“, не „🌱8с“) — код сравнява
  //   текста на бутони. Затова интервалите остават в текстовите възли, пипа се само емоджито.
  function обвий(б) {
    if (б.querySelector(':scope > .pl-em')) return;               // вече има кръг
    const п = б.firstChild;
    if (!п || п.nodeType !== 3) return;                          // започва с елемент — не пипаме
    const м = п.nodeValue.match(ЕМ);
    if (!м) return;
    if (СТРЕЛКА.test(м[2])) return;                                // 21.10: стрелките ги прави стрелки() — без кръг
    const преди = б.textContent;
    const с = document.createElement('span');
    с.className = 'pl-em'; с.setAttribute('aria-hidden', 'true'); с.textContent = м[2];
    if (м[1]) б.insertBefore(document.createTextNode(м[1]), п);
    п.nodeValue = п.nodeValue.slice(м[0].length);
    б.insertBefore(с, п);
    if (б.textContent !== преди) { console.warn('pl-ui: текстът на бутона се промени — връщам', преди); б.textContent = преди; return; }
    б.setAttribute('data-plem', '1');
  }
  // ➡️ 21.10 · ФИНАЛНИЯТ ОДИТ („Моето бебе“ → „Коя гърда е наред“): ⬅️ седеше в кремав кръг, ➡️ — гол, сини квадрати
  //   върху гел-розово. Плюшът няма рисунка за стрелки, затова тук знакът влиза в <span class="pl-ar" data-ar="←">:
  //   css/pl-ui.css крие системния знак и рисува чиста стрелка в цвета на бутона. textContent остава байт в байт
  //   същият (знакът е в span-а) — иначе всичко се връща. ПЪТ НАЗАД: махни стрелки(), лупа() и реда в обвий().
  const СТРЕЛКИ = { '⬅': '←', '➡': '→', '⬆': '↑', '⬇': '↓' };
  const СТРЕЛКА = /[⬅➡⬆⬇]️?/u;
  function стрелки(б) {
    if (!СТРЕЛКА.test(б.textContent || '')) return;                // бърза проверка — повечето бутони нямат стрелка
    const преди = б.textContent; const нови = [];
    const w = document.createTreeWalker(б, NodeFilter.SHOW_TEXT); const възли = [];
    for (let н = w.nextNode(); н; н = w.nextNode()) if (СТРЕЛКА.test(н.nodeValue || '') && !(н.parentElement && н.parentElement.classList.contains('pl-ar'))) възли.push(н);
    for (let к = 0; к < възли.length && к < 8; к++) {
      const н = възли[к]; const м = н.nodeValue.match(СТРЕЛКА); if (!м) continue;
      const сл = н.splitText(м.index); сл.nodeValue = сл.nodeValue.slice(м[0].length);
      const с = document.createElement('span'); с.className = 'pl-ar'; с.setAttribute('aria-hidden', 'true');
      с.setAttribute('data-ar', СТРЕЛКИ[м[0][0]] || '→'); с.textContent = м[0];
      сл.parentNode.insertBefore(с, сл); нови.push(с);
      if (СТРЕЛКА.test(сл.nodeValue || '')) възли.push(сл);
    }
    if (!нови.length) return;
    if (б.textContent !== преди) { нови.forEach(с => с.parentNode && с.parentNode.replaceChild(document.createTextNode(с.textContent), с)); return; }
    б.setAttribute('data-plar', '1');
  }
  // 🔍 21.10 · „🔍 в стаята…“ (polish.js:79) — системна лупа в подсказката на 7 от 9 стаи (Захранване и Дневник имат
  //   свои). Знакът пада САМО защото лупата е нарисувана в css/pl-ui.css „21.10 · одит“ (поуката от pl-hranene.js:434).
  const ЛУПА_ЗНАК = /^\s*\u{1F50D}️?\s*/u;                  // „🔍“ с кода си — пазачът dev/emodzhi.js брои буквалните знаци
  function лупа(корен) {
    (корен || document).querySelectorAll('#roRoom .sec-nav .sec-find:not([data-pl-lupa]):not([data-pl-dn-lupa])').forEach(в => {
      const п = в.placeholder || '';
      if (!ЛУПА_ЗНАК.test(п)) return;
      в.placeholder = п.replace(ЛУПА_ЗНАК, '');
      в.setAttribute('data-pl-lupa', '1');
    });
  }
  function мини(корен) {
    const к = корен || document;
    к.querySelectorAll(КЛАСОВЕ).forEach(обвий);
    к.querySelectorAll('.jr-btn, .jr-chip, .ro-chip, .pl-soft, .pl-gel').forEach(стрелки);
    лупа(к);
  }
  let чака = false;
  function отложено() { if (чака) return; чака = true; setTimeout(() => { чака = false; мини(document); }, 60); }
  document.addEventListener('bl:staya-ui', () => мини(document.getElementById('roomOverlay') || document));   // 24.12 (v1057): след обличането, преди първия кадър (helper.js)
  function върви() {
    мини(document);
    // само childList: `textContent = …` сменя възела (childList); characterData би будил всяка секунда от таймерите
    // ⚡ 15.11 (одит на бързината, потвърден): смяната на текст (часовник, броячи) също е childList — будеше
    //   обхода на целия документ на всеки тик. Сега: само при нов ЕЛЕМЕНТ или промяна вътре в наш бутон.
    //   ПЪТ НАЗАД: върни `new MutationObserver(отложено)`.
    const елем = з => з.some(r => { for (const н of r.addedNodes) if (н.nodeType === 1) return true; return false; });
    new MutationObserver(з => { if (елем(з) || з.some(r => r.target.nodeType === 1 && r.target.closest(КЛАСОВЕ + ', .pl-soft, .pl-gel'))) отложено(); })
      .observe(document.body, { childList: true, subtree: true });
  }
  // 🐣 подскокът на плюшената иконка при докосване — едно делегирано слушане за целия документ;
  //   класът се маха на animationend, за да може следващото докосване да подскочи пак.
  const ИКОНА = '.pl-ti, .pl-art, .pl-fi, .pl-em, .pl-arch img, .pl-tt-i i';
  const ДОКОСВАЕМО = '.sec-chip[data-pl], .pl-day-it, .pl-room, .dv-firstrow, .jr-chip, .jr-btn, .pl-soft, .pl-gel, .sos-big, button';
  document.addEventListener('pointerdown', e => {
    const б = e.target.closest && e.target.closest(ДОКОСВАЕМО); if (!б) return;
    const и = б.querySelector(ИКОНА); if (!и) return;
    и.classList.remove('pl-hop'); void и.offsetWidth; и.classList.add('pl-hop');
  }, { passive: true });
  document.addEventListener('animationend', e => { if (e.animationName === 'plHop' && e.target.classList) e.target.classList.remove('pl-hop'); }, true);

  // 🔦 15.11 (чат „екрани“) · ЧИПЪТ НА РАЗДЕЛ ДА СЕ ВИЖДА, ЧЕ Е НАТИСНАТ. polish.js:101 само превърта до заглавието
  //   (scrollIntoView). При последния раздел стаята често вече е в края и нищо не мърда, а и следенето (anim.js,
  //   rootMargin −70%) не светва чипа, защото заглавието не стига горната трета — butoni_proba отчете „Спомени от
  //   чакането“ в „Бременност“ като мъртъв. Сега: натиснатият чип светва, заглавието на раздела проблясва за миг.
  //   Чип ↔ заглавие по реда (polish.js ги строи в един и същи ред). Без принудително подреждане: рестартът е през rAF.
  //   ПЪТ НАЗАД: махни този блок (до „край 15.11“) и правилото .bl-sec-flash в css/pl-start.css.
  document.addEventListener('click', e => {
    const чип = e.target.closest && e.target.closest('#roRoom .sec-nav .sec-chip'); if (!чип) return;
    const стая = document.getElementById('roRoom'); if (!стая) return;
    const чипове = [...стая.querySelectorAll('.sec-nav .sec-chip')];
    const глава = стая.querySelectorAll(':scope > .sec-head')[чипове.indexOf(чип)]; if (!глава) return;
    чипове.forEach(ч => ч.classList.toggle('on', ч === чип));
    глава.classList.remove('bl-sec-flash');
    requestAnimationFrame(() => requestAnimationFrame(() => глава.classList.add('bl-sec-flash')));   // кадър без класа → анимацията тръгва отначало
    clearTimeout(глава.__blFlash); глава.__blFlash = setTimeout(() => глава.classList.remove('bl-sec-flash'), 1400);
  }, true);
  // край 15.11

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', върви); else върви();
  window.BL_PL_UI = { мини };
})();
