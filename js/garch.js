// ═══════════════════════════════════════════════════════════════════════
// ⚡ БРОЯЧЪТ НА ГЪРЧА
//
// Собствената ни карта „Гърчът: кое НЕ се прави" започва така:
//     „Първите секунди са за две неща — ЧАСОВНИКА и безопасността наоколо."
// И другата, „Фебрилен гърч": „гледай часовника… Над 5 минути или
// затруднено дишане → 112 веднага."
// Тоест приложението ѝ КАЗВАШЕ да гледа часовника — и не ѝ даваше такъв.
// Жена, чието дете се гърчи на пода, няма да отвори хронометъра на
// телефона и няма да помни кога е започнало.
//
// ⚖️ ТРИ РЕШЕНИЯ, КОИТО НЕ СА ЗА ПИПАНЕ БЕЗ НОВА МЯРКА:
//  1. 112 Е НА ЕКРАНА ОТ НУЛЕВАТА СЕКУНДА. Броячът никога не бива да
//     стои между майката и обаждането. Той не „решава" кога да звъни —
//     само ѝ казва колко време е минало.
//  2. ТЕКСТЪТ Е НА САМОТО ПРИЛОЖЕНИЕ, дума по дума от двете карти.
//     Тук нищо не се измисля: това е екран за броене, не за съвети.
//  3. ВРЕМЕТО СЕ СМЯТА ОТ ЕДИН ПЕЧАТ (Date.now при старта), а не се
//     трупа с интервал. Скрит таб замразява таймерите; печатът — не.
//     Затова числото е вярно и след заключен екран.
//
// ПЪТ НАЗАД: махни <script src="js/garch.js"> от index.html — нищо друго
// не зависи от този файл. Записите живеят в bl_garchove и не пречат.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const КЛЮЧ = 'bl_garchove';
  const ПРАГ = 5 * 60;          // секунди — прагът от собствената ни карта
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const два = n => String(n).padStart(2, '0');
  const часът = t => { const d = new Date(t); return два(d.getHours()) + ':' + два(d.getMinutes()); };

  function часовник(сек) {
    const м = Math.floor(сек / 60), с = сек % 60;
    return м + ':' + два(с);
  }
  // „2 минути и 40 секунди" — за четене на глас пред лекар
  function думите(сек) {
    const м = Math.floor(сек / 60), с = сек % 60;
    const части = [];
    if (м) части.push(м + (м === 1 ? ' минута' : ' минути'));
    if (с) части.push(с + (с === 1 ? ' секунда' : ' секунди'));
    return части.length ? части.join(' и ') : '0 секунди';
  }

  let слой = null, начало = 0, тик = 0, спрян = 0;
  // 32 · УЛТРА-53 RD-1 (bl-ekrani, 24.12): началото живееше само в паметта — изгубен слой/презареждане (телефонът
  //   убива приложението, докато тя звъни на 112) = броене пак от 0, а прагът от 5 минути зависи точно от това число.
  //   Пази се и в sessionStorage (само този таб; пада с „Спря“ или ✕). Ново отваряне до 60 мин продължава оттам.
  //   ПЪТ НАЗАД: махни трите реда долу и извикванията на пазиНачало/пазеноНачало.
  const СЕСИЯ = 'bl_garch_nachalo';
  const пазиНачало = t => { try { if (t) sessionStorage.setItem(СЕСИЯ, String(t)); else sessionStorage.removeItem(СЕСИЯ); } catch (e) {} };
  const пазеноНачало = () => { try { const t = +sessionStorage.getItem(СЕСИЯ); return t > 0 && Date.now() - t < 60 * 60000 ? t : 0; } catch (e) { return 0; } };
  let фокусПреди = null;

  function рисувайВреме() {
    if (!слой || !начало) return;
    const сек = Math.max(0, Math.round((Date.now() - начало) / 1000));
    const ч = слой.querySelector('.gr-time');
    if (ч) ч.textContent = часовник(сек);
    const тяло = слой.querySelector('.gr-box');
    if (сек >= ПРАГ && тяло && !тяло.classList.contains('gr-alarm')) {
      вдигниАларма(тяло);
    }
    return сек;
  }
  function вдигниАларма(тяло) {
    тяло.classList.add('gr-alarm');
    const р = слой.querySelector('.gr-rule');
    if (р) р.innerHTML = '<b>Минаха 5 минути. Обади се на 112 сега.</b>';
    try { if (window.BL_FX && BL_FX.buzz) BL_FX.buzz(60); } catch (e) {}
  }

  function затвори() {
    if (тик) { clearInterval(тик); тик = 0; }
    document.removeEventListener('visibilitychange', приВръщане);
    document.removeEventListener('keydown', наТаб);
    if (слой) { слой.remove(); слой = null; }
    document.body.style.overflow = '';
    начало = 0; пазиНачало(0);   // ✕ = изрично затваряне → броенето пада (RD-1)
  // 32 · УЛТРА-53 RD-2 (bl-ekrani, 24.12): затворен с ✕/„Спря“+✕ → махаме своето място от „Назад“ (store.js BL_НАЗАД).
    //   ПЪТ НАЗАД: махни реда.
    if (window.BL_НАЗАД) BL_НАЗАД.затворен('гърч');
    try { if (фокусПреди && фокусПреди.isConnected && фокусПреди.getClientRects().length) фокусПреди.focus(); } catch (e) {}
    фокусПреди = null;
  }
  // 32 · УЛТРА-53 RD-11 (bl-ekrani, 24.12): Tab обикаляше стаята отдолу (14 от 14). Мек капан като в профила (profile.js:443),
  //   плюс: фокус извън кутията → влиза в нея. ПЪТ НАЗАД: махни функцията и двата реда с наТаб.
  function наТаб(e) {
    if (e.key !== 'Tab' || !слой) return;
    const ф = [...слой.querySelectorAll('button, a[href]')].filter(x => !x.hidden && x.getClientRects().length);
    if (!ф.length) return;
    const първи = ф[0], последен = ф[ф.length - 1], а = document.activeElement;
    if (!слой.contains(а)) { e.preventDefault(); (e.shiftKey ? последен : първи).focus(); }
    else if (e.shiftKey && а === първи) { e.preventDefault(); последен.focus(); }
    else if (!e.shiftKey && а === последен) { e.preventDefault(); първи.focus(); }
  }
  const приВръщане = () => { if (!document.hidden) рисувайВреме(); };

  function отвори() {
    if (слой) return;
    начало = 0; спрян = 0;
    const пазено = пазеноНачало();   // RD-1: тръгнал брояч от същия таб → продължава
    фокусПреди = document.activeElement;
    слой = document.createElement('div');
    слой.className = 'gr-ov';
    слой.innerHTML = ''
      + '<div class="gr-box">'
      + '  <div class="gr-head">'
      + '    <span class="gr-title">⚡ Броячът на гърча</span>'
      + '    <button class="gr-x" type="button" aria-label="Затвори">✕</button>'
      + '  </div>'
      + '  <a class="gr-112" href="tel:112">🚨 112</a>'
      + '  <p class="gr-rule">Над <b>5 минути</b> или затруднено дишане → <b>112 веднага</b>.</p>'
      + '  <div class="gr-time" aria-live="off">0:00</div>'
      + '  <button class="gr-go" type="button">Започна сега — брой</button>'
      // ⏪ ПОЧТИ НИКОГА НЕ СЕ ПУСКА В СЕКУНДА НУЛА. Майката първо гледа
      //   детето, после се сеща за телефона. Ако броячът тръгне от 0, тя ще
      //   каже на лекаря по-малко число от истинското — а точно това число
      //   решава дали е бил под или над пет минути. Затова се мести НАЗАД.
      + '  <div class="gr-back" hidden>'
      + '    <span>Започнало е преди да пуснеш?</span>'
      + '    <button type="button" data-back="60">−1 мин</button>'
      + '    <button type="button" data-back="180">−3 мин</button>'
      + '    <button type="button" data-back="300">−5 мин</button>'
      + '  </div>'
      + '  <ul class="gr-do">'
      + '    <li>Настрани на пода. Махни твърдото около главата.</li>'
      + '    <li>Нищо в устата — езикът не се гълта, лъжицата чупи зъбки.</li>'
      + '    <li>Не го дръж насила, не разтривай, не пръскай с вода.</li>'
      + '    <li>Нищо за пиене, докато не е напълно будно.</li>'
      + '  </ul>'
      + '  <p class="gr-after" hidden></p>'
      + '  <p class="gr-note">Текстът е от картите „Гърчът: кое НЕ се прави“ и „Фебрилен гърч“.</p>'
      + '</div>';
    document.body.appendChild(слой);
    document.body.style.overflow = 'hidden';
  // 32 · УЛТРА-53 RD-11 (bl-ekrani, 24.12): прозорецът се обявява като диалог и поема фокуса (✕).
    //   ПЪТ НАЗАД: махни трите реда.
    { const к = слой.querySelector('.gr-box'); к.setAttribute('role', 'dialog'); к.setAttribute('aria-modal', 'true'); к.setAttribute('aria-label', 'Броячът на гърча'); }
    document.addEventListener('keydown', наТаб);
    try { слой.querySelector('.gr-x').focus({ preventScroll: true }); } catch (e) {}
  // 32 · УЛТРА-53 RD-2/RD-1 (bl-ekrani, 24.12): „Назад“ на телефона (и Escape) затваряше стаята отдолу, а броячът стоеше.
    //   Сега броячът е в BL_НАЗАД (store.js), по образеца на filmche.js:209. Правило на собственика: „Назад“ НЕ нулира
    //   тръгнал брояч — слоят остава с времето и пак си взима място в „Назад“ (в микрозадача: след като store.js приключи
    //   с изваждането; при Escape store.js сам връща историята, а pushState-ът се пази от неговия механизъм „изгубени“).
    //   Не е тръгнал → затваря се както преди. ПЪТ НАЗАД: махни наНазад и реда с BL_НАЗАД.отвори.
    const наНазад = () => {
      if (начало && слой) {
        queueMicrotask(() => { if (слой && начало && window.BL_НАЗАД && BL_НАЗАД.отворени().indexOf('гърч') < 0) BL_НАЗАД.отвори('гърч', наНазад); });
        return;
      }
      затвори();
    };
    if (window.BL_НАЗАД) BL_НАЗАД.отвори('гърч', наНазад);

    const бут = слой.querySelector('.gr-go');
    const след = слой.querySelector('.gr-after');
    слой.querySelector('.gr-x').addEventListener('click', затвори);
  // 32 · УЛТРА-53 RD-1 (bl-ekrani, 24.12): докосване по ивицата около картата (14 px встрани/горе, ~106 px долу) затваряше
    //   ТРЪГНАЛ брояч без въпрос — времето се губеше (проба u53_nf_rd1_predi: гърч:false след (5,400)). Докато брои,
    //   затварят само ✕ и „Спря“. ПЪТ НАЗАД: махни „ && !начало“.
    слой.addEventListener('click', e => { if (e.target === слой && !начало) затвори(); });

    const тръгни = t => {
      начало = t; пазиНачало(t);
      бут.textContent = 'Спря — спри брояча';
      слой.querySelector('.gr-box').classList.add('gr-running');
      рисувайВреме();
      тик = setInterval(рисувайВреме, 1000);
      document.addEventListener('visibilitychange', приВръщане);
      const назад = слой.querySelector('.gr-back');
      if (назад) назад.hidden = false;
    };
    бут.addEventListener('click', () => {
      if (!начало) { тръгни(Date.now()); return; }
      // ── спиране ──
      const сек = рисувайВреме();
      if (тик) { clearInterval(тик); тик = 0; }
      спрян = сек;
      пазиНачало(0);   // RD-1: спрян брояч не продължава при ново отваряне
      бут.hidden = true;
      const редове = load(КЛЮЧ, []);
      const пръв = редове.length === 0;
      редове.push({ t: начало, s: сек });
      save(КЛЮЧ, редове.slice(-20));
      след.hidden = false;
      след.innerHTML = 'Започна в <b>' + часът(начало) + '</b>, продължи <b>' + думите(сек) + '</b>.'
        + '<br><span class="gr-say">Кажи точно това на лекаря.</span>'
        + (пръв ? '<br><b>След първия гърч в живота — винаги преглед.</b>' : '')
        + (сек >= ПРАГ ? '<br><b class="gr-red">Беше над 5 минути — 112.</b>' : '');
      начало = 0;
      const назад2 = слой.querySelector('.gr-back');
      if (назад2) назад2.hidden = true;
    });
    if (пазено) тръгни(пазено);   // RD-1: продължава тръгналия брояч (същия таб, до 60 мин)

    // ⏪ преместване на началото назад — само докато брои
    слой.querySelectorAll('.gr-back button').forEach(б => {
      б.addEventListener('click', () => {
        if (!начало) return;
        начало -= parseInt(б.dataset.back, 10) * 1000;
        пазиНачало(начало);   // RD-1
        рисувайВреме();
      });
    });
  }

  // ── вратата: бутон в SOS панела, щом той се нарисува ─────────────────
  function закачиВСOS() {
    const п = document.querySelector('#sosOverlay .sos-panel');
    if (!п || п.querySelector('.gr-open')) return;
    const б = document.createElement('button');
    б.type = 'button'; б.className = 'gr-open';
    б.textContent = '⚡ Детето се гърчи — брой времето';
    б.addEventListener('click', () => {
      try { if (window.BL_SOS_CENTER && BL_SOS_CENTER.close) BL_SOS_CENTER.close(); } catch (e) {}
      const ов = document.getElementById('sosOverlay');
      if (ов) { ов.hidden = true; }
      отвори();
    });
    const котва = п.querySelector('.sos-tips');
    if (котва) п.insertBefore(б, котва); else п.appendChild(б);
  }
  // ── втората врата: САМАТА спешна сцена „⚡ Гърч" ──────────────────────
  //   Там е майката, чието дете се гърчи В МОМЕНТА — не в SOS панела с
  //   телефоните. Третата стъпка на сцената (js/rooms6.js) буквално пише
  //   „Погледни часовника — колко трае. Това ще питат."
  //   Затова часовникът се слага ТОЧНО ТАМ, между стъпките и 112.
  //   ⚠️ Не се пипа rooms6.js: закачаме се отвън, по заглавието на сцената.
  function закачиВСцената() {
    const ов = document.getElementById('faOverlay');
    if (!ов || ов.hidden) return;
    const загл = ов.querySelector('.fa-title');
    if (!загл || загл.textContent.indexOf('Гърч') < 0) return;
    const крак = ов.querySelector('.fa-foot');
    if (!крак || ов.querySelector('.gr-open')) return;
    const б = document.createElement('button');
    б.type = 'button'; б.className = 'gr-open';
    б.textContent = '⚡ Пусни брояча — колко трае';
    // 32 · УЛТРА-53 RD-2 (bl-ekrani, 24.12): сцената се затваря през своето „Затвори“, за да махне и мястото си в „Назад“
    //   (rooms6.js, OBH-M2). ПЪТ НАЗАД: върни „ов.hidden = true; отвори();“.
    б.addEventListener('click', () => { const з = ов.querySelector('#faClose'); if (з) з.click(); else ов.hidden = true; отвори(); });
    крак.parentNode.insertBefore(б, крак);
  }

  // ⚠️ SOS панелът се РИСУВА НАНОВО с `ov.innerHTML = html` при всяко
  //   отваряне и при всяко „✏️ Настрой" — тоест бутонът ми се трие. Затова
  //   не стига наблюдател върху body: смяната става ВЪТРЕ в наслоя.
  //   Наблюдаваме самия наслой, щом се появи, и се закачаме отново.
  //   Плюс клик-предпазител, ако наблюдателят не е поддържан.
  try {
    let наблюдаван = null;
    const хвани = () => {
      const ов = document.getElementById('sosOverlay');
      if (ов && ов !== наблюдаван) {
        наблюдаван = ов;
        try { new MutationObserver(() => закачиВСOS()).observe(ов, { childList: true, subtree: true }); } catch (e) {}
      }
      закачиВСOS();
      закачиВСцената();
    };
    // 🔴 09.09 (ПРОВЕРЕНО ЖИВО, не по код): бутонът НЕ се появяваше в
    //   спешната сцена. Причината: js/rooms6.js закача #faOverlay на
    //   `document.documentElement`, а не на `body` — наблюдател върху body
    //   не вижда нищо. Гледат се и двете.
    const наб = new MutationObserver(хвани);
    наб.observe(document.body, { childList: true });
    try { наб.observe(document.documentElement, { childList: true }); } catch (e) {}
    document.addEventListener('click', () => setTimeout(хвани, 60), true);
    хвани();
  } catch (e) {}

  window.BL_GARCH = { отвори: отвори, затвори: затвори, часовник: часовник, думите: думите, ПРАГ: ПРАГ };
})();
