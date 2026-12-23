// ═══════════════════════════════════════════════════════════
// 🎈 ИГРИТЕ — надграждане (план 19, част 12.5)
//
// 🎵 12.5.3  Караоке: +7 песни (3 → 10)
// 🎤 12.5.4  Записът на маминия глас → бебето го слуша после
// 👶 12.5.5  Игри за бебето: черно-бели картинки · звуци · огледало
// 🎈 12.5.1  Балончето излиза, КОГАТО ѝ е тежко
// 🔇 12.5.6  Всичко изключваемо
//
// ⛔ 12.5.2 (+2 игри за мама) е ГОТОВО — calm.js: „дишай с формата“ и
//    „подреди мислите“. Не го пипам.
//
// ЗАРЕЖДА СЕ СЛЕД extras2.js (SONGS, bubbleGame) и СЛЕД lab.js.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const fx = () => window.BL_FX || { buzz() {}, cheer() {}, chime() {} };

  // 32 · 3.А4 + 3.П12 (22.12): слоевете на цял екран (картинки, звуци, огледало) влизаха и излизаха рязко
  //   и нямаха SOS. Сега: 200 ms преливане (opacity + scale .98) и SOS във всяка лента. Камерата спира веднага.
  //   ПЪТ НАЗАД: върни document.body.appendChild(ов) / ов.remove() и махни sosБутон.
  const тихоГ = () => document.documentElement.getAttribute('data-motion') === 'reduce' ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function покажиСлой(ов) {
    if (!тихоГ()) ов.classList.add('bg-vliza');
    document.body.appendChild(ов);
    if (!тихоГ()) requestAnimationFrame(() => requestAnimationFrame(() => ов.classList.remove('bg-vliza')));
    // 32 · 3.Н9: телефонното „Назад“ затваря слоя (картинки, звуци, огледало), не стаята под него.
    //   махниСлой спира микрофона/камерата (ов._спри); затворен() е празен ход, щом „Назад“ вече е махнало реда.
    if (window.BL_НАЗАД) BL_НАЗАД.отвори('игри-слой', () => махниСлой(ов));
  }
  function махниСлой(ов) {
    if (window.BL_НАЗАД) BL_НАЗАД.затворен('игри-слой');   // 32 · 3.Н9
    if (ов._спри) ов._спри();
    if (тихоГ() || !ов.isConnected) { ов.remove(); return; }
    ов.classList.add('bg-vliza');
    setTimeout(() => ов.remove(), 200);
  }
  function sosБутон(ов) {
    const б = el('button', 'jr-chip bg-sos', 'SOS'); б.type = 'button';
    б.setAttribute('aria-label', 'Затвори и отвори „Здраве и SOS“');
    б.addEventListener('click', () => { махниСлой(ов); if (window.MamaHelper) setTimeout(() => MamaHelper.open('Здраве и SOS'), 60); });
    return б;
  }
  // възрастта — същата обща функция като игрите (BL_AGE, devMonths); без рождена дата → null
  function месеци() {
    try { const б = JSON.parse(localStorage.getItem('bl_baby') || 'null'); const а = б && б.birth && window.BL_AGE ? window.BL_AGE(б.birth) : null; return а ? а.devMonths : null; } catch (e) { return null; }
  }

  // ═══════════ 🔇 12.5.6 ИЗКЛЮЧВАЕМОТО ═══════════
  // Едно място, един ключ. Ако мама е изключила игрите, НИЩО от тук не
  // изскача само — включително балончето в тежкия момент.
  const КЛЮЧ = 'bl_games_off';
  const изключени = () => !!load(КЛЮЧ, false);

  function картаКлюч() {
    const c = card('Игрите 🎈 <span class="jr-sub">ако не са за теб — изключи ги и повече няма да ги видиш</span>');
    const б = el('button', 'jr-btn', '');
    б.type = 'button';
    const рисувай = () => {
      б.textContent = изключени() ? '🔇 Игрите са изключени — включи ги' : '🔊 Игрите са включени — изключи ги';
      бел.textContent = изключени()
        ? 'Изключени са. Балончето няма да изскача и „Три неща за бебето“ е скрито. Песничките и твоят глас остават.'
        : 'Включени са. Балончето може да те покани в тежък момент — само да те покани, не да ти се натрапи.';
    };
    const бел = el('p', 'cs-note', '');
    б.addEventListener('click', () => { save(КЛЮЧ, !изключени()); рисувай(); fx().buzz(8); });
    c.appendChild(бел); c.appendChild(б);
    рисувай();
    return c;
  }

  // ═══════════ 🎵 12.5.3 ОЩЕ 7 ПЕСНИ ═══════════
  // 32 · 3.П11 (22.12): НЕ са народни — кратки песнички, писани тук, за пеене на всяка мелодия.
  //   Истински народни текстове влизат само с посочен сборник. „Мечо Пух“ (чужд герой) → Мечето Дъвчо от приказките.
  const ОЩЕ_ПЕСНИ = {
    'Спи, зайче, спи 🐇': 'Спи, зайче, спи,\nочички затвори.\nМама е до теб,\nнищо не боли.\n\nЛуната пази двора,\nзвездите пазят теб.\nУтре пак ще тичаш\nиз тревата с мен. 🌙',
    'Валят снежинки ❄️': 'Валят, валят снежинки,\nбели като брашно.\nПадат по перваза,\nчукат на прозорче.\n\nТопло е в къщичката,\nтопло е при мен.\nСпинкай, мое зайче —\nсняг вали навън. ❄️',
    'Мечето Дъвчо заспива 🐻': 'Мечето Дъвчо се сгуши\nв топлото легло.\nБурканче с меденце\nстои до него, о!\n\nСпинкай, мечо, спинкай,\nутре пак гора.\nМоето мече също\nзатваря очи сега. 🍯',
    'Едно, две, три 🔢': 'Едно, две, три —\nмама е при мен.\nЧетири и пет —\nтопъл ми е денят.\n\nШест, седем, осем —\nсънчо чука вече.\nДевет и десет —\nлека нощ, човече! 💫',
    'Дъждец вали 🌧️': 'Кап-кап, кап-кап,\nдъждец по покрива.\nКап-кап, кап-кап,\nпесен ни свири.\n\nНие сме на топло,\nмокро е навън.\nКап-кап приспива —\nтръгва вече сън. ☔',
    'Кой е моят мъник? 💛': 'Кой е моят мъник,\nмоят сладък мъник?\nТой е тук, до мене,\nмоят топъл мъник.\n\nНосле като копче,\nпръстчета — цветя.\nЦелият е чудо,\nцелият е мечта. 💛',
    // 32 · 18т (т.15): старият текст не се римуваше („ръка/дума“, „шапка/светне“) — нови куплети с рима, името стои (ключ на записа)
    'Тръгва си денят 🌇': 'Тръгва си денят,\nмаха ни с ръка.\nКазваме му тихо:\n„Лека, до утра!“\n\nИдва си нощта\nс мека шапчица.\nСпинкай, моя обич,\nс тая песничка. 🌙'
  };

  // ═══════════ 🎤 12.5.4 МАМИНИЯТ ГЛАС ═══════════
  // Роботът чете, ако мама няма сили. Но собственият ѝ глас е нещо
  // друго — записва се веднъж и стои. Ако мама не е в стаята,
  // бебето пак я чува.
  const ЗАПИСИ = 'bl_lull_rec';
  const записите = () => load(ЗАПИСИ, {});
  // 32 · 3.П11: записът на мама под старото име не бива да се губи — местим го веднъж под новото
  //   Записите живеят в IndexedDB (store.js) — четем ЧАК след като складът е зареден.
  (function () {
    const мести = () => {
      const з = записите(), старо = 'Мечо Пух заспива 🐻', ново = 'Мечето Дъвчо заспива 🐻';
      if (з[старо] && !з[ново]) { з[ново] = з[старо]; delete з[старо]; save(ЗАПИСИ, з); }
      // 32 · 18т (23.12): „Зайченцето бяло 🐰“ → „Зайче на полянка 🐰“ — записът, любимата (bl_lullaby_fav),
      //   „кой пее“ (bl_glas_koy, 'lull|<име>') и етикетът на песента в „Гласът ти“ (expr.js, bl_voice_songs[].label).
      //   Ключовете са с буквите си (КОЙ_КЛЮЧ е const по-долу — тук още не съществува).
      //   ПЪТ НАЗАД: games2.js.18t.bak (scratchpad/v32_backup/impl); старите имена не се трият без ново.
      const ПРЕИМЕНУВАНИ = [['Зайченцето бяло 🐰', 'Зайче на полянка 🐰']];
      ПРЕИМЕНУВАНИ.forEach(([ст, нв]) => {
        const з2 = записите(), имаНово = !!з2[нв];   // 18т преглед: старият певец не бива да залепне на нов запис
        if (з2[ст] && !з2[нв]) { з2[нв] = з2[ст]; delete з2[ст]; save(ЗАПИСИ, з2); }
        const люб = load('bl_lullaby_fav', '');
        if (typeof люб === 'string' && люб.replace(/\s*🎤\s*$/u, '').trim() === ст) save('bl_lullaby_fav', нв);
        const кк = load('bl_glas_koy', {});
        if (!имаНово && кк['lull|' + ст] && !кк['lull|' + нв]) { кк['lull|' + нв] = кк['lull|' + ст]; delete кк['lull|' + ст]; save('bl_glas_koy', кк); }
        const пс = load('bl_voice_songs', []); let пром = false;
        пс.forEach(x => { if (x && x.label === ст) { x.label = нв; пром = true; } });
        if (пром) save('bl_voice_songs', пс);
      });
    };
    if (window.BL_STORE && BL_STORE.init && BL_STORE.init.then) BL_STORE.init.then(мести, мести); else мести();
  })();
  const имаЗапис = п => !!записите()[п];
  // ═══════════ 🎙️ 32 · 3.Н8 „КОЙ ПЕЕ“ ═══════════
  // Гласовете са като в „Моето шшш“ (extras.js) + „друг“. bl_lull_rec остава { име: dataURL } (четат го
  // expr.js, v32c-vecher.js, rooms7.js) — затова кой пее стои отделно: bl_glas_koy = { 'lull|<име>': 'тати' }.
  // Без ред → „мама“, както досега. „кака/батко“ — решение на собственика (не е сложено).
  // ПЪТ НАЗАД: махни блока до „/3.Н8“, редовете с „3.Н8“ в записвачката и КОЙ/лице/кой/запомниКой от BL_GAMES2.
  const КОЙ = [['мама', '👩'], ['тати', '👨'], ['баба', '👵'], ['дядо', '🎩'], ['друг', '🙂']];
  const КОЙ_КЛЮЧ = 'bl_glas_koy';
  const лице = к => к === 'детето' ? '👶' : ((КОЙ.find(x => x[0] === к) || [])[1] || '🙂');
  const гласНа = к => к === 'мама' ? 'твоя глас' : к === 'друг' ? 'записа' : 'гласа на ' + к;
  function койЗа(име) {
    const к = load(КОЙ_КЛЮЧ, {})['lull|' + име];
    if (к) return к;
    if (/^👵/.test(име)) return 'баба';     // „Как я играеше нашата баба“ (rooms7.js)
    if (/^🧩/.test(име)) return 'детето';   // „Твой ред“ в гатанките (v32c-vecher.js)
    return 'мама';
  }
  function запомниКой(име, к) {
    const м = load(КОЙ_КЛЮЧ, {});
    if (к && к !== 'мама') м['lull|' + име] = String(к).slice(0, 16); else delete м['lull|' + име];
    return save(КОЙ_КЛЮЧ, м);
  }
  function редКой(избран, наИзбор, надпис) {
    надпис = надпис || 'Кой пее:';
    const р = el('div', 'jr-quick lr-koy'); р.setAttribute('role', 'group'); р.setAttribute('aria-label', надпис.replace(':', ''));
    р.appendChild(el('span', 'lr-koy-t', esc(надпис)));
    КОЙ.forEach(([к, е]) => {
      const вкл = к === избран;
      const б = el('button', 'jr-chip' + (вкл ? ' on' : ''), '<span class="pl-em" aria-hidden="true">' + е + '</span> ' + к); б.type = 'button';
      б.setAttribute('aria-pressed', вкл ? 'true' : 'false');
      б.addEventListener('click', () => {
        р.querySelectorAll('.jr-chip').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        б.classList.add('on'); б.setAttribute('aria-pressed', 'true'); наИзбор(к); fx().buzz(6);
      });
      р.appendChild(б);
    });
    return р;
  }
  // /3.Н8
  // ═══════════ 🐄 32 · 3.Н9 ЗВУЦИТЕ С ГЛАСА НА СЕМЕЙСТВОТО ═══════════
  // Задръж плочка (0,6 s) или „🎤 Моят глас“ → докосни плочка: 3 секунди запис. Има ли запис — свири той;
  // няма ли — както досега (BL_ZVUK, изключението на собственика, glas.js).
  // KB zn4b-bebeshki-dumi (tip): „звук плюс дума“ — „Кучето прави бау! Ето го кучето.“; w3-zvukove-zhivotni: звуците са сред първите думи.
  // bl_zvuci_glas = { 'Мууу': { a, кой, ts } } → за MEDIA_KEYS (store.js, ББ ЛЕНД); чете се след BL_STORE.init.
  // Звуците са на семейството — общи за двете деца. ПЪТ НАЗАД: махни блока до „/3.Н9“ и реда „гласЖивотни(ов);“ в „2) звуци“.
  const ЗВ = 'bl_zvuci_glas';
  const зв = () => load(ЗВ, {});
  const складГотов = () => (window.BL_STORE && BL_STORE.init && BL_STORE.init.then) ? BL_STORE.init.then(() => {}, () => {}) : Promise.resolve();
  const ДУМА_ЗВ = { 'Мууу': 'Кравата прави мууу!', 'Бау-бау': 'Кучето прави бау-бау!', 'Мяу': 'Котето прави мяу!', 'Кукуригу': 'Петелът прави кукуригу!', 'Бее': 'Овцата прави бее!', 'Ква-ква': 'Жабата прави ква-ква!', 'Бррр': 'Колата прави бррр!', 'Дзън': 'Звънчето прави дзън!' };
  const пем = е => '<span class="pl-em" aria-hidden="true">' + е + '</span>';
  function гласЖивотни(ов) {
    const бар = ов.querySelector('.bg-bar'); if (!бар) return;
    const кажи = т => { const с = ов.querySelector('#bgSay'); if (с) с.textContent = т; };
    let режим = false, избран = null, кой = 'мама', зап = null, поток = null, взима = false, тик = null, свири = null, задТ = null, хванат = false, отказ = false, върниТ = null;
    const мой = el('button', 'jr-chip bg-moy', пем('🎤') + ' Моят глас'); мой.type = 'button';
    мой.setAttribute('aria-pressed', 'false'); мой.setAttribute('aria-label', 'Запиши звуците с твоя глас');
    бар.insertBefore(мой, бар.querySelector('#bgX'));
    const панел = el('div', 'bg-zap'); панел.hidden = true;
    const вътре = el('div', 'bg-zap-in'), отмСлот = el('div', 'bg-zap-undo');
    панел.appendChild(вътре); панел.appendChild(отмСлот);
    бар.insertBefore(панел, бар.firstChild);
    // панелът вдига лентата → решетката получава място отдолу колкото лентата (иначе последният ред остава под нея)
    if (window.ResizeObserver) new ResizeObserver(() => { ов.style.paddingBottom = режим ? (бар.offsetHeight + 24) + 'px' : ''; }).observe(бар);
    function знаци() {
      const з = зв();
      ов.querySelectorAll('.bg-sbtn').forEach(б => {
        const и = з[б.dataset.z], стар = б.querySelector('.bg-koy');
        if (стар) стар.remove();
        б.setAttribute('aria-label', б.dataset.z + (и && и.a ? ' — с гласа на ' + (и.кой || 'мама') : ''));
        if (и && и.a) { const м = el('i', 'bg-koy pl-em', лице(и.кой || 'мама')); м.setAttribute('aria-hidden', 'true'); б.appendChild(м); }
      });
    }
    // 23.12 строгият звук: спиране веднага (pause + currentTime 0, рампата се прекъсва) през window.BL_SVIRI (v32c-zvuk.js)
    function сприЗвук() { if (свири) { const а = свири; свири = null; if (window.BL_SVIRI) BL_SVIRI.спри(а); else try { а.pause(); а.currentTime = 0; } catch (e) {} } }
    function сприЗапис() {
      отказ = true; clearInterval(тик); тик = null;
      try { if (зап && зап.state !== 'inactive') зап.stop(); } catch (e) {}
      if (поток) { поток.getTracks().forEach(t => t.stop()); поток = null; }
      ов.classList.remove('bg-zapis');
    }
    function отмяна(з, беше, текст) {
      clearTimeout(върниТ); отмСлот.innerHTML = '';
      const р = el('p', 'bg-undo', esc(текст) + ' ');
      const б = el('button', 'jr-chip', '↩ Отмени'); б.type = 'button';
      б.addEventListener('click', () => {
        const всички = зв(); if (беше) всички[з] = беше; else delete всички[з];
        if (save(ЗВ, всички)) { знаци(); кажи('Върнах го както беше.'); }
        clearTimeout(върниТ); отмСлот.innerHTML = ''; рисувайПанел();
      });
      р.appendChild(б); отмСлот.appendChild(р);
      // 32 · ПР38б 8.13 aria (bl-ekrani, 23.12): редът се вмъкваше с role=status И текста наведнъж — четецът го пропуска
      //   (pr38b_js_aria_steps.js, ПРЕДИ: „вмъкнат“). Сега думите отиват в BL_FX.say (жив регион, сложен предварително), като
      //   отмени() в v32c-vecher.js; без say — пак role=status. ПЪТ НАЗАД: върни „.setAttribute('role', 'status')“ на реда
      //   (scratchpad v32_backup/impl/games2.js.pr38b.bak).
      if (window.BL_FX && BL_FX.say) BL_FX.say(текст); else р.setAttribute('role', 'status');
      върниТ = setTimeout(() => { отмСлот.innerHTML = ''; }, 10000);
    }
    function рисувайПанел(з) {
      if (з) избран = з;
      вътре.innerHTML = '';
      if (!избран) { вътре.appendChild(el('p', 'bg-zap-t', 'Докосни животинка — и кажи звука ѝ с твоя глас.')); return; }
      const и = зв()[избран];
      вътре.appendChild(el('p', 'bg-zap-t', 'Как казваш „' + esc(избран) + '“? <small>Звук и дума заедно: „' + esc(ДУМА_ЗВ[избран] || избран) + '“</small>'));
      вътре.appendChild(редКой(кой, к => { кой = к; }, 'Кой казва:'));
      const зб = el('button', 'jr-btn bg-zap-rec', пем('🎤') + (и && и.a ? ' Запиши наново · 3 сек' : ' Запиши · 3 сек')); зб.type = 'button';
      зб.addEventListener('click', () => запиши(избран));
      вътре.appendChild(зб);
      if (и && и.a) {
        const тр = el('button', 'jr-chip bg-zap-del', пем('🗑️') + ' Махни записа'); тр.type = 'button';
        тр.setAttribute('aria-label', 'Махни записа за „' + избран + '“');
        тр.addEventListener('click', () => {
          const всички = зв(); const беше = всички[избран]; if (!беше) return;
          delete всички[избран]; if (!save(ЗВ, всички)) return;
          знаци(); рисувайПанел(); отмяна(избран, беше, 'Махнах записа.');
        });
        вътре.appendChild(тр);
      }
    }
    async function запиши(з) {
      if (зап || поток || взима) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) { кажи('Този телефон не позволява запис оттук.'); return; }
      сприЗвук(); отказ = false; взима = true;
      кажи('Чакам позволение за микрофона…');
      try { поток = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { поток = null; взима = false; кажи('Микрофонът не е позволен. Ако размислиш — от настройките на браузъра.'); return; }
      взима = false;
      if (!ов.isConnected || отказ) { сприЗапис(); return; }
      const части = [], от = Date.now();
      try { зап = new MediaRecorder(поток, { audioBitsPerSecond: 32000 }); } catch (e) { зап = new MediaRecorder(поток); }
      зап.ondataavailable = e => { if (e.data && e.data.size) части.push(e.data); };
      зап.onstop = () => {
        clearInterval(тик); тик = null;
        if (поток) { поток.getTracks().forEach(t => t.stop()); поток = null; }
        const тип = (зап && зап.mimeType) || 'audio/webm'; зап = null;
        ов.classList.remove('bg-zapis');
        if (отказ || !ов.isConnected) { отказ = false; return; }
        if (Date.now() - от < 700 || !части.length) { кажи('Прекалено кратко — пробвай пак.'); return; }
        const рд = new FileReader();
        рд.onload = () => {
          const всички = зв(); const беше = всички[з] || null;
          всички[з] = { a: рд.result, кой, ts: Date.now() };
          if (!save(ЗВ, всички)) { кажи('Паметта на телефона е пълна — не можах да го запазя.'); return; }
          знаци(); рисувайПанел(); fx().buzz(10);
          кажи('„' + з + '“ вече е с ' + гласНа(кой) + '.');
          отмяна(з, беше, беше ? 'Смених записа.' : 'Записах го.');
        };
        рд.readAsDataURL(new Blob(части, { type: тип }));
      };
      зап.start();
      ов.classList.add('bg-zapis');
      let ост = 3; кажи('Говори сега… ' + ост);
      тик = setInterval(() => {
        ост--;
        if (ост > 0) кажи('Говори сега… ' + ост);
        else { clearInterval(тик); тик = null; try { if (зап && зап.state !== 'inactive') зап.stop(); } catch (e) {} }
      }, 1000);
    }
    function вРежим(да) {
      режим = да; мой.classList.toggle('on', да); мой.setAttribute('aria-pressed', да ? 'true' : 'false');
      панел.hidden = !да; ов.classList.toggle('bg-rejim', да);
      if (да) рисувайПанел(); else { сприЗапис(); избран = null; кажи('Пипни животинка'); }
    }
    мой.addEventListener('click', () => { вРежим(!режим); fx().buzz(6); });
    ов.querySelectorAll('.bg-sbtn').forEach(б => {
      б.addEventListener('contextmenu', e => e.preventDefault());
      б.addEventListener('pointerdown', () => {
        clearTimeout(задТ); хванат = false;
        задТ = setTimeout(() => { хванат = true; вРежим(true); рисувайПанел(б.dataset.z); кажи('„' + б.dataset.z + '“ — натисни „Запиши“.'); fx().buzz(12); }, 600);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => б.addEventListener(t, () => clearTimeout(задТ)));
    });
    // захват на слоя: минава ПРЕДИ слушателя на плочката (той вика BL_ZVUK)
    ов.addEventListener('click', e => {
      const б = e.target.closest ? e.target.closest('.bg-sbtn') : null; if (!б) return;
      const з = б.dataset.z;
      if (хванат) { хванат = false; e.stopPropagation(); return; }          // кликът след задържането
      if (режим) { e.stopPropagation(); рисувайПанел(з); кажи('„' + з + '“ — натисни „Запиши“.'); return; }
      const и = зв()[з];
      if (!и || !и.a) return;                                              // няма запис → както досега
      e.stopPropagation();
      кажи(з + '!');
      б.classList.remove('pop'); void б.offsetWidth; б.classList.add('pop'); clearTimeout(б._поп); б._поп = setTimeout(() => б.classList.remove('pop'), 620);
      сприЗвук(); свири = new Audio(и.a); if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(свири, б);
      {   // 23.12: спира при скрит таб (без само връщане); BL_SVIRI зарежда след games2.js → вика се тук, при клика
        // 23.12 (ББ ЛЕНД): мамината дума е ~1 s — начало 60 ms само против пукане (700 ms изяждаше половината). ПЪТ НАЗАД: махни „рампа: 60,“.
        const а = свири, св = window.BL_SVIRI;
        if (св) св.пусни(а, { рампа: 60, наСпиране: () => { if (свири === а) сприЗвук(); } }).catch(() => { if (свири === а) свири = null; });
        else а.play().catch(() => {});
      }
      fx().buzz(8);
    }, true);
    ов._спри = () => { clearTimeout(задТ); clearTimeout(върниТ); сприЗапис(); сприЗвук(); };
    складГотов().then(знаци);
  }
  // /3.Н9

  // 32 · 18т (т.14): името на първото дете, щом е навършило 24 м. (Math.floor — devMonths е дробно); иначе ''
  function голямоДете() {
    const м = месеци();
    if (м == null || !isFinite(м) || Math.floor(м) < 24) return '';
    try {   // 18т преглед: вкъщи има и бебе под 2 г. → приспивната е и за него, текстът остава „бебето“ (второто — по .months)
      const б2 = window.BL_BABY2 && BL_BABY2.has && BL_BABY2.has() && BL_BABY2.get ? (BL_BABY2.get() || {}) : null;
      const а2 = б2 && б2.birth && window.BL_AGE ? BL_AGE(б2.birth) : null;
      if (а2 && isFinite(а2.months) && Math.floor(а2.months) < 24) return '';
    } catch (e) {}
    return String((load('bl_baby', {}) || {}).name || '').trim() || 'детето';
  }
  function записвачка(име, наИзход, н) {   // 32 · 3.Н10: н = { запиши, наново, бележка } — по желание (баба)
    н = н || {};
    const кутия = el('div', 'lr-box');
    let рекордер = null, парчета = [], тече = false, тик = null, сек = 0;
    const бутон = el('button', 'jr-chip', '🎤 Запиши моя глас'); бутон.type = 'button';
    const бел = el('span', 'lr-note', '');
    // 32 · 3.Н8: кой пее. Гатанката (🧩) е гласът на детето → без чипове; н.кой = знаем предварително.
    const знаемКой = н.кой || (/^🧩/.test(име) ? 'детето' : '');
    let кой = знаемКой || койЗа(име), отмСп = null;
    if (!знаемКой) кутия.appendChild(редКой(кой, к => { кой = к; if (имаЗапис(име)) запомниКой(име, к); рисувай(); }));
    const пусниТекст = () => кой === 'мама' ? '▶️ Пусни моя глас' : '▶️ Пусни ' + гласНа(кой);
    кутия.appendChild(бутон); кутия.appendChild(бел);

    function рисувай() {
      const има = имаЗапис(име);
      кутия.querySelectorAll('.lr-extra').forEach(x => x.remove());
      if (има && !тече) {
        const пусни = el('button', 'jr-chip lr-extra', пусниТекст()); пусни.type = 'button';
        // 🚨 22.07 (армия): „⏹️ Спри“ НЕ спираше. Първият слушател оставаше
        //   закачен завинаги, а „спри“ се добавяше ВТОРИ — при второто
        //   докосване се изпълняваха и двата: първо тръгваше НОВО аудио, после
        //   се паузираше старото. Надписът се връщаше на „▶️ Пусни“, а гласът
        //   свиреше на loop — и продължаваше след напускане на стаята.
        //   Един слушател, една референция, истинско спиране.
        let текущо = null;
        // 32 · 3.Н7 (22.12): a.loop = true въртеше гласа цяла нощ. Сега спира след 10/20/30 мин,
        //   последната минута утихва (на iPhone силата не се сменя от страница — там просто спира навреме).
        //   ПЪТ НАЗАД: махни „часовникГлас“, „таймер“ и проверката в setInterval.
        let часовникГлас = null, минути = 20;
        const таймер = el('button', 'jr-chip lr-extra lr-timer', ''); таймер.type = 'button';
        const надписТаймер = () => { таймер.textContent = '⏲️ спира след ' + минути + ' мин'; };
        надписТаймер();
        таймер.addEventListener('click', () => { минути = минути === 10 ? 20 : минути === 20 ? 30 : 10; надписТаймер(); if (текущо) пускайЧасовник(текущо); });
        // 23.12 строгият звук (window.BL_SVIRI, v32c-zvuk.js — зарежда след games2.js, затова се вика при клика):
        //   тихо начало 700 ms · „спри“ веднага · таймерът се пази и при заключен екран (timeupdate) · стаята
        //   затворена (MamaHelper.close само крие #roomOverlay) → спира · контролите на заключения екран се махат при спиране.
        const сила = (a, v) => { if (window.BL_SVIRI) BL_SVIRI.сила(a, v); else try { a.volume = Math.max(0, Math.min(1, v)); } catch (e) {} };
        let стражи = null;
        function пускайЧасовник(a) {
          if (часовникГлас) clearInterval(часовникГлас);
          const край = Date.now() + минути * 60000;
          сила(a, 1);
          if (window.BL_SVIRI) { BL_SVIRI.до(a, край, () => { if (текущо === a) сприВсичко(); }); return; }   // таймерът и утихването са в BL_SVIRI — един часовник, който новата карта може да поеме
          часовникГлас = setInterval(() => {
            const остава = край - Date.now();
            if (остава <= 0) { сприВсичко(); return; }
            if (остава < 60000) сила(a, остава / 60000);
          }, 1000);
        }
        const сприВсичко = () => {
          if (часовникГлас) { clearInterval(часовникГлас); часовникГлас = null; }
          if (стражи) { стражи.forEach(н => н.disconnect()); стражи = null; }
          if (текущо) {
            const а = текущо; текущо = null;
            if (window.BL_SVIRI) BL_SVIRI.спри(а); else try { а.pause(); а.currentTime = 0; } catch (e) {}
            try { а.volume = 1; } catch (e) {}
          }
          пусни.textContent = пусниТекст();
        };
        пусни.addEventListener('click', () => {
          if (текущо) { сприВсичко(); return; }        // второ докосване = стоп
          const a = new Audio(записите()[име]);
          текущо = a;
          const заСън = !/^🧩|^👵/u.test(име);   // 23.12 звук строго: гатанка (🧩) и игра на баба (👵) са кратки — без кръг, спират при скрит таб
          a.loop = заСън;                          // приспивната се върти, докато бебето заспи — но до таймера (3.Н7)
          // 10.4.4: заключеният екран — Media Session (контроли пауза/пусни/спри) поставя BL_SVIRI; „в кръг“ с таймер
          //   (заСън) е единственото, което продължава при заключен екран, и то до таймера.
          const св = window.BL_SVIRI;
          if (св) св.пусни(a, {
            заСън, ключ: 'песен:' + име, котва: пусни, име: име.replace(/[\s\p{Extended_Pictographic}\uFE0F]+$/u, '') || име,
            медия: { title: кой === 'детето' ? име : кой === 'друг' ? 'Приспивна' : 'Приспивна с гласа на ' + кой, artist: 'Помощникът на мама', album: име },   // 32 · 3.Н8
            наСпиране: () => { if (текущо === a) сприВсичко(); }
          }).catch(() => { if (текущо === a) сприВсичко(); });
          else a.play().catch(() => {});
          if (заСън) пускайЧасовник(a); else if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(a, пусни);   // общият пазач на кратките (extras.js)
          // спиране с второ докосване — през единствения слушател отгоре
          пусни.textContent = '⏹️ Спри';
          a.addEventListener('ended', сприВсичко);      // ако loop-ът бъде махнат отвън
          // и ако мама излезе от стаята, гласът не остава да свири в празното: картата махната ИЛИ стаята скрита
          //   23.12 (ББ ЛЕНД): песничката в кръг е звук за сън → продължава в друга стая; лентата „🌙 Свири“ (BL_SVIRI.вън) я показва.
          if (заСън && св && св.вън && св.вън()) return;
          const ов = document.getElementById('roomOverlay');
          const н1 = new MutationObserver(() => { if (!document.body.contains(пусни)) сприВсичко(); });
          н1.observe(document.body, { childList: true, subtree: true });
          стражи = [н1];
          if (ов) {
            const н2 = new MutationObserver(() => { if (ов.hidden && ов.contains(пусни)) сприВсичко(); });
            н2.observe(ов, { attributes: true, attributeFilter: ['hidden'] });
            стражи.push(н2);
          }
        });
        // 🔴 25.08 (обход „Игри и Лаборатория"): ЕДНО докосване триеше гласа на
        //    мама — записан веднъж, докато е имала сили да пее — без въпрос и
        //    без връщане. Бутонът беше и невидим за четеца (само `title`, без
        //    име). Това е единственият запис в приложението, който НЕ може да
        //    се възстанови от нищо. Правило 3 на къщата: пътят назад ПРЕДИ
        //    действието. Две стъпки, както „⏹️ Спри опита" и „✕" в лаб.
        //    ПЪТ НАЗАД: махни `сигурна`/`часовник` и остави само тялото на else.
        const трий = el('button', 'jr-chip lr-extra', '🗑️'); трий.type = 'button';
        трий.title = 'Изтрий записа';
        трий.setAttribute('aria-label', 'Изтрий записа с моя глас за „' + име + '“');
        трий.style.minWidth = '44px'; трий.style.minHeight = '44px';
        let сигурна = false, часовник = null;
        трий.addEventListener('click', () => {
          if (!сигурна) {
            сигурна = true;
            трий.textContent = '🗑️ Да изтрия ли гласа ти?';
            трий.classList.add('on');
            трий.setAttribute('aria-label', 'Натисни пак, за да изтриеш записа с гласа си');
            бел.textContent = 'Записът си отива завинаги — няма как да го върна. Натисни пак, ако си сигурна.';
            fx().buzz(8);
            clearTimeout(часовник);
            часовник = setTimeout(() => {
              сигурна = false; трий.textContent = '🗑️'; трий.classList.remove('on');
              трий.setAttribute('aria-label', 'Изтрий записа с моя глас за „' + име + '“');
              бел.textContent = 'Записът е тук, на телефона ти. Никъде другаде.';
            }, 6000);
            return;
          }
          clearTimeout(часовник);
          const з = записите(); delete з[име]; save(ЗАПИСИ, з); запомниКой(име, 'мама'); fx().buzz(6); рисувай();
          if (наИзход) наИзход();          // чипът на песничката губи своето 🎤
        });
        {   // преглед 23.12: песента свири (мама се върна в стаята) → картата я поема: ⏹, истинските минути, лентата се крие
          const жив = window.BL_SVIRI && BL_SVIRI.сън ? BL_SVIRI.сън('песен:' + име) : null;
          if (жив) {
            текущо = жив.a; пусни.textContent = '⏹️ Спри';
            if (жив.до) { минути = Math.max(1, Math.round((жив.до - Date.now()) / 60000)); надписТаймер(); }
            BL_SVIRI.котва(жив.a, пусни, () => { if (текущо === жив.a) { текущо = null; пусни.textContent = пусниТекст(); } });
          }
        }
        кутия.appendChild(пусни); if (!/^🧩|^👵/u.test(име)) кутия.appendChild(таймер); кутия.appendChild(трий);   // 23.12: бутонът 10/20/30 мин. най-сетне е на екрана (беше създаден, но не закачен)
        бел.textContent = 'Записът е тук, на телефона ти. Никъде другаде.';
      } else if (!тече) {
        // 32 · 18т (т.14): от 24 м. (първото дете, Math.floor(devMonths)) не е „бебето“ — казваме името му
        const голямо = голямоДете();
        бел.textContent = н.бележка || (голямо
          ? 'Изпей я веднъж — после ' + голямо + ' може да я слуша пак, и когато не сте заедно.'
          : 'Изпей я веднъж — после бебето може да те чуе и когато не си до него.');
      }
      // 32 · 18т (т.4): надписът следва „Кой пее“ — „Запиши гласа на баба/тати/дядо“, „друг“ → просто „Запиши“
      const запишиТекст = кой === 'мама' ? '🎤 Запиши моя глас' : кой === 'друг' ? '🎤 Запиши' : '🎤 Запиши ' + гласНа(кой);
      бутон.textContent = тече ? '⏹️ Спри (' + сек + 'с)' : (има ? (н.наново || '🎤 Запиши наново') : (н.запиши || запишиТекст));
    }

    бутон.addEventListener('click', async () => {
      if (тече) { спри(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        бел.textContent = 'Този телефон не позволява запис оттук. Текстът е горе — изпей я от него. 💜';
        return;
      }
      let поток;
      try { поток = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { бел.textContent = 'Микрофонът не е позволен. Ако размислиш — от настройките на браузъра.'; return; }
      парчета = []; сек = 0; тече = true;
      рекордер = new MediaRecorder(поток);
      рекордер.ondataavailable = e => { if (e.data && e.data.size) парчета.push(e.data); };
      рекордер.onstop = () => {
        поток.getTracks().forEach(t => t.stop());
        const блоб = new Blob(парчета, { type: рекордер.mimeType || 'audio/webm' });
        // 🚨 базата е localStorage — дълъг запис я пука. 2 минути стигат
        //    за приспивна и се събират спокойно.
        if (блоб.size > 3.5 * 1024 * 1024) {
          тече = false; бел.textContent = 'Записът стана твърде дълъг за телефона. Пробвай пак — до две минути.'; рисувай(); return;
        }
        const чт = new FileReader();
        чт.onload = () => {
          const з = записите(); const беше = з[име], бешеКой = койЗа(име); з[име] = чт.result;
          try { save(ЗАПИСИ, з); } catch (e) {}
          запомниКой(име, кой);   // 32 · 3.Н8
          тече = false; рисувай(); fx().cheer(кой === 'мама' ? 'Гласът ти е запазен. 💜' : 'Запазих ' + гласНа(кой) + '. 💜'); if (наИзход) наИзход();
          // 32 · 3.Н8 · общото правило: нов запис → „Отмени“ 10 секунди (връща стария глас или маха новия).
          //   Класът е lr-undo (не lr-extra) — рисувай() не бива да го маха при смяна на чип.
          if (отмСп) отмСп.remove();
          const у = el('span', 'lr-undo', беше ? 'Смених записа. ' : 'Записах го. ');
          const уб = el('button', 'jr-chip', '↩ Отмени'); уб.type = 'button';
          уб.addEventListener('click', () => {
            const з2 = записите(); if (беше) з2[име] = беше; else delete з2[име];
            save(ЗАПИСИ, з2); запомниКой(име, беше ? бешеКой : 'мама'); кой = знаемКой || койЗа(име);
            у.remove(); отмСп = null;
            const ред = кутия.querySelector('.lr-koy');
            if (ред) { const нов = редКой(кой, к => { кой = к; if (имаЗапис(име)) запомниКой(име, к); рисувай(); }); ред.replaceWith(нов); }
            рисувай(); if (наИзход) наИзход();
          });
          у.appendChild(уб); кутия.appendChild(у); отмСп = у;
          // 32 · ПР38б 8.13 aria: като :206 (cheer горе също вика say — двете в 150 ms стават ЕДНО обявяване, fx.js say)
          if (window.BL_FX && BL_FX.say) BL_FX.say(беше ? 'Смених записа.' : 'Записах го.'); else у.setAttribute('role', 'status');
          setTimeout(() => { у.remove(); if (отмСп === у) отмСп = null; }, 10000);
        };
        чт.readAsDataURL(блоб);
      };
      рекордер.start();
      тик = setInterval(() => { сек++; рисувай(); if (сек >= 120) спри(); }, 1000);
      // 🎤 22.07 (армия): ако мама излезе от стаята по време на запис,
      //   микрофонът оставаше отворен до 2 минути (лампичката свети, а тя
      //   мисли, че е спряла). Напускането спира записа веднага.
      new MutationObserver((_, наб) => {
        if (!document.body.contains(кутия)) { спри(); наб.disconnect(); }
      }).observe(document.body, { childList: true, subtree: true });
      рисувай();
    });
    function спри() {
      if (тик) { clearInterval(тик); тик = null; }
      try { if (рекордер && рекордер.state !== 'inactive') рекордер.stop(); } catch (e) {}
    }
    рисувай();
    return кутия;
  }

  // ═══════════ 🎵 32 · гл.3 ПОДРЕДБА 2 (23.12) · ЕДНА КАРТА „ПЕСНИЧКИ 🎵“ ═══════════
  // Бяха две карти: „Приспивни песнички“ (extras2.js, 3 песни само с текст) и „Още песнички“ (тук, 7 със запис).
  // Сега е една: 10 песни, всяка със запис, „Вашата песен“ отгоре. Трите от extras2.js — СЪЩИТЕ имена и текстове
  // (копие от extras2.js SONGS), защото името е ключът на записа (bl_lull_rec) и на „вашата песен“ (bl_lullaby_fav).
  // ПЪТ НАЗАД: games2.js.3.Подредба2.bak (scratchpad/v32_backup/impl).
  const ПРИСПИВНИ = {
    // 32 · 18т (23.12): „Зайченцето бяло“ е заглавие и начало на стихотворение на Леда Милева → свое име и
    //   изцяло нов текст (писан тук, всичките 8 реда). Старите записи/любима/кой пее се местят под новото име (ПРЕИМЕНУВАНИ).
    'Зайче на полянка 🐰': 'Зайчето ни сиво\nцял ден скача живо,\nтича по тревата\nи брои цветята.\n\nСлънчо се прибира,\nзайчо си намира\nтоплата дупчица —\nлека нощ, звездица. 🌙',
    'Пляс-пляс ръчички 👏': 'Пляс, пляс, пляс ръчички,\nпляс, пляс, пляс!\nМама пее песничка\nтихичко на глас.\n\nТроп, троп, троп краченца,\nтроп, троп, троп!\nРасне ми юначе —\nхоп, хоп, хоп! 💛',
    'Люлка люлчица 🌙': 'Люлка, люлчица,\nспинкай, детчица.\nМама е до теб,\nсънчо иде с лек напев.\n\nЗвездичките греят,\nприказки живеят.\nСпинкай, мило, спинкай ти —\nмама тук ще бди. 💜'
  };
  const ВСИЧКИ_ПЕСНИ = Object.assign({}, ПРИСПИВНИ, ОЩЕ_ПЕСНИ);
  const ЛЮБИМА = 'bl_lullaby_fav';
  // dev.js lullabyPlus записваше текста на чипа — при песен със запис и „ 🎤“, а после v32c-vecher.js
  //   търсеше записи[люб] и не го намираше. Тук пазим чистото име; старите стойности се чистят веднъж.
  const безМикрофон = s => String(s == null ? '' : s).replace(/\s*🎤\s*$/u, '').trim();
  const безЕмоджи = s => String(s).replace(/[\s\p{Extended_Pictographic}\uFE0F\u200D]+$/u, '').trim();
  function редЛюбима(c, ред) {
    // Същото като dev.js lullabyPlus (20.12), но отгоре и с чистото име. dev.js вижда .lul-fav и не слага втори.
    const кутия = el('div', 'lul-fav');
    let последна = '';
    const тихо = тихоГ;
    { const ст = load(ЛЮБИМА, ''); if (typeof ст === 'string' && ст && безМикрофон(ст) !== ст) save(ЛЮБИМА, безМикрофон(ст)); }
    ред.addEventListener('click', e => {
      const ch = e.target.closest('.jr-chip[data-song]');
      if (!ch) return;
      последна = ch.dataset.song; if (!load(ЛЮБИМА, '')) рисувай();
    });
    function рисувай(отмени) {
      const люб = безМикрофон(load(ЛЮБИМА, ''));
      const има = люб && Object.prototype.hasOwnProperty.call(ВСИЧКИ_ПЕСНИ, люб);
      кутия.innerHTML = люб
        ? '<p class="dv-flabel">💜 Вашата песен: ' + (има ? '<button class="jr-chip lul-go" type="button">' + esc(люб) + '</button>' : '<strong>' + esc(люб) + '</strong>') +
          ' <button class="jr-chip lul-x" type="button">смени</button></p>'
        : '<p class="dv-flabel">Докосни песничка — ще видиш текста и бутона за запис. Любимата отбележи с 💜.</p>';   // 32 · 18т (т.5)
      const х = кутия.querySelector('.lul-x');
      if (х) х.addEventListener('click', () => { save(ЛЮБИМА, ''); fx().buzz(6); рисувай(люб); });
      const го = кутия.querySelector('.lul-go');
      if (го) го.addEventListener('click', () => {
        const ch = [...ред.querySelectorAll('.jr-chip[data-song]')].find(b => b.dataset.song === люб);
        if (!ch) return;
        ch.click();
        const т = c.querySelector('.lul-out .lul-text');
        if (т && т.scrollIntoView) т.scrollIntoView({ block: 'nearest', behavior: тихо() ? 'auto' : 'smooth' });
      });
      if (!люб && последна) {
        const b = el('button', 'jr-chip', '💜 „' + esc(безЕмоджи(последна)) + '“ е нашата песен'); b.type = 'button';
        const име = последна;
        b.addEventListener('click', () => { save(ЛЮБИМА, име); fx().buzz(10); рисувай(); });
        кутия.appendChild(b);
      }
      // общото правило: промяна → „↩ Отмени“ 10 секунди (връща предишната любима)
      if (отмени) {
        const у = el('span', 'lr-undo', 'Махнах я. ');
        const уб = el('button', 'jr-chip', '↩ Отмени'); уб.type = 'button';
        уб.addEventListener('click', () => { save(ЛЮБИМА, отмени); рисувай(); });
        у.appendChild(уб); кутия.appendChild(у);
        // 32 · ПР38б 8.13 aria: като :206
        if (window.BL_FX && BL_FX.say) BL_FX.say('Махнах я.'); else у.setAttribute('role', 'status');
        setTimeout(() => { if (у.isConnected) у.remove(); }, 10000);
      }
    }
    рисувай();
    return кутия;
  }
  function картаПесни() {
    const c = card('Песнички 🎵 <span class="jr-sub">текстът е тук · всяка можеш да запишеш с твоя глас</span>');
    const ред = el('div', 'jr-quick');
    const изход = el('div', 'lul-out');
    const записи = записите();                                  // един прочит за всички чипове (аудиото е тежко)
    Object.keys(ВСИЧКИ_ПЕСНИ).forEach(име => {
      const b = el('button', 'jr-chip', esc(име) + (записи[име] ? ' 🎤' : '')); b.type = 'button';
      b.dataset.song = име;                                     // чистото име (без „ 🎤“) — за „Вашата песен“
      b.addEventListener('click', () => {
        // 32 · 3.С1 (22.12): машинният глас го няма от 25.11 — нищо не се чете на глас.
        ред.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        изход.innerHTML = '';
        изход.appendChild(el('div', 'lul-text pop',
          ВСИЧКИ_ПЕСНИ[име].split('\n').map(l => l ? '<p>' + esc(l) + '</p>' : '<br>').join('')));
        изход.appendChild(записвачка(име, () => {
          b.textContent = име + (имаЗапис(име) ? ' 🎤' : '');
          delete b.dataset.plW;   // pl-plyush.js обвий() обвива веднъж (data-pl-w) — без това новият текст остава с голи емоджита
        }));
        // 32 · UX2г P3 (bl-ekrani, 23.12): текстът и „Запиши моя глас“ падаха под 10-те чипа (0,5–1 екран надолу, мама не ги виждаше)
        //   → превъртам текста горе в стаята, 12 px под лентата. В rAF — след подредбата и след „nearest“ на „Вашата песен“
        //   (редЛюбима), за да не се бият двете превъртания. Намалено движение → без плавност. Целта е изход (.lul-out), не
        //   .lul-text.pop: jrIn го държи с translateY(18px) в началото и плавното превъртане свършваше 18 px под лентата.
        //   ПЪТ НАЗАД: махни следващите два реда.
        изход.style.scrollMarginTop = '12px';
        requestAnimationFrame(() => { if (изход.isConnected && изход.scrollIntoView) изход.scrollIntoView({ block: 'start', behavior: тихоГ() ? 'auto' : 'smooth' }); });
      });
      ред.appendChild(b);
    });
    // 32 · 18т (т.5): мелодия няма (пише го само в коментара горе, ред „НЕ са народни“) — казваме го на мама
    c.appendChild(el('p', 'jr-hint', 'Песничките са кратки и нямат своя мелодия — пей ги на която ти е под ръка.'));
    c.appendChild(редЛюбима(c, ред));                           // „Вашата песен“ — отгоре, над чиповете
    c.appendChild(ред); c.appendChild(изход);
    return c;
  }

  // ═══════════ 👶 12.5.5 ИГРИТЕ ЗА БЕБЕТО ═══════════
  // 🚨 Правило, което не се нарушава: под ~18 месеца екранът не учи нищо.
  //    Затова тези три са КРАТКИ, без точки, без нива, без „още едно“ —
  //    и картата го казва честно на мама, вместо да я примамва.
  const ЧБ = [['🎯', 'Кръгове'], ['🏁', 'Шахмат'], ['🌀', 'Спирала'], ['➕', 'Кръст'], ['👀', 'Лице']];
  function чбКартинка(i) {
    // Новороденото вижда контраст, не цвят. Затова е черно-бяло и едро.
    const св = ['#fff', '#000'];
    if (i === 0) return `<rect width="100" height="100" fill="#fff"/>` +
      [40, 32, 24, 16, 8].map((r, k) => `<circle cx="50" cy="50" r="${r}" fill="${св[k % 2]}"/>`).join('');
    if (i === 1) { let s = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) s += `<rect x="${x * 20}" y="${y * 20}" width="20" height="20" fill="${св[(x + y) % 2]}"/>`; return s; }
    if (i === 2) {
      let d = 'M50,50 ';
      for (let t = 0; t < 40; t++) { const a = t * 0.45, r = t * 1.15; d += `L${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)} `; }
      return `<rect width="100" height="100" fill="#fff"/><path d="${d}" stroke="#000" stroke-width="4.5" fill="none"/>`;
    }
    if (i === 3) return `<rect width="100" height="100" fill="#fff"/><rect x="42" y="8" width="16" height="84" fill="#000"/><rect x="8" y="42" width="84" height="16" fill="#000"/>`;
    return `<rect width="100" height="100" fill="#fff"/>
      <circle cx="50" cy="50" r="40" fill="none" stroke="#000" stroke-width="5"/>
      <circle cx="36" cy="42" r="7" fill="#000"/><circle cx="64" cy="42" r="7" fill="#000"/>
      <path d="M34,64 Q50,76 66,64" stroke="#000" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  function картаБебе() {
    // 🔴 г13/57: подзаглавието твърдеше „не са екранно време“ за три неща, които
    //   СА екран, а прагът беше „година и половина“ срещу „до 2 години“ в базата
    //   (kb.js, rz-ekran) и в чата. Без отричането и с единия праг.
    const c = card('Три неща за бебето 👶 <span class="jr-sub">по минутка, с теб</span>');
    c.appendChild(el('p', 'cs-note',
      'До 2 години екранът не учи бебето на нищо — мозъкът му не прехвърля наученото оттам в истинския свят. ' +
      'Затова тук няма точки и няма „още едно ниво“. Три кратки неща, за когато ти трябват. 💜'));

    const ред = el('div', 'jr-quick');
    // 1) черно-бели картинки
    const к1 = el('button', 'jr-chip', '⬛ Черно-бели картинки'); к1.type = 'button';
    к1.addEventListener('click', () => {
      const ов = el('div', 'bg-overlay');
      let i = 0;
      const рисувай = () => {
        ов.innerHTML = `<svg viewBox="0 0 100 100" class="bg-svg">${чбКартинка(i)}</svg>
          <div class="bg-bar"><button class="jr-chip" data-a="p" type="button" aria-label="Предишната картинка">‹</button>
          <span aria-live="polite">${ЧБ[i][1]} · ${i + 1}/${ЧБ.length}</span>
          <button class="jr-chip" data-a="n" type="button" aria-label="Следващата картинка">›</button>
          <button class="jr-chip" data-a="x" type="button" aria-label="Затвори картинките">✕</button></div>`;
        ов.querySelector('.bg-bar').appendChild(sosБутон(ов));
        ов.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
          const a = b.dataset.a;
          if (a === 'x') { махниСлой(ов); return; }
          i = (i + (a === 'n' ? 1 : ЧБ.length - 1)) % ЧБ.length; рисувай();
        }));
      };
      рисувай(); покажиСлой(ов);
    });
    // 2) звуци
    const к2 = el('button', 'jr-chip', '🔔 Звуци'); к2.type = 'button';
    к2.addEventListener('click', () => {
      const ов = el('div', 'bg-overlay bg-sounds');
      const З = [['🐄', 'Мууу'], ['🐕', 'Бау-бау'], ['🐈', 'Мяу'], ['🐓', 'Кукуригу'],
                 ['🐑', 'Бее'], ['🐸', 'Ква-ква'], ['🚗', 'Бррр'], ['🔔', 'Дзън']];
      ов.innerHTML = `<div class="bg-sgrid">${З.map(([e, з]) =>
        `<button class="bg-sbtn" type="button" data-z="${esc(з)}" aria-label="${esc(з)}"><span>${e}</span></button>`).join('')}</div>
        <div class="bg-bar"><span id="bgSay" aria-live="polite">Пипни животинка</span>
        <button class="jr-chip" id="bgX" type="button" aria-label="Затвори звуците">✕</button></div>`;
      ов.querySelector('.bg-bar').appendChild(sosБутон(ов));
      ов.querySelectorAll('.bg-sbtn').forEach(b => b.addEventListener('click', () => {
        const з = b.dataset.z;
        ов.querySelector('#bgSay').textContent = з + '!';
        // 32 · 3.А2: мек отскок + две вълнички (transform/opacity, 600 ms) — докосването е причина за звука
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); clearTimeout(b._поп); b._поп = setTimeout(() => b.classList.remove('pop'), 620);
        // 25.11: звуците на животните остават (по думата на собственика) — единственото говорене в приложението
        if (window.BL_ZVUK) window.BL_ZVUK(з);
        fx().buzz(8);
      }));
      ов.querySelector('#bgX').addEventListener('click', () => махниСлой(ов));
      гласЖивотни(ов);   // 32 · 3.Н9
      покажиСлой(ов);
    });
    // 3) огледало
    const к3 = el('button', 'jr-chip', '🪞 Огледало'); к3.type = 'button';
    к3.addEventListener('click', async () => {
      if (!navigator.mediaDevices) { fx().cheer('Този телефон не дава камерата на приложението.'); return; }
      let поток;
      try { поток = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }); }
      catch (e) { fx().cheer('Камерата не е позволена — от настройките на браузъра, ако размислиш.'); return; }
      const ов = el('div', 'bg-overlay bg-mirror');
      const в = document.createElement('video');
      в.autoplay = true; в.playsInline = true; в.muted = true; в.srcObject = поток;
      ов.appendChild(в);
      const бар = el('div', 'bg-bar', '<span>Бебето се вижда 👋</span>');
      const x = el('button', 'jr-chip', '✕'); x.type = 'button';
      // ♿ 11.08 (клавиатура-четец): това е ЕДИНСТВЕНИЯТ изход от огледалото и
      //    той се казваше само „✕" — камерата остава да свети, ако не се намери.
      x.setAttribute('aria-label', 'Затвори огледалото и спри камерата');
      x.addEventListener('click', () => махниСлой(ов));   // 3.А4: махниСлой спира камерата ПРЕДИ преливането
      бар.appendChild(x); бар.appendChild(sosБутон(ов)); ов.appendChild(бар);
      // 🚨 камерата ТРЯБВА да спре и ако мама просто затвори стаята
      ов._спри = () => поток.getTracks().forEach(t => t.stop());
      покажиСлой(ов);
      // ако мама затвори стаята, без да натисне ✕, лампичката оставаше да
      // свети — камерата умира и когато оверлеят изчезне от екрана
      new MutationObserver((_, наб) => {
        if (!document.body.contains(ов)) { ов._спри(); наб.disconnect(); }
      }).observe(document.body, { childList: true });
    });
    ред.appendChild(к1); ред.appendChild(к2); ред.appendChild(к3);
    c.appendChild(ред);
    c.appendChild(el('p', 'jr-privacy', '🔒 Камерата не записва нищо и не отива никъде — образът стои само на екрана.'));
    return c;
  }

  // ═══════════ 🎈 12.5.1 БАЛОНЧЕТО В ТЕЖКИЯ МОМЕНТ ═══════════
  // Не изскача. ПОКАНВА — малка лента долу, която мама може да махне.
  // И най-много веднъж на ден, за да не стане досадна.
  const ПОКАНА = 'bl_bub_offer';
  function поканиБалонче(защо) {
    if (изключени()) return;
    const днес = new Date().toISOString().slice(0, 10);
    if (load(ПОКАНА, '') === днес) return;
    if (document.getElementById('bubOffer')) return;
    save(ПОКАНА, днес);

    const л = el('div', 'bo-bar'); л.id = 'bubOffer';
    л.innerHTML = `<span class="bo-t">${esc(защо)}</span>
      <button class="jr-chip bo-yes" type="button">🎈 30 секунди</button>
      <button class="bo-no" type="button" aria-label="Не сега">✕</button>`;
    document.body.appendChild(л);
    requestAnimationFrame(() => л.classList.add('on'));
    const махни = () => { л.classList.remove('on'); setTimeout(() => л.remove(), 240); };
    л.querySelector('.bo-no').addEventListener('click', махни);
    л.querySelector('.bo-yes').addEventListener('click', () => {
      махни();
      пуснБалонче();
    });
    setTimeout(() => { if (document.getElementById('bubOffer')) махни(); }, 22000);
  }

  // Балончето е локална функция в extras2.js — не мога да я извикам.
  // Затова намирам НЕГОВИЯ бутон и го натискам. Ако картата не е на
  // екрана, отварям Дневника и чак тогава.
  function пуснБалонче() {
    const намери = () => [...document.querySelectorAll('.jr-card')].find(c =>
      (c.querySelector('.jr-title') || {}).textContent && c.querySelector('.jr-title').textContent.includes('Пукни балончето'));
    // 🔴 25.08 (обход „Игри и Лаборатория"): `к.querySelector('.jr-btn').click()`
    //    беше БЕЗ пазач — липсва ли бутонът, тук гърми TypeError вътре в
    //    слушателя на „🎈 30 секунди" и лентата просто замръзва.
    const натисни = к => { const б = к && к.querySelector('.jr-btn'); if (!б) return false; б.click(); return true; };
    if (натисни(намери())) return;
    if (!window.MamaHelper) return;
    MamaHelper.open('Дневник на мама');
    // 🔴 25.08 (ИЗМЕРЕНО в кода на hero.js): чакахме РОВНО 500 мс. Но hero.js
    //    обвива MamaHelper.open и първо ЛЕТИ до къщичката: 700 мс полет + 420 мс
    //    повдигане ≈ 1120 мс, преди стаята изобщо да почне да се строи. Тоест
    //    щом лентата е на началния екран (а тя стои 22 секунди и преживява
    //    затварянето на стаята), „🎈 30 секунди" беше МЪРТЪВ БУТОН: мама
    //    натиска, стаята се отваря и играта не тръгва. Никой не се оплаква от
    //    игра, която не тръгва — просто я затваря.
    //    Сега не гадаем колко трае анимацията: чакаме картата да се появи.
    //    ПЪТ НАЗАД: върни едно `setTimeout(..., 500)`.
    let опити = 0;
    (function чакай() {
      if (натисни(намери())) return;
      if (++опити > 20) {                       // ~3 секунди — после честна дума
        fx().cheer('Балончето е в „Дневник на мама“, картата „Пукни балончето 🎈“. 💜');
        return;
      }
      setTimeout(чакай, 150);
    })();
  }

  // ═══════════ свързване ═══════════
  // ⚠️ Бях ги сложил в Дневника — а оригиналните приспивни са в „Развитие
  //    и игри“ (extras2.js:338). Мама щеше да има три песни в едната стая
  //    и седем в другата. Всичко за бебето отива при бебешките неща.
  const базаРазвитие = window.ROOM_FEATURES && window.ROOM_FEATURES['Развитие и игри'];
  if (базаРазвитие) window.ROOM_FEATURES['Развитие и игри'] = root => {
    базаРазвитие(root);
    // 22.07 (армия): ключът обещаваше „картите остават скрити“, а те се
    //   показваха най-спокойно — скриваше се само балончето. Сега обещанието
    //   е вярно: при изключени игри остава САМО самият ключ, за да може мама
    //   да ги върне.
    // 32 · 3.П8 (22.12): ключът е за балончето — песните с гласа на мама остават ВИНАГИ.
    // 32 · 3.П6: „Три неща за бебето“ (черно-бели картинки, огледало) — до 18 м.; без рождена дата се показва.
    //   ПЪТ НАЗАД: върни песните под if (!изключени()) и махни проверката за месеци().
    // 32 · гл.3 Подредба 2: една карта „Песнички 🎵“ на мястото на „Приспивни песнички“ (extras2.js); ако я няма — най-отдолу.
    //   Закачането, сгъването и употребата на старите две карти минават към новата (ключ = стая|заглавие, polish.js cardKey).
    //   ПЪТ НАЗАД: върни root.appendChild(картаПесни()).
    ['Приспивни песнички 🎵', 'Още песнички 🎵'].forEach(с => {
      ['bl_pins', 'bl_folds', 'bl_carduse'].forEach(к => {
        const о = load(к, {}), ст = 'Развитие и игри|' + с, нв = 'Развитие и игри|Песнички 🎵';
        if (о[ст] == null) return;
        if (о[нв] == null) о[нв] = о[ст];
        else if (к === 'bl_carduse' && typeof о[нв] === 'number' && typeof о[ст] === 'number') о[нв] += о[ст];
        else if (к === 'bl_pins' && о[ст]) о[нв] = о[ст];
        delete о[ст]; save(к, о);
      });
    });
    const новаП = картаПесни();
    const стараП = [...root.querySelectorAll(':scope > .jr-card')].find(к => { const з = к.querySelector('.jr-title'); return з && /^Приспивни песнички/.test(з.textContent.trim()); });
    if (стараП) стараП.replaceWith(новаП); else root.appendChild(новаП);
    const м = месеци();
    // 32 · 3.Подредба 6: над 18 м. картата слиза сгъната в „🗂️ Отминали етапи“ (dev.js). Без dev.js — старото правило.
    if (!изключени() && (м == null || м <= 18 || window.BL_ОТМИНАЛИ)) root.appendChild(картаБебе());
  };

  // 32 · 3.Подредба 5 (23.12): ключът е настройка (балончето в Дневника и „Три неща“), не игра. Отива в „Инструменти“ →
  //   „⚙️ Настройки и памет“. ПЪТ НАЗАД: върни root.appendChild(картаКлюч()) в „Развитие и игри“ и махни този блок.
  const базаИнстр = window.ROOM_FEATURES && window.ROOM_FEATURES['Инструменти'];
  if (базаИнстр) window.ROOM_FEATURES['Инструменти'] = root => { базаИнстр(root); root.appendChild(картаКлюч()); };
  window.BL_GAMES2 = { покани: поканиБалонче, балонче: пуснБалонче, изключени, ПЕСНИ: ВСИЧКИ_ПЕСНИ, записвачка, КОЙ, лице, кой: койЗа, запомниКой };   // 32 · 3.Н8: + КОЙ, лице, кой, запомниКой · Подредба 2: ПЕСНИ = всички 10
})();
