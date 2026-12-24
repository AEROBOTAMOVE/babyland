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
      л.innerHTML = '<span class="bo-t">⚠️ Паметта на телефона е пълна — НОВОТО не се записва. Виж „🔎 Какво се пази на телефона“ в Профил → „💾 Данните ми“ — там пише кое колко заема, за да разчистиш.</span>' +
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
    pyalna: '⚠️ <strong>Снимките и гласовите НЕ се записаха — няма място.</strong> Записките и числата ти са запазени. Виж „🔎 Какво се пази на телефона“ в Профил → „💾 Данните ми“, разчисти и ги сложи пак.'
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
  const СЛУЖЕБНИ = /^(bl_tiho_trevoga|bl_theme|bl_sounds|bl_onboard|bl_onboarded|bl_font|bl_pin|bl_pin_h|bl_pin_set|bl_seen_cards|bl_carduse|bl_folds|bl_folddefaults|bl_pins|bl_agent_miss|bl_lib_open|bl_lib_opens|bl_tz|bl_vax_schema|bl_backup_last|bl_backup_partial_last|bl_tour_done|bl_room_asked|bl_room_visited|bl_day1|bl_hero_toured|bl_art_merged|bl_heavy_day|bl_fskeep_fix|bl_rainbow|bl_wm_visits|bl_wm_ritual|bl_qped_merged|bl_level_seen|bl_streak_best|bl_demo_keys|bl_blkey_mig_2112|bl_v32x_otvoreni|bl_v32_vazhen|bl_kadar_nap|bl_backup_ids|bl_temi_vrata|bl_room_visits|bl_nosht_visits|bl_ready_k|bl_ready@2_k|bl_hrani_chii|bl_bag_hospital_k|bl_chk_.+_k)$/;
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
  //   v1050: и храните, алергиите и реакциите (bl_tried, bl_tried_d, bl_allerg, bl_allerg_last, bl_allergy_manual,
  //   bl_reakcii, bl_ready) — всяко дете своите. Старите записи остават на първото (ключът без „@2“).
  window.BL_DK = function (k, дете) {
    if (!/^bl_(feed|feedlog|sleep|diapers|diapers_log|nursing|breast|chas|temps|tried|tried_d|allerg|allerg_last|allergy_manual|reakcii|ready)$/.test(k)) return k;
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
  // 24.12 (v1050): АЛЕРГИИТЕ НА ЕДНО ДЕТЕ — една сметка за всички документи (паспорт, бележка за прегледа, досие,
  //   спешна картичка, листа и QR за бабата). Досега всеки документ ги смяташе сам от bl_tried (⚠️) + bl_allergy_manual
  //   + последната реакция от bl_reakcii. Правила (ББ ЛЕНД, 24.12):
  //   • „няма записи“ НЕ е „без известни“ → състояние 'незаписано'; 'без-известни' само при изрична отметка
  //     (bl_allergy_none: true за детето — днес няма копче, затова на практика никога).
  //   • при две деца и стари записи, за които мама още не е казала чии са (bl_hrani_chii няма) — записите без „@2“
  //     излизат И при двете деца с провери: true („провери за кое дете е“). Не се крият.
  //   ПЪТ НАЗАД: махни блока — документите падат на старите си сметки (виж „ПЪТ НАЗАД“ във всеки).
  window.BL_ALERGII = (function () {
    const ч = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
    const две = () => { try { return !!(window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2()); } catch (e) { return false; } };
    const кое = дете => { try { return две() && (дете || BL_CHAS.дете()) === 2 ? 2 : 1; } catch (e) { return 1; } };
    const име = д => {
      try { if (две() && BL_CHAS.имеЗаЕкран) return BL_CHAS.имеЗаЕкран(д); } catch (e) {}
      if (д === 2) { const в = ч('bl_baby2', {}) || {}; return String(в.name || '').trim() || 'Второто дете'; }
      return String((ч('bl_baby', {}) || {}).name || '').trim();
    };
    const дата = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('bg-BG', { day: 'numeric', month: 'numeric', year: 'numeric' }); };
    // събериОт(чети, провери(храна)) — една сметка за всеки източник: localStorage (с/без „@2“) или снимката на старите
    function събериОт(чт, пров) {
      const tried = чт('bl_tried', {}) || {}, ръчни = чт('bl_allergy_manual', []), реак = чт('bl_reakcii', []);
      const рк = Array.isArray(реак) ? реак : [];
      const детайл = храна => { const р = рк.filter(x => x && x.храна === храна).pop(); if (!р) return '';
        return [(р.знаци || []).join(', '), р.мин ? 'след ' + р.мин : '', р.t ? дата(р.t) : ''].filter(Boolean).join(' · '); };
      const out = [];
      Object.keys(tried && typeof tried === 'object' ? tried : {}).forEach(k => { if (String(tried[k] || '').includes('⚠️')) out.push({ храна: k, детайл: детайл(k), ръчна: false, провери: пров(k) }); });
      (Array.isArray(ръчни) ? ръчни : []).forEach(a => { a = String(a || '').trim(); if (a && !out.some(x => x.храна.toLowerCase() === a.toLowerCase())) out.push({ храна: a, детайл: '', ръчна: true, провери: пров(a) }); });
      return out;
    }
    const отЛС = суф => (k, d) => ч(k + суф, d);
    // ── Чии са старите записи (v1050 · част Б, условие 1 на ББ ЛЕНД) ──
    //   bl_hrani_chii = { отг: null | '1' | '2' | 'двете', как, t, снимка?, доб? }.
    //   Сам (= първото, без въпрос), когато: а) няма стари записи; б) второто дете идва, след като v1050 вече работи
    //   (тогава при зареждане има едно дете); в) второто е под 4 месеца / още неродено, или е родено след последната
    //   дата в bl_tried_d. Иначе — отг: null + СНИМКА на старите записи в този миг: само те са „провери за кое дете е“;
    //   каквото се запише след това, е на детето, при което е записано (нова алергия на Алекс НЕ отива при Мия).
    //   Въпросът е един, в календара на Захранване. „Мия“ мести снимката към @2, „И на двете“ я копира веднъж;
    //   смяна → първо връща точно добавеното/махнатото (доб), после прилага новото — без дубли. Сменя се само отговор
    //   на мама (как: 'мама'). ПЪТ НАЗАД: localStorage.removeItem('bl_hrani_chii') → решава се наново при зареждане.
    const К_ВЪПРОС = ['bl_tried', 'bl_tried_d', 'bl_allerg', 'bl_allerg_last', 'bl_allergy_manual', 'bl_reakcii', 'bl_ready'];
    const пиши = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    const има2С = () => { const в = ч('bl_baby2', {}) || {}; return !!(String(в.name || '').trim() || в.birth || в.d); };   // = baby2.js има()
    const празен = v => v == null || v === '' || (Array.isArray(v) ? !v.length : (typeof v === 'object' ? !Object.keys(v).length : false));
    const снимайСтари = () => К_ВЪПРОС.reduce((о, k) => { const v = ч(k, null); if (!празен(v)) о[k] = v; return о; }, {});
    // в) второто е малко / още неродено: под 4 месеца, рождена дата напред, „🤰 чакаме го“ без дата, или родено след
    //   последната дата в bl_tried_d (само истински числа — повредено копие с true/низ не решава нищо само).
    //   24.12 (независим преглед): гледа ВСИЧКИ дати (и реакциите, и „Алергените“); ръчната алергия няма дата → пита се.
    const второМалко = (сн, от) => {
      const в = ч('bl_baby2', {}) || {};
      if (!в.birth && в.sex === 'wait') return true;
      const р = в.birth ? new Date(в.birth + 'T12:00').getTime() : NaN;
      if (!isFinite(р)) return false;
      if (р > Date.now() || (от && р > от)) return true;   // още неродено, или родено след снимката
      if (!празен(сн.bl_allergy_manual)) return false;
      if (Date.now() - р < 122 * 864e5) return true;
      const ст = о => (о && typeof о === 'object' ? Object.keys(о).map(k => о[k]) : []);
      const дни = ст(сн.bl_allerg).concat(ст(сн.bl_allerg_last)).filter(v => /^\d{4}-\d{2}-\d{2}$/.test(v)).map(v => new Date(v + 'T12:00').getTime());
      const посл = Math.max(0, ...ст(сн.bl_tried_d).concat(ст(сн.bl_reakcii).map(x => x && x.t), дни).filter(v => typeof v === 'number' && isFinite(v) && v > 0));
      return посл > 0 && р > посл;
    };
    let вПамет = null;   // въпросът, когато паметта е пълна: пак се пита и пак се казва „провери“
    function реши() {
      try {
        if (ч('bl_hrani_chii', null)) return;
        let как = '';
        const сн = снимайСтари();
        if (!има2С()) как = 'едно-дете';
        else if (!Object.keys(сн).length) как = 'без-стари';
        else if (второМалко(сн)) как = 'второто-малко';
        if (как) пиши('bl_hrani_chii', { отг: '1', как, t: Date.now() });
        else { const з = { отг: null, как: 'пита', t: Date.now(), снимка: сн }; вПамет = пиши('bl_hrani_chii', з) ? null : з; }
      } catch (e) {}
    }
    реши();   // при зареждане: тук се хваща б) — и снимката, ако ще се пита
    const отговор = () => ч('bl_hrani_chii', null) || вПамет;
    const неясни = () => {
      if (!две()) return false; if (!отговор()) реши(); const о = отговор();
      // въпросът виси, а второто междувременно се оказа малко (дата „вчера“, ново дете на 3 дни) → старите са на първото
      //   (само при четене, без запис — сбъркана и после поправена дата връща въпроса)
      if (о && !о.отг && второМалко(о.снимка || {}, о.t)) return false;
      return !!(о && !о.отг);
    };
    const еднакви = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    // добави(к, части) → какво наистина добави (за връщане); своето на второто дете печели, не се презаписва
    //   …освен реакция: ⚠️ винаги печели над „😋“ (независим преглед: алергията изчезваше и от двете деца); старото се пази в „бивши“
    const сРеак = v => String(v || '').includes('⚠️');
    function добави(к, ч2, п = пиши, бивши) {
      if (празен(ч2)) return null;
      const сега = ч(к, null); const доб = Array.isArray(ч2) ? [] : {};
      if (Array.isArray(ч2)) { const м = Array.isArray(сега) ? сега : []; ч2.forEach(x => { if (!м.some(y => еднакви(x, y))) { м.push(x); доб.push(x); } }); if (доб.length) п(к, м); return доб.length ? доб : null; }
      const о = сега && typeof сега === 'object' && !Array.isArray(сега) ? сега : {};
      Object.keys(ч2).forEach(x => {
        if (!(x in о)) { о[x] = ч2[x]; доб[x] = ч2[x]; }
        else if (сРеак(ч2[x]) && !сРеак(о[x])) { if (бивши) бивши[x] = о[x]; о[x] = ч2[x]; доб[x] = ч2[x]; }
      });
      if (Object.keys(доб).length) п(к, о); return Object.keys(доб).length ? доб : null;
    }
    function махни(к, ч2, п = пиши, старР) {
      if (празен(ч2)) return;
      const сега = ч(к, null); if (сега == null) return;
      if (Array.isArray(ч2)) { if (!Array.isArray(сега)) return; п(к, сега.filter(y => !ч2.some(x => еднакви(x, y)))); return; }
      if (typeof сега !== 'object' || Array.isArray(сега)) return;
      // своя НОВА реакция (не е от снимката) → ⚠️ и датата остават при това дете, и при смяна на отговора
      const рк = /^bl_tried(_d)?(@2)?$/.test(к) ? ч(к.replace(/^bl_tried(_d)?/, 'bl_reakcii'), []) : [];
      const нова = x => Array.isArray(рк) && рк.some(р => р && р.храна === x && !(Array.isArray(старР) ? старР : []).some(y => еднакви(y, р)));
      Object.keys(ч2).forEach(x => { if (x in сега && еднакви(сега[x], ч2[x]) && !нова(x)) delete сега[x]; }); п(к, сега);
    }
    function отговори(отг) {
      if (!['1', '2', 'двете'].includes(отг) || !две()) return false;
      const сега = отговор();
      if (сега && сега.отг && сега.как !== 'мама') return false;          // решеният сам не се сменя
      if (сега && сега.отг === отг) return true;
      const снимка = (сега && сега.снимка) || снимайСтари();
      // всичко или нищо: пълна памет насред преместването → връща всеки пипнат ключ както беше; запис не се губи
      const пип = {};
      const пишиТ = (k, v) => { if (!(k in пип)) пип[k] = localStorage.getItem(k); if (!пиши(k, v)) throw new Error('пълно'); };
      try {
        if (сега && сега.отг) {                                           // назад: точно каквото предишният отговор направи
          К_ВЪПРОС.forEach(k => { if (сега.доб && сега.доб[k]) махни(k + '@2', сега.доб[k], пишиТ, снимка.bl_reakcii); if (сега.пред && сега.пред[k]) добави(k + '@2', сега.пред[k], пишиТ); if (сега.отг === '2') добави(k, снимка[k], пишиТ); });
        }
        const доб = {}, пред = {};
        if (отг !== '1') К_ВЪПРОС.forEach(k => { const б = {}, д = добави(k + '@2', снимка[k], пишиТ, б); if (д) доб[k] = д; if (Object.keys(б).length) пред[k] = б; if (отг === '2') махни(k, снимка[k], пишиТ, снимка.bl_reakcii); });
        пишиТ('bl_hrani_chii', { отг, как: 'мама', t: Date.now(), снимка, доб, пред });
        вПамет = null;
      } catch (e) {
        Object.keys(пип).reverse().forEach(k => { try { пип[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, пип[k]); } catch (e2) {} });
        return false;
      }
      try { document.dispatchEvent(new CustomEvent('bl:tried-changed')); } catch (e) {}
      return true;
    }
    // ── „Няма известни алергии“ (условие 2): изрична отметка на мама за това дете; своя нова алергия я чисти ──
    const кН = д => 'bl_allergy_none' + (д === 2 ? '@2' : '');
    function безИзвестни(дете, да) { const д = кое(дете); if (да) return пиши(кН(д), true); try { localStorage.removeItem(кН(д)); } catch (e) {} return true; }
    const ново = дете => безИзвестни(дете, false);
    function заДете(дете) {
      const д = кое(дете), н = неясни();
      const сн = н ? ((отговор() || {}).снимка || {}) : {};
      const отСн = (k, d) => (сн[k] == null ? d : сн[k]);
      const вСн = храна => н && събериОт(отСн, () => true).some(x => x.храна.toLowerCase() === String(храна).toLowerCase());
      let ал = д === 2 ? събериОт(отЛС('@2'), () => false) : събериОт(отЛС(''), вСн);
      if (д === 2 && н) събериОт(отСн, () => true).forEach(x => { if (!ал.some(y => y.храна.toLowerCase() === x.храна.toLowerCase())) ал.push(x); });
      let явно = !!(ч(кН(д), false));
      if (явно && ал.some(x => !x.провери)) { безИзвестни(д, false); явно = false; }   // своя алергия → отметката пада завинаги
      return { дете: д, име: име(д), две: две(), алергии: ал, състояние: ал.length ? 'има' : (явно ? 'без-известни' : 'незаписано') };
    }
    // „яйце (обрив · след 20 мин · 1.12.2026)“; „провери“ се казва при всяка несигурна
    const ред = x => x.храна + (x.детайл ? ' (' + x.детайл + ')' : '') + (x.провери ? ' — провери за кое дете е' : '');
    const празно = с => с === 'без-известни' ? 'без известни алергии' : 'алергии: още не е записано';
    // кратко(з) — за тесни места (QR, споделяне): „яйце, мляко (провери)“; празното казва състоянието, не мълчи.
    //   сИме: при две деца „Алекс: …“. Никога не реже алергия — който няма място, казва го на екрана (rooms3/rooms19).
    const кратко = (з, сИме) => (сИме && з.две ? з.име + ': ' : '') + (з.алергии.length ? з.алергии.map(x => x.храна + (x.провери ? ' (провери)' : '')).join(', ') : празно(з.състояние));
    // профил(д) — името и рождената дата за ДОКУМЕНТ на детето: второто винаги със своето име, дата само ако вече е
    //   родено (BL_BEBE(2) за още неродено връща първото — заради съветите по възраст; в документ това е чуждо дете).
    function профил(дете) {
      const д = кое(дете);
      if (д !== 2) return Object.assign({}, ч('bl_baby', {}) || {});
      const в = ч('bl_baby2', {}) || {}; const роден = !!(в.birth && new Date(в.birth + 'T00:00:00') <= new Date());
      return { name: заДете(2).име, birth: роден ? в.birth : '', sex: в.sex === 'wait' ? '' : (в.sex || '') };
    }
    // алерген от списъка („Яйце“, „Млечно“…) ↔ записани реакции и ръчни думи — за да не съветваме храна, към която е реагирало
    // 24.12 (втори преглед): „Овесени ядки“ са глутен, не ядки; „белтък на кравето мляко“ е млечно, не яйце; „кокосово мляко“ не е млечно
    const АЛ_ДУМИ = { 'Яйце': /яйц|яйч|омлет|белтъ|жълтъ|майонез/, 'Фъстък': /фъстъ/, 'Глутен': /глутен|пшени|ечемик|ръж|овес|хляб|макарон|паста|спагет|булгур|кускус|грис|брашно|козунак|бисквит/, 'Риба': /риб(?!из)|сьомг|хек(?!ан)|пъстърв|скумри|треска|лаврак|ципура|(^|[^а-я])тон(?![а-я])/, 'Млечно': /мляк|млеч|извара|сирене|кашкавал|йогурт|кефир|сметан|лактоз|казеин|бкм|краве масло|^масло$/, 'Ядки': /ядк|орех|бадем|лешник|кашу|шамфъст/, 'Морски дарове': /морск|скарид|миди|калмар|октопод|(^|[^а-я])(рак|раци)(?![а-я])/, 'Соя': /соя|соев/ };
    const чиста = х => String(х || '').toLowerCase().replace(/(овесен[а-я]*) ядк[а-я]*/g, '$1').replace(/(мускатов|кокосов)[а-я]* орех[а-я]*/g, '$1')
      .replace(/(кокосов|соев|бадемов|оризов|овесен|лешников)[а-я]* (кисело )?мляко/g, '$1').replace(/(оризов|царевич|нахут|бадемов)[а-я]* брашно/g, '$1')
      .replace(/белтъ[а-я]* (на|от) (?=крав|мляк|млеч|соя|соев)/g, '').replace(/(млечен|млечни[а-я]*|соев[а-я]*) белтъ[а-я]*/g, '$1')
      .replace(/доматен[а-я]* паста|паста за зъби/g, '').replace(/морск[а-я]* (?=риб)|морск[а-я]* сол/g, '');
    const група = х => { const ч1 = чиста(х); return Object.keys(АЛ_ДУМИ).filter(а => АЛ_ДУМИ[а].test(ч1)); };
    const заАлерген = (ал, дете) => заДете(дете).алергии.filter(x => група(x.храна).includes(ал));
    const корен = х => String(х || '').toLowerCase().split(/[^а-яa-z]+/).filter(Boolean).map(д => (д.length > 3 ? д.replace(/[аеиоуъюя]+$/, '') : д)).join(' ');   // „ягоди“ = „Ягода“
    // засяга(храна, дете) — записана реакция към същата храна или към групата ѝ („яйца“ ↔ „Яйчен крем“): за предложения, не за запис
    const засяга = (храна, дете) => { const х = String(храна || ''), г = група(х); return заДете(дете).алергии.filter(x => x.храна.toLowerCase() === х.toLowerCase() || (корен(х) && корен(x.храна) === корен(х)) || г.some(а => група(x.храна).includes(а))); };
    // заДокумент() — децата за лист/картичка: още нероденото без записи не излиза (половината картички бяха за него)
    const своиЗаписи2 = () => ['bl_feed', 'bl_feedlog', 'bl_nursing', 'bl_sleep', 'bl_diapers', 'bl_diapers_log', 'bl_chas', 'bl_temps', 'bl_tried', 'bl_reakcii'].some(k => !празен(ч(k + '@2', null)));   // родило се е преди мама да смени датата
    const чакамеГо = () => { const в = ч('bl_baby2', {}) || {}; return в.birth ? new Date(в.birth + 'T00:00:00') > new Date() : в.sex === 'wait'; };
    const заДокумент = () => { const вс = (две() ? [1, 2] : [1]).map(заДете); return вс.length > 1 && чакамеГо() && !вс[1].алергии.length && !своиЗаписи2() ? [вс[0]] : вс; };
    return { заАлерген, засяга, заДокумент, заДете, всички: () => (две() ? [1, 2] : [1]).map(заДете), ред, празно, кратко, неясни, отговори, отговор, безИзвестни, ново, реши, профил };
  })();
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
