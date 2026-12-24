/* ═══════════════════════════════════════════════════════════════════════════════
   📔 PREMIUM ТЕФТЕРЪТ „ДНЕС ЗА ТЕБ“ · стаята „Дневник на мама“ (Луна) · 22.09.2026
   Референции 11 (тефтер с лавандула и люлякова панделка на розов облак) и 17 („И ти си
   важна“ — серифно заглавие, кръгли плюшени бутони, розово хапче). Веднага под банера
   (.pl-rhero от premium-rooms.js) в #roRoom:
     · „Днес за теб · {ден, дата}“ и голям серифен въпрос „Как си днес?“;
     · 5 кръгли бутона-личица → натискат СЪЩЕСТВУВАЩОТО личице .ck-st на картата
       „Как си днес?“ (rooms.js:193-203 → избери) и после НЕЙНИЯ бутон „Запиши 💜 / Обнови ✔“
       (rooms.js:257-300). Записът в bl_checkins, пресният прочит, провалът при пълна памет,
       прегръдката при тежък ден, седмицата — всичко остава на rooms.js. Втори склад няма.
     · „Последно написано“ — най-новият ред от bl_freepage (картата „Свободна страница ✍️“,
       rooms2.js:2835 → notesCard rooms2.js:2506-2601), само първите ~120 знака.
       🔒 При сложена ключалка (BL_PIN.has(), extras.js:840/969) текст НЕ се показва — по
       същото правило като годишника (yearbook.js:117-118: „Заключеното не отива на хартия“).
     · розово „✍️ Пиши“ → скача до „Свободна страница“, разгъва я с НЕЙНИЯ ▾ (polish.js:226-253)
       и слага курсора в НЕЙНОТО поле.
   НИЩО НЕ ЗАПИСВА САМО. Нито един нов ключ в localStorage (в този файл няма setItem/removeItem).
   22.09 (сцените): облеклото е от css/pl-ui.css — страницата .pl-felt, хапчетата-етикети и
   второстепенните бутони .pl-soft (избраното .on), „Пиши“ .pl-gel; фигурите — плюшените спрайтове
   (лотос, луна, тефтер, молив, катинар). Цифрите в откъса — <span class="pl-dn-n"> на Nunito.
   Старата карта-герой „Днес за теб“ (roomhero.js:174-178) се скрива от css/pl-dnevnik.css само
   докато този тефтер стои над нея: казва същото (въпросът + „Запиши едно изречение“).
   ПЪТ НАЗАД: махни <link href="css/pl-dnevnik.css"> и <script src="js/pl-dnevnik.js"> от
   index.html — героят се връща сам (скрива го само селектор „.pl-dn ~ .rh-hero“).
   ═══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.BL_PL_DNEVNIK) return;
  const грешки = [];

  // Чете като load() в rooms.js:63-77 / rooms2.js:10 — повреден запис или сменен тип = стойността по подразбиране.
  const чети = (к, по) => {
    try {
      const v = JSON.parse(localStorage.getItem(к));
      if (v == null) return по;
      if (Array.isArray(по) !== Array.isArray(v)) return по;
      if (по && typeof по === 'object' && (!v || typeof v !== 'object')) return по;
      return v;
    } catch (e) { return по; }
  };
  const двуц = n => String(n).padStart(2, '0');
  // ключът на деня — ТОЧНО като rooms.js:98-99 (localDate/today): местна дата, не UTC
  const деньКлюч = д => д.getFullYear() + '-' + двуц(д.getMonth() + 1) + '-' + двуц(д.getDate());
  const ДНИ = ['неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'събота'];
  const МЕСЕЦИ = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
  const МЕС = ['яну', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
  // rooms.js:112 MOODS и rooms.js:187 ИМЕНА — същият ред, същите индекси (m = 0…4 в bl_checkins)
  const ЛИЦА = ['😩', '😔', '😐', '🙂', '🥰'];
  const ИМЕНА = ['много тежко', 'тъжно', 'горе-долу', 'добре', 'чудесно'];
  // видимият етикет е хапче на ЕДИН ред (реф. 17). „много тежко“ = 86 px при колона 68 px (мерено,
  // ag2_dnevnik_vid.js) — застъпваше „тъжно“ и минаваше през шева. На екрана: „тежко“; достъпното име
  // (aria-label) остава ИМЕНА — същото като на бутоните на старата карта (rooms.js:199).
  const ЕТИКЕТ = ['тежко', 'тъжно', 'горе-долу', 'добре', 'чудесно'];
  const ТОН = ['t-lilac', 't-sky', 't-butter', 't-mint', 't-pink'];
  const КАК_СИ = /Как си днес\?/;          // rooms.js:183 — заглавието на картата
  const СВОБОДНА = /Свободна страница/;    // rooms2.js:2835

  const същ = (а, б) => а.getFullYear() === б.getFullYear() && а.getMonth() === б.getMonth() && а.getDate() === б.getDate();
  // „днес, 14:05“ · „вчера, 22:40“ · „21 сеп“ · „21 сеп 2025“
  function кога(ts) {
    const д = new Date(ts); if (isNaN(д.getTime())) return '';
    const сега = new Date(), вчера = new Date(сега.getFullYear(), сега.getMonth(), сега.getDate() - 1);
    const час = ', ' + двуц(д.getHours()) + ':' + двуц(д.getMinutes());
    if (същ(д, сега)) return 'днес' + час;
    if (същ(д, вчера)) return 'вчера' + час;
    return д.getDate() + ' ' + МЕС[д.getMonth()] + (д.getFullYear() !== сега.getFullYear() ? ' ' + д.getFullYear() : '');
  }
  // Откъс до ~120 знака по ЦЕЛИ букви (Array.from — емоджито е два UTF-16 знака и .slice го цепи)
  // и по цяла дума, ако има къде; новите редове стават интервал (това е поглед, не страницата).
  function откъс(т, n) {
    const ч = Array.from(String(т).replace(/\s+/g, ' ').trim());
    if (ч.length <= n) return ч.join('');
    let к = ч.slice(0, n).join('');
    const и = к.lastIndexOf(' ');
    if (и > n * 0.6) к = к.slice(0, и);
    return к.replace(/[\s,.;:–—-]+$/u, '') + '…';
  }

  // 🪤 всяка промяна по DOM е мутация → наблюдателят ни вика пак → пишем САМО при разлика.
  //   Класове — само през classList (plavno.js:60 закача „bl-dvizhi“; className = … би го изтрил,
  //   plavno го връща, това е мутация — вечен кръг).
  const текст = (е, т) => { if (е && е.textContent !== т) е.textContent = т; };
  const атр = (е, а, в) => { if (е && е.getAttribute(а) !== в) е.setAttribute(а, в); };
  const клас = (е, к, да) => { if (е && е.classList.contains(к) !== !!да) е.classList.toggle(к, !!да); };
  const скрий = (е, да) => { if (е && е.hidden !== !!да) е.hidden = !!да; };
  // 🔢 откъсът е на серифа (Georgia) — а цифрите на Georgia са „старинни“: 0 се чете като „о“
  //   (pl-ui.css:168). Цифрите отиват в <span class="pl-dn-n"> на Nunito. textContent остава
  //   БУКВА В БУКВА същият → сравнението „само при разлика“ работи и тук (без вечен кръг).
  function текстЦифри(е, т) {
    if (!е || е.textContent === т) return;
    е.textContent = '';
    String(т).split(/(\d+(?:[.,:]\d+)*)/).forEach((ч, i) => {
      if (!ч) return;
      if (i % 2) { const н = document.createElement('span'); н.className = 'pl-dn-n'; н.textContent = ч; е.appendChild(н); }
      else е.appendChild(document.createTextNode(ч));
    });
  }

  // Дневникът = персонажът ro-lav (premium-rooms.js:18 БАНЕРИ; helper.js open → .ro-panel.className)
  function вДневника() {
    const п = document.querySelector('#roomOverlay .ro-panel');
    return !!(п && п.classList.contains('ro-lav'));
  }
  // карта от СЪЩИЯ #roRoom по заглавие h4.jr-title (стаята понякога се рисува два пъти)
  function карта(стая, re) {
    return [...стая.querySelectorAll('section.jr-card')].find(к => {
      const т = к.querySelector('h4.jr-title');
      return т && re.test(т.textContent || '');
    }) || null;
  }
  const каквоСи = стая => стая.querySelector('section.ck-card') || карта(стая, КАК_СИ);   // rooms.js:182

  // ── 🧭 скокът до карта ──
  // 🪤 .ro-room .jr-card е с content-visibility:auto и приблизителна височина (mega.css:336): картите
  //   по пътя получават истинския си ръст едва в екрана и scrollIntoView спира на стотици пиксели от
  //   целта. Същият доказан ред като pl-zdrave.js:157-196 / pl-instrumenti.js:171 / preg20.js:870-888:
  //   мигновен скок, после през 200 мс донагласяне, докато картата застане (±16 px) две проверки
  //   подред, до 15 опита. Пипне ли мама екрана — спираме. Нов скок гаси стария.
  function скролер(е) {
    for (let п = е.parentElement; п && п !== document.body; п = п.parentElement) {
      const о = getComputedStyle(п).overflowY;
      if ((о === 'auto' || о === 'scroll') && п.scrollHeight > п.clientHeight + 4) return п;
    }
    return null;
  }
  let скок = 0;
  function докарай(к, после) {
    const с = скролер(к);
    const мой = ++скок;
    if (!с) { try { к.scrollIntoView({ block: 'start' }); } catch (e) {} if (после) после(); return; }
    let опит = 0, добри = 0, пипна = false;
    const пусни = () => { пипна = true; };
    с.addEventListener('touchstart', пусни, { passive: true });
    с.addEventListener('wheel', пусни, { passive: true });
    const махни = () => { с.removeEventListener('touchstart', пусни); с.removeEventListener('wheel', пусни); };
    const цели = () => { const бе = с.scrollTop; с.scrollTop = бе + Math.round(к.getBoundingClientRect().top - с.getBoundingClientRect().top - 8); return с.scrollTop !== бе; };
    цели();
    (function провери() {
      if (мой !== скок) return махни();
      if (!к.isConnected || пипна) { махни(); return; }
      const д = к.getBoundingClientRect().top - с.getBoundingClientRect().top - 8;
      if (Math.abs(д) <= 16) добри++;
      else if (!цели()) добри++;                  // опряна в дъното на стаята — по-нагоре не може
      else добри = 0;
      if (добри < 2 && ++опит < 15) { setTimeout(провери, 200); return; }
      махни();
      if (после) после();
    })();
  }
  // същото мигане като съдържанието на стаята (polish.js → .toc-flash, mega.css:611)
  function мигни(к) { к.classList.remove('toc-flash'); void к.offsetWidth; к.classList.add('toc-flash'); }
  function разгъни(к) {
    if (!к.classList.contains('folded')) return;
    // разгъва я СОБСТВЕНИЯТ ѝ бутон ▾ (polish.js:226-253 → превключи() + bl_folds) — като ръчно докосване
    const б = к.querySelector('.jr-title .fold-btn');
    if (б) б.click(); else к.classList.remove('folded');
  }

  // ── 💜 личице → СТАРАТА карта записва ──
  function запишиЛице(с, i) {
    const стая = с.closest('#roRoom');
    const к = стая && каквоСи(стая);
    const лице = к && к.querySelectorAll('.ck-st')[i];
    const бутон = к && к.querySelector(':scope > button.jr-btn');     // rooms.js:257 saveBtn — единственият .jr-btn в картата
    if (!лице || !бутон) {
      // друга версия на картата — поне я показваме; нищо не записваме оттук
      if (к) { разгъни(к); докарай(к, () => мигни(к)); }
      return;
    }
    лице.click();    // rooms.js:200 → избери(i): c1._mood = i, личицето светва, отговорът се сменя
    бутон.click();   // rooms.js:259-300 → пресен прочит, save('bl_checkins'), седмицата, прегръдката / честният провал
    с._мое = деньКлюч(new Date());   // от този миг огледалото показва каквото КАРТАТА каза (и провала)
    обнови(с, стая);
  }
  function къмКартата(с) {
    const стая = с.closest('#roRoom');
    const к = стая && каквоСи(стая);
    if (!к) return;
    разгъни(к);
    докарай(к, () => мигни(к));
  }
  // 🌙 „Искаш ли да ми разкажеш?“ — старият чип (rooms.js:306-312 → MamaHelper.showTab('chat'))
  function луна(с) {
    const стая = с.closest('#roRoom');
    const к = стая && каквоСи(стая);
    const ч = к && [...к.querySelectorAll(':scope > button.jr-chip')].find(б => /разкажеш/.test(б.textContent || ''));
    if (ч) ч.click();
  }
  // ✍️ „Пиши“ → полето на „Свободна страница“
  function пиши(с) {
    const стая = с.closest('#roRoom');
    const к = стая && карта(стая, СВОБОДНА);
    if (!к) return;
    разгъни(к);
    const поле = к.querySelector('textarea');
    // 🪤 курсорът се слага ВЕДНАГА, в самото докосване: телефонът вдига клавиатурата само при фокус
    //   в жеста на пръста — след таймерите на скока (200 мс) iOS не я отваря. preventScroll, защото
    //   скача докарай(); родният скок до фокуса спира неточно заради content-visibility.
    if (поле) { try { поле.focus({ preventScroll: true }); } catch (e) {} }
    докарай(к, () => {
      if (поле && document.activeElement !== поле) { try { поле.focus({ preventScroll: true }); } catch (e) {} }
      мигни(к);
    });
  }

  // 🧵 22.09 (сцените): материалите са ОБЩИТЕ от css/pl-ui.css — .pl-felt (страницата, филц с шев),
  //   .pl-soft (етикетите-хапчета и второстепенните бутони; избраното = .on), .pl-gel („Пиши“).
  //   Плюшените фигури са от спрайтовете img/art/ico-*.webp (CSS: pl-dnevnik.css) — нищо ново генерирано.
  function направи() {
    const с = document.createElement('section');
    с.className = 'pl-dn';
    с.setAttribute('data-pl', 'dnevnik');
    с.setAttribute('aria-label', 'Днес за теб');
    с.innerHTML =
      '<div class="pl-dn-book pl-felt">' +
        '<span class="pl-dn-ribbon" aria-hidden="true"></span>' +
        '<p class="pl-dn-eye"><i class="pl-dn-ic" aria-hidden="true"></i><span><b>Днес за теб</b><span class="pl-dn-sr">, </span><small class="pl-dn-date"></small></span></p>' +
        '<div class="pl-dn-medal"><i class="pl-dn-lotus" aria-hidden="true"></i>' +
          '<h3 class="pl-dn-q">Как си днес? <i aria-hidden="true">♡</i></h3></div>' +
        '<div class="pl-dn-moods" role="group" aria-label="Как си днес? Едно докосване записва">' +
          ЛИЦА.map((л, i) => '<button type="button" class="pl-dn-m ' + ТОН[i] + '" data-m="' + i + '" aria-pressed="false" aria-label="' + ИМЕНА[i] + '">' +
            '<span class="pl-dn-face" aria-hidden="true">' + л + '</span><span class="pl-dn-ml pl-soft">' + ЕТИКЕТ[i] + '</span></button>').join('') +
        '</div>' +
        '<p class="pl-dn-st" role="status" aria-live="polite"></p>' +
        '<div class="pl-dn-more">' +
          '<button type="button" class="pl-dn-link pl-soft pl-dn-luna" hidden><i class="pl-dn-ico pl-dn-moon" aria-hidden="true"></i>Искаш ли да ми разкажеш?</button>' +
          '<button type="button" class="pl-dn-link pl-soft pl-dn-add" hidden>Добави енергия и дума <span aria-hidden="true">›</span></button>' +
        '</div>' +
        '<div class="pl-dn-last" data-s="empty">' +
          '<h4 class="pl-dn-h"><i class="pl-dn-ic2" aria-hidden="true"></i><span>Последно написано</span></h4>' +
          '<div class="pl-dn-page">' +
            '<span class="pl-dn-clasp" aria-hidden="true"></span>' +
            '<p class="pl-dn-txt"></p><small class="pl-dn-meta"></small>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="pl-dn-write pl-gel" aria-label="Пиши — в „Свободна страница“"><i class="pl-dn-ico pl-dn-pen" aria-hidden="true"></i><span class="pl-dn-wt">Пиши</span><b aria-hidden="true">›</b></button>' +
        '<p class="pl-dn-priv">Пази се само в този телефон · никой друг не чете</p>' +
      '</div>';
    // 🐣 плюшената фигура подскача при докосване (keyframes plHop и махането на animationend са в pl-ui)
    с.addEventListener('pointerdown', е => {
      const б = е.target.closest && е.target.closest('button');
      const и = б && с.contains(б) && б.querySelector('.pl-dn-face, .pl-dn-ico');
      if (!и) return;
      и.classList.remove('pl-hop'); void и.offsetWidth; и.classList.add('pl-hop');
    }, { passive: true });
    с.addEventListener('click', е => {
      const б = е.target.closest && е.target.closest('button');
      if (!б || !с.contains(б)) return;
      try {
        if (б.classList.contains('pl-dn-m')) запишиЛице(с, +б.getAttribute('data-m'));
        else if (б.classList.contains('pl-dn-write')) пиши(с);
        else if (б.classList.contains('pl-dn-add')) къмКартата(с);
        else if (б.classList.contains('pl-dn-luna')) луна(с);
      } catch (ex) { грешки.push(String((ex && ex.message) || ex)); }
    });
    return с;
  }

  function обнови(с, стая) {
    const сега = new Date(), ден = деньКлюч(сега);
    текст(с.querySelector('.pl-dn-date'), ДНИ[сега.getDay()] + ', ' + сега.getDate() + ' ' + МЕСЕЦИ[сега.getMonth()]);

    // днешното личице — rooms.js:180 load('bl_checkins', {}) · rooms.js:120 имаЛице (m е число с личице)
    const ck = чети('bl_checkins', {});
    const з = ck && ck[ден];
    const m = з && typeof з.m === 'number' && ЛИЦА[з.m] ? з.m : -1;
    с.querySelectorAll('.pl-dn-m').forEach((б, i) => {
      атр(б, 'aria-pressed', i === m ? 'true' : 'false');
      клас(б.querySelector('.pl-dn-ml'), 'on', i === m);     // .pl-soft.on = избраният розов филц (pl-ui.css)
    });
    клас(с, 'has-mood', m >= 0);

    // отговорът: огледало на СТАРАТА карта (rooms.js:205/221 живДума, :272 провалът) — не свой текст
    const к = каквоСи(стая);
    let отг = '';
    if (к) {
      const р = ((к.querySelector('.jr-reply') || {}).textContent || '').trim();
      const п = [...к.querySelectorAll('.ck-st')].findIndex(x => x.classList.contains('picked'));
      if (с._мое === ден) отг = р;                  // току-що натиснато оттук — каквото картата каза
      else if (m >= 0 && п === m) отг = р;         // записано по-рано — картата показва същото личице
    }
    текст(с.querySelector('.pl-dn-st'), отг || (m >= 0 ? 'Записано за днес 💜 Смени го с едно докосване.' : 'Едно докосване — и денят ти е записан.'));
    клас(с.querySelector('.pl-dn-st'), 'is-reply', !!отг);

    // 🌙 чипът за Луна се вижда, когато СТАРИЯТ се вижда (rooms.js:308, :292 — само при тежко личице)
    const ч = к && [...к.querySelectorAll(':scope > button.jr-chip')].find(б => /разкажеш/.test(б.textContent || ''));
    скрий(с.querySelector('.pl-dn-luna'), !(ч && !ч.hidden));
    скрий(с.querySelector('.pl-dn-add'), !(к && m >= 0));

    // ✍️ „Последно написано“ — bl_freepage: [{ t, d }] (rooms2.js:2577 push({ t: v, d: Date.now() }))
    //   без дупки и без записи без текст — като rooms2.js:2551. Най-новият по d, не по място в масива
    //   (внесено копие може да е в друг ред).
    const блок = с.querySelector('.pl-dn-last');
    const заключено = !!(window.BL_PIN && BL_PIN.has && BL_PIN.has());
    let състояние = 'empty', т = 'Празна страница те чака. Един ред стига. 🤍', мета = 'Свободна страница';
    if (заключено) {
      състояние = 'lock'; т = 'Под ключ 🔒'; мета = 'Прочети го в „Свободна страница“ — тук не се показва.';
    } else {
      const бел = чети('bl_freepage', []).filter(x => x && x.t != null && String(x.t).trim());
      let посл = null;
      бел.forEach(x => { if (!посл || (+x.d || 0) >= (+посл.d || 0)) посл = x; });
      if (посл) {
        състояние = 'text';
        т = '„' + откъс(посл.t, 120) + '“';
        const к2 = кога(посл.d);
        мета = (к2 ? к2 + ' · ' : '') + 'Свободна страница';
      }
    }
    атр(блок, 'data-s', състояние);
    текстЦифри(блок.querySelector('.pl-dn-txt'), т);
    текст(блок.querySelector('.pl-dn-meta'), мета);
  }

  let пъти = 0;
  function сложи() {
    пъти++;
    const дн = вДневника();
    // стаята понякога се рисува два пъти — работим с всички
    document.querySelectorAll('#roRoom').forEach(стая => {
      let с = стая.querySelector(':scope > .pl-dn');
      if (!дн) { if (с) с.remove(); return; }
      if (!с) {
        // само ако е наистина дневникът: картата „Как си днес?“ е вътре (rooms.js:182)
        if (!каквоСи(стая)) return;
        с = направи();
        const банер = стая.querySelector(':scope > .pl-rhero');
        if (банер) банер.after(с); else стая.insertBefore(с, стая.firstChild);
      }
      // 🪤 НЕ го местим, ако е вече вътре — банерът (premium-rooms.js:38-47) сам се слага най-отгоре;
      //   два скрипта, които и двата „държат“ място, биха се бутали безкрайно.
      try { обнови(с, стая); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); }
    });
  }

  // 🪤 #roRoom се сменя при отваряне на стая → гледаме статичния #roomOverlay (поддърво);
  //   setTimeout, не requestAnimationFrame (rAF спира, когато страницата не се рисува).
  let чака = false;
  function отложено() { if (чака) return; чака = true; setTimeout(() => { чака = false; try { сложи(); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } }, 40); }
  document.addEventListener('bl:staya', () => { try { сложи(); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } });   // 24.12 (v1057): и веднага при отваряне — преди първия кадър (helper.js)
  function върви() {
    const ов = document.getElementById('roomOverlay');
    if (!ов) return;
    new MutationObserver(отложено).observe(ов, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    сложи();
  }
  // полунощ сменя датата и „днешното“ личице; запис от друг таб — при връщане
  setInterval(() => { if (!document.hidden && document.querySelector('#roRoom > .pl-dn')) отложено(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) отложено(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', върви); else върви();
  window.BL_PL_DNEVNIK = { сложи, грешки, пъти: () => пъти };
})();

/* ═══════════════════════════════════════════════════════════════════════════════
   📔 ВТОРА ОБИКОЛКА · „Дневник на мама“ · 29.09.2026 — ТОВА, КОЕТО ПЛЮШЪТ ПОДМИНА
   js/pl-plyush.js обвива емоджи САМО когато има рисунка за него (pl-plyush.js:165
   „if (!м || !рис(м[0])) continue“) и само за класовете в своя списък ОБВИЙ. МЕРЕНО в
   стая „Дневник на мама“ (wf3_dnevnik_survey.js, 390×844):
     · „Днес успях да…“ — 🚿 🙋‍♀️ 🙅‍♀️ светеха жълти между шест плюшени кръгчета
       (картата К няма рисунка за тях);
     · „🔋 Енергия“ (.jr-elabel, rooms.js:238) и 😭/🔒 в редовете .jr-privacy —
       рисунка ИМА, но класът им не е в ОБВИЙ.
   НОВИ КАРТИНКИ НЕ СЕ ПРАВЯТ. Трите без рисунка се връзват към вече нарисувана клетка —
   казано честно тук, за да не изглежда като съвпадение:
     🚿 → капката (душът е вода) · 🙋‍♀️ → жената (да поискаш помощ е да повикаш човек)
     🙅‍♀️ → знакът „не“ (да кажеш „не“) · ↩/⬇️ → подносът за прибиране
   Листовете и мрежата идват от window.BL_PL_PLYUSH.ЛИСТ/ДВЕРЕДНИ — същият извор, от който
   чете и js/pl-chas.js. Нищо не се записва: в този блок няма setItem/removeItem.
   🪤 КАПАН 1 (платен с кръв): css променлива с url(), зададена от JS, се разрешава спрямо
      CSS ФАЙЛА → css/img/… = 404. Затова рисунката се слага ПРЯКО на елемента с ПЪЛЕН адрес
      new URL('img/art/…', document.baseURI).href.
   🪤 КАПАН „текстът“: обвиването НЕ променя текста — емоджито влиза в <i>, textContent се
      сверява буква по буква и при най-малко разминаване се връща обратно (както pl-plyush.js).
   🪤 КАПАН „мутацията“: всяка промяна тук е мутация за наблюдателя → пише се САМО при разлика
      и всичко се маркира с data-pl.
   ПЪТ НАЗАД: маха се целият блок от този ред надолу — първата обиколка остава цяла.
   ═══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.BL_PL_DN_SVET) return;
  const грешки = [];

  // клетките, които вече ги ИМА нарисувани (лист, ред, колона, тон) — нито една нова картинка
  const ДОРИСУВКА = {
    '🚿': ['c', 2, 3, 's'],        // душ → капката
    '🙋': ['g', 1, 2, 'p'], '🙋‍♀️': ['g', 1, 2, 'p'], '🙋‍♂️': ['g', 1, 2, 'p'],   // помощ → човек
    '🙅': ['k', 2, 3, 'c'], '🙅‍♀️': ['k', 2, 3, 'c'], '🙅‍♂️': ['k', 2, 3, 'c'],   // „не“ → знакът „не“
    '↩': ['k', 1, 3, 'm'], '↩️': ['k', 1, 3, 'm'], '⬇': ['k', 1, 3, 'm'], '⬇️': ['k', 1, 3, 'm'],
  };
  const МЕДАЛ = ['f', 3, 2, 'm'];   // ✅ отметката — за картата „Днес успях да…“
  const ТОН = { p: '#fde6ef', s: '#dfeafb', m: '#dff2e7', l: '#ece4f8', c: '#fdeedd', b: '#fbf1d6' };
  const ЕМО = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier}|️⃣)*/u;

  // ключът на стаята: .ro-lav е панелът на „Дневник на мама“ — другите стаи не се пипат
  const СТАЯ = '#roomOverlay .ro-panel.ro-lav';
  // където плюшът не стига: редовете „малките победи“, етикетът на енергията, дребните редове
  // 🪤 .rv-wave (вълничките-разделител в „Историята ни") е ОПИТАНО и ВЪРНАТО: от три еднакви
  //   загатнати вълни станаха ДВЕ плюшени кръгчета и една гола вълничка (снимка wf3_reka.png).
  //   Разделител не е иконка — остава си ред от вълни.
  const ЦЕЛИ = '.jr-wins .jr-win, .jr-elabel, .jr-privacy, .jr-note';

  function рис(з) {
    if (!з) return null;
    const К = (window.BL_PL_PLYUSH && window.BL_PL_PLYUSH.К) || {};
    const без = з.split('️').join('');
    return ДОРИСУВКА[з] || ДОРИСУВКА[без] || ДОРИСУВКА[без + '️'] ||
           К[з] || К[без] || К[без + '️'] || null;
  }
  // 🪤 КАПАН 1: пълен адрес спрямо СТРАНИЦАТА, не спрямо css/
  function адрес(лист) { try { return new URL('img/art/' + лист + '.webp', document.baseURI).href; } catch (e) { return 'img/art/' + лист + '.webp'; } }
  function боядисай(е, р) {
    const П = window.BL_PL_PLYUSH;
    const ЛИСТ = (П && П.ЛИСТ) || {}, ДВЕ = (П && П.ДВЕРЕДНИ) || {};
    const [л, ред, кол, т] = р;
    const име = ЛИСТ[л]; if (!име) return false;
    const дву = !!ДВЕ[л];                                  // листовете 4×2 (fig-a, lica) срещу 4×4
    const y = дву ? ред * 100 : ред * 100 / 3;
    е.style.backgroundImage = 'url("' + адрес(име) + '")';
    е.style.backgroundPosition = (кол * 100 / 3).toFixed(3) + '% ' + y.toFixed(3) + '%';
    е.style.backgroundSize = дву ? '400% 200%' : '400% 400%';
    е.style.setProperty('--pl-plt', ТОН[т] || ТОН.p);
    return true;
  }

  // ── 1 · обвиване на голото емоджи, БЕЗ да се мени текстът ──
  function обвий(б) {
    if (б.dataset.plDnW) return;
    б.dataset.plDnW = '1';
    if (б.closest('input, textarea, .pl-em, .pl-dn')) return;   // тефтерът горе си има свое
    const преди = б.textContent;
    const мои = [];
    const възли = [];
    for (let в = б.firstChild; в; в = в.nextSibling) if (в.nodeType === 3 && в.nodeValue && ЕМО.test(в.nodeValue)) възли.push(в);
    for (const в of възли) {
      const м = в.nodeValue.match(ЕМО);
      const р = м && рис(м[0]);
      if (!р) continue;                                    // няма рисунка → не пипаме нищо
      const сл = в.splitText(м.index);
      сл.nodeValue = сл.nodeValue.slice(м[0].length);
      const и = document.createElement('i');
      и.className = 'pl-dn-em'; и.setAttribute('aria-hidden', 'true');
      и.dataset.pl = '1'; и.textContent = м[0];
      б.insertBefore(и, сл);
      мои.push([и, р]);
    }
    if (!мои.length) return;
    if (б.textContent !== преди) {                         // нещо не се получи → чисто назад
      for (const [и] of мои) { и.parentNode && и.parentNode.replaceChild(document.createTextNode(и.textContent), и); }
      б.normalize && б.normalize();
      return;
    }
    for (const [и, р] of мои) { if (!боядисай(и, р)) и.classList.remove('pl-dn-em'); }
  }

  // ── 2 · медальонът, който липсваше на „Днес успях да…“ ──
  //   Свой клас (не .jr-medal) — старият код брои и сравнява своите медальони.
  //   Празен <i> → textContent на заглавието НЕ се мени с нито една буква.
  function медальон(корен) {
    корен.querySelectorAll('.jr-card > h4.jr-title').forEach(з => {
      if (з.querySelector('.jr-medal, .pl-dn-med')) return;
      if (!/Днес успях/.test(з.textContent)) return;
      const преди = з.textContent;
      const и = document.createElement('i');
      и.className = 'pl-dn-med'; и.setAttribute('aria-hidden', 'true'); и.dataset.pl = '1';
      з.insertBefore(и, з.firstChild);
      if (з.textContent !== преди) { и.remove(); return; }   // не се получи → чисто назад
      боядисай(и, МЕДАЛ);
    });
  }

  // ── 3 · запълването на плъзгача (--pl-v) ──
  //   CSS с appearance:none губи цветната част вляво. Тук само ЧЕТЕМ стойността и пишем
  //   променлива; нито едно събитие не се спира, нищо не се записва.
  function плъзгач(корен) {
    корен.querySelectorAll('input[type="range"]').forEach(п => {
      const мин = parseFloat(п.min) || 0;
      const макс = (п.max === '' || п.max == null) ? 100 : (parseFloat(п.max) || 100);
      const ст = parseFloat(п.value);
      const дял = (макс > мин && isFinite(ст)) ? Math.max(0, Math.min(100, (ст - мин) * 100 / (макс - мин))) : 50;
      const нов = дял.toFixed(1) + '%';
      if (п.style.getPropertyValue('--pl-v') !== нов) п.style.setProperty('--pl-v', нов);   // само при разлика
      if (!п.dataset.plDnV) {
        п.dataset.plDnV = '1';
        const опресни = () => { try { плъзгач(корен); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } };
        п.addEventListener('input', опресни, { passive: true });
        п.addEventListener('change', опресни, { passive: true });
      }
    });
  }

  // 🪤 стаята понякога се рисува ДВА пъти (стар панел още не е махнат, нов вече е сложен).
  //   В тази сесия мерих ЕДИН панел (wf3_dnevnik_dve.js: ro_lav = 1), но querySelector би
  //   облякъл само първия. querySelectorAll струва същото и не зависи от късмета.
  function мини() {
    const стаи = document.querySelectorAll(СТАЯ);
    if (!стаи.length) return;
    стаи.forEach(стая => {
      стая.querySelectorAll(ЦЕЛИ).forEach(обвий);
      медальон(стая);
      плъзгач(стая);
    });
  }

  // 🪤 #roRoom се СМЕНЯ при отваряне на стая → наблюдаваме статичния #roomOverlay;
  //   40 ms отлагане, за да не гоним всяка междинна мутация (и своята собствена).
  let чака = false;
  function отложено() { if (чака) return; чака = true; setTimeout(() => { чака = false; try { мини(); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } }, 40); }
  document.addEventListener('bl:staya', () => { try { мини(); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } });   // 24.12 (v1057): и веднага при отваряне — преди първия кадър (helper.js)
  function върви() {
    const ов = document.getElementById('roomOverlay');
    if (!ов) return;
    new MutationObserver(отложено).observe(ов, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    мини();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', върви); else върви();
  // 20.10: + рис, боядисай, обвий — ползва ги блокът „20.10 · ДОРИСУВАНЕТО“ отдолу (беше { мини, грешки })
  window.BL_PL_DN_SVET = { мини, грешки, рис, боядисай, обвий };
})();

/* ═══════════════════════════════════════════════════════════════════════════════
   20.10 · ДОРИСУВАНЕТО (dn20) — две голи емоджита и един надпис, който се пише наново.
   МЕРЕНО в тази сесия (dev/proba/dn20_plan_mer2.js, стая „Дневник на мама“):
     · .pl-em с data-pl-pl="0" — pl-plyush.js обви емоджито, но рисунка няма → системно емоджи в
       бяло кръгче: „⬇️ Запази като PDF“ (Годишникът), „↩ Върни последното махнато“ (Не-списъкът).
       Връзват се към ВЕЧЕ нарисуваната клетка от ДОРИСУВКА горе (подносът) — нова картинка няма.
     · „Скъсано. Отиде си завинаги. Издишай… 💜“ (.jr-after, rooms.js:600) се пише с textContent
       след всяко скъсване → голо 💜; обвиването горе е еднократно (dataset.plDnW) и не го хваща.
       Тук: при НОВ текст флагът се сваля и същото обвий() минава пак (текстът буква по буква същият).
   Нищо не се записва (няма setItem/removeItem). Пише се само при разлика → без вечен кръг.
   ПЪТ НАЗАД: махни този блок; в горния върни реда window.BL_PL_DN_SVET = { мини, грешки }.
   ═══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.BL_PL_DN20) return;
  const грешки = [];
  const СТАЯ = '#roomOverlay .ro-panel.ro-lav';
  function дорисувай(корен) {
    const С = window.BL_PL_DN_SVET; if (!С || !С.рис || !С.боядисай) return;
    корен.querySelectorAll('.pl-em[data-pl-pl="0"]:not([data-pl-dn-d])').forEach(е => {
      е.dataset.plDnD = '1';
      const р = С.рис((е.textContent || '').trim());
      if (р && С.боядисай(е, р)) е.classList.add('pl-dn-em2');
    });
  }
  // ✍️ надписите, които се пишат наново с textContent: „Скъсано…💜“ (.jr-after), отговорът под личицата
  //   на картата (.jr-reply, rooms.js:221 живДума — „Мъничко слънце! 🌤️“) и огледалото му в тефтера
  //   горе (.pl-dn-st). Тефтерът е извън обвий() (там „.pl-dn“ е изключено) → тук същото, на ръка.
  const ЕМО = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier}|️⃣)*/u;
  function обвийТук(е, С) {
    const преди = е.textContent;
    const мои = [];
    for (const в of [...е.childNodes]) {
      if (в.nodeType !== 3 || !в.nodeValue) continue;
      const м = в.nodeValue.match(ЕМО); const р = м && С.рис(м[0]);
      if (!р) continue;
      const сл = в.splitText(м.index); сл.nodeValue = сл.nodeValue.slice(м[0].length);
      const и = document.createElement('i'); и.className = 'pl-dn-em'; и.setAttribute('aria-hidden', 'true'); и.dataset.pl = '1'; и.textContent = м[0];
      е.insertBefore(и, сл); мои.push([и, р]);
    }
    if (!мои.length) return;
    if (е.textContent !== преди) { for (const [и] of мои) и.replaceWith(document.createTextNode(и.textContent)); е.normalize(); return; }   // чисто назад
    for (const [и, р] of мои) { if (!С.боядисай(и, р)) и.classList.remove('pl-dn-em'); }
  }
  function надписи(корен) {
    const С = window.BL_PL_DN_SVET; if (!С || !С.обвий || !С.рис) return;
    корен.querySelectorAll('.jr-after, .jr-card > .jr-reply, .pl-dn-st').forEach(е => {
      const т = е.textContent || '';
      if (е.dataset.plDnT === т) return;                    // същият текст → нищо
      е.dataset.plDnT = т;
      if (!т.trim() || е.querySelector('.pl-dn-em')) return;
      if (е.closest('.pl-dn')) { обвийТук(е, С); return; }
      delete е.dataset.plDnW;
      С.обвий(е);
    });
  }
  // 🔍 търсачката в стаята: „🔍 в стаята…“ (polish.js:79) — системна лупа в плейсхолдъра (видяно: dn20_sled_L_01).
  //   Знакът пада САМО защото лупата е нарисувана в css/pl-dnevnik.css §52 ([data-pl-dn-lupa]) — поуката
  //   от pl-hranene.js:434: без готова рисунка знакът остава. Думите не се пипат.
  function лупа(корен) {
    корен.querySelectorAll('.sec-nav .sec-find:not([data-pl-dn-lupa])').forEach(в => {
      const п = в.placeholder || '';
      if (!/^\s*🔍️?\s*/u.test(п)) return;
      в.placeholder = п.replace(/^\s*🔍️?\s*/u, '');
      в.setAttribute('data-pl-dn-lupa', '1');
    });
  }
  function мини() {
    document.querySelectorAll(СТАЯ).forEach(стая => { дорисувай(стая); надписи(стая); лупа(стая); });
  }
  // 🎈 „Пукни балончето“ (#bubGame, extras2.js:338) живее в <body>, извън стаята, и се пуска САМО от
  //   дневника. Краят му („🎈 N пукнати балончета!“, „По-леко ли е? 😊“, „Готово 💜“) — голи емоджита
  //   (мерено: dn20_gL_balon_kray.jpg). Обвиват се със същото обвий(); стилът — css/pl-dnevnik.css §50.
  //   🔒 Ключалката на дневника (#pinOverlay, extras.js:862 pinAsk) — също в <body>; заглавието
  //   „🔒 Дневникът е заключен“ се пише с textContent при всяко питане → при нов текст — наново.
  function балонче() {
    const С = window.BL_PL_DN_SVET;
    if (!С || !С.обвий) return;
    const цели = [];
    const о = document.getElementById('bubGame'); if (о) цели.push(...о.querySelectorAll('.bub-done p, .bub-done .jr-btn'));
    const п = document.getElementById('pinOverlay'); if (п) цели.push(...п.querySelectorAll('.pin-title'));
    цели.forEach(е => {
      const т = е.textContent || '';
      if (е.dataset.plDnT === т) return;
      е.dataset.plDnT = т;
      if (!т.trim() || е.querySelector('.pl-dn-em')) return;
      delete е.dataset.plDnW;
      С.обвий(е);
    });
  }
  let чака = false;
  function отложено() { if (чака) return; чака = true; setTimeout(() => { чака = false; try { мини(); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } }, 60); }
  document.addEventListener('bl:staya', () => { try { мини(); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } });   // 24.12 (v1057): и веднага при отваряне — преди първия кадър (helper.js)
  let чакаБ = false;
  function отложеноБ() { if (чакаБ) return; чакаБ = true; setTimeout(() => { чакаБ = false; try { балонче(); } catch (ex) { грешки.push(String((ex && ex.message) || ex)); } }, 60); }
  function върви() {
    const ов = document.getElementById('roomOverlay');
    if (!ов) return;
    new MutationObserver(отложено).observe(ов, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    мини();
    // #bubGame се ражда при първото „Играй!“, #pinOverlay — при първото питане за ПИН →
    //   гледаме само преките деца на <body> (рядко се менят) и закачаме наблюдател на всеки от двата
    const гледам = new Set();
    const закачи = () => { ['bubGame', 'pinOverlay'].forEach(id => { const о = document.getElementById(id); if (о && !гледам.has(о)) { гледам.add(о); new MutationObserver(отложеноБ).observe(о, { childList: true, subtree: true }); отложеноБ(); } }); };
    new MutationObserver(закачи).observe(document.body, { childList: true });
    закачи();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', върви); else върви();
  window.BL_PL_DN20 = { мини, грешки };
})();
/* край 20.10 */
