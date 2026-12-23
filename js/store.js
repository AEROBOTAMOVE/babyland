// ═══════════════════════════════════════════════════════════
// 👀 НАБЛЮДАТЕЛЯТ НА „ПОЯВЯВАНЕТО" — тук, а не в js/app.js
//
// ЗАЩО ЖИВЕЕ В ЧУЖД ФАЙЛ (11.08, измерено, не предположено):
//   .reveal е opacity:0 (css/style.css:324). Единственият, който му слагаше
//   .shown, беше IntersectionObserver-ът в js/app.js — а app.js е скрипт
//   №91 от 93, и деветдесет и трите са БЛОКИРАЩИ (0 с defer/async, броено
//   в жив браузър). Тоест всичко на екрана чакаше 3.2 MB JavaScript.
//
//   Измерено на localhost, БЕЗ мрежова забава (Resource Timing):
//     js/store.js  (скрипт №2)  готов на 102 ms
//     js/app.js    (скрипт №91) готов на 451 ms
//   → 4.4 пъти по-рано. На 3G разликата не е 350 ms, а секунди: store.js е
//     9 KB и идва пръв, докато app.js чака да се изтеглят всичките 3.2 MB.
//
//   Не е само първият екран: наблюдателят работи и при СКРОЛ. Затова
//   местенето на самия наблюдател лекува и това, което мама доскролва през
//   тези секунди — нещо, което CSS-заобикалката за героя не може.
//
// ТОВА Е КВАРТИРАНТ. Мястото му е в собствен файл, но нов <script> ред
// иска index.html, който е заключен. Щом главният сложи defer на скриптовете
// (истинският лек), този блок може да се върне в app.js.
//
// ПЪТ НАЗАД: изтрий целия блок и върни в js/app.js старите редове:
//   const revealEls = document.querySelectorAll('.reveal');
//   const io = new IntersectionObserver(...); revealEls.forEach(el => io.observe(el));
// Нищо друго не зависи от него освен онези 2 реда в app.js.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  // Без IntersectionObserver (много стар телефон) нищо да не остане скрито.
  if (!('IntersectionObserver' in window)) {
    const всички = () => document.querySelectorAll('.reveal').forEach(el => el.classList.add('shown'));
    всички();
    window.BL_REVEAL = { sweep: всички, observe: всички };
    return;
  }

  const видяни = new WeakSet();   // за да не наблюдаваме един елемент два пъти

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      // стъпаловидно: всяко следващо братче тръгва 90 ms по-късно
      const братя = el.parentElement
        ? [...el.parentElement.children].filter(c => c.classList.contains('reveal'))
        : [];
      const idx = братя.indexOf(el);
      el.style.transitionDelay = `${Math.max(0, idx) * 90}ms`;
      el.classList.add('shown');
      io.unobserve(el);
    });
  }, { threshold: 0.15 });

  function observe(el) {
    if (!el || видяни.has(el)) return;
    видяни.add(el);
    io.observe(el);
  }

  // досбира всички .reveal, които още не са под наблюдение
  function sweep(root) {
    (root || document).querySelectorAll('.reveal').forEach(observe);
  }

  sweep();                                  // статичните от index.html — веднага
  window.BL_REVEAL = { sweep, observe };    // app.js досбира появилите се после
})();

// ═══════════════════════════════════════════════════════════
// STORE — желязната основа (план 15, Д1) 🧱
// Снимките и звуците се местят ТИХО от localStorage (5 MB таван)
// в IndexedDB (стотици MB). Никой друг модул не се променя:
// прехващаме Storage.setItem/getItem само за медийните ключове.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  // bl_lull_rec = маминият глас на приспивните (12.5.4) — аудио в base64,
  // мегабайти. В localStorage щеше да пукне квотата на трета песен.
  // + гласовите/рисунки-складове от rooms15 (диарий 180с, писмо в корема, песнички,
  //   рисунки по месеци) — те също са base64 мегабайти → в IndexedDB, не в localStorage,
  //   и така влизат в архива/износа/истинското триене като останалата медия.
  // 23.12 (план 32 · 1) + bl_echo (ехографиите, base64 — rooms17.js), bl_voice_shh (гласът за сън, extras.js),
  //   bl_firsts_img (снимките на „Първите пъти“, rooms2.js). Старите им стойности от localStorage ги мести
  //   тихата миграция в init (MEDIA_KEYS.forEach долу) — нищо не се губи; getItem ги дава от кеша.
  //   ПЪТ НАЗАД: махни трите ключа от реда (каквото вече е в IndexedDB, се чете само докато са в списъка —
  //   затова при връщане първо свали копие и го качи наново: вносът ги пише обратно в localStorage).
  const MEDIA_KEYS = ['bl_photos', 'bl_dayphoto', 'bl_bump', 'bl_voice', 'bl_baby_sounds', 'bl_art', 'bl_rash', 'bl_food_faces', 'bl_lull_rec', 'bl_voice_diary', 'bl_voice_womb', 'bl_voice_songs', 'bl_art_months', 'bl_wm_inframe', 'bl_echo', 'bl_voice_shh', 'bl_firsts_img', 'bl_capsule_media', 'bl_otpechatak', 'bl_voice_rod', 'bl_zvuci_glas', 'bl_book_rec', 'bl_rotate_foto', 'bl_words_glas'];   /* 23.12 bl-ekrani 3.Ново9: думата с гласа на детето */   // 23.12 (план 32 · гл.2 вълни 9–11): медията на капсулите, отпечатъците, гласовете на рода
  const cache = {};          // ключ → JSON низ (в паметта, винаги синхронно четим)
  let db = null, ready = false;

  // ── 🔴 19.08: МЪЛЧАЛИВАТА ЗАГУБА НА СНИМКИТЕ И ГЛАСОВИТЕ ──
  // За localStorage ИМАШЕ вик при препълване (квотаВик отдолу). За IndexedDB
  // нямаше НИЩО: `if (!db) return;` и `catch (e) {}` — мама записва албума си,
  // вижда „✔ Влезе! Зареждам всичко…“, телефонът се презарежда и снимките ги
  // няма. Никой не ѝ е казал нищо. Това е най-тежкото, което може да се случи
  // при смяна на телефон: единственият ѝ екземпляр.
  //
  // ИЗМЕРЕНО ПРЕДИ поправката (пясъчник, 8 сценария):
  //   база недостъпна (частен режим) → 0 предупреждения, 0 неща на диска
  //   транзакцията abort (пълна база) → 0 предупреждения, 0 неща на диска
  //   put гърми синхронно            → 0 предупреждения, 0 неща на диска
  // И В ДРУГАТА ПОСОКА (за да не крещим напразно):
  //   база работи · нищо не се пише · само текст · пише се ДОКАТО init върви
  //     → 0 предупреждения ПРЕДИ и 0 СЛЕД. Записът, направен преди базата да е
  //       отворена, е НОРМАЛЕН (init го до-персистира) — затова вик има само
  //       след като init е приключил и база НЯМА (`базаПропадна`), не при всяко
  //       `!db`. Наивното „викай щом няма db“ би гърмяло при всяко пускане.
  //
  // ЗАЩО ФЛАГ В ПАМЕТТА НА ТЕЛЕФОНА: викът се появява, а 400 ms по-късно
  // „Възстанови от файл“ презарежда страницата и го отнася. Затова оставяме
  // бележка, която се показва ВЕДНЪЖ след презареждането и се трие веднага.
  // Ключът НАРОЧНО не почва с „bl_“ — иначе щеше да се брои като „запис на
  // майката“ в червения диалог и да пътува в резервното копие на новия телефон.
  // ПЪТ НАЗАД: махни `базаПропадна`, `изтрити`, `медияВик`, `бележка*` и върни
  //   idbSet/idbDel/init към старите им тела (git HEAD 7bd4bd75).
  const БЕЛЕЖКА = 'blx_media_fail';
  let базаПропадна = false;      // init приключи и база НЯМА
  let медияКазана = false;
  const изтрити = new Set();     // триене, поискано ДОКАТО db е null → чака init

  function openDb() {
    return new Promise((res) => {
      try {
        const rq = indexedDB.open('babyland', 1);
        rq.onupgradeneeded = () => { rq.result.createObjectStore('media'); };
        rq.onsuccess = () => res(rq.result);
        // ЧУТО: null → init пали `базаПропадна`, а първият idbSet след това вика
        // медияВик('nema'). Проверено живо: dev/test_syhranenie.js, „база НЕДОСТЪПНА“.
        rq.onerror = () => res(null);
      } catch (e) { res(null); }
    });
  }
  // писанията се следят, за да може flush() да изчака commit-а ПРЕДИ reload —
  // „Вход" презареждаше на сляпо след 900мс и при голямо копие (гласови,
  // албум) медията тихо изчезваше (одит-флот П23, проход 2 №7)
  const pending = [];
  let провал = 0;              // колко медийни записа НЕ са кацнали в базата
  function idbSet(k, v) {
    if (!db) {
      // ДОКАТО init върви това е нормално — той до-персистира отдолу.
      // След init без база значи, че записът няма къде да отиде. Казваме.
      if (базаПропадна) { провал++; медияВик('nema'); }
      return;
    }
    try {
      const tx = db.transaction('media', 'readwrite');
      tx.objectStore('media').put(v, k);
      pending.push(new Promise(res => {
        tx.oncomplete = () => res();
        // 🔴 abort/error = пълна база или отнето право. Дотук мълчеше.
        tx.onerror = tx.onabort = () => { провал++; медияВик('pyalna'); res(); };
      }));
      if (pending.length > 80) pending.splice(0, pending.length - 80);   // не расте безкрай
    } catch (e) { провал++; медияВик('pyalna'); }
  }
  function idbDel(k) {
    // 🔴 19.08 БЛИЗНАКЪТ НА ЗАГУБАТА — ВЪЗКРЪСВАНЕТО. Ако мама изтрие снимка,
    //    докато базата още се отваря (първите стотици ms), триенето падаше в
    //    празното, а init после четеше снимката от диска обратно в кеша.
    //    ИЗМЕРЕНО ПРЕДИ: изтрита снимка → диск: [bl_photos], кеш: [bl_photos].
    //    Тоест изтритото се връщаше на екрана при следващото пускане.
    if (!db) { изтрити.add(k); return; }
    try { db.transaction('media', 'readwrite').objectStore('media').delete(k); } catch (e) { изтрити.add(k); }
  }
  // 🔴 21.08 · ПРОВАЛЕНОТО ЧЕТЕНЕ ПРАВЕШЕ РЕЗЕРВНОТО КОПИЕ ЛЪЖЛИВО.
  //    Курсорът минава през целия склад. Ако гръмне по средата (повредена база,
  //    прекъснат достъп), `rq.onerror = () => res(out)` връщаше каквото е успял —
  //    ТИХО, все едно това е всичко. А `mediaDump()` връща точно този кеш и
  //    js/profile.js го записва в резервното копие с надпис „В този файл влязоха
  //    и снимките, и гласовите“. Тоест мама сваля файл, в който липсват снимки,
  //    и приложението ѝ казва, че са вътре. После сменя телефона.
  //    Тук само ЗАПОМНЯМЕ, че четенето е било непълно; кой да го каже — решава
  //    този, който обещава нещо на майката (виж BL_STORE.readOK).
  //    ПЪТ НАЗАД: махни `четенеПадна`, двата реда, които го палят, и `readOK`.
  let четенеПадна = false;
  function idbGetAll() {
    return new Promise((res) => {
      if (!db) return res({});
      try {
        const out = {};
        const st = db.transaction('media', 'readonly').objectStore('media');
        const rq = st.openCursor();
        rq.onsuccess = () => {
          const c = rq.result;
          if (c) { out[c.key] = c.value; c.continue(); } else res(out);
        };
        // ЧУТО: пали `четенеПадна`; BL_STORE.readOK() го носи до js/profile.js,
        // където копието вече не се обявява за пълно (свали, „складътЧел“).
        rq.onerror = () => { четенеПадна = true; res(out); };
      } catch (e) { четенеПадна = true; res({}); }
    });
  }

  // ── прехващачът: медийните ключове живеят в кеша + IndexedDB ──
  const _set = Storage.prototype.setItem;
  const _get = Storage.prototype.getItem;
  const _rem = Storage.prototype.removeItem;
  // 16.2.2: при пълна памет всеки save() мълчеше (catch(e){}) — мама
  // пише, нищо не се пази и никой не ѝ казва. Сега казваме, ВЕДНЪЖ.
  let квотаКазана = false;
  function квотаВик() {
    if (квотаКазана) return;
    квотаКазана = true;
    try {
      const л = document.createElement('div');
      л.className = 'bo-bar on';
      л.style.zIndex = 9700;
      // 🔴 05.08 (одит г14, №304): пращаше към карта „Архив на спомените“,
      //    каквато в приложението няма. Реалната се казва „Какво пази
      //    приложението 💾“ — там пише кое колко място заема.
      л.innerHTML = '<span class="bo-t">⚠️ Паметта на телефона е пълна — НОВОТО не се записва. Виж „Какво пази приложението 💾“ в Инструменти — там пише кое колко заема, за да разчистиш.</span>' +
        '<button class="bo-no" type="button" aria-label="Затвори">✕</button>';
      л.querySelector('.bo-no').addEventListener('click', () => л.remove());
      document.body.appendChild(л);
    } catch (e) {}
  }

  // ── 🔴 викът за снимките и гласовите (19.08) ──
  // Един и същ строител като квотаВик, но за големия склад. Казва се ВЕДНЪЖ
  // на пускане („Кажи всичко, но веднъж“ — не сме папагал), с ЧЕСТЕН текст:
  // текстът ѝ е запазен, снимките — не. Без лекция защо, само какво и какво да
  // направи.
  function лента(текст, зет) {
    const сложи = () => {
      try {
        if (!document.body) return;
        const л = document.createElement('div');
        л.className = 'bo-bar on';
        л.style.zIndex = зет;
        л.innerHTML = '<span class="bo-t">' + текст + '</span>' +
          '<button class="bo-no" type="button" aria-label="Затвори">✕</button>';
        л.querySelector('.bo-no').addEventListener('click', () => л.remove());
        document.body.appendChild(л);
      } catch (e) {}
    };
    // store.js е скрипт №2 — при много ранен провал <body> още го няма
    if (document.body) сложи();
    else try { document.addEventListener('DOMContentLoaded', сложи, { once: true }); } catch (e) {}
  }
  const ТЕКСТ = {
    nema: '⚠️ <strong>Снимките и гласовите НЕ се записаха.</strong> Този телефон (или „частният/инкогнито“ прозорец) не дава на приложението големия склад. Записките и числата ти са запазени — снимките и звуците ще ги няма, щом затвориш. Отвори приложението в обикновен прозорец и ги сложи пак.',
    pyalna: '⚠️ <strong>Снимките и гласовите НЕ се записаха — няма място.</strong> Записките и числата ти са запазени. Виж „Какво пази приложението 💾“ в Инструменти, разчисти и ги сложи пак.'
  };
  // 🔒 Стойността на бележката идва от паметта на телефона, тоест е ВХОД, а
  //    текстът ѝ влиза в innerHTML. Без този филтър `ТЕКСТ[б]` би върнал
  //    каквото и да е от прототипа (напр. 'constructor'). Пускаме САМО двете
  //    познати думи — както js/profile.js:99 пуска само чист data:image.
  const текстЗа = вид => (вид === 'nema' ? ТЕКСТ.nema : ТЕКСТ.pyalna);
  function медияВик(вид) {
    // бележката преживява презареждането (виж БЕЛЕЖКА горе) — пише се дори
    // когато лентата вече е показана веднъж, за да не се загуби причината
    try { _set.call(localStorage, БЕЛЕЖКА, вид === 'nema' ? 'nema' : 'pyalna'); } catch (e) {}
    if (медияКазана) return;
    медияКазана = true;
    лента(текстЗа(вид), 9701);
  }
  Storage.prototype.setItem = function (k, v) {
    if (this === window.localStorage && MEDIA_KEYS.includes(k)) {
      cache[k] = String(v);
      idbSet(k, cache[k]);
      return;
    }
    try {
      return _set.apply(this, arguments);
    } catch (e) {
      if (e && (e.name === 'QuotaExceededError' || e.code === 22)) квотаВик();
      throw e;                                   // модулният catch си остава — но мама ВЕЧЕ знае
    }
  };
  Storage.prototype.getItem = function (k) {
    if (this === window.localStorage && MEDIA_KEYS.includes(k)) {
      return (k in cache) ? cache[k] : _get.apply(this, arguments); // до миграцията — старото място
    }
    return _get.apply(this, arguments);
  };
  Storage.prototype.removeItem = function (k) {
    if (this === window.localStorage && MEDIA_KEYS.includes(k)) { delete cache[k]; idbDel(k); }
    return _rem.apply(this, arguments);
  };

  // ── стартът: зареди IndexedDB в кеша + пренеси старото от localStorage ──
  const init = openDb().then(async (d) => {
    db = d;
    базаПропадна = !d;                 // ЧАК СЕГА „!db“ значи загуба, не „още не е готова“
    const stored = await idbGetAll();
    // 🔴 19.08: изтритото ДОКАТО базата се отваряше — първо го махни от диска,
    //    иначе редът отдолу го чете обратно в кеша и снимката възкръсва.
    изтрити.forEach(k => { delete stored[k]; idbDel(k); });
    изтрити.clear();
    // проход 3 T8: НЕ тъпчи по-новото. Ако мама запише снимка/глас, докато
    // курсорът на idbGetAll върви (секунди при стотици MB), кешът вече е по-нов
    // от диска — Object.assign щеше да върне старата стойност и записът се губи.
    Object.keys(stored).forEach(k => { if (!(k in cache)) cache[k] = stored[k]; });
    // до-персистирай каквото е писано, докато db беше null (idbSet тогава е no-op)
    Object.keys(cache).forEach(k => { if (stored[k] !== cache[k]) idbSet(k, cache[k]); });
    // тиха миграция: каквото още е в localStorage → в IndexedDB и вън от LS
    MEDIA_KEYS.forEach(k => {
      const old = _get.call(localStorage, k);
      if (old !== null) {
        if (!(k in cache)) { cache[k] = old; idbSet(k, old); }
        try { _rem.call(localStorage, k); } catch (e) {}
      }
    });
    ready = true;
    // ── бележката от МИНАЛОТО пускане ──
    // „Възстанови от файл“ показва „✔ Влезе!“ и презарежда след 400 ms —
    // лентата, показана в онзи момент, си отива с презареждането. Затова я
    // повтаряме ВЕДНЪЖ тук и веднага трием бележката: тя вече е чута.
    // Ако базата пак не работи, idbSet горе ще я напише отново.
    try {
      const б = _get.call(localStorage, БЕЛЕЖКА);
      if (б) {
        _rem.call(localStorage, БЕЛЕЖКА);
        if (!медияКазана) { медияКазана = true; лента(текстЗа(б), 9701); }
      }
    } catch (e) {}
  });

  // ══════════════════════════════════════════════════════════════
  // 🔴 21.08 · „ТУК ВЕЧЕ ИМА ЗАПИСИ (4 НЕЩА)“ НА ПРАЗЕН ТЕЛЕФОН
  //
  // Червеният диалог преди качване на копие брои какво има на телефона. На
  // СЪВСЕМ нов телефон той казваше на майката, че вече има нейни записи — и
  // я плашеше точно в мига, в който тя връща живота си от стария телефон.
  // Част от майките натискат „Откажи“ и остават без данните си.
  //
  // ИЗМЕРЕНО (21.08, пясъчник с всичките 96 скрипта от index.html, 95 от тях
  // се заредиха без грешка): празно пускане оставя ТРИ ключа — bl_vax_schema,
  // bl_art_merged, bl_day1 — и трите вече бяха пропускани. Значи четвъртото
  // идваше отнякъде другаде. Прочетено в кода, ключ по ключ:
  //   bl_goals       ← js/profile.js:633 пише го при ВСЯКО рисуване на профила,
  //                    дори със `chosen:[]` — тоест самият екран си създава
  //                    „запис“ и после се плаши от него
  //   bl_level_seen  ← js/profile.js:151, също при всяко рисуване
  //   bl_qped_merged ← js/rooms10.js:481, схемен флаг при отваряне на стаята
  //                    (двамата му близнаци bl_vax_schema и bl_art_merged вече
  //                    се пропускаха — този беше забравен)
  //   bl_streak_best ← js/profile.js:256 / js/daily.js:360, смята се сам
  // Нито един от четирите не е нещо, което майката е написала.
  //
  // ⚠️ ГРЕШКАТА В ДРУГАТА ПОСОКА Е ПО-СТРАШНА: пропуснем ли ключ, който Е
  // неин, диалогът МЪЛЧИ и копието застава върху дневника ѝ без питане.
  // Затова списъкът е кратък и всеки ред в него е ПРОЧЕТЕН в кода, който го
  // пише, а не предположен по името. Каквото не съм могъл да докажа, че е
  // служебно — брои се като нейно.
  //
  // ЖИВАТА МЯРКА: node dev/skladat.js (7 случая, в двете посоки).
  // ПЪТ НАЗАД: махни `СЛУЖЕБНИ`, `броиНейни` и реда в window.BL_STORE; върни
  //   в js/profile.js локалния `ПРОПУСНИ` цикъл от git HEAD.
  // ══════════════════════════════════════════════════════════════
  const СЛУЖЕБНИ = /^(bl_tiho_trevoga|bl_theme|bl_sounds|bl_onboard|bl_onboarded|bl_font|bl_pin|bl_pin_h|bl_pin_set|bl_seen_cards|bl_carduse|bl_folds|bl_folddefaults|bl_pins|bl_agent_miss|bl_lib_open|bl_lib_opens|bl_tz|bl_vax_schema|bl_backup_last|bl_backup_partial_last|bl_tour_done|bl_room_asked|bl_room_visited|bl_day1|bl_hero_toured|bl_art_merged|bl_heavy_day|bl_fskeep_fix|bl_rainbow|bl_wm_visits|bl_wm_ritual|bl_qped_merged|bl_level_seen|bl_streak_best|bl_demo_keys|bl_blkey_mig_2112|bl_v32x_otvoreni|bl_v32_vazhen|bl_kadar_nap|bl_backup_ids|bl_temi_vrata|bl_room_visits|bl_nosht_visits|bl_ready_k|bl_bag_hospital_k|bl_chk_.+_k)$/;
  // 23.12 (v1048): + бройките на влизанията и на темите (helper.js ПОСЕЩ/НОЩ_ПОСЕЩ/ТЕМИ_КЛЮЧ), напомнянето и снимката на
  //   албумите при копие (polish.js 2.С4/С5) и „<чеклист>_k“ = '1' „преносът е минал“ (rooms2.js checklistCard). Самите отметки
  //   (bl_chk_<име>, bl_ready) остават нейни. ПЪТ НАЗАД: махни от „|bl_kadar_nap“ до „bl_chk_.+_k“ от израза.
  // 23.12 (одит 8.1): + bl_blkey_mig_2112 (флаг на пренасянето в polish.js:17-26 — пише се при ВСЯКО пускане на празен
  //   телефон), bl_v32x_otvoreni (отворените карти, roomfx.js:218) и bl_v32_vazhen (видените факти, v32a-zhivi.js:774).
  //   МЕРЕНО (dev/proba/v32/ost_kopie.js): след „Изтрий всичко“ + презареждане броиНейни() = 1 само от флага и при
  //   качване на копие диалогът казваше „Тук вече има записи (1 нещо)“ на празен телефон. Копието и вносът не се пипат.
  //   ПЪТ НАЗАД: махни „|bl_blkey_mig_2112|bl_v32x_otvoreni|bl_v32_vazhen“ от израза.
  // празна черупка: ключът съществува, но вътре няма нищо нейно
  function празно(v) {
    if (v == null || v === '' || v === '{}' || v === '[]' || v === '""' || v === 'null' || v === 'false') return true;
    try {
      const o = JSON.parse(v);
      if (o == null || o === '' || o === false) return true;
      if (Array.isArray(o)) return o.length === 0;
      if (typeof o === 'object') return Object.keys(o).length === 0;
    } catch (e) {}
    return false;
  }
  function броиНейни() {
    let демо = [];
    // „Покажи ми“ (js/firstday.js) налива примерни данни и помни кои ключове
    // е пипнал. Те са наши, не нейни — и се трият с едно копче.
    try { const d = JSON.parse(_get.call(localStorage, 'bl_demo_keys')); if (Array.isArray(d)) демо = d; } catch (e) {}
    let n = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k.indexOf('bl_') !== 0 || СЛУЖЕБНИ.test(k)) continue;
        if (демо.indexOf(k) >= 0) continue;
        const v = _get.call(localStorage, k);        // _get: под прехващача, без изненади
        if (празно(v)) continue;
        // bl_goals се пише при всяко отваряне на профила със `chosen:[]` —
        // брои се само ако мама наистина е избрала цел или е постигнала една
        if (k === 'bl_goals') {
          try {
            const g = JSON.parse(v);
            if (!g || (!(g.chosen && g.chosen.length) && !(g.done && Object.keys(g.done).length))) continue;
          } catch (e) {}
        }
        n++;
      }
    } catch (e) {}
    // снимките и гласовите живеят в IndexedDB — localStorage.key() не ги вижда,
    // а те са най-нейното нещо. Ако ги има, диалогът ТРЯБВА да предупреди.
    Object.keys(cache).forEach(k => { if (!празно(cache[k])) n++; });
    return n;
  }

  // ── за резервното копие и памет-мениджъра ──
  function mediaDump() { return Object.assign({}, cache); }
  function mediaRestore(dump) {
    Object.keys(dump || {}).forEach(k => { if (MEDIA_KEYS.includes(k)) { cache[k] = dump[k]; idbSet(k, dump[k]); } });
  }
  function usage() {
    let media = 0, texts = 0;
    Object.values(cache).forEach(v => { media += (v || '').length; });
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); texts += (_get.call(localStorage, k) || '').length; } } catch (e) {}
    return { mediaKB: Math.round(media / 1024), textsKB: Math.round(texts / 1024) };
  }

  // ── 🗑️ Истинското изтриване (4.7.9) ──
  // Текстовете си отиват с localStorage.clear(), но снимките и звуците живеят
  // в IndexedDB — тях localStorage не ги вижда. Без това „Изтрий всичко“ щеше
  // да остави най-личното (снимките) на телефона и да ѝ каже, че е изтрито.
  // 🔴 21.08 · ОБРАТНАТА МЪЛЧАЛИВА ЛЪЖА: тук провалът не значи „загубено“, а
  //    „ОСТАНАЛО“. И трите уловки бяха празни — тоест базата може да откаже да
  //    се изтрие, а „Изтрий всичко“ пак съобщава, че телефонът е чист. Мама
  //    подарява или продава телефона; снимките на бебето ѝ остават вътре.
  //    Тук не показваме лента (изтриването е чужд поток, в js/rooms7.js) — но
  //    ВРЪЩАМЕ честен отговор, за да може който обещава „готово“, да провери.
  //    ⚠️ js/rooms7.js още не гледа върнатото — виж доклада.
  //    ПЪТ НАЗАД: махни `останало`/`return` и върни трите празни уловки.
  function wipe() {
    let останало = 0;
    Object.keys(cache).forEach(k => delete cache[k]);
    MEDIA_KEYS.forEach(k => { try { idbDel(k); } catch (e) { останало++; } });
    // 🔴 „Изтрий всичко“ в rooms7 мете САМО ключове с „bl_“. Бележката нарочно
    //    не е такава — ако остане, празното приложение би изкрещяло за загубени
    //    снимки при първото си пускане. Затова я махаме тук изрично.
    try { _rem.call(localStorage, БЕЛЕЖКА); } catch (e) { останало++; }
    провал = 0; медияКазана = false; четенеПадна = false; изтрити.clear();
    // и самата база, за да не остане нищо по ръбовете
    try {
      if (db) { db.close(); db = null; }
      indexedDB.deleteDatabase('babyland');   // името е същото като при open()
      // 23.12 (план 32 · 2.Н): печатните оригинали (expr.js BL_PECHAT) са в отделна база — и тя се трие. ПЪТ НАЗАД: махни реда.
      try { indexedDB.deleteDatabase('bl_pechat'); } catch (e) {}
    } catch (e) { останало++; }
    return { чисто: останало === 0, останало };
  }

  // mediaOK() — за КОЙТО ПИШЕ „✔ Влезе!“ (js/profile.js, js/rooms2.js).
  // Връща false, ако поне един медиен запис НЕ е кацнал в базата. Тогава
  // надписът „Влезе“ е лъжа за снимките и гласовите: те са само в паметта и
  // изчезват при презареждането, което самият надпис прави 400 ms по-късно.
  // Ползване: await BL_STORE.flush(); if (!BL_STORE.mediaOK()) …друг надпис…
  // 23.12 (v1048): ЕДНО правило „чии са записите“ — ключът на активното дете („@2“ за второто). Ползват го helper.js,
  //   rooms3.js (таймерът за кърмене) и rooms8.js (коя гърда). Без второ дете връща същия ключ.
  //   v1049: и bl_temps — чатът съветваше по възрастта на активното дете, а записваше градусите при първото. Стаята „Здраве“
  //   (дневникът, бележката за лекаря, лекарствата) остава на първото дете и чете bl_temps направо.
  //   ПЪТ НАЗАД: window.BL_DK = k => k;
  window.BL_DK = function (k, дете) {
    if (!/^bl_(feed|feedlog|sleep|diapers|diapers_log|nursing|breast|chas|temps)$/.test(k)) return k;
    try { const Ч = window.BL_CHAS; if (!Ч || !Ч.има2 || !Ч.има2()) return k; return (дете || Ч.дете()) === 2 ? k + '@2' : k; } catch (e) { return k; }
  };
  // 23.12 (v1049): ПРОФИЛЪТ на активното дете — име, рожден ден, пол. Възрастта решава съвета, затова чатът, статиите и
  //   часовникът питат едно място. Още го чакаме (sex 'wait' или дата напред) → първото. Родено без дата → неговият
  //   профил с birth: '' (възрастта е неизвестна и никой не бива да съди по голямото).
  //   ПЪТ НАЗАД: window.BL_BEBE = () => JSON.parse(localStorage.getItem('bl_baby') || '{}');
  window.BL_BEBE = function (дете) {
    const чети = k => { try { const v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
    try { const Ч = window.BL_CHAS; if (Ч && Ч.има2 && Ч.има2() && (дете || Ч.дете()) === 2) { const в = чети('bl_baby2'), роден = в.birth && new Date(в.birth + 'T00:00:00') <= new Date(); if (роден || (!в.birth && в.sex !== 'wait')) return Object.assign({}, в, { birth: роден ? в.birth : '', name: String(в.name || '').trim() || 'второто дете' }); } } catch (e) {}
    return чети('bl_baby');
  };
  window.BL_STORE = {
    init, mediaDump, mediaRestore, usage, wipe, MEDIA_KEYS, броиНейни,
    isReady: () => ready,
    mediaOK: () => провал === 0,
    // readOK() — за КОЙТО ОБЕЩАВА „снимките са в копието“ (js/profile.js, свали).
    // false значи: складът НЕ е прочетен докрай, тоест mediaDump() е непълен и
    // копието не бива да се обявява за пълно.
    readOK: () => !четенеПадна,
    flush: () => Promise.allSettled(pending.slice())
  };
})();

// ═══════════════════════════════════════════════════════════════
// 📱 16.11 · „НАЗАД“ НА ТЕЛЕФОНА ЗАТВАРЯ САМО ГОРНИЯ ПРОЗОРЕЦ (квартирант — като наблюдателя горе:
//   трябва да слуша ПРЕДИ helper.js, а нов <script> ред иска index.html)
// МЕРЕНО (dev/proba/sloeve_nazad_proba.js, 360 px): статия, търсачка, профил, медальонче, SOS,
//   запознаване, картата на стаята, избирачът — 8 от 8: едно „Назад“ над стая затваряше СТАЯТА отдолу,
//   а прозорецът оставаше над началото. Причината: helper.js:6114 затваря стаята при ВСЕКИ popstate, а
//   свое място в историята пазеха само стаята и албумите (photos.js). Над началото „Назад“ излизаше
//   от приложението с отворен прозорец.
// ЛЕКЪТ — едно място за всички: прозорецът казва BL_НАЗАД.отвори(име, затвори) при отваряне и
//   BL_НАЗАД.затворен(име) при ВСЯКО затваряне. Отварянето слага състояние в историята; телефонното
//   „Назад“ затваря най-горния прозорец и НЕ стига до helper.js (store.js се зарежда преди него →
//   нашият слушател е пръв; stopImmediatePropagation). Затворен с ✕/бутон/фон → нашето състояние си
//   отива с history.back(), което стаята не чува. Esc → затваря само най-горния прозорец (захват на window).
// 🪤 МЕРЕНО (back_push.js, headless Chrome): history.back() + pushState в ЕДНА задача → новото състояние
//   се ГУБИ (дължина 3→3, накрая сме на долното). Точно това правят търсачката, картата и избирачът:
//   затварят се и веднага отварят стая (helper.js pushState). Затова pushState, направен докато чакаме
//   нашето „назад“, се помни и се слага ОТНОВО, щом то пристигне (ако наистина е изгубено).
// ПЪТ НАЗАД: изтрий този блок. Прозорците викат BL_НАЗАД само през `window.BL_НАЗАД &&` — без него
//   се държат както преди.
// ═══════════════════════════════════════════════════════════════
(function () {
  try {
    const стек = [];                 // отворените прозорци, най-горният е последен: { име, затвори }
    let чакам = 0, чакамДо = 0;      // колко наши history.back() още не са пристигнали
    let изгубени = [];               // pushState-ове, направени докато чакаме
    const пуш = history.pushState.bind(history);
    history.pushState = function (с, з, а) {
      if (чакам) изгубени.push([с, з, а]);
      return пуш(с, з, а);
    };
    function отвори(име, затвори) {
      const и = стек.findIndex(x => x.име === име);
      if (и >= 0) { стек[и].затвори = затвори; return; }   // пак отворен (напр. друга статия) → без второ състояние
      стек.push({ име, затвори });
      try { history.pushState(Object.assign({}, history.state, { blSloy: име }), '', location.href); } catch (e) {}
    }
    function затворен(име) {
      const и = стек.findIndex(x => x.име === име);
      if (и < 0) return;                                    // вече махнат от „Назад“ — нищо за връщане
      стек.splice(и, 1);
      if (history.state && history.state.blSloy === име) {
        чакам++; чакамДо = Date.now() + 2000;
        try { history.back(); } catch (e) { чакам--; }
      }
    }
    window.addEventListener('popstate', e => {
      if (чакам) {
        if (Date.now() > чакамДо) { чакам = 0; изгубени = []; }   // предпазител: изгубено наше „назад“ не бива да изяде чуждото
        else {
          чакам--; e.stopImmediatePropagation();
          if (!чакам && изгубени.length) {
            const и2 = изгубени; изгубени = [];
            const посл = и2[и2.length - 1][0];
            let същото = false; try { същото = JSON.stringify(history.state) === JSON.stringify(посл); } catch (er) {}
            if (!същото) и2.forEach(п => { try { пуш(п[0], п[1], п[2]); } catch (er) {} });
          }
          return;
        }
      }
      if (!стек.length) return;
      const горен = стек.pop();
      e.stopImmediatePropagation();
      try { горен.затвори(); } catch (er) {}
    });
    window.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !стек.length || e.__blСлойПоет) return;
      const горен = стек[стек.length - 1];
      e.__blСлойПоет = true; e.stopPropagation();
      try { горен.затвори(); } catch (er) {}
      if (стек.indexOf(горен) >= 0) затворен(горен.име);   // затварянето забрави да каже → казваме ние
    }, true);
    window.BL_НАЗАД = { отвори, затворен, отворени: () => стек.map(x => x.име) };
  } catch (e) {}
})();
