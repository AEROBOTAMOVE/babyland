// ═══════════════════════════════════════════════════════════
// 🆘 СОС-ЦЕНТЪРЪТ — истинският спешен екран
// Едно докосване на „SOS“ → номерата, които спасяват: 112,
// МОЯТ БЪРЗ НОМЕР (избран от мама, звъни директно), педиатър,
// личен лекар, близък човек, токсикология. Всичко редактируемо.
//
// ☎️ ЗАКОНЪТ НА ТОЗИ ФАЙЛ: тук не влиза номер, който не е сверен с
//    ДВА независими източника, единият от които — официалната страница на
//    самата институция. Правдоподобно изглеждащо число е по-опасно от
//    празно място: майката губи минути, вярвайки, че звъни където трябва.
//    Всеки фиксиран ред долу носи в коментара откъде е сверен и кога.
//    Последна пълна сверка: 25.08.2026 (виж коментарите при FIXED).
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // споделя bl_sos със стаята Здраве (pedName/pedPhone/closeName/closePhone) + добавя нови полета
  const S = () => Object.assign({ pedName: '', pedPhone: '', closeName: '', closePhone: '', gpName: '', gpPhone: '', fastName: '', fastPhone: '', soulName: '', soulPhone: '' }, load('bl_sos', {}));

  const FIXED = [
    { e: '🚨', n: 'Спешен телефон 112', sub: 'пожар · спешна помощ · полиция — безплатно, денонощно', tel: '112', cls: 'sos-112' },
    // 11.08 (обиколка като майка): редът казваше „свери номера“, а самият номер
    // не се виждаше никъде — единственият, който мама не можеше нито да прочете,
    // нито да провери. Другите редове го носят в заглавието; сега и този.
    // 🔴 18.08: подредът казваше на майката „СВЕРИ НОМЕРА при първа възможност“.
    //   Това се чете в мига, в който детето е глътнало химикал — тогава тя не
    //   сверява, тя звъни. И е единственият ред в целия екран, който признава
    //   пред нея, че приложението не е сигурно в собствения си номер.
    //   Номерът НЕ е махнат и НЕ е сменен: нямам как да проверя чужд телефон
    //   оттук и няма да се правя, че мога. Сменена е само задачата с ИЗХОД —
    //   112 работи винаги и пренасочва, тоест тя има какво да натисне веднага.
    //   ПЪТ НАЗАД: върни стария `sub`.
    // ✅ 18.08: собственикът ЗВЪННА и потвърди, че номерът работи. Затова
    //   уговорката пада — редът вече не възлага на майката проверка в най-
    //   лошата ѝ минута. (Историята: първо пишеше „свери номера при първа
    //   възможност", после „ако не се свърже — 112", сега — само делото.)
    // 🚩🚩 25.08.2026 — СВЕРЕНО НА ЖИВО. Тук стоеше „Токсикология „Пирогов“
    //   02 915 4409“ с подред „денонощно“. Проверих: този номер го няма НИТО
    //   на страницата с контакти на pirogov.eu, НИТО на страницата на самата
    //   Клиника по токсикология. Официалният денонощен номер на Националния
    //   токсикологичен информационен център е ДРУГ — 02 9154 233.
    //   ДВА независими източника:
    //     · МОСВ (ведомството по CLP, което ОБЯВЯВА този център) — стр.
    //       „Национален център по токсикология“: „+359 2 9154 233 … Телефонът
    //       е активен 24/7 и обаждането към него е безплатно.“ (и в англ. ѝ версия)
    //     · ECHA — Bulgaria appointed body по чл. 45 CLP: същият номер.
    //   Защо е важно: майка, чието дете е глътнало нещо, набира числото от
    //   екрана. Ако то звъни в кабинет с работно време, тя губи минутите, в
    //   които е трябвало да говори с токсиколог.
    //
    //   ⚖️ ЧЕСТНО ЗА ГОРНИЯ РЕД ✅ 18.08: собственикът е ЗВЪННАЛ на 02 915 4409
    //   и то е вдигнало. Това е ЖИВ тест и той е по-силен от всяко търсене —
    //   затова НЕ го изтривам и не твърдя, че 4409 е мъртъв номер. Твърдя
    //   по-тясно: обаждането е било в някакъв ЧАС, а редът обещава ДЕНОНОЩНО,
    //   и точно това обещание не е проверено. Официално обявеният като 24/7 и
    //   безплатен е 233, не 4409. Затова копчето вече набира 233.
    //   ⚠️ ОСТАВА ЗА СОБСТВЕНИКА: звънни на 02 9154 233 и виж вдига ли —
    //   ако не вдигне, върни 4409 (пази се тук) и махни думата „денонощно“.
    //   ПЪТ НАЗАД: js/sos.js.PREDI_TELEFONI_20260825 (стар номер 02 915 4409)
    { e: '☠️', n: 'Отрови — „Пирогов“ 02 9154 233', sub: 'глътнало лекарство, химикал или растение? звъни ВЕДНАГА, не чакай симптоми · безплатно, денонощно', tel: '029154233', cls: '' },
    // Национална телефонна линия за деца — безплатна, денонощна, подкрепа за
    // деца и родители в тревога (не медицинска спешност — за нея е 112).
    // ✅ 25.08.2026 сверено: в регистъра на КРС 116111 е предоставен на
    //    Държавна агенция за закрила на детето (решение 498 / 15.05.2008);
    //    МВР я обявява като „безплатна, денонощна“; официален сайт 116111.bg.
    { e: '🧸', n: 'Линия за деца 116 111', sub: 'безплатно, денонощно · съвет и подкрепа за родител в тревога', tel: '116111', cls: '' },
    // 🚩🚩🚩 25.08.2026 — НАЙ-ТЕЖКАТА НАМЕРЕНА ГРЕШКА.
    //   Тук стоеше „Помощ при насилие 116 006“ с уговорката, че „европейската
    //   линия работи и в България“. НЕ РАБОТИ. Отворих регистъра на КРС
    //   (Комисия за регулиране на съобщенията) — „Предоставени номера за
    //   хармонизирани услуги със социална значимост — 116XYZ“. В цяла България
    //   са предоставени ТРИ номера от обхват 116 и това е целият списък:
    //     116016 — линия за жертви на насилие срещу жени → Администрация на
    //              Министерския съвет, решение 44 / 30.01.2025
    //     116111 — линия за помощ на деца → ДАЗД, решение 498 / 15.05.2008
    //     116000 — гореща линия за изчезнали деца → фондация „Център Надя“
    //   116 006 НЕ Е СРЕД ТЯХ. Тоест жена, която бяга от бой и натиска това
    //   копче, чува „няма такъв номер“ — най-лошият възможен изход, защото до
    //   секундата преди това е вярвала, че звъни на помощ.
    //   Защо НЕ сложих 116 016 вместо него: предоставен е, но още не е
    //   изграден. Отговор по ЗДОИ на Администрацията на МС: линията 116 016 се
    //   очаква да заработи до юни 2026, а дотогава АМС има договор с фондация
    //   „Асоциация Анимус“ за действащата линия. Не намерих нито едно
    //   съобщение, че 116 016 вече вдига. Непотвърден номер не влиза тук.
    //   Слагам ДЕЙСТВАЩАТА, потвърдена от четири независими източника:
    //     · МВР, ГДНП, стр. „Домашно насилие“: „Национална телефонна линия за
    //       пострадали от домашно насилие: 0800 1 86 76 – безплатна, денонощна“
    //     · Прокуратура на РБ (prb.bg) — същият номер
    //     · Министерски съвет (gov.bg), прессъобщение за подновения договор:
    //       линията работи „денонощно през всички дни в годината“
    //     · самата фондация „Асоциация Анимус“ — операторът на линията
    //   🪤 Цифрите: 0800 18 676 са ДЕВЕТ цифри → tel:'080018676'. Броих ги.
    //   ПЪТ НАЗАД: js/sos.js.PREDI_TELEFONI_20260825
    { e: '🤍', n: 'При насилие вкъщи<br>0800\u00a018\u00a0676', sub: 'безплатно, денонощно · разговор с човек — не е сигнал до полицията', tel: '080018676', cls: '' }   // 20.12 (G0.23): номерът на свой ред (<br>, цял с неразделими интервали), както при „Пирогов“
  ];
  const EDITABLE = [
    ['fast', '⭐', 'Моят бърз номер', 'човекът, на когото звъниш първо'],
    ['ped', '🩺', 'Педиатърът ни', 'лекарят на бебето'],
    ['gp', '👩‍⚕️', 'Личният лекар', 'твоят лекар'],
    ['close', '💜', 'Близък човек', 'партньор, майка, сестра…'],
    // 🤍 номерът за тежките дни — САМА си го избира: психолог, доверен
    // човек, линия за подкрепа. Ние не решаваме вместо нея и не измисляме.
    ['soul', '🤍', 'За душата', 'психолог · доверен човек · линия за подкрепа — ти избираш']
  ];

  // 32 · УЛТРА-53 RD-12 (bl-ekrani, 24.12): изнесено беше само open → garch.js:167 викаше несъществуващ close и „SOS“
  //   оставаше в BL_НАЗАД без нищо на екрана (проба u53_nf_rd1_predi: след ✕ на брояча стек ["SOS"], първото Назад — нищо).
  //   Пази се затварянето на последното рисуване. ПЪТ НАЗАД: махни текущоЗатвори, реда в draw() и close в BL_SOS_CENTER.
  let текущоЗатвори = null;
  // 32 · УЛТРА-53 RD-11 (bl-ekrani, 24.12): Tab обикаляше стаята отдолу (14 от 14). Мек капан като в профила (profile.js:443),
  //   плюс: фокус извън панела → влиза в него. Слуша, само докато номерата са отворени. ПЪТ НАЗАД: махни функцията и реда с наТаб.
  function наТаб(e) {
    const ov = document.getElementById('sosOverlay');
    if (e.key !== 'Tab' || !ov || ov.hidden) return;
    const ф = [...ov.querySelectorAll('button, a[href], input, textarea')].filter(x => !x.hidden && !x.disabled && x.getClientRects().length);
    if (!ф.length) return;
    const първи = ф[0], последен = ф[ф.length - 1], а = document.activeElement;
    if (!ov.contains(а)) { e.preventDefault(); (e.shiftKey ? последен : първи).focus(); }
    else if (e.shiftKey && а === първи) { e.preventDefault(); последен.focus(); }
    else if (!e.shiftKey && а === последен) { e.preventDefault(); първи.focus(); }
  }
  document.addEventListener('keydown', наТаб);

  function open() {
    let ov = document.getElementById('sosOverlay');
    if (!ov) { ov = el('div', 'sos-ov'); ov.id = 'sosOverlay'; document.body.appendChild(ov); }
    const s = S();
    let editMode = false;

    function draw() {
      let html = `<div class="sos-panel"><div class="sos-head">
        <h3>🆘 Спешни номера</h3>
        <button class="sos-edit no-print" type="button">${editMode ? '✓ Готово' : '✏️ Настрой'}</button>
        <button class="sos-x" type="button" aria-label="Затвори">✕</button></div>
        <div class="sos-list">`;
      // 📍 32 · 5.Н13: в паника хората забравят собствения си адрес, а теглото диспечерът пита винаги.
      //    Адресът се пази в СЪЩИЯ bl_sos (поле addr), само на телефона; бебето — от профила и последното мерене.
      //    ПЪТ НАЗАД: махни блока до „// /5.Н13“, реда с sos-in-addr и реда „s.addr =“ в collect().
      let адресHtml = '';   // стои ПОД 112 и „Задавя се/Не диша“ — спешното първо
      {
        // 23.12 (v1049): при две деца — ред за всяко (спешното може да е с което и да е); теглото се пази само за първото
        const редБ = (б, кг) => { const а = (б.birth && window.BL_AGE) ? BL_AGE(б.birth) : null; return [б.name ? esc(б.name) : '', а ? esc(а.text) : '', кг].filter(Boolean).join(' · '); };
        const второ = (window.BL_BABY2 && BL_BABY2.has && BL_BABY2.has()) ? (load('bl_baby2', {}) || {}) : null;
        const р = load('bl_growth', []); const посл = Array.isArray(р) ? [...р].reverse().find(x => x && +x.w > 0) : null;
        const бебе = [редБ(load('bl_baby', {}) || {}, посл ? String(Math.round(+посл.w * 10) / 10).replace('.', ',') + ' кг' + (посл.d ? ' <small>(мерено ' + esc(посл.d) + ')</small>' : '') : ''), второ && второ.sex !== 'wait' ? редБ(второ, '') : ''].filter(Boolean).join('<br>👶 ');
        if (editMode) {
          адресHtml = `<label class="v32d-sos-addrl">📍 Нашият адрес <small>(пази се само на този телефон)</small><textarea class="sos-in v32d-sos-in-addr" rows="2" placeholder="ул., №, вход, етаж, апартамент, град…" aria-label="Нашият адрес">${esc(s.addr || '')}</textarea></label>`;
        } else if (s.addr || бебе) {
          адресHtml = `<div class="v32d-sos-id" role="note"><p class="v32d-sos-k">Кажи го на диспечера:</p>` +
            (s.addr ? `<p class="v32d-sos-addr">📍 ${esc(s.addr)}</p>` : `<button class="v32d-sos-addadr" type="button">📍 Добави адреса — пита се първи</button>`) +
            (бебе ? `<p class="v32d-sos-baby">👶 ${бебе}</p>` : '') + `</div>`;
        }
      }
      // /5.Н13
      // МОЯТ БЪРЗ НОМЕР — най-отгоре, най-голям (ако е настроен)
      if (s.fastPhone && !editMode) {
        html += `<a class="sos-big sos-fast" href="tel:${esc(s.fastPhone)}">⭐ ЗВЪННИ: ${esc(s.fastName) || 'моят номер'}<span>${esc(s.fastPhone)}</span></a>`;
      }
      FIXED.forEach((f, i) => {
        html += `<a class="sos-big ${f.cls}" href="tel:${f.tel}">${f.e} ${f.n}<span>${f.sub.replace(/ · /g, '\u00a0· ')}</span></a>`;
        // 🫁 32 · 5.Н14: задавянето е минути — стъпките с ЕДНО докосване, точно под 112 (BL_FIRSTAID, rooms6.js).
        //    ПЪТ НАЗАД: махни реда и обработчика „data-fa“ по-долу.
        if (i === 0 && !editMode) html += `<div class="v32d-sos-fa"><button type="button" class="v32d-sos-fab" data-fa="zadavi">🫁 Задавя се<span>стъпките сега</span></button><button type="button" class="v32d-sos-fab" data-fa="reanim">🫀 Не диша<span>реанимацията</span></button></div>`;
        if (i === 0) html += адресHtml;
      });
      EDITABLE.forEach(([key, e, name, sub]) => {
        const ph = s[key + 'Phone'], nm = s[key + 'Name'];
        if (editMode) {
          html += `<div class="sos-editrow" data-k="${key}">
            <span class="sos-e">${e}</span>
            <input class="sos-in sos-in-n" placeholder="${name}…" value="${esc(nm)}" aria-label="${name} — име">
            <input class="sos-in sos-in-p" type="tel" placeholder="телефон…" value="${esc(ph)}" aria-label="${name} — телефон"></div>`;
        } else if (ph && key !== 'fast') {
          html += `<a class="sos-row" href="tel:${esc(ph)}"><span class="sos-e">${e}</span><span class="sos-nm">${esc(nm) || name}<small>${esc(ph)}</small></span><span class="sos-go">📞</span></a>`;
        } else if (!ph && key === 'fast') {
          html += `<button class="sos-row sos-empty" type="button" data-setup="1"><span class="sos-e">${e}</span><span class="sos-nm">${name}<small>докосни, за да го настроиш — звъни с 1 докосване</small></span><span class="sos-go">✏️</span></button>`;
        }
      });
      html += `</div>
        <p class="sos-tips">Говори бавно · кажи АДРЕСА първо · не затваряй първа · при бебе под 3 м. с температура — винаги преглед</p>
        <button class="sos-roomlink" type="button">Отвори стаята „Здраве и SOS“ → съвети какво да правиш, докато чакаш</button>
      </div>`;
      ov.innerHTML = html;
      ov.hidden = false;
      // ⚡ 24.12 (v1057): иконките идваха 60–80 ms след номерата. Сега в същия такт, преди кадъра (след бутона на garch.js —
      //   той се закача в своя микро-такт). ПЪТ НАЗАД: махни реда.
      queueMicrotask(() => { try { if (window.BL_PL_UI) BL_PL_UI.мини(ov); if (window.BL_PL_PLYUSH) BL_PL_PLYUSH.мини(ov); } catch (e) {} });
      document.body.style.overflow = 'hidden';

      // 🔴🔴 04.08 (обиколка, стая Здраве): написаното стигаше до паметта САМО
      //    през бутона „✓ Готово“. Проверено наживо: мама набира номера на
      //    педиатъра, затваря с ✕ — localStorage остава празен и приложението
      //    не казва нищо. В нощта, когато номерът наистина ѝ трябва, го няма.
      //    Сега се пази на всяко писане И на всеки изход от екрана.
      const close = () => { if (editMode) collect(); ov.hidden = true; document.body.style.overflow = ''; if (window.BL_НАЗАД) BL_НАЗАД.затворен('SOS'); };
      текущоЗатвори = close;   // RD-12
      // 32 · УЛТРА-53 RD-11 (bl-ekrani, 24.12): панелът се обявява като диалог и поема фокуса (✕), ако фокусът е извън него.
      //   ПЪТ НАЗАД: махни двата реда.
      { const пн = ov.querySelector('.sos-panel'); if (пн) { пн.setAttribute('role', 'dialog'); пн.setAttribute('aria-modal', 'true'); пн.setAttribute('aria-label', 'Спешни номера'); } }
      if (!ov.contains(document.activeElement)) { try { ov.querySelector('.sos-x').focus({ preventScroll: true }); } catch (e) {} }
      // 📱 16.11: телефонното „Назад“ затваря номерата, не стаята под тях (store.js, BL_НАЗАД); при
      //   прерисуване (✏️ Настрой) отвори() само подменя затварянето. ПЪТ НАЗАД: махни двата израза с BL_НАЗАД.
      if (window.BL_НАЗАД) BL_НАЗАД.отвори('SOS', close);
      ov.querySelectorAll('.sos-editrow input').forEach(inp => {
        inp.addEventListener('input', collect);
        inp.addEventListener('change', collect);
      });
      ov.querySelector('.sos-x').onclick = close;
      ov.onclick = e => { if (e.target === ov) close(); };
      ov.querySelector('.sos-edit').onclick = () => { if (editMode) collect(); editMode = !editMode; draw(); };
      const setup = ov.querySelector('[data-setup]');
      if (setup) setup.onclick = () => { editMode = true; draw(); };
      ov.querySelector('.sos-roomlink').onclick = () => { close(); if (window.MamaHelper) MamaHelper.open('Здраве и SOS'); };
      ov.querySelectorAll('[data-fa]').forEach(б => { б.onclick = () => { const ид = б.getAttribute('data-fa'); close(); if (window.BL_FIRSTAID && BL_FIRSTAID.open) BL_FIRSTAID.open(ид); else if (window.MamaHelper) MamaHelper.open('Здраве и SOS'); }; });
      const адр = ov.querySelector('.v32d-sos-in-addr'); if (адр) { адр.addEventListener('input', collect); адр.addEventListener('change', collect); }
      ov.querySelectorAll('.v32d-sos-addadr').forEach(б => { б.onclick = () => { editMode = true; draw(); }; });
      if (window.BL_FX) BL_FX.buzz(12);
    }
    function collect() {
      ov.querySelectorAll('.sos-editrow').forEach(r => {
        const k = r.dataset.k;
        s[k + 'Name'] = r.querySelector('.sos-in-n').value.trim();
        s[k + 'Phone'] = r.querySelector('.sos-in-p').value.trim().replace(/[^\d+]/g, '');
      });
      const адр = ov.querySelector('.v32d-sos-in-addr'); if (адр) s.addr = адр.value.trim().slice(0, 200);
      // read-merge-write: rooms2 „При спешност“ пише същия bl_sos (pedName…) — пазим чуждите полета
      save('bl_sos', Object.assign(load('bl_sos', {}) || {}, s));
    }
    draw();
  }

  // 0.1.1: ДЪЛГО натискане (600ms) → директно tel:112, без междинен екран.
  // При паника пръстът стои — точно тогава не трябва екран. Извлечено в
  // помощник (проход 3), за да важи и за 🆘 бутона в главата на всяка стая.
  // capture=true само за .bn-item (заради чуждите click-handler-и на навигацията);
  // за #roSos capture не е нужен.
  function върже(a, capture) {
    let таймер = null, звънна = false;
    a.addEventListener('click', (e) => { if (звънна) { звънна = false; return; } e.preventDefault(); if (capture) e.stopImmediatePropagation(); open(); }, capture ? true : false);
    // проход 4: визуален знак „зарежда се 112" по време на задържането — паникьосан
    // пръст да ЗНАЕ, че нещо се случва (само transform/opacity клас, виж CSS).
    const старт = () => { звънна = false; a.classList.add('sos-charging'); таймер = setTimeout(() => {
      звънна = true; a.classList.remove('sos-charging');
      if (window.BL_FX) BL_FX.buzz(30);
      const t = document.createElement('a'); t.href = 'tel:112'; t.click();
    }, 600); };
    const стоп = () => { if (таймер) clearTimeout(таймер); таймер = null; a.classList.remove('sos-charging'); };
    a.addEventListener('pointerdown', старт);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ев => a.addEventListener(ев, стоп));
  }

  // бутонът СОС в долната навигация + 🆘 в главата на стаята отварят ЦЕНТЪРА
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.bn-item').forEach(a => {
      if (!/SOS/i.test(a.textContent)) return;
      a.classList.add('bn-sos');                                     // 0.1.4: по-голяма зона за пръст
      върже(a, true);
    });
    const roSos = document.getElementById('roSos');
    if (roSos) върже(roSos, false);
  });

  window.BL_SOS_CENTER = { open, close: () => {   // RD-12: затваря номерата и маха „SOS“ от „Назад“
    const ов = document.getElementById('sosOverlay');
    if (ов && !ов.hidden && текущоЗатвори) текущоЗатвори(); else if (window.BL_НАЗАД) BL_НАЗАД.затворен('SOS');
  } };
})();
