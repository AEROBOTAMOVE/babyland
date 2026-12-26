// ═══════════════════════════════════════════════════════════
// 🚪🎈 СТАЯТА ЖИВЕЕ — порталът + нишката (проход 5, вълна 2)
//
// ПОРТАЛЪТ: входът в стая е събитие — завеса в цвета на стаята
// (--rmx-a/--rmx-b от анимационната азбука в anim.css) + печатът-емоджи
// на помощничката. „ЕДНА врата": ако мама влиза от къщичка (ирисът на
// херото е на екрана), завесата се пропуска — остава само печатът,
// иначе церемонията става двойна (правилото на арт-директора).
//
// НИШКАТА: скролът има водач — тънка копринена нишка по върха на панела
// се изпълва с цвета на стаята, емоджито на стаята пътува по нея; стигне
// ли края — мъничко празнува. rAF-гейт, passive, само transform.
//
// ЗАРЕЖДА СЕ СЛЕД polish.js (обвива вече обвитото open — същият модел).
// Под reduced-motion нищо не се монтира.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  // 32 · 7.Ново5: и „Спокоен екран“ (tier.js data-motion) — проверява се при всяко влизане
  function тихо() { return reduce || document.documentElement.getAttribute('data-motion') === 'reduce'; }

  // характерът на всяка стая: печат + вид на портала (една механика, три одежди)
  var ХАРАКТЕР = {
    'Бременност':      { e: '🌸', вид: 'bloom' },
    'Моето бебе':      { e: '🍼', вид: 'cloud' },
    'Захранване':      { e: '🍓', вид: 'bloom' },
    'Здраве и SOS':    { e: '💚', вид: 'cloud' },
    'Дневник на мама': { e: '🌙', вид: 'star' },
    'Развитие и игри': { e: '✨', вид: 'star' },
    'Инструменти':     { e: '🎀', вид: 'cloud' },
    'Жената в мен':    { e: '💃', вид: 'star' },
    'Лабораторията':   { e: '🔬', вид: 'cloud' }
  };

  // 32 · 7.Н1 (22.12): завесата се разтваря за 380 ms без закъснение, в центъра за 400 ms изплува лицето на
  //   помощничката (persony.webp — същото като медальона, pl-figuri.css:67) вместо системно емоджи 54 px.
  //   „Здраве и SOS“ — без портал: SOS е там от първия кадър. Второ влизане в същата стая в сесията = кратко преливане.
  //   ПЪТ НАЗАД: махни „влизания“, проверката за „Здраве и SOS“ и „rmx-face“/„rmx-kratko“ (anim.css блок 32 · 7.Н1).
  var влизания = {};
  function портал(room) {
    if (тихо()) return;
    if (room === 'Здраве и SOS') return;
    if (document.documentElement.classList.contains('v32c-arka')) { влизания[room] = 1; return; }   // 32 · 7.Ново2: вход от арка → гостът (home.js), без завеса
    var ov = document.getElementById('roomOverlay');
    var panel = ov && ov.querySelector('.ro-panel');
    if (!panel) return;
    var пак = !!влизания[room]; влизания[room] = 1;
    // бърза смяна на стаи: старият воал (живее 950мс) не бива да блокира новия
    var стар = panel.querySelector('.rmx-veil');
    if (стар) стар.remove();
    var х = ХАРАКТЕР[room] || { e: '🏠', вид: 'cloud' };
    var v = document.createElement('div');
    // „една врата": ирисът от къщичката вече боядисва прехода → само печатът
    var самоПечат = !!document.querySelector('.ld-iris');
    v.className = 'rmx-veil rmx-' + х.вид + (самоПечат ? ' rmx-lite' : '') + (пак ? ' rmx-kratko' : '');
    v.setAttribute('aria-hidden', 'true');
    v.innerHTML = пак ? '' : (самоПечат ? '' :
      '<div class="rmx-half rmx-top"></div><div class="rmx-half rmx-bot"></div>') +
      '<span class="rmx-seal rmx-face"></span>';
    panel.appendChild(v);
    // порталът живее под половин секунда и се самопочиства (НЕ луп)
    setTimeout(function () { if (v && v.remove) v.remove(); }, 480);
  }

  // ═══════════ 🎈 нишката ═══════════
  var ВОДАЧ = {
    'Бременност': '🌸', 'Моето бебе': '🍼', 'Захранване': '🍓',
    'Здраве и SOS': '💚', 'Дневник на мама': '🌙', 'Развитие и игри': '✨',
    'Инструменти': '🎀', 'Жената в мен': '💃', 'Лабораторията': '🔬'
  };

  function нишка(room) {
    if (тихо()) return;
    var panel = document.querySelector('.ro-panel');
    var box = document.getElementById('roRoom');
    if (!panel || !box) return;
    var т = panel.querySelector('.rmx-thread');
    if (!т) {
      т = document.createElement('div');
      т.className = 'rmx-thread';
      т.setAttribute('aria-hidden', 'true');
      т.innerHTML = '<div class="rmx-fill"></div><span class="rmx-walker">🎈</span>';
      panel.appendChild(т);
    }
    // нулиране за новата стая
    т.querySelector('.rmx-walker').textContent = ВОДАЧ[room] || '🎈';
    т.querySelector('.rmx-fill').style.transform = 'scaleX(0)';
    т.querySelector('.rmx-walker').style.transform = 'translateX(0)';
    т.querySelector('.rmx-walker').classList.remove('rmx-done');
    т._готово = false;

    if (box._нишка) return;   // закача се веднъж за живота на box-а
    box._нишка = true;
    var тик = false, послПоз = -1;
    function обнови() {
      var т2 = panel.querySelector('.rmx-thread');
      if (!т2 || box.hidden) return;
      var макс = box.scrollHeight - box.clientHeight;
      var p = макс > 40 ? Math.min(1, box.scrollTop / макс) : 0;
      if (box.scrollTop === послПоз) return;   // нищо ново — нула работа
      послПоз = box.scrollTop;
      т2.querySelector('.rmx-fill').style.transform = 'scaleX(' + p + ')';
      var w = т2.querySelector('.rmx-walker');
      w.style.transform = 'translateX(' + Math.round(p * (т2.clientWidth - 24)) + 'px)';
      if (p > 0.97 && !т2._готово) {   // обходи стаята — мъничък празник
        т2._готово = true;
        w.classList.add('rmx-done');
        if (window.BL_FX) BL_FX.buzz(10);
      }
    }
    box.addEventListener('scroll', function () {
      if (тик) return;
      тик = true;
      requestAnimationFrame(function () { тик = false; обнови(); });
    }, { passive: true });
    // колан и тиранти: тих тик — някои webview-та цедят scroll-събитията;
    // сравнението с послПоз го прави безплатен, чисти се сам при откачане
    // ⚡ 15.11 (одит на бързината, потвърден): тикът четеше scrollHeight/scrollTop и при затворена стая (на
    //   началото), 1,4 пъти в секунда — всяко четене подрежда целия документ, ако има чакащи промени.
    //   Сега: само при видима стая и в същия rAF слот като превъртането. ПЪТ НАЗАД: върни `обнови();`.
    var ов = document.getElementById('roomOverlay');
    var тмр = setInterval(function () {
      if (!box.isConnected) { clearInterval(тмр); return; }
      if (document.hidden || box.hidden || (ов && ов.hidden)) return;
      if (тик) return;
      тик = true;
      requestAnimationFrame(function () { тик = false; обнови(); });
    }, 700);
  }

  // ═══════════ ✨ П5 А4: искрата на стаята — допирът има характер ═══════════
  // Кръгчето на anim.js се обагря по стаята (--rmx-tap), а радостните повърхности
  // пускат искрица-емоджи от темата на стаята (BL_CONF_THEME от polish.js).
  // Троттъл 600ms: акцент, не спам. Съдийски фикс: БЕЗ .rh-sos-jump —
  // никой не празнува на път към спешните номера.
  var ТАПЦВЯТ = {
    'Бременност': 'rgba(247,168,203,.32)', 'Моето бебе': 'rgba(143,192,232,.32)',
    'Захранване': 'rgba(247,185,141,.34)', 'Здраве и SOS': 'rgba(159,216,198,.36)',
    'Дневник на мама': 'rgba(203,188,236,.36)', 'Развитие и игри': 'rgba(245,212,126,.36)',
    'Инструменти': 'rgba(159,216,198,.32)', 'Жената в мен': 'rgba(242,145,189,.34)',
    'Лабораторията': 'rgba(217,189,144,.34)'
  };
  var РАДОСТ = '.jr-btn,.jr-mood,.jr-win,.fb-btn,.jr-chip,.ck-st';
  var искриСлойЕл = null, последнаИскра = 0;
  function искра(x, y) {
    if (тихо()) return;
    var сега = Date.now();
    if (сега - последнаИскра < 600) return;   // 1 искра на 600ms, не дъжд
    последнаИскра = сега;
    if (!искриСлойЕл || !искриСлойЕл.isConnected) {
      искриСлойЕл = document.createElement('div');
      искриСлойЕл.className = 'rmx-sparklayer';
      document.body.appendChild(искриСлойЕл);
    }
    var тема = window.BL_CONF_THEME;     // характерът на стаята (polish.js)
    var е = (тема && тема.length) ? тема[Math.floor(Math.random() * тема.length)] : '✨';
    var s = document.createElement('span');
    s.className = 'rmx-spark';
    s.textContent = е;
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.setProperty('--sp-r', (Math.random() * 40 - 20) + 'deg');
    искриСлойЕл.appendChild(s);
    setTimeout(function () { if (s && s.remove) s.remove(); }, 900);   // еднократно, НЕ луп
  }
  document.addEventListener('pointerdown', function (e) {
    try {
      var t = e.target && e.target.closest ? e.target.closest(РАДОСТ) : null;
      if (!t || t.disabled) return;
      if (e.clientX == null) return;
      искра(e.clientX, e.clientY);
    } catch (err) {}
  }, { passive: true });

  // 🌌 П5-Д B1: аврората — мека мъгла в цвета на стаята зад #roRoom
  function аврора() {
    if (тихо()) return;
    var box = document.getElementById('roRoom');
    if (!box || box.querySelector(':scope > .rmx-aurora')) { // веднъж на живота на box-а — рестартирай fade
      var ex = box && box.querySelector(':scope > .rmx-aurora');
      if (ex) { ex.style.animation = 'none'; void ex.offsetWidth; ex.style.animation = ''; }
      return;
    }
    var a = document.createElement('div');
    a.className = 'rmx-aurora'; a.setAttribute('aria-hidden', 'true');
    a.innerHTML = '<span class="rmx-blob b1"></span><span class="rmx-blob b2"></span><span class="rmx-blob b3"></span>';
    box.appendChild(a);   // ПОСЛЕДНО дете → не разваля :nth-child на картите (z-index я държи отзад)
  }

  // ═══════════ 32 · ПР38 8.9 (bl-ekrani, 23.12): БЮДЖЕТ НА ВИДИМИТЕ КАРТИ ═══════════
  // Мерено (dev/proba/v32c/pr38_visochina_steps.js, ПРЕДИ, 390×844): „Моето бебе“ 26 отворени карти от 28 (истинска височина
  //   9 112–9 130 px) на 1/9/24/51 м.; „Жената в мен“ 52–54; другите 16–26. СЛЕД: „Моето бебе“ 12 (6 544–6 563 px). Сгъването на polish.js (bl_folds) сгъва само справочните
  //   карти ВЕДНЪЖ. Тук: след отварянето на стаята остават отворени първите БЗ_БРОЙ карти по реда на стаята, а
  //   следващите се сгъват САМО за това влизане (клас .folded + .v32x-bz, bl_folds НЕ се пише) — едно докосване на
  //   заглавието ги отваря (същият превключвател на polish.js), а отворената от мама карта се помни (bl_v32x_otvoreni)
  //   и бюджетът повече не я пипа. НЕ се сгъват: „Здраве и SOS“ изобщо; първата карта; карта без ▾; спешните заглавия
  //   (същият списък като NO_FOLD в polish.js + SOS); днешните („днес“, „Сега при“, „Този месец“); героите, съдържанието и
  //   fs-keep; закачените (bl_pins); картата с фокуса. Вложените карти (v32d-sliv) се броят с родителя си.
  //   Флаг: window.BL_V32X_BUDZHET (false = старото поведение). ПЪТ НАЗАД: махни този блок и реда „бюджетСлед(room)“
  //   долу (scratchpad v32_backup/impl/roomfx.js.pr38.bak); ключът bl_v32x_otvoreni остава безвреден.
  if (window.BL_V32X_BUDZHET === undefined) window.BL_V32X_BUDZHET = true;
  var БЗ_БРОЙ = 12;
  var БЗ_БЕЗ = { 'Здраве и SOS': 1 };
  var БЗ_ПАЗИ = /🚨|спешн|сос|sos|😱|опасн|кърви|кръв|линейк|112|веднага|задав|не диша|посиня|гърч|отров|изгаряне|припад/i;
  var БЗ_КЛАСОВЕ = ['rh-hero', 'pg20-hero', 'toc-card', 'fs-keep'];
  var БЗ_ТЕКСТ = /(^|[^0-9])112([^0-9]|$)|спешн|SOS/i;   // и текстът: номерата, „Спешна картичка“, „За хладилника“ (pr38_js_budzhet_steps.js)
  var БЗ_ДНЕС = /(^|[^а-яА-Я])днес|Сега при|Този месец/i;   // днешните карти (без \b — не работи с кирилица)
  function бзЧети(к) { try { var v = JSON.parse(localStorage.getItem(к)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function бзИме(t) { return [].slice.call(t.childNodes).filter(function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join('').trim(); }
  // 32 · УЛТРА-53 OBH-1 (bl-ekrani, 24.12): „Календарчето на прегледите“, „Отпускът по бременност“, „Спомен на седмицата“ нямат
  //   data-blkey/data-sliv → ключът беше празен и стрелката не разгъваше. Резервен ключ от заглавието (zag:…), чете се само тук.
  //   ПЪТ НАЗАД: върни „return c.dataset.blkey || (c.dataset.sliv ? 'sliv:' + c.dataset.sliv : '');“.
  function бзКлюч(c) { var t = c.querySelector(':scope > .jr-title'); return c.dataset.blkey || (c.dataset.sliv ? 'sliv:' + c.dataset.sliv : (t && бзИме(t) ? 'zag:' + бзИме(t) : '')); }
  // ── 32 · ПР38б 8.9 (bl-ekrani, 23.12): КОИ 12 ОСТАВАТ ОТВОРЕНИ — ПО НУЖДАТА ЗА ВЪЗРАСТТА ──
  //   Собственикът: „полезно, не претрупано. Сгъването е добре, но първите отворени карти да са най-нужните за възрастта,
  //   и нищо спешно да не се сгъва.“ ПРЕДИ (pr38b_visochina_steps.js): „Моето бебе“ беше ЕДНАКВО на 0, 9, 24 и 36 м. —
  //   на 36 м. „Кърмене-таймер“ и „Дневник за помпене“ отворени, а „Профилът“, „Растеж“, „Зъбки“, „Прегледи“ сгънати.
  //   Групата: бременна (няма рождена дата, има bl_preg/bl_lmp) · m0 = 0–3 м. · m4 = 4–12 м. · m13 = 13–24 м. ·
  //   m25 = 25–36 м. (BL_AGE(birth).ym — календарните месеци, като checkups.js). Над 36 м. → по реда на стаята.
  //   БЗ_НУЖДА[стая][група] = заглавията по важност (без ^ — пред заглавието може да има иконка). След пазените (спешни,
  //   днешни, първата, нейните, закачените) тези карти взимат местата първи, по реда на ТАБЛИЦАТА; останалите места —
  //   по реда на стаята, както досега. Местата на картите в стаята НЕ се разменят — сменя се само кое е сгънато.
  //   Бюджетът само сгъва: карта, сгъната от polish.js (bl_folds) или в „Отминали етапи“ (dev.js), остава сгъната —
  //   затова в таблицата няма „Регресите“, „Сънят по месеци“, „Порцията с очи“, „Майчинството накратко“ и т.н.
  //   Основа: заглавията от пробата (0/9/24/36 м. и бременна, 23.12) и прозорците в dev.js ДО_МЕСЕЦ („Кога „обикновено““
  //   до 23 м.), checkups.js (прегледите по възраст), v32b-tyaloto.js („Първите 6 седмици“ до ден 84).
  //   „Жената в мен“ (52–58 карти): за всяка група 3–5 карти на етапа ѝ (след раждането → прегледът, тазовото дъно;
  //   4–12 м. → цикълът, движението, нощите; 13–24 м. → връщането на работа, товарът). „Дневник на мама“ и
  //   „Лабораторията“ не зависят от възрастта → по реда (само „Тук може да плачеш“ през първата година).
  //   Стаята за пробата: data-v32x-bzp="1" на картата, отворена заради нуждата. Групата: window.BL_V32X_BZ_VAZRAST().
  //   ПЪТ НАЗАД: var БЗ_НУЖДА = {} (тогава всичко е по реда, като ПР38); копие scratchpad v32_backup/impl/roomfx.js.pr38b.bak.
  var БЗ_НУЖДА = {
    'Моето бебе': {
      preg: [/Профилът на бебето/, /Профилактичните прегледи/],   // ПР38в: без „Кърмене-таймер“ — бебето още не е родено
      m0: [/Профилът на бебето/, /Кога яде/, /Кърмене-таймер/, /Сънят днес/, /Профилактичните прегледи/, /Растеж/],
      m4: [/Растеж/, /Първите зъбки/, /Профилактичните прегледи/, /Профилът на бебето/],
      m13: [/Растеж/, /Профилактичните прегледи/, /Първите зъбки/, /Лексиконът/],
      m25: [/Растеж/, /Профилактичните прегледи/, /Лексиконът/, /Първите зъбки/]
    },
    'Захранване': {
      m0: [/Готови ли сме за захранване/],
      m4: [/Готови ли сме за захранване/, /Календар на храните/, /Алергените/, /Опитаното/, /Алергия-паспорт/, /Първият път с прибор/, /Седмичното меню/],   // ПР38д: + меню (преглед ББ ЛЕНД)
      m13: [/Седмичното меню/, /Не иска да яде/, /Първият път с прибор/, /Хранене навън/, /Опитаното/],   // ПР38д: + опитаното
      m25: [/Седмичното меню/, /Не иска да яде/, /Хранене навън/]
    },
    'Развитие и игри': {
      m0: [/Какво умее сега/, /Кога „обикновено“/, /Три неща за бебето/, /Песнички/, /Първите пъти/],
      m4: [/Какво умее сега/, /Кога „обикновено“/, /Три неща за бебето/, /От каквото имам вкъщи/, /Първите пъти/, /Книжките/],
      m13: [/Какво умее сега/, /Първите 50 думи/, /Кога „обикновено“/, /Екранното време/, /Книжките/, /Сам мога/],
      m25: [/Какво умее сега/, /Сам мога/, /Вечерният ритуал/, /Екранното време/, /Гатанки/, /Рисуваме заедно/]
    },
    'Бременност': { preg: [/Пътеката на чакането/, /Прегледът/, /Коремчето по седмици/, /Дневник на наддаването/, /План за раждане/] },   // ПР38в: + „Пътеката“
    'Жената в мен': {
      preg: [/Как е тялото днес/, /Тазово дъно/],
      m0: [/Моят преглед/, /Тазово дъно/, /Как роди/, /Нощната смяна/, /Как е тялото днес/],
      m4: [/Цикълът се връща/, /Обратно към движението/, /Тазово дъно/, /Нощната смяна/, /Невидимият товар/],
      m13: [/Обратното броене до работа/, /Невидимият товар/, /10 минути на двамата/, /Цикълът се връща/],
      m25: [/Невидимият товар/, /10 минути на двамата/, /Първо за мен/]
    },
    'Дневник на мама': { m0: [/Тук може да плачеш/], m4: [/Тук може да плачеш/] },
    'Инструменти': {
      preg: [/Документите/, /Списъци/, /Генератор на имена/],
      m0: [/Документите/, /Нощна лампа/],
      m4: [/Обезопасяване/, /Размер на дрешки/],
      m13: [/Обезопасяване/, /Пътуването/],
      m25: [/Обезопасяване/, /Пътуването/]
    }
  };
  // 32 · ПР38в 8.9 (bl-ekrani, 23.12): НЕНУЖНИТЕ ЗА ГРУПАТА — бебешките броячи при бременна (бебето още не е родено) и
  //   „Изпито днес“ (шишето в мл) на 25–36 м. Думата „днес“ ги пазеше отворени (проба pr38c_bz_preg: „Кога яде“, „Пелени днес“,
  //   „Изпито днес“, „Сънят днес“, „Денят“ отворени при бременна). Сега губят само пазенето „днес“ и се свиват;
  //   спешните, закачените, отворените от мама, първата и картата с фокуса пак не се пипат. ПЪТ НАЗАД: var БЗ_НЕНУЖНИ = {}.
  var БЗ_НЕНУЖНИ = {
    'Моето бебе': {
      preg: [/Кога яде/, /Пелени днес/, /Изпито днес/, /Сънят днес/, /^Денят$/, /Кърмене-таймер/, /Дневник за помпене/],
      m25: [/Изпито днес/]
    }
  };
  // 32 · ПР38г 8.9 (bl-ekrani, 23.12, ББ ЛЕНД на 24/36 м.): НАДОЛУ В РАЗДЕЛА — „Днес с бебето“ почваше с „Кога яде“, „Дневник за
  //   помпене“, „Кърмене-таймер“ (свити, но първи). На 13–36 м. и при бременна те слизат в КРАЯ на своя раздел (преди следващото
  //   заглавие .sec-head на polish.js); нищо не се маха, другите карти не се местят. Само ако картата не е пазена/нужна/отворена от
  //   мама и е ПОД първия екран (без скок). Последният раздел не се пипа. ПЪТ НАЗАД: var БЗ_НАДОЛУ = {}.
  var БЗ_НАДОЛУ = {
    'Моето бебе': {
      preg: [/Кога яде/, /Дневник за помпене/, /Кърмене-таймер/, /Изпито днес/, /Пелени днес/],
      m13: [/Кога яде/, /Дневник за помпене/, /Кърмене-таймер/],
      m25: [/Кога яде/, /Дневник за помпене/, /Кърмене-таймер/, /Изпито днес/]
    }
  };
  function бзНенужна(room, име) { return !!име && ((БЗ_НЕНУЖНИ[room] || {})[бзОбща()] || []).some(function (re) { return re.test(име); }); }
  // 32 · ПР38д (bl-ekrani, 24.12, независимият преглед през ББ ЛЕНД №2): групата четеше само bl_baby — при активно второ новородено
  //   и първо на 30 м. кърменето и „Кога яде“ се свиваха и слизаха. Сега: BL_BEBE() = активното дете (store.js); второ дете без
  //   дата → '' (не 'preg'). бзОбща(): за БЗ_НЕНУЖНИ/БЗ_НАДОЛУ — групата само ако двете деца са в една група, иначе ''.
  //   ПЪТ НАЗАД: scratchpad v32_backup/impl/roomfx.js.pr38e.bak.
  function бзГрупаНа(б) {
    var а = б && б.birth && window.BL_AGE ? BL_AGE(б.birth) : null, м = а && а.ym;
    if (м == null || !isFinite(м)) return '';
    return м <= 3 ? 'm0' : м <= 12 ? 'm4' : м <= 24 ? 'm13' : м <= 36 ? 'm25' : '';
  }
  function бзДве() { try { var Ч = window.BL_CHAS; return !!(Ч && Ч.има2 && Ч.има2()); } catch (e) { return false; } }
  function бзГрупа() {
    try {
      var б = window.BL_BEBE ? BL_BEBE() : (JSON.parse(localStorage.getItem('bl_baby') || 'null') || {});
      if (б && б.birth) return бзГрупаНа(б);
      if (бзДве() && BL_CHAS.дете && BL_CHAS.дете() === 2) return '';   // второ дете без рождена дата
      return (localStorage.getItem('bl_preg') || localStorage.getItem('bl_lmp')) ? 'preg' : '';
    } catch (e) { return ''; }
  }
  function бзОбща() {
    var г = бзГрупа(); if (!г || !бзДве()) return г;
    try {
      var п = JSON.parse(localStorage.getItem('bl_baby') || 'null') || {}, в = window.BL_BABY2 && BL_BABY2.get ? BL_BABY2.get() || {} : {};
      var гп = п.birth ? бзГрупаНа(п) : '', гв = в.birth ? бзГрупаНа(в) : '';
      return гп && гп === гв ? г : '';
    } catch (e) { return ''; }
  }
  window.BL_V32X_BZ_VAZRAST = бзГрупа;
  function бюджет(room) {
    if (!window.BL_V32X_BUDZHET || БЗ_БЕЗ[room]) return;
    // ПР38д (преглед №1): закъснял проход от предишна стая не пипа новата (#roRoom е същият елемент)
    var заг = document.getElementById('roTitle'); if (заг && (заг.textContent || '').indexOf(room) < 0) return;
    var ов = document.getElementById('roomOverlay'), box = document.getElementById('roRoom');
    if (!box || (ов && ов.hidden)) return;
    if (box.scrollTop > 40) return;   // мама (или скок до карта) вече е превъртяла → нищо над погледа ѝ не мърда
    var пинове = бзЧети('bl_pins'), нейни = бзЧети('bl_v32x_otvoreni'), фокус = document.activeElement;
    var вид = function (н) { return н.getClientRects().length && !н.classList.contains('folded') && н.style.display !== 'none'; };
    // броим като пробата: всяка видима отворена .jr-card, и вложената (сливането v32d-sliv слага карти в карти);
    // вложените тежат заедно с родителя си и не се сгъват поотделно.
    // 1) пазените карти взимат своето място първи; 2) останалите — по реда на стаята, докато има място.
    var списък = [], първа = true;
    [].slice.call(box.querySelectorAll('.jr-card')).forEach(function (c) {
      if (c.parentElement && c.parentElement.closest('.jr-card')) return;
      if (!вид(c)) return;
      var t = c.querySelector(':scope > .jr-title'), к = бзКлюч(c);
      var ненужна = !първа && t && бзНенужна(room, бзИме(t)) && !БЗ_ПАЗИ.test(t.textContent || '') && !БЗ_ТЕКСТ.test(c.textContent || '');   // ПР38в
      var пази = първа || !t || !бзИме(t) || БЗ_ПАЗИ.test(t.textContent || '') || (БЗ_ДНЕС.test(t.textContent || '') && !ненужна) || БЗ_ТЕКСТ.test(c.textContent || '') ||
        БЗ_КЛАСОВЕ.some(function (кл) { return c.classList.contains(кл); }) ||
        (к && (пинове[к] || нейни[к])) || (фокус && фокус !== document.body && c.contains(фокус));
      първа = false;
      списък.push({ c: c, t: t, т: 1 + [].slice.call(c.querySelectorAll('.jr-card')).filter(вид).length, пази: пази, ненужна: !пази && ненужна, име: t ? бзИме(t) : '' });
    });
    var място = БЗ_БРОЙ;
    списък.forEach(function (x) { if (x.пази) място -= x.т; });
    // 1б) 32 · ПР38б 8.9: нужните за възрастта (БЗ_НУЖДА) — по реда на таблицата, докато има място; местата не се местят
    ((БЗ_НУЖДА[room] || {})[бзГрупа()] || []).forEach(function (re) {
      списък.forEach(function (x) {
        if (x.пази || x.нужна || !x.име || !re.test(x.име) || x.т > място) return;
        място -= x.т; x.нужна = true;
      });
    });
    списък.forEach(function (x) { if (x.нужна) x.c.setAttribute('data-v32x-bzp', '1'); else x.c.removeAttribute('data-v32x-bzp'); });
    // 32 · ПР38в 8.9: има ли таблица за стаята и групата → отворени са само пазените и нужните, останалото е свито
    //   (договорът 33-СИНХРОН т. 3.2: „най-важното за възрастта отгоре, останалото свито“). Преди празните места се пълнеха
    //   по реда на стаята — бременна виждаше отворени „Растеж“ и „Зъбки“, на 1 м. — „Дървото на уменията“.
    //   Без таблица (Лабораторията, Дневник на мама след годината, над 36 м.) — по реда, както досега. ПЪТ НАЗАД: var поРеда = true;
    var поРеда = !((БЗ_НУЖДА[room] || {})[бзГрупа()] || []).length;
    //   ПР38в: и без пълнене по реда картите в ПЪРВИЯ екран остават отворени — иначе „Добре дошла“ (Бременност) се свиваше
    //   пред очите ѝ на ~190 ms (pr38c_skok_steps.js, по елемент). Сгъва се само това под погледа.
    var дъноЕкран = Math.min(innerHeight, box.getBoundingClientRect().bottom);
    // 24.12 (v1057): горните ръбове се четат наведнъж, преди писанията (беше: четене, сгъване, четене… = подредба за всяка карта). Сгъва се
    //   само под първия екран, а следващите карти са още по-надолу → решенията са същите. ПЪТ НАЗАД: git show 0bcc6a1:js/roomfx.js.
    списък.forEach(function (x) { x.горе = x.c.getBoundingClientRect().top; });
    списък.forEach(function (x) {
      if (x.пази || x.нужна) return;
      if (поРеда && x.т <= място && !x.ненужна) { място -= x.т; return; }
      if (x.горе < дъноЕкран) return;   // ПР38в: в първия екран нищо не мърда (и ненужната, и по реда)   // ПР38в: ненужната за групата се свива, дори да има място
      var c = x.c, t = x.t, бт = t.querySelector('.fold-btn'), име = бзИме(t);
      if (!бт) {   // картата е родена след polish.js (сливането) → без ▾; слагаме свой ▾, той само разгъва
        бт = document.createElement('button'); бт.type = 'button'; бт.className = 'fold-btn v32x-bz-btn'; бт.textContent = '▾';
        t.appendChild(бт);
      }
      c.classList.add('folded', 'v32x-bz');
      бт.setAttribute('aria-expanded', 'false');
      бт.setAttribute('aria-label', 'Разгъни' + (име ? ' „' + име + '“' : ''));
    });
    // ПР38г: надолу в раздела (БЗ_НАДОЛУ) — по реда на стаята; повторният проход дава същия ред
    var надолу = (БЗ_НАДОЛУ[room] || {})[бзОбща()] || [];
    if (надолу.length) списък.forEach(function (x) {
      if (x.пази || x.нужна || !x.име || !надолу.some(function (re) { return re.test(x.име); })) return;
      if (x.c.parentElement !== box || x.горе < дъноЕкран) return;
      var край = x.c.nextElementSibling;
      while (край && !край.classList.contains('sec-head')) край = край.nextElementSibling;
      if (!край) return;
      box.insertBefore(x.c, край); x.c.setAttribute('data-v32x-nadolu', '1');
    });
  }
  // ПР38д (преглед №1): всяко отваряне (и стаите в БЗ_БЕЗ, и смяната на детето — bl:dete) взема нов номер; проходите на старото
  //   отваряне виждат, че номерът е друг, и не правят нищо. При bl:dete не разместваме — стига следващото отваряне.
  var бзНомер = 0;
  document.addEventListener('bl:dete', function () { бзНомер++; });
  function бюджетСлед(room) {   // стаята дорисува карти и след open() (premium модулите) → три прохода, всеки е безвреден
    var н = ++бзНомер;
    if (!window.BL_V32X_BUDZHET || БЗ_БЕЗ[room]) return;
    // 24.12 (v1057): беше три прохода (кадър, 450, 1400 ms = 842 ms работа на бавен телефон). Сега: веднъж преди първия кадър
    //   и още веднъж по-късно само ако междувременно са се родили карти. ПЪТ НАЗАД: git show 0bcc6a1:js/roomfx.js.
    var box = document.getElementById('roRoom'), брой = function () { return box ? box.getElementsByClassName('jr-card').length : 0; };
    бюджет(room);
    var беше = брой();
    setTimeout(function () { if (н === бзНомер && брой() !== беше) бюджет(room); }, 1400);
  }
  // изричният избор на мама: докосване на заглавието отвори картата → помним я; сгъна я → забравяме (polish пише bl_folds).
  //   Карта без ▾ на polish.js (сливането): нашият ▾/заглавието само я разгъва и ▾ си отива.
  document.addEventListener('click', function (e) {
    try {
      var t = e.target && e.target.closest ? e.target.closest('#roRoom .jr-card > .jr-title') : null;
      if (!t || e.target.closest('.pin-btn')) return;
      var c = t.parentElement, к = c && бзКлюч(c); if (!к) return;
      var свой = t.querySelector('.v32x-bz-btn');
      if (!t.classList.contains('foldable') && !свой) return;
      if (свой && c.classList.contains('folded')) { c.classList.remove('folded', 'v32x-bz'); свой.remove(); }
      setTimeout(function () {
        var н = бзЧети('bl_v32x_otvoreni');
        if (c.classList.contains('folded')) delete н[к]; else { н[к] = 1; c.classList.remove('v32x-bz'); }
        try { localStorage.setItem('bl_v32x_otvoreni', JSON.stringify(н)); } catch (er) {}
      }, 0);
    } catch (er) {}
  });
  document.addEventListener('bl:staya-krai', function (e) { try {
    // нулирането на превъртането е в кадъра (helper.js open); подредбата чете размери сега → старият скрол от предишната стая я спираше
    var кут = document.getElementById('roRoom'); if (кут && кут.scrollTop) кут.scrollTop = 0;
    бюджетСлед(e.detail.room); } catch (er) {} });   // 32 · ПР38 8.9; 24.12: преди кадъра
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.MamaHelper || !MamaHelper.open) return;
    var баз = MamaHelper.open;
    MamaHelper.open = function (room) {
      баз(room);
      try { аврора(); } catch (e) {}
      // 24.12 (v1057): завесата („портал“) закриваше целия екран след вече показаната стая → не се пуска. ПЪТ НАЗАД: върни „try { портал(room); } catch (e) {}“.
      try { нишка(room); } catch (e) {}
      // А4: кръгчето на допира се обагря по стаята (слоят е на body → варът на корена)
      //   26.12 (v1066): върху самия слой, не върху <html> — променлива на корена караше ЦЯЛАТА страница да се смята наново при всяко отваряне
      try { window.BL_RMX_TAP = ТАПЦВЯТ[room] || 'rgba(150,130,180,.28)'; var слойТ = document.querySelector('.bl-anim-layer'); if (слойТ) слойТ.style.setProperty('--rmx-tap', window.BL_RMX_TAP); } catch (e) {}
    };
  });
})();
