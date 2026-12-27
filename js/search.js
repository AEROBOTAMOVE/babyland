// ═══════════════════════════════════════════════════════════
// ГЛОБАЛНА ТЪРСАЧКА — статии + храни + инструменти на едно място
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // кратки пътища към инструментите
  // 25.11 (одит G-05, видяно: „касичка“ и „помпене“ → 0 резултата; клик → стаята отгоре, картата 3406 px по-долу):
  //   нови пътища за записващите инструменти · card: заглавието на картата → кликът отвежда ДО НЕЯ (разгъва и подсвети)
  //   · preg: само при бременност (иначе „контракции“ лъжеше майка на 8-месечно бебе).
  //   ПЪТ НАЗАД: махни ДОП_ПЪТИЩА и функцията отидиДоКарта (кликът пак само отваря стаята).
  const ДОП_ПЪТИЩА = [
    { kw: 'касичка спестявания спестяване цел събираме пари прасенце', label: 'Касичка-цел', room: 'Инструменти', e: '🐷', card: /Касичка-цел/ },
    { kw: 'разходи харча похарчих сметки колко харчим', label: 'Разходите по месеци', room: 'Инструменти', e: '📊', card: /Разходите по месеци/ },
    { kw: 'помпене помпа изцеждане изцедих изцедено', label: 'Дневник за помпене', room: 'Моето бебе', e: '🍼', card: /Дневник за помпене/ },
    { kw: 'кърмене таймер гърда ляво дясно колко суче кърмих', label: 'Кърмене-таймер', room: 'Моето бебе', e: '🤱', card: /Кърмене-таймер/ },
    { kw: 'лекарство лекарства доза дози нурофен ибупрофен парацетамол сироп свещичка кога дадох преди колко време', label: '⏳ Преди колко време? (лекарства, хранене)', room: null, e: '⏳', home: true },
    { kw: 'лекарство лекарства дадено антибиотик сироп дневник', label: 'Дневник на даденото', room: 'Здраве и SOS', e: '💊', card: /Дневник на даденото/ },
    { kw: 'температура температурен дневник мерене графика градуси', label: 'Температурен дневник', room: 'Здраве и SOS', e: '🌡️', card: /Температурен дневник/ },
    { kw: 'болен болест епизод линия лекар', label: 'Болничният епизод', room: 'Здраве и SOS', e: '🤒', card: /Болничният епизод/ },
    { kw: 'преглед педиатър бележка лекар въпроси', label: 'Бележка за прегледа', room: 'Здраве и SOS', e: '🩺', card: /Бележка за прегледа/ },
    { kw: 'аптечка аптечката лекарства вкъщи срок годност', label: 'Аптечката', room: 'Здраве и SOS', e: '🧰', card: /Аптечка/ },
    { kw: 'бял шум белия белият звуци звук сън дъжд сърце шшш приспиване приспивам', label: 'Звуци за сън', room: 'Моето бебе', e: '🌙', card: /Звуци за сън/ },   // 27.12 (v1071): „бял шум“ намираше само статии
    { kw: 'нощна лампа светлина тъмно нощем фенерче', label: 'Нощна лампа', room: 'Инструменти', e: '🔦', card: /Нощна лампа/ },
    // 📏 25.11 (одит G-14): Гардеробчето живее в „Размер на дрешки“, когато rooms2 го е сляла (BL_RAZMERI_SLYATO.garderob) —
    //    тогава скокът отива там; иначе (ПЪТ НАЗАД: window.BL_RAZMERI_EDNA = false) — до самостоятелната карта, както преди.
    { kw: 'гардероб гардеробче дрешки бодита имаме', label: 'Гардеробчето', room: 'Инструменти', e: '👕', card: { test: t => /Гардероб/.test(t) || !!(window.BL_RAZMERI_SLYATO && window.BL_RAZMERI_SLYATO.garderob && /Размер на дрешки/.test(t)) } },
    { kw: 'подаръци подарък пожелания', label: 'Списък за подаръци', room: 'Инструменти', e: '🎁', card: /Списък за подаръци/ },
    { kw: 'списък списъци пазар бележка задачи', label: 'Моите списъци', room: 'Инструменти', e: '✍️', card: /Моите списъци/ },
    { kw: 'изпито мл милилитри шише изпи', label: 'Изпито днес', room: 'Моето бебе', e: '🍼', card: /Изпито днес/ }
  ];
  const КАРТА_ЗА = {   // заглавията на старите пътища (сверени с card(...) в js/)
    'Калкулатор на растежа': /Калкулатор на растежа/, 'Хранене — кога/колко': /Кога яде за последно/, 'Сънят на бебето': /Сънят днес/,
    'Първите зъбки': /Първите зъбки/, 'Пелени днес': /Пелени днес/, 'Калкулатор на термина': /Кога е терминът/, 'Брояч на ритания': /Брояч на ритания/,
    'Брояч на контракции': /Брояч на контракции/, 'Календар на храните': /Календар на храните/, 'Температурен ориентир': /Температурен ориентир/,
    'Размер на дрешки': /Размер на дрешки/, 'Бебешки бюджет': /Бебешки бюджет/, 'Генератор на имена': /Генератор на имена/, 'Резервно копие': /Резервно копие/
  };
  const САМО_БРЕМЕННА = new Set(['Калкулатор на термина', 'Брояч на ритания', 'Брояч на контракции', 'Чанта за болницата']);
  const SHORTCUTS = [
    { kw: 'растеж тегло персентил перцентил крива сзо колко', label: 'Калкулатор на растежа', room: 'Моето бебе', e: '📏' },
    { kw: 'хранене мляко шише кърма колко яде', label: 'Хранене — кога/колко', room: 'Моето бебе', e: '🍼' },
    { kw: 'сън спи заспива нощем', label: 'Сънят на бебето', room: 'Моето бебе', e: '😴' },
    { kw: 'зъб зъбки пробива', label: 'Първите зъбки', room: 'Моето бебе', e: '🦷' },
    { kw: 'пелени мокри каки', label: 'Пелени днес', room: 'Моето бебе', e: '💧' },
    { kw: 'термин седмица бременност кога раждам плод', label: 'Калкулатор на термина', room: 'Бременност', e: '🤰' },
    { kw: 'ритания движения рита', label: 'Брояч на ритания', room: 'Бременност', e: '👣' },
    { kw: 'контракции болка труд', label: 'Брояч на контракции', room: 'Бременност', e: '⏱️' },
    { kw: 'чанта болница родилен багаж', label: 'Чанта за болницата', room: 'Бременност', e: '🧳' },
    { kw: 'захранване храни пюре първа лъжичка', label: 'Календар на храните', room: 'Захранване', e: '🥄' },
    { kw: 'алерген алергия яйце фъстък', label: 'Алергени', room: 'Захранване', e: '⚠️' },
    { kw: 'температура треска градуси', label: 'Температурен ориентир', room: 'Здраве и SOS', e: '🌡️' },
    { kw: 'ваксина имунизация календар', label: 'Имунизационен календар', room: 'Здраве и SOS', e: '💉' },
    { kw: 'sos спешно 112 телефон', label: 'SOS телефони', room: 'Здраве и SOS', e: '🆘' },
    { kw: 'дневник настроение чекин как съм', label: 'Как си днес (минутка за теб)', room: 'Дневник на мама', e: '📖' },
    { kw: 'време за мен таймер почивка', label: 'Време за мен', room: 'Дневник на мама', e: '⏰' },
    { kw: 'скъсай листа яд стрес катарзис', label: 'Скъсай листа', room: 'Дневник на мама', e: '💥' },
    { kw: 'развитие етапи месеци умее', label: 'Етапи на развитие', room: 'Развитие и игри', e: '📈' },
    { kw: 'игра игри какво да правим занимания 5 минути', label: 'Игра за днес', room: 'Развитие и игри', e: '🎲' },   // 23.12 гл.3 Подредба1 (bl-ekrani)
    { kw: 'първи път усмивка стъпка дума', label: 'Първите пъти', room: 'Развитие и игри', e: '🌟' },
    { kw: 'размер дрешки дрехи номер', label: 'Размер на дрешки', room: 'Инструменти', e: '📐' },
    { kw: 'бюджет пари разходи струва', label: 'Бебешки бюджет', room: 'Инструменти', e: '💰' },
    { kw: 'име имена генератор', label: 'Генератор на имена', room: 'Инструменти', e: '👶' },
    { kw: 'чеклист списък какво трябва', label: 'Чеклисти', room: 'Инструменти', e: '✅' },
    { kw: 'майчинство обезщетение ноио документи', label: 'Майчинството (БГ)', room: 'Инструменти', e: '🇧🇬' },
    { kw: 'копие резервно бекъп смяна телефон', label: 'Резервно копие', room: 'Инструменти', e: '💾' },
    // 5.5: „Жената в мен“ и „Лабораторията“ ги нямаше тук изобщо — 0 резултата на всяко търсене
    { kw: 'зодия хороскоп звезди днес', label: 'Хороскопът ти днес', room: 'Жената в мен', e: '🔮' },
    { kw: 'карта таро деня гадаене', label: 'Картата на деня', room: 'Жената в мен', e: '🃏' },
    { kw: 'ритуал минутки за мен грижа себе', label: 'Ритуалът на деня', room: 'Жената в мен', e: '🕯️' },
    { kw: 'коя си ти рождена дата число', label: 'Коя си ти', room: 'Жената в мен', e: '💃' },
    { kw: 'тайно дневниче изповед секс', label: 'Тайните', room: 'Жената в мен', e: '🗝️' },
    { kw: 'cv умения майка резюме', label: 'CV на майката', room: 'Жената в мен', e: '📄' },
    { kw: 'комплимент добри думи дъно тежко', label: 'Когато си на дъното', room: 'Жената в мен', e: '💌' },
    { kw: 'опит проверка навик сън бял шум повито', label: 'Тръгни на опит', room: 'Лабораторията', e: '🔬' },
    { kw: 'мит баба бабини деветини проверка', label: 'Митът на седмицата', room: 'Лабораторията', e: '👵' },
    { kw: 'защо буди се среднощ три часа улики', label: 'Защо се буди в 3?', room: 'Лабораторията', e: '🕵️' },
    { kw: 'какво се смени промяна проблем детектив', label: 'Какво се смени', room: 'Лабораторията', e: '🔍' }
  ].concat(ДОП_ПЪТИЩА);
  SHORTCUTS.forEach(sc => { if (!sc.card && КАРТА_ЗА[sc.label]) sc.card = КАРТА_ЗА[sc.label]; if (САМО_БРЕМЕННА.has(sc.label)) sc.preg = true; });
  // бременна ли е сега: има дата на последна менструация (или изобщо няма родено бебе)
  const бременна = () => { try { if (window.BL_EXPECT && BL_EXPECT.lmp && BL_EXPECT.lmp()) return true; } catch (e) {} if (lsGet('bl_lmp', '')) return true; const б = lsGet('bl_baby', {}); return !(б && б.birth); };

  // ➡️ 25.11 (G-05): отвежда до самата карта — както „Печатаемата кутия“ (printbox.js): отвори стаята, намери
  //    картата по заглавието, разгъни я, моментален скрол (плавният се прекъсва от влизащите карти), втори опит
  //    след влизането, подсвети (.pb-flash). Няма ли я — казва го, не мълчи.
  function отидиДоКарта(r) {
    if (r.home) {
      try { if (window.MamaHelper) MamaHelper.close(); } catch (e) {}
      setTimeout(() => { const к = document.querySelector('#todaySection .ch-card'); if (к) { к.scrollIntoView({ behavior: 'auto', block: 'start' }); к.classList.add('pb-flash'); setTimeout(() => к.classList.remove('pb-flash'), 1700); } }, 120);
      return;
    }
    if (!window.MamaHelper) return;
    // 24.12 (v1057): копието живее в Профил → „Данните ми“ (v32d-sliv.js); стаята се строеше цяла само за да се затвори веднага.
    //   ПЪТ НАЗАД: махни реда.
    if (r.room === 'Инструменти' && r.card && r.card.test('Резервно копие') && window.BL_DANNI && BL_DANNI.има && BL_DANNI.има()) { BL_DANNI.отвори(); return; }
    MamaHelper.open(r.room);
    if (!r.card) return;
    let опити = 0, намерена = null;
    const намери = () => [...document.querySelectorAll('#roRoom .jr-card:not(.toc-card)')].find(c => { const t = c.querySelector('.jr-title'); return t && r.card.test(t.textContent); });
    // 23.12: сгънатите карти извън екрана се мерят със „запомнен“ размер (мерено в Инструменти: 41 ↔ 906 px) → целта
    //   бягаше нагоре/надолу с хиляди px. След скока картите в стаята се рисуват истински (css/v32a.css), докато стаята
    //   е отворена — пускат се при затваряне или смяна на стаята. Същото като pl-dobavi.js задръжСтаята. ПЪТ НАЗАД: махни блока.
    const рм = document.getElementById('roRoom');
    if (рм) {
      рм.setAttribute('data-bl-karta-go', '');
      if (рм.__blKg) рм.__blKg.disconnect();
      const ов = document.getElementById('roomOverlay'), загл = document.getElementById('roTitle'), име = загл ? загл.textContent : '';
      const н = new MutationObserver(() => { if (!ов || ов.hidden || (загл && загл.textContent !== име)) { н.disconnect(); рм.__blKg = null; рм.removeAttribute('data-bl-karta-go'); } });
      if (ов) н.observe(ов, { attributes: true, attributeFilter: ['hidden'] });
      if (загл) н.observe(загл, { childList: true, characterData: true, subtree: true });
      рм.__blKg = н;
    }
    const скочи = () => {
      const к = намери(); if (!к) return false; намерена = к;
      if (к.classList.contains('folded')) { const б = к.querySelector('.jr-title .fold-btn'); if (б) б.click(); }
      к.scrollIntoView({ behavior: 'auto', block: 'start' }); return true;
    };
    const опит = () => {
      if (скочи()) {
        // 23.12 (план 32): картите над целта се дорисуват (content-visibility) и бутат изгледа → целта бягаше нагоре.
        //   Догонваме я 4 пъти до 1,6 s; щом мама сама пипне/скролне — спираме. ПЪТ НАЗАД: върни единичния setTimeout(…, 450).
        const ск = document.getElementById('roRoom'); let пипна = false;
        const спри = () => { пипна = true; };
        if (ск) { ск.addEventListener('touchstart', спри, { once: true, passive: true }); ск.addEventListener('wheel', спри, { once: true, passive: true }); }
        // 23.12: + скрита карта (височина 0) — сливането (v32d-sliv.js) я мести в таб СЛЕД първия скок; повторният
        //   scrollIntoView отваря таба ѝ. + 2,3 и 3,2 s: картите над нея се дорисуват по-късно. ПЪТ НАЗАД: старото условие и 4-те срока.
        [250, 600, 1100, 1600, 2300, 3200].forEach(ms => setTimeout(() => {
          if (пипна || !намерена) return;
          if (!намерена.isConnected) { const н = намери(); if (!н) return; намерена = н; }
          const рк = намерена.getBoundingClientRect(), t = рк.top;
          if (рк.height === 0 || t < 0 || t > 160) намерена.scrollIntoView({ behavior: 'auto', block: 'start' });
        }, ms));
        setTimeout(() => { if (намерена) { намерена.classList.add('pb-flash'); setTimeout(() => намерена.classList.remove('pb-flash'), 1700); } }, 450);
        return;
      }
      if (++опити < 12) return setTimeout(опит, 200);
      if (window.BL_FX && BL_FX.cheer) BL_FX.cheer('Картата е в тази стая — превърти надолу 👇');
    };
    requestAnimationFrame(опит);   // 24.12: беше 60 ms — върхът на стаята се виждаше и после скачаше
  }

  const norm = s => (s || '').toLowerCase().replace(/[^\wа-яё\s]/gi, ' ');

  function search(q) {
    const nq = norm(q).trim();
    if (nq.length < 2) return [];
    const words = nq.split(/\s+/);
    // 8.3.3: правописна прошка — „темпертура“ намира „температура“.
    // Истинска проверка за ЕДНА разлика (изпусната/сгрешена/излишна буква).
    const близо1 = (а, б) => {
      const dl = а.length - б.length;
      if (dl < -1 || dl > 1) return false;
      let i = 0, j = 0, гр = 0;
      while (i < а.length && j < б.length) {
        if (а[i] === б[j]) { i++; j++; continue; }
        if (++гр > 1) return false;
        if (dl === 0) { i++; j++; }        // сгрешена буква
        else if (dl > 0) i++;               // излишна в а
        else j++;                           // изпусната в а
      }
      return гр + (а.length - i) + (б.length - j) <= 1;
    };
    // 🔴 01.09, НАМЕРЕНО В БРАУЗЪРА: „кога ДА махна биберона" връщаше
    //    Ягода, Женската консултация и целия календар месец по месец.
    //    Причината: думите се търсеха като ПОДНИЗ където и да е —
    //    h.includes("да") пали „ягоДА", h.includes("кога") пали „КОГА какви
    //    изследвания". Всяка статия с „да" в резюмето взимаше точка и при
    //    18 слота списъкът се пълнеше изцяло с шум.
    //    Главният двигател (js/helper.js) отдавна е решил това: късият гол
    //    ключ лови по НАЧАЛО НА ДУМА. Търсачката е писана отделно и не
    //    беше получила урока.
    //    ⚠️ Кирилицата НЯМА граница на дума в JavaScript — затова границата
    //    е изписана явно, а не с обратна наклонена черта и b (то намира НУЛА).
    const СЛУЖЕБНИ = new Set(['да', 'и', 'а', 'но', 'или', 'се', 'си', 'е', 'са', 'ще', 'че',
      'за', 'на', 'в', 'с', 'от', 'по', 'до', 'при', 'като', 'ли', 'то', 'ми', 'му', 'им',
      'ги', 'го', 'я', 'ме', 'те', 'ти', 'аз', 'ни', 'ви', 'не', 'бе',
      // 🔴 втори пас: махането на служебните не стигна. Остана „кога", което
      //    е СКЕЛЕ на въпроса, не тема — то само палеше „Женската консултация:
      //    КОГА какви изследвания" и целия календар месец по месец. Всяка
      //    статия, чието резюме съдържа въпросителна дума, взимаше точка.
      'кога', 'какво', 'как', 'къде', 'защо', 'колко', 'кой', 'коя', 'кое', 'кои',
      'каква', 'какъв', 'какви', 'дали', 'може', 'мога', 'трябва', 'има', 'имам']);
    const започваДума = (h, w) => {
      let j = h.indexOf(w);
      while (j >= 0) {
        const преди = j === 0 ? ' ' : h[j - 1];
        if (!/[а-яa-z0-9]/.test(преди)) return true;
        j = h.indexOf(w, j + 1);
      }
      return false;
    };
    // 23.12 (tarsachka_pazach): „дадох мед на бебето“ вадеше „Апгар“ и „Сънят на бебето“ — „бебето“ тежеше колкото темата.
    //   Има ли друга дума в изречението, „бебе…“ носи четвърт (както в lib.js). ПЪТ НАЗАД: имаТема = false.
    const имаТема = words.some(w => w.length > 1 && !СЛУЖЕБНИ.has(w) && !/^бебе/.test(w));
    const hit = (hay) => {
      const h = norm(hay);
      let sc = words.reduce((s, w) => {
        if (w.length < 2 || СЛУЖЕБНИ.has(w)) return s;
        // късата дума трябва да ЗАПОЧВА дума в сеното; дългата може и насред
        const попада = w.length > 4 ? h.includes(w) : започваДума(h, w);
        return s + (попада ? (имаТема && /^бебе/.test(w) ? 0.25 : w.length > 3 ? 2 : 1) : 0);
      }, 0);
      if (!sc) {
        // чак ако нищо не съвпада точно — думите на сеното една по една
        const хДуми = h.split(/\s+/);
        words.forEach(w => {
          if (w.length > 4 && хДуми.some(х => х.length > 4 && близо1(w, х))) sc += 1;
        });
        if (sc) sc = -sc;   // 25.11 (G-05): отрицателно = „само прилича“ (виж долу)
      }
      return sc;
    };
    const out = [];
    const _hit = hit;
    // 25.11 (одит G-05: „колики“ връщаше колички): правописната прошка помага само когато НИЩО не съвпада
    //    точно. Има ли поне един точен резултат, „прилика с една буква“ не се показва. ПЪТ НАЗАД: махни филтъра долу.
    const точни = { има: false };
    const hitЗапомни = hay => { const s = _hit(hay); if (s > 0) точни.има = true; return s; };
    // статии
    const сложи = (s, о) => { if (s) out.push(Object.assign(о, { s: Math.abs(s) + (о.доп || 0), прилича: s < 0 })); };
    // 20.12 (обиколка G0.12): „температура“ — главната статия беше 16-а (всички с 2 т., редът случаен). Думата в заглавието → +0,5,
    //   заглавие, което ЗАПОЧВА с нея → още +0,5. Под +1,5 на инструментите (G-05 остава). ПЪТ НАЗАД: махни „доп: вЗаглавието(a.title), “.
    const тежкиДуми = words.filter(w => w.length > 3 && !СЛУЖЕБНИ.has(w));
    const вЗаглавието = t => { const h = norm(t).trim(); return (тежкиДуми.some(w => h.includes(w)) ? 0.5 : 0) + (тежкиДуми.some(w => h.startsWith(w)) ? 0.5 : 0); };
    // 23.12 (план 32 · търсачка а): старите вградени статии (articles.js СТАРИ, извън рафта) имат библиотечен двойник —
    //   в търсенето излизаха по две еднакви заглавия. Тук минава само това, което е на рафта. ПЪТ НАЗАД: махни .filter(…).
    (window.BL_ARTICLES_DATA || []).filter(a => !(window.BL_ARTICLES && BL_ARTICLES.наРафта) || BL_ARTICLES.наРафта(a)).forEach(a => сложи(hitЗапомни(a.title + ' ' + a.summary + ' ' + a.tags.join(' ') + ' ' + (a.keys || []).join(' ') + ' ' + a.room), { доп: вЗаглавието(a.title), type: 'article', id: a.id, label: a.title, sub: a.room, e: a.emoji }));
    // храни
    (window.BL_DATA ? BL_DATA.foods : []).forEach(f => сложи(hitЗапомни(f.n + ' ' + f.cat + ' ' + f.how), { доп: 0.5, type: 'room', room: 'Захранване', label: f.n, sub: 'Храна · от ' + f.from + ' м.', e: f.e }));
    // инструменти (25.11, G-05: +1,5 — търсеният бутон е над статиите за него; бременните — само при бременност)
    const б = бременна(), цяла = norm(q).trim(), назован = sc => цяла.indexOf(' ') > 0 && norm(sc.kw + ' | ' + sc.label).includes(цяла) ? (norm(sc.kw).startsWith(цяла) || norm(sc.label).includes(цяла) ? 3 : 2) : 0;   // 27.12 (v1071): „бял шум“ е името на инструмента → той е пръв, не четвърти
    SHORTCUTS.forEach(sc => { if (sc.preg && !б) return; сложи(hitЗапомни(sc.kw + ' ' + sc.label), { доп: 1.5 + назован(sc), type: 'room', room: sc.room, label: sc.label, sub: (sc.room || 'Начало') + ' · инструмент', e: sc.e, card: sc.card, home: sc.home }); });
    // речникът на мама
    (window.BL_DATA && BL_DATA.glossary ? BL_DATA.glossary : []).forEach(g => сложи(hitЗапомни(g.t + ' ' + g.d), { type: 'room', room: 'Инструменти', label: g.t, sub: 'Речник на мама 📖', e: '📖' }));
    // 23.12 (план 32 · Надгр. 5): връща ВСИЧКО подредено; draw() показва първите 18 и „Още N“. ПЪТ НАЗАД: върни „.slice(0, 18)“ тук.
    // 23.12 (план 32 · гл.4 Надгр. 6): речникът на мама (lib.js СИНОНИМИ) работеше само в чата — тук „памперс“ не стигаше до
    //   „Пелените…“. Намерените точно статии са под 6 → добавяме до 6 от библиотеката със синонимите, ПОД точните;
    //   има ли такива, „приликата с една буква“ не се показва. ПЪТ НАЗАД: махни блока до „/речник“.
    let поРечник = [], първоБибл = false;
    try {
      const точниСт = out.filter(r => r.type === 'article' && !r.прилича);
      // Няколко думи = въпрос: библиотеката претегля рядката дума („мед“, „ревнува“) по-добре → нейните първи.
      първоБибл = words.filter(w => w.length > 2 && !СЛУЖЕБНИ.has(w)).length > 1;
      if ((първоБибл || точниСт.length < 6) && window.BL_LIB && BL_LIB.search) {
        const има = new Set(първоБибл ? [] : точниСт.map(r => r.id));
        поРечник = (BL_LIB.search(q, null, 6) || []).filter(it => it && !има.has(it.id))
          .map(it => ({ s: 0.5, type: 'article', id: it.id, label: it.t, sub: it.r, e: it.e }));
      }
    } catch (e) { поРечник = []; }
    // /речник
    const точен = out.filter(r => !((точни.има || поРечник.length) && r.прилича)).sort((a, b) => b.s - a.s);
    if (!първоБибл || !поРечник.length) return точен.concat(поРечник);
    const ид = new Set(поРечник.map(r => r.id));
    const отпред = точен.length && точен[0].type === 'room' && точен[0].s >= 3 ? [точен[0]] : [];   // търсеният инструмент си остава пръв
    return отпред.concat(поРечник, точен.filter(r => отпред.indexOf(r) < 0 && !(r.id && ид.has(r.id))));
  }

  // ═══════════ 💬 ПРИЯТЕЛСКОТО ПОЛЕ — балончето те посреща и отговаря ═══════════

  const HELLO = [
    'Кажи ми какво те мъчи 💜',
    'Пиши ми както на приятелка…',
    'Тук съм. За какво мислиш?',
    'Какво искаш да намерим заедно?',
    'Питай ме за всичко — не хапя. 😊'
  ];
  const IDEAS = [
    ['🌡️', 'има температура'], ['😴', 'не спи нощем'], ['🥄', 'кога захранване'],
    ['💜', 'уморена съм'], ['🩹', 'обрив по кожата'], ['🧿', 'кажи ми един мит'],
    ['😄', 'разсмей ме'], ['🎈', 'коя си ти']
  ];
  // към коя стая води темата
  const ROUTE = [
    [/захранв|пюре|храна|алерген|лъжичк|яде|мляко храна|меню/i, 'Захранване'],
    [/температур|болн|обрив|кашл|хрема|лекар|ваксин|градус|°|повръщ|диари|зъб/i, 'Здраве и SOS'],
    [/бремен|термин|ритан|гаден|раждан|коремч|седмиц/i, 'Бременност'],
    [/умор|издържам|тъжн|сама|вина|тревог|плача|време за мен|дневник/i, 'Дневник на мама'],
    [/говор|прохожд|игр|умени|развит/i, 'Развитие и игри'],
    [/размер|списък|бюджет|количк|столче|документ|ясла|ноио|майчинств/i, 'Инструменти']
  ];
  const routeRoom = q => (ROUTE.find(([re]) => re.test(q)) || [null, 'Моето бебе'])[1];
  // 23.12 (план 32 · Надгр. 7): [id, знак, кратко заглавие, само при бебе]. Пълните заглавия (lib/index.json, проверени с node -e):
  //   lib-8c5bea4f „Кога е спешно: тревожните знаци и към кого да се обърнеш“ · lib-e8ca5340 „Температурата при новородено и бебе — кога е спешно“
  //   · lib-7ca6f14a „Обриви при бебе и дете: кои са безобидни и кои са спешни“ · lib-e353bef0 „Задавя ли се или се напъва: как ги различаваш“
  //   · lib-d0279b9f „Сън на новородено 0-3 месеца, ден/нощ и безопасна среда“ · lib-4e6abf4b „Началото на захранването: готовност, първи хапки, безопасност“
  const НУЖНО = [
    ['lib-8c5bea4f', '🩺', 'Кога е спешно', false],
    ['lib-e8ca5340', '🌡️', 'Температурата при бебе', false],
    ['lib-7ca6f14a', '🩹', 'Обривите', false],
    ['lib-e353bef0', '🥄', 'Задавя ли се или се напъва', false],
    ['lib-d0279b9f', '😴', 'Сън 0–3 месеца', true],
    ['lib-4e6abf4b', '🥣', 'Началото на захранването', true]
  ];

  function greet() {
    const box = $('searchResults');
    const h = new Date().getHours();
    const hi = h < 5 ? 'Будна в малките часове… 🌙' : h < 11 ? 'Добро утро! 🌸' : h < 18 ? 'Здравей! 🌸' : 'Добър вечер! 🌙';
    // 8.3.6: празното поле предлага 3 неща ПО ЧАСА — нощем не се предлага
    // захранване, а сън; сутрин — денят напред
    const поЧаса = h < 5
      ? [['😴', 'не спи нощем'], ['🌡️', 'има температура'], ['💜', 'не издържам']]
      : h < 11
        ? [['🌷', 'как да започна деня'], ['🥄', 'какво да яде днес'], ['🧸', 'на какво да си играем']]
        : h < 18
          ? [['🥄', 'кога захранване'], ['🩹', 'обрив по кожата'], ['😄', 'разсмей ме']]
          : [['😴', 'вечерен ритуал'], ['🛁', 'къпане преди сън'], ['💜', 'уморена съм']];
    // 8.3.5: последните ѝ търсения — пак на едно докосване
    // ⚖️ г09-скептик: поправката спря НОВИТЕ тежки думи да влизат, но вече
    //    записаното си остана в bl_search_hist — и продължаваше да стои като
    //    видим чип, и да пътува в резервното копие (rooms2.js изсипва всички
    //    bl_* ключове). Чистим го при първото рисуване, а не чакаме мама да
    //    се сети за „✕ забрави ги“.
    let история = lsGet('bl_search_hist', []);
    if (!Array.isArray(история)) история = [];   // внесено чуждо/старо копие
    if (window.BL_MOTHERFLAG) {
      try {
        const чиста = история.filter(t => !BL_MOTHERFLAG(t));
        if (чиста.length !== история.length) { lsSet('bl_search_hist', чиста); история = чиста; }
      } catch (e) {
        // 15.11 (одит): без знание пресяването не може да мине → без „Скоро търси“, не непресято;
        //   щом знанието дойде и полето е още празно — поздравът се рисува наново, вече пресят.
        if (!window.KB) {
          история = [];
          const т = setInterval(() => {
            if (!window.KB && !window.BL_KB_PADNA) return; clearInterval(т);
            const inp = $('searchInput'), ов = $('searchOverlay');
            if (window.KB && inp && ов && !ов.hidden && !norm(inp.value).trim()) greet();
          }, 200);
        }
      }
    }
    const скорошни = история.slice(-4).reverse();
    // 23.12 (план 32 · Надгр. 7): „Най-нужното“ — 6 статии на едно докосване (id и заглавия сверени с lib/index.json).
    //   При бременна без родено бебе — без съня 0–3 м. и захранването. ПЪТ НАЗАД: махни НУЖНО, нужно и ${нужно} долу.
    const бремБезБебе = (() => { const бб = lsGet('bl_baby', {}); if (бб && бб.birth) return false; try { if (window.BL_EXPECT && BL_EXPECT.lmp && BL_EXPECT.lmp()) return true; } catch (e) {} return !!lsGet('bl_preg', null) || !!lsGet('bl_lmp', ''); })();
    const нужно = НУЖНО.filter(н => !(бремБезБебе && н[3])).map(([ид, е, т]) => {
      const а = (window.BL_ARTICLES_DATA || []).find(x => x && x.id === ид);
      return `<button class="sf-idea sf-need-b" type="button" data-art="${ид}"${а ? ` aria-label="${esc(а.title)}"` : ''}>${е} ${esc(т)}</button>`;
    }).join('');
    // 23.12 (план 32 · гл.4 Ново 4): нейните статии от ВСИЧКИ стаи — започнатата, после любимата; най-много 2 („Най-нужното“ да остане на първия екран), иначе нищо.
    //   ПЪТ НАЗАД: махни „мои“ и ${мои} долу.
    const мои = (() => { try {
      const м = window.BL_ARTICLES && BL_ARTICLES.моите ? BL_ARTICLES.моите() : null; if (!м) return '';
      const в = new Set(), сп = [...м.продължи.slice(0, 1).map(х => [х.a, '↓']), ...м.любими.map(a => [a, '⭐']), ...м.прочетени.map(a => [a, '✓'])].filter(([a]) => a && !в.has(a.id) && в.add(a.id)).slice(0, 2);
      return сп.map(([a, з]) => `<button class="sf-idea sf-need-b" type="button" data-art="${esc(a.id)}">${з} ${esc(a.title)}</button>`).join('');
    } catch (e) { return ''; } })();
    box.innerHTML = `
      <div class="sf-greet">
        <span class="sf-ava"><svg viewBox="0 0 60 96"><use href="#balloonShape"/></svg></span>
        <div class="sf-bub"><strong>${hi}</strong><br>${HELLO[Math.floor(Math.random() * HELLO.length)]}</div>
      </div>
      ${мои ? `<p class="sf-lead">Твоите статии:</p><div class="sf-ideas">${мои}</div>` : ''}
      ${нужно ? `<p class="sf-lead">Най-нужното:</p><div class="sf-ideas sf-need">${нужно}</div>` : ''}
      ${скорошни.length ? `<p class="sf-lead">Скоро търси:</p>
      <div class="sf-ideas">${скорошни.map(t => `<button class="sf-idea sf-recent" type="button" data-q="${esc(t)}">🕐 ${esc(t)}</button>`).join('')}<button class="sf-idea sf-forget" type="button">✕ забрави ги</button></div>` : ''}
      <p class="sf-lead">Например:</p>
      <div class="sf-ideas">${поЧаса.concat(IDEAS.slice(5)).filter((x, i, a) => a.findIndex(y => y[1] === x[1]) === i /* 20.12: без двоен чип („разсмей ме“ 11–18 ч.) */).map(([e, t]) => `<button class="sf-idea" type="button" data-q="${t}">${e} ${t}</button>`).join('')}</div>`;
    box.querySelectorAll('.sf-idea:not(.sf-forget):not(.sf-need-b)').forEach(b => b.addEventListener('click', () => {
      $('searchInput').value = b.dataset.q;
      draw(b.dataset.q);
    }));
    // 23.12 (Надгр. 7): статията направо; библиотеката още не е дошла → първо нея (иначе open() мълчи)
    box.querySelectorAll('.sf-need-b').forEach(b => b.addEventListener('click', () => {
      const ид = b.dataset.art;
      close();
      const пусни = () => { if (window.BL_ARTICLES) BL_ARTICLES.open(ид); };
      if ((window.BL_ARTICLES_DATA || []).some(x => x && x.id === ид) || !(window.BL_LIB && BL_LIB.init)) пусни();
      else BL_LIB.init().then(пусни, пусни);
    }));
    // 🤍 изход от собствените ѝ думи: редът „Скоро търси“ се маха с едно докосване
    const забрави = box.querySelector('.sf-forget');
    if (забрави) забрави.addEventListener('click', () => { lsSet('bl_search_hist', []); greet(); });
  }

  // отговорът на балончето — топъл, преди резултатите
  function answerBubble(q) {
    const nq = norm(q).trim();
    // 🤍 МАЙКАТА е преди всичко останало — същата проверка като в стаите
    // (helper.js), ПРЕДИ smalltalk, за да не я изпревари „мразя…"-интентът.
    if (window.BL_MOTHERFLAG && window.KB) {
      const lvl = BL_MOTHERFLAG(q);
      if (lvl) {
        document.dispatchEvent(new CustomEvent('bl:alarm'));
        const A = lvl === 'loss' ? KB.lossAnswer : lvl === 'mother' ? KB.motherFlagAnswer : KB.heavyFlagAnswer;
        const sos = lvl === 'mother' ? '<br><br><a class="ro-sos sf-112" href="tel:112">📞 Обади се на 112</a>' : '';
        return { cls: lvl === 'mother' ? 'sf-sos' : 'sf-chat', html: `<strong>${A.core}</strong><br>${A.tip}${sos}`, sos: true };
      }
    }
    // 🤰 спешното при бременната — преди бебешките флагове
    if (window.BL_PREGFLAG && window.KB && BL_PREGFLAG(q)) {
      document.dispatchEvent(new CustomEvent('bl:alarm'));
      return { cls: 'sf-sos', html: `<strong>${KB.pregFlagAnswer.core}</strong><br>${KB.pregFlagAnswer.tip}
        <a class="ro-sos sf-112" href="tel:112">📞 Обади се на 112</a>`, sos: true };
    }
    // 🚨 спешното винаги първо — същата проверка като в стаите
    if (window.BL_REDFLAG && BL_REDFLAG(q)) {
      // 22.12 (план 32, Б7): при отравяне/погълнато — и Токсикологията (Пирогов, 02 9154 233, потвърдена 18.11). ПЪТ НАЗАД: махни `токс`.
      const токс = /отрав|отров|погълн|глътна|изпи|препарат|белина|гъб/.test(nq)
        ? '<br>Отравяне или погълнато: Токсикология „Пирогов“ денонощно — <a href="tel:029154233">02 9154 233</a>.' : '';
      return { cls: 'sf-sos', html: `<strong>Спри при мен — това е за ЛЕКАР, веднага. 🚨</strong><br>Не губи минута с приложения.${токс}
        <a class="ro-sos sf-112" href="tel:112">📞 Обади се на 112</a>`, sos: true };
    }
    // 💬 приятелски разговор (поздрав, виц, „коя си“…)
    if (window.BL_SMALLTALK) {
      const st = BL_SMALLTALK.respond(q, 'Бали', null);
      if (st) return { cls: 'sf-chat', html: st.text };
    }
    // 🧠 истински отговор от базата — с покана към стаята
    // 22.12 (план 32 · поправка 12): същият двигател като в чата — първо живите отговори (нейните числа),
    //   после BL_MATCH (нормализиране, прошка, възраст). Реже по ЦЯЛО изречение, не посред дума.
    //   ПЪТ НАЗАД: махни блока до „if (window.KB) {“ — старият подбор остава под него.
    if (window.KB && window.BL_MATCH) {
      const room = routeRoom(nq);
      const p = { 'Бременност': 'Мила 🌸', 'Моето бебе': 'Мира 📏', 'Захранване': 'Малина 🍓', 'Здраве и SOS': 'Вита 💚', 'Дневник на мама': 'Луна 🌙', 'Развитие и игри': 'Искра ✨', 'Инструменти': 'Дара 🎀', 'Жената в мен': 'Ния 💃', 'Лабораторията': 'Ема 🔬' };
      const бутон = r => `<button class="sf-more" type="button" data-room="${r}" data-q="${q.replace(/"/g, '')}">💬 Продължи с ${p[r] || 'помощничката'} →</button>`;
      for (const жив of (window.BL_ZHIVI_OTGOVORI || [])) {
        let о = null; try { о = жив(q, room); } catch (e) { о = null; }
        if (о) return { cls: 'sf-ans', html: (typeof о === 'object' ? о.html : о) + бутон(room) };
      }
      const best = BL_MATCH(q, room);
      if (best) {
        const изр = String(best.core || '').split(/(?<=[.?!…])\s+/);
        let кратко = ''; for (const и of изр) { if ((кратко + ' ' + и).length > 230 && кратко) break; кратко += (кратко ? ' ' : '') + и; }
        return { cls: 'sf-ans', html: `<strong>${best.title}</strong><br>${кратко}${бутон(best.room)}` };
      }
    }
    if (window.KB && !window.BL_MATCH) {
      const room = routeRoom(nq);
      let best = null, bestScore = 0;
      KB.entries.forEach(e => {
        let sc = 0;
        e.keys.forEach(k => { const nk = norm(k).trim(); if (nk.length > 3 && nq.includes(nk)) sc += 2; });
        if (e.room === room) sc *= 1.4;
        if (sc > bestScore) { bestScore = sc; best = e; }
      });
      if (best && bestScore >= 2) {
        const p = { 'Бременност': 'Мила 🌸', 'Моето бебе': 'Мира 📏', 'Захранване': 'Малина 🍓', 'Здраве и SOS': 'Вита 💚', 'Дневник на мама': 'Луна 🌙', 'Развитие и игри': 'Искра ✨', 'Инструменти': 'Дара 🎀', 'Жената в мен': 'Ния 💃', 'Лабораторията': 'Ема 🔬' }[best.room];
        return {
          cls: 'sf-ans', html: `<strong>${best.title}</strong><br>${best.core.slice(0, 190)}…
            <button class="sf-more" type="button" data-room="${best.room}" data-q="${q.replace(/"/g, '')}">💬 Продължи с ${p} →</button>`
        };
      }
    }
    return null;
  }

  let _drawSig = '';   // проход 4: подпис на набора — стъпаловидно само при СМЯНА (не при всеки клавиш)
  // ── 📓 ТЕФТЕРЪТ С ПРОПУСКИТЕ ──
  // Единственият канал, по който истинска майка казва какво ѝ липсва.
  // Затова не бива да се пълни с шума на собственото си писане.
  let _миссЧас = null;
  const започваС = (дълъг, къс) => дълъг.length > къс.length && дълъг.indexOf(къс) === 0;
  function изчистиНачалата(q) {
    const m = lsGet('bl_agent_miss', []);
    const чист = m.filter(x => !започваС(q, String(x.q || '')));
    if (чист.length !== m.length) lsSet('bl_agent_miss', чист);
  }
  function отложиПропуск(q) {
    clearTimeout(_миссЧас);
    _миссЧас = setTimeout(function () {
      const т = norm(q).trim();
      if (т.length < 6) return;                // две-три букви не са въпрос
      if (т.split(/\s+/).length < 2) return;   // и една дума не е
      изчистиНачалата(q);
      const m = lsGet('bl_agent_miss', []);
      const кратък = q.slice(0, 120);
      if (m.some(x => x.q === кратък)) return;
      if (m.some(x => започваС(String(x.q || ''), кратък))) return;
      m.push({ q: кратък, room: 'търсачката', ts: Date.now() });
      lsSet('bl_agent_miss', m.slice(-80));
    }, 1200);
  }

  // ⚡ 14.11 · kb.js е async (1,55 МБ вече не спира старта). Пише ли мама, преди знанието да е дошло —
  //   кратко „секунда“ и търсенето се повтаря само, щом дойде. Иначе спешната проверка гърмеше
  //   (BL_REDFLAG чете KB.redFlags) и полето оставаше празно. ПЪТ НАЗАД: махни този блок и реда в draw().
  // 🚨 17.11 · СПЕШНОТО НЕ ЧАКА ЗНАНИЕТО и тук: преди kb.js (на бавна мрежа ~10 s) „бебето не диша“ виждаше само
  //   „Секунда — зареждам…“ (мерено, dev/proba/kb_zadarzhano_proba.js). helper.js изнася същата тясна проверка като в
  //   стаите (window.BL_SPESHNO_BEZ_KB → 'дете' | 'майка' | null) — тук над „секундата“ излиза същата бележка със 112.
  //   Хване ли се веднъж, стои до знанието (мама дописва — бележката не мига и не изчезва); щом знанието дойде,
  //   draw() показва пълния спешен отговор. ПЪТ НАЗАД: махни _спешноБезКБ/СПЕШНО_БЕЗ_КБ и двата реда с тях долу,
  //   и върни `function чакайЗнанието(box) {` и `чакайЗнанието(box)` в draw().
  let _спешноБезКБ = null;
  const СПЕШНО_БЕЗ_КБ = {
    'дете': '🚨 Ако бебето не диша, посинява, има гърч, не се събужда или кърви силно — звънни на 112 СЕГА. Пълният отговор идва след секунди.',
    'майка': '🤍 Ако си в опасност или мислиш да си навредиш — звънни на 112 сега. Тук съм, зареждам отговора си.',
    'бременна': '🤰 Ако кървиш силно, изтекоха ти водите, бебето не мърда или имаш силна болка — звънни на 112 или тръгни към болницата сега. Пълният отговор идва след секунди.'
  };
  let _чакаЗнание = 0;
  function чакайЗнанието(box, q) {
    if (!_спешноБезКБ && window.BL_SPESHNO_BEZ_KB) { try { const в = BL_SPESHNO_BEZ_KB(q); _спешноБезКБ = СПЕШНО_БЕЗ_КБ[в] ? в : null; } catch (e) {} }
    box.innerHTML = (_спешноБезКБ ? '<div class="sf-answer sf-sos"><span class="sf-ava sf-ava-s"><svg viewBox="0 0 60 96"><use href="#balloonShape"/></svg></span><div class="sf-bub"><strong>' + СПЕШНО_БЕЗ_КБ[_спешноБезКБ] + '</strong><br><a class="ro-sos sf-112" href="tel:112">📞 Обади се на 112</a></div></div>' : '') +
      '<div class="sf-answer sf-chat"><span class="sf-ava sf-ava-s"><svg viewBox="0 0 60 96"><use href="#balloonShape"/></svg></span><div class="sf-bub">Секунда — зареждам отговорите… 🤍</div></div>';
    _drawSig = '';
    if (_чакаЗнание) return;
    _чакаЗнание = setInterval(() => {
      // 15.11 (одит): не дойде ли знанието (onerror в index.html) — казваме го, не чакаме вечно
      if (!window.KB && window.BL_KB_PADNA) {
        clearInterval(_чакаЗнание); _чакаЗнание = 0;
        const б = $('searchResults'); if (б) б.innerHTML = '<div class="sf-answer sf-chat"><span class="sf-ava sf-ava-s"><svg viewBox="0 0 60 96"><use href="#balloonShape"/></svg></span><div class="sf-bub">Отговорите не се заредиха — провери интернета и опитай пак. 🤍</div></div>';
        return;
      }
      if (!window.KB) return;
      clearInterval(_чакаЗнание); _чакаЗнание = 0;
      const inp = $('searchInput'), ов = $('searchOverlay');
      if (inp && ов && !ов.hidden) draw(inp.value);
    }, 150);
  }

  function draw(q) {
    const box = $('searchResults');
    if (!norm(q).trim() || norm(q).trim().length < 2) { greet(); return; }
    if (!window.KB) { чакайЗнанието(box, q); return; }
    // 23.12 (план 32 · Надгр. 5): първите 18 се рисуват както досега; останалите чакат зад „Още N“ (долу).
    //   ПЪТ НАЗАД: `const res = search(q);` и махни „остатък“ и бутона .sf-oshte.
    const всички = search(q);
    const res = всички.slice(0, 18), остатък = всички.slice(18);
    // успешният въпрос изтрива своите недописани парчета от тефтера
    if (res.length) { clearTimeout(_миссЧас); изчистиНачалата(q); }
    const ans = answerBubble(q);
    const sig = (ans ? ans.cls + ':' + ans.html.length : '-') + '#' + res.map(r => r.id || r.label).join('|') + '+' + остатък.length;
    const fresh = (sig !== _drawSig); _drawSig = sig;
    box.innerHTML = '';
    if (ans) {
      const a = document.createElement('div');
      a.className = 'sf-answer ' + ans.cls;
      a.innerHTML = `<span class="sf-ava sf-ava-s"><svg viewBox="0 0 60 96"><use href="#balloonShape"/></svg></span><div class="sf-bub">${ans.html}</div>`;
      box.appendChild(a);
      const more = a.querySelector('.sf-more');
      if (more) more.addEventListener('click', () => {
        close();
        if (window.MamaHelper) { MamaHelper.open(more.dataset.room); setTimeout(() => MamaHelper.ask(more.dataset.q), 1200); }
      });
      if (ans.sos) return; // при спешност — само това
    }
    if (!res.length) {
      if (!ans) {
        // 8.3.4: пропускът се записва — злато за библиотеката (както в чата)
        // 🔴 01.09: тук се записваше пропуск на ВСЯКА БУКВА, защото draw()
        //    виси на 'input'. Тефтерът се пълнеше с недописани парчета на
        //    въпроси, на които Е отговорено. Сега записът чака и чисти.
        отложиПропуск(q);
        const room = routeRoom(norm(q));
        const d = document.createElement('div');
        d.className = 'sf-answer sf-chat';
        d.innerHTML = `<span class="sf-ava sf-ava-s"><svg viewBox="0 0 60 96"><use href="#balloonShape"/></svg></span>
          <div class="sf-bub">Това още не го намирам с тези думи… но не се отказвай! 💜
            <button class="sf-more" type="button" data-room="${room}" data-q="${q.replace(/"/g, '')}">💬 Попитай помощничката в „${room}“ →</button></div>`;
        box.appendChild(d);
        d.querySelector('.sf-more').addEventListener('click', () => {
          close();
          if (window.MamaHelper) { MamaHelper.open(room); setTimeout(() => MamaHelper.ask(q), 1200); }
        });
      }
      return;
    }
    // 8.3.5: намереното се помни — следващия път е на едно докосване
    // 🤍 05.08: но НЕ и тежкото. „бие ме“, „проверява ми телефона“ се пазеше
    //    дословно и после стоеше на празния екран пред всеки, който отвори
    //    търсачката. Проверката вече съществува 90 реда по-горе.
    if (norm(q).trim().length > 2 && !(window.BL_MOTHERFLAG && BL_MOTHERFLAG(q))) {
      const х = lsGet('bl_search_hist', []).filter(x => x !== q.slice(0, 60));
      х.push(q.slice(0, 60));
      lsSet('bl_search_hist', х.slice(-8));
    }
    // проход 4: резултатите капят стъпаловидно (само при нов набор — иначе мига при писане)
    const list = document.createElement('div');
    if (fresh) list.className = 'bl-stagger';
    const lead = document.createElement('p');
    lead.className = 'sf-found';
    lead.textContent = ans ? 'И ето какво още намерих за теб:' : 'Ето какво намерих за теб:';
    list.appendChild(lead);
    const ред = r => {
      const b = document.createElement('button');
      b.className = 'search-res';
      b.type = 'button';
      if (r.id) b.dataset.id = r.id;   // 23.12: за пробата (dev/proba/v32/ph_tarsach.js)
      b.innerHTML = `<span class="sr-e">${r.e}</span><span class="sr-txt"><span class="sr-label">${r.label}</span><span class="sr-sub">${r.type === 'article' ? '📄 Статия · ' : ''}${r.sub}</span></span><span class="sr-arr">→</span>`;
      b.addEventListener('click', () => {
        close();
        // 23.12 (план 32 · търсачка б): статията се отваря на раздела, за който е дошла (reader.js _blArtRazdel).
        //   Няма подзаглавие с дума от заявката → както досега, отгоре. ПЪТ НАЗАД: върни `BL_ARTICLES.open(r.id)`.
        if (r.type === 'article' && window.BL_ARTICLES) { const рз = разделЗа(r.id, q); if (рз) BL_ARTICLES.open(r.id, рз); else BL_ARTICLES.open(r.id); }
        else if (r.card || r.home) отидиДоКарта(r);   // 25.11 (G-05): до самата карта
        else if (window.MamaHelper) MamaHelper.open(r.room);
      });
      return b;
    };
    res.forEach(r => list.appendChild(ред(r)));
    // 23.12 (план 32 · Надгр. 5): „Още N“ — статия 19-а вече съществува за мама. По 30 наведнъж (слаб телефон),
    //   бутонът стои отдолу, докато има още. ПЪТ НАЗАД: махни този блок (и „остатък“ горе).
    if (остатък.length) {
      let показани = 0;
      const още = document.createElement('button');
      още.type = 'button'; още.className = 'sf-idea sf-oshte';
      const надпис = () => {
        const ост = остатък.slice(показани), статии = ост.every(r => r.type === 'article');
        още.textContent = 'Още ' + ост.length + (статии ? (ост.length === 1 ? ' статия' : ' статии') : (ост.length === 1 ? ' резултат' : ' резултата')) + ' за „' + q.trim().slice(0, 40) + '“ ▾';
      };
      надпис();
      още.addEventListener('click', () => {
        остатък.slice(показани, показани + 30).forEach(r => list.insertBefore(ред(r), още));
        показани += 30;
        if (показани >= остатък.length) още.remove(); else надпис();
      });
      list.appendChild(още);
    }
    box.appendChild(list);
  }

  // 23.12 (план 32 · търсачка б): разделът на статията — първото подзаглавие от lib/index.json (поле h, чрез BL_LIB.поId),
  //   в което има дума от заявката (думи от 4+ букви; дългите — по корен без последните 2 букви). Без h или без съвпадение → null.
  //   Мерено (ph_tarsach_sled): „температура ваксина“ скачаше на „Какво значи „висока температура““ — думата от ЗАГЛАВИЕТО
  //   на статията посочва статията, не раздела. Затова те не броят; печели подзаглавието с най-много думи (при равенство — първото).
  //   Само „температура“ → нищо не остава → статията се отваря отгоре, както досега.
  const НЕ_ЗА_РАЗДЕЛ = new Set(['бебе', 'бебето', 'бебета', 'дете', 'детето', 'деца', 'мама', 'кога', 'какво', 'колко', 'защо', 'може', 'трябва', 'имам', 'като', 'много']);
  function разделЗа(id, q) {
    try {
      const и = window.BL_LIB && BL_LIB.поId ? BL_LIB.поId(id) : null;
      if (!и || !Array.isArray(и.h) || !и.h.length) return null;
      const загл = norm(и.t || '');
      const корени = norm(q).trim().split(/\s+/).filter(w => w.length >= 4 && !НЕ_ЗА_РАЗДЕЛ.has(w)).map(w => w.length > 5 ? w.slice(0, w.length - 2) : w).filter(к => !загл.includes(к));
      if (!корени.length) return null;
      let най = null, точки = 0;
      и.h.forEach(з => { const н = norm(з); const т = корени.filter(к => н.includes(к)).length; if (т > точки) { точки = т; най = з; } });
      return най;
    } catch (e) { return null; }
  }

  // 📱 16.11: телефонното „Назад“ затваря търсачката, не стаята под нея / не излиза от приложението
  //   (store.js, BL_НАЗАД). ПЪТ НАЗАД: махни двата израза с BL_НАЗАД.
  function open() { $('searchOverlay').hidden = false; document.body.style.overflow = 'hidden'; $('searchInput').value = ''; draw(''); setTimeout(() => $('searchInput').focus(), 50); if (window.BL_НАЗАД) BL_НАЗАД.отвори('търсачка', close); }
  function close() { $('searchOverlay').hidden = true; document.body.style.overflow = ''; _drawSig = ''; if (window.BL_НАЗАД) BL_НАЗАД.затворен('търсачка'); }

  document.addEventListener('DOMContentLoaded', () => {
    const trig = $('searchTrigger');
    if (trig) { trig.innerHTML = '💬 Кажи ми какво търсиш — пиши като на приятелка…'; trig.addEventListener('click', open); }
    const inp = $('searchInput');
    if (inp) {
      inp.placeholder = 'напр. „не спи нощем“ или „уморена съм“…';
      inp.addEventListener('input', () => draw(inp.value));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); draw(inp.value); } });
    }
    // 🎤 диктовка в полето
    // 22.12 (план 32 · поправка 11): без диктовка — гласът минава през чужд сървър. ПЪТ НАЗАД: window.BL_DIKTOVKA = true.
    const SR = window.BL_DIKTOVKA === true ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
    const bar = document.querySelector('.search-bar');
    if (SR && bar && !document.getElementById('sfMic')) {
      const mic = document.createElement('button');
      mic.id = 'sfMic'; mic.className = 'sf-mic'; mic.type = 'button'; mic.textContent = '🎤';
      mic.setAttribute('aria-label', 'Кажи го на глас');
      let rec = null;
      mic.addEventListener('click', () => {
        if (rec) { rec.stop(); return; }
        rec = new SR(); rec.lang = 'bg-BG';
        mic.classList.add('rec');
        rec.onresult = e => { const t = e.results[0][0].transcript; $('searchInput').value = t; draw(t); };
        rec.onend = () => { mic.classList.remove('rec'); rec = null; };
        rec.onerror = () => { mic.classList.remove('rec'); rec = null; };
        try { rec.start(); } catch (e) { mic.classList.remove('rec'); rec = null; }
      });
      bar.insertBefore(mic, document.getElementById('searchClose'));
    }
    const cl = $('searchClose'); if (cl) cl.addEventListener('click', close);
    const ov = $('searchOverlay'); if (ov) ov.addEventListener('click', e => { if (e.target === ov) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov && !ov.hidden) close(); });
  });
  window.BL_SEARCH = { open, close, търси: search };   // търси: за пазача при строежа (dev/proba/tarsachka_pazach.js)
  // 22.12 (план 32 · ново 5): скокът до карта и от чата на помощничките (js/v32a-zhivi.js). ПЪТ НАЗАД: махни реда.
  window.BL_DO_KARTA = (стая, заглавие) => отидиДоКарта({ room: стая, card: заглавие instanceof RegExp ? заглавие : new RegExp(String(заглавие).replace(/[.*+?^${}()|[\]\\]/g, ч => '\\' + ч)) });
})();
