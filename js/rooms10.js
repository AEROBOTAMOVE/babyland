// ═══════════════════════════════════════════════════════════
// ROOMS 10 — ЪПГРЕЙДИТЕ ПО СТАИ, ПЕТИ ПАКЕТ (план 19, част 4)
//
// 😰 4.1.5  Страховете ми по седмици     👣 4.1.8  Ритниците по часове
// 🛒 4.1.10 Купих ли го — по приоритет   ⚖️ 4.2.8  Кога ще удвои теглото
// 🧷 4.2.10 Пелени: общо досега          ❓ 4.4.4  Прегледите: какво да питам
// 📅 4.5.2  Най-тежкият ти ден           📺 4.6.3  Екранното време
// 📖 4.6.7  Първите приказки             📄 4.7.5  Документите по възраст
// 📚 32 · гл.3 Подредба 3 + Ново 6 (23.12): една карта „Книжките“ + „Прочети я с твоя глас“ (bl_book_rec)
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => localDate(new Date());
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const sub = s => '<span class="jr-sub">' + s + '</span>';
  const fx = () => window.BL_FX || { confetti() {}, cheer() {}, buzz() {} };

  // ───────────────────────────────────────────────────────────
  // 📱 11.08 (обиколка по телефон) — четирите помощника, с които women2/women3
  //    вече излекуваха съседните стаи. Държим ги ЕДНАКВИ, за да не се разминат
  //    файловете в едно и също приложение.
  // ───────────────────────────────────────────────────────────
  // клавиатурата изяжда долната половина от екрана: полето, в което пращаме мама
  // да пише, трябва да е ВИДИМО след като тя изскочи. visualViewport е истинската
  // височина СЛЕД клавиатурата; innerHeight на Android не мърда.
  function фокус(t) {
    try { t.focus(); } catch (e) { return; }
    const виж = () => {
      const vv = window.visualViewport;
      const дъно = vv ? vv.height : window.innerHeight;
      const r = t.getBoundingClientRect();
      if (r.top < 8 || r.bottom > дъно - 8) {
        try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { t.scrollIntoView(); }
      }
    };
    виж(); setTimeout(виж, 320);
  }
  // 🔴 МЪЛЧАЛИВ БУТОН: тих ред точно под бутона, който казва какво стана.
  const каз = (котва, txt, полеЗаФокус) => {
    if (!котва || !котва.parentNode) return;
    let p = котва.nextElementSibling;
    if (!p || !p.classList || !p.classList.contains('r10-say')) {
      p = el('p', 'jr-privacy r10-say', '');
      p.style.whiteSpace = 'pre-wrap';
      p.style.overflowWrap = 'anywhere'; p.style.wordBreak = 'break-word'; p.style.minWidth = '0';
      // 32 · ПР38г (bl-ekrani, 24.12, мерено pr38bv_js_a11y): редът се ВМЪКВА с текста → четецът не го обявяваше. Обявява BL_FX.say
      //   (fx.js, вечно жив регион); без него — старото aria-live. ПЪТ НАЗАД: остави само setAttribute('aria-live', 'polite') и махни say долу.
      if (!(window.BL_FX && BL_FX.say)) p.setAttribute('aria-live', 'polite');
      котва.parentNode.insertBefore(p, котва.nextSibling);
    }
    p.textContent = txt; p.hidden = false;
    if (window.BL_FX && BL_FX.say) BL_FX.say(txt);
    clearTimeout(p._t); p._t = setTimeout(() => { p.hidden = true; }, 3600);
    if (полеЗаФокус) фокус(полеЗаФокус);
  };
  // 👆 ИЗМЕРЕНО с getBoundingClientRect: прагът за пръст е 44×44.
  const пръст = b => { b.style.minWidth = '44px'; b.style.minHeight = '44px'; return b; };
  // 🔴 една дълга дума без интервал разпъва картата — родителят реже, не прозорецът
  const реже = n => { n.style.overflowWrap = 'anywhere'; n.style.wordBreak = 'break-word'; n.style.minWidth = '0'; return n; };
  // 🔴 ИЗМЕРЕНО 11.08: „Копирано 💜“ се изписваше ПРЕДИ clipboard да отговори — а
  //    той хвърли NotAllowedError в конзолата. Мама вижда „копирано“, лепи и няма
  //    нищо. Телефон без share И без clipboard пък не правеше АБСОЛЮТНО нищо.
  function сподели(btn, txt, изходен) {
    const назад = () => { btn.textContent = изходен; };
    if (navigator.share) {
      navigator.share({ text: txt })
        .then(() => { btn.textContent = '✔ Изпратено'; setTimeout(назад, 1800); })
        .catch(() => каз(btn, 'Нищо не е изпратено — всичко си стои тук. 💜'));
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt)
        .then(() => { btn.textContent = '✔ Копирано'; setTimeout(назад, 1800); })
        .catch(() => каз(btn, 'Не успях да го копирам. Ето го — задръж пръст върху текста:\n\n' + txt));
      return;
    }
    каз(btn, 'Този телефон не ми дава да копирам. Ето го текста — задръж пръст върху него:\n\n' + txt);
  }
  const бгДата = s => { const d = new Date(s + 'T12:00'); return isNaN(d) ? String(s) : d.toLocaleDateString('bg-BG', { day: 'numeric', month: 'short' }); };

  const getBaby = () => load('bl_baby', { name: '', sex: '', birth: '' });
  const age = () => { const b = getBaby(); return b.birth && window.BL_AGE ? BL_AGE(b.birth) : null; };
  const pregWeek = () => {
    const lmp = window.BL_EXPECT ? BL_EXPECT.lmp() : load('bl_lmp', '');
    if (!lmp) return null;
    // 🤰 25.08 · ЕДНА сметка за целия проект: window.BL_PREG (js/data.js).
    //    Старият израз мереше UTC полунощ срещу тукашно време — в София 2-3 часа
    //    разлика — и всеки седми ден между 00:00 и 02:00 даваше ЕДНА СЕДМИЦА
    //    ПО-МАЛКО (измерено: 1.6% от 5760 мига). BL_PREG брои КАЛЕНДАРНИ дни
    //    между две МЕСТНИ полунощи, тоест часът не може да измести числото.
    //    Резервният изход остава НАРОЧНО: не се ли зареди data.js, поведението е
    //    точно старото. ПЪТ НАЗАД: махни лявата страна на `?`.
    const w = (window.BL_PREG ? BL_PREG.седмица(lmp) : Math.floor((Date.now() - new Date(lmp)) / 604800000));
    return (w >= 1 && w <= 45) ? w : null;
  };

  // ═══════════ 😰 4.1.5 СТРАХОВЕТЕ МИ ПО СЕДМИЦИ ═══════════
  // Записва ги. И ѝ ги връща по-късно — за да види, че е издържала.

  function fearsCard() {
    const w = pregWeek();
    if (!w) return null;
    const c = card('От какво ме е страх 😰 ' + sub('пиши го — после ще ти го върна'));
    // 🟡 11.08: старият страх се връщаше ВЕЧНО — един и същ, при всяко влизане,
    //    без начин да се затвори. Сега има изход: „вече не ме плаши“ го маркира
    //    и на негово място идва следващият. ПЪТ НАЗАД: полето `ok` само се
    //    пропуска при показване — нищо не се трие, а бутонът „↩ върни го“ го
    //    сваля обратно веднага след натискане.
    const кутия = el('div', '');
    c.appendChild(кутия);
    function върнатият() {
      кутия.innerHTML = '';
      const мои = load('bl_fears', []);
      const i = мои.findIndex(f => f && !f.ok && w - f.w >= 6);
      if (i < 0) return;
      const стар = мои[i];
      const b = el('div', 'fr-old');
      b.innerHTML = `<p class="fr-h">📬 На <strong>${esc(window.BL_REDNA ? BL_REDNA(стар.w) : стар.w + '-та')} седмица</strong> те беше страх от това:</p>
        <p class="fr-q">„${esc(стар.t)}“</p>
        <p class="jr-privacy">Минаха ${w - стар.w} седмици. Как ти се вижда сега?</p>`;
      реже(b.querySelector('.fr-q'));
      const ок = пръст(el('button', 'jr-chip', '🌤️ Вече не ме плаши')); ок.type = 'button';
      ок.addEventListener('click', () => {
        const сега = load('bl_fears', []);           // ПРЯСНО — не копието от рисуването
        const j = сега.findIndex(f => f && !f.ok && f.t === стар.t && f.w === стар.w);
        if (j < 0) { върнатият(); return; }
        сега[j].ok = today(); save('bl_fears', сега);
        кутия.innerHTML = '';
        const каре = el('div', 'fr-old');
        каре.innerHTML = '<p class="fr-h">🌤️ Издържала си го.</p><p class="jr-privacy">Този страх мина. Запомни, че и следващият ще мине.</p>';
        кутия.appendChild(каре);
        const назад = пръст(el('button', 'jr-chip', '↩ върни го')); назад.type = 'button';
        назад.addEventListener('click', () => {
          const пак = load('bl_fears', []);
          const k = пак.findIndex(f => f && f.t === стар.t && f.w === стар.w);
          if (k >= 0) { delete пак[k].ok; save('bl_fears', пак); }
          върнатият();
        });
        каре.appendChild(назад);
        fx().buzz(10);
      });
      b.appendChild(ок);
      кутия.appendChild(b);
    }
    върнатият();
    const t = реже(el('textarea', 'jr-paper')); t.rows = 2;
    t.style.width = '100%'; t.style.boxSizing = 'border-box';
    t.placeholder = 'Какво те плаши тази седмица…';
    t.setAttribute('aria-label', 'Какво те плаши тази седмица');
    const btn = el('button', 'jr-btn', '✍️ Запиши го'); btn.type = 'button';
    const out = реже(el('p', 'jr-privacy', ''));
    out.setAttribute('aria-live', 'polite');
    // 💜 упгрейд: празнотата не е доказателство — показваме последното записано,
    //    за да види, че думите ѝ са стигнали някъде.
    function покажиПоследно() {
      const мои = load('bl_fears', []);
      if (!мои.length) { out.innerHTML = ''; return; }
      const п = мои[мои.length - 1];
      out.innerHTML = `Записани: <strong>${мои.length}</strong> · последното (${esc(бгДата(п.d))}): „${esc(String(п.t).slice(0, 70))}${String(п.t).length > 70 ? '…' : ''}“`;
    }
    покажиПоследно();
    btn.addEventListener('click', () => {
      const txt = t.value.trim();
      // празното поле вече мига и взима курсора (polish.js) — но казваме и защо
      if (!txt) { каз(btn, '✍️ Напиши какво те плаши — и после бутни „Запиши го“.', t); return; }
      // 🔴 известният клас: `мои` се четеше при РИСУВАНЕТО и после се записваше
      //    отгоре. Ако междувременно е пипано другаде (или картата стои отворена
      //    от вчера), записът трие чуждото. Четем ПРЯСНО вътре в слушателя.
      const мои = load('bl_fears', []);
      мои.push({ w, t: txt.slice(0, 4000), d: today() });
      // 🔴🔴 25.08 (dev/lazhliv_uspeh.js): най-скъпият вид — записът хвърляше
      //    отговора си, полето се чистеше НА СЪЩИЯ РЕД и отдолу пишеше
      //    „Записано ✔". При пълна памет страхът, който тя току-що е събрала
      //    смелост да напише, изчезваше ДВА пъти: от паметта и от екрана.
      //    ЖЕЛЯЗНО: полето се чисти САМО след потвърден запис.
      //    `save` вече вика BL_ZAPIS_PADNA (rooms10.js:14).
      if (!save('bl_fears', мои)) return;
      t.value = '';
      покажиПоследно();
      каз(btn, 'Записано ✔ Ще ти го покажа пак след няколко седмици.');
      fx().buzz(8);
    });
    c.appendChild(t); c.appendChild(btn); c.appendChild(out);
    return c;
  }

  // ═══════════ 👣 4.1.8 РИТНИЦИТЕ ПО ЧАСОВЕ ═══════════

  function kicksClockCard() {
    const w = pregWeek();
    if (!w || w < 24) return null;
    const c = card('Кога рита най-много 👣 ' + sub('неговият ритъм, не книжният'));
    const g = el('div', 'kc-grid');
    const бел = el('p', 'jr-privacy', ''); бел.setAttribute('aria-live', 'polite');
    const колони = [];
    for (let h = 0; h < 24; h++) {
      const b = el('div', 'kc-bar');
      const кол = el('div', 'kc-col');
      кол.appendChild(b);
      if (h % 6 === 0) кол.appendChild(el('span', 'kc-l', h + 'ч'));
      g.appendChild(кол);
      колони.push(b);
    }
    // 🔗 11.08 (обиколка): в СЪЩАТА стая стои „Брояч на ритания 👣“ (rooms2.js),
    //    който пише в bl_kicks. Тази карта четеше само своя bl_kicks_log и на
    //    мама, броила по десет ритника цяла седмица, ѝ казваше „Отбелязани: 0“.
    //    Празно поле не е доказателство: четем и двете. Всяка завършена десетка
    //    влиза като едно наблюдение в своя час — това е момент, в който детето
    //    Е било активно, а тъкмо часът мерим тук.
    function данни() {
      const мои = load('bl_kicks_log', []).filter(x => isFinite(+x));
      const десетки = load('bl_kicks', []).filter(x => x && isFinite(+x.ts)).map(x => +x.ts);
      return { мои, всички: мои.concat(десетки), десетки: десетки.length };
    }
    function рисувай() {
      const d = данни();
      const часове = new Array(24).fill(0);
      d.всички.forEach(ts => { const h = new Date(ts).getHours(); if (!isNaN(h)) часове[h]++; });
      const макс = Math.max(1, ...часове);
      колони.forEach((b, h) => {
        b.style.setProperty('--h', Math.max(4, Math.round(часове[h] / макс * 100)) + '%');
        b.classList.toggle('kc-top', часове[h] === макс && макс > 1);
        // 📱 title не се вижда с пръст — казваме го и на четеца
        b.title = h + ':00 — ' + часове[h];
        b.setAttribute('role', 'img');
        b.setAttribute('aria-label', h + ' часа: ' + часове[h] + (часове[h] === 1 ? ' движение' : ' движения'));
      });
      const общо = d.всички.length;
      const пик = часове.indexOf(макс);
      const отДруга = d.десетки ? ` <small>(${d.десетки} от тях идват от „Брояч на ритания“ в тази стая)</small>` : '';
      бел.innerHTML = общо < 8
        ? `Отбелязани: <strong>${общо}</strong>. Като станат десетина, ще видиш кога е най-активно.${отДруга}`
        : `Най-често мърда около <strong>${пик}:00</strong>. Това е неговият часовник — запомни го, ще ти е нужен и след раждането.${отДруга}`;
    }
    c.appendChild(g);
    const b = el('button', 'jr-btn', '👣 Усетих ритник сега'); b.type = 'button';
    // 🔴 ИЗМЕРЕНО 11.08: тук стоеше `c.replaceWith(kicksClockCard())` — цялата
    //    карта се подменяше при всеки тап и с нея изчезваше 📍 „Закачи най-отгоре“,
    //    който други файлове закачат СЛЕД рисуването (измерено: pin преди=да,
    //    след тап=не). Пречертаваме СТЪЛБОВЕТЕ, не картата.
    b.addEventListener('click', () => {
      const записи = load('bl_kicks_log', []);   // ПРЯСНО вътре в слушателя
      записи.push(Date.now());
      save('bl_kicks_log', записи.slice(-400));
      рисувай(); fx().buzz(10);
      каз(b, 'Отбелязах го ✔');
      назад.hidden = false;
      clearTimeout(назад._t); назад._t = setTimeout(() => { назад.hidden = true; }, 12000);
    });
    // ↩ път назад за грешния тап (мама държи телефона с една ръка)
    const назад = пръст(el('button', 'jr-chip', '↩ не беше ритник')); назад.type = 'button'; назад.hidden = true;
    назад.addEventListener('click', () => {
      const записи = load('bl_kicks_log', []);
      if (!записи.length) { каз(назад, 'Няма какво да върна.'); return; }
      записи.pop(); save('bl_kicks_log', записи);
      рисувай(); назад.hidden = true;
      каз(b, 'Върнах го — последното отбелязване го няма.');
    });
    c.appendChild(b); c.appendChild(назад); c.appendChild(бел);
    рисувай();
    return c;
  }

  // ═══════════ 🛒 4.1.10 КУПИХ ЛИ ГО ═══════════

  const КУПУВАНЕ = [
    ['🔴 Трябва ПРЕДИ раждането', [
      'Столче за кола (без него не ви пускат от болницата)',
      'Място за спане — кошара или креватче',
      'Пелени за новородено (една пачка, не десет)',
      '5-6 бодита и 5-6 гащеризончета',
      'Мокри кърпички без аромат',
      'Одеялце или спален чувал'
    ]],
    ['🟡 Може и след това', [
      'Количка (мерят се стълбите и багажникът първо)',
      'Вана за къпане',
      'Носилка или кенгуру',
      'Кърмачески сутиени (размерът се разбира после)',
      'Помпа за кърма',
      'Монитор за бебето'
    ]],
    ['⚪ Ще видиш дали ти трябва', [
      'Шезлонг / люлка (за БУДЕН престой — не е място за спане)',
      'Стерилизатор (тенджера с вода върши работа)',
      'Затоплящ уред за шишета',
      'Специална възглавница за кърмене',
      'Гнездо за спане (за буден престой до теб — бебето не спи в него)',
      'Бебефон с видео'
    ]]
  ];
  // 🔴 05.08 (одит г11, №167): чантата се опитваше да се отметне от купеното,
  //    но сравняваше складовия КЛЮЧ („🔴 Трябва ПРЕДИ раждането|2"), не името на
  //    нещото — условие, което не можеше да е истина при никакви данни. Даваме
  //    истинските имена навън, за да сравнява preg20.js по СЪДЪРЖАНИЕ.
  window.BL_BUY_ITEMS = КУПУВАНЕ;

  function buyCard() {
    if (!pregWeek()) return null;
    const c = card('Купих ли го 🛒 ' + sub('подредено по това кога наистина трябва'));
    c.appendChild(el('p', 'jr-privacy',
      'Списъците в магазините са дълги, защото магазините продават. Този е подреден по <strong>кога ти трябва</strong>.'));
    const мои = load('bl_buy', {});
    // В1.6: 19 бутона на стена бяха непроходими. Групите се сгъват —
    // отворена е само първата НЕзавършена; другите са един ред с брояч.
    let първаОтворена = false;
    КУПУВАНЕ.forEach(([загл, неща]) => {
      const готови = неща.filter((н, i) => мои[загл + '|' + i]).length;
      const завършена = готови === неща.length;
      const отвори = !първаОтворена && !завършена;
      if (отвори) първаОтворена = true;

      const глава = el('button', 'mk-h mk-fold' + (отвори ? ' open' : '')); глава.type = 'button';
      глава.innerHTML = `<span>${esc(загл)}</span><span class="mk-cnt">${завършена ? '✔ готово' : готови + ' / ' + неща.length}</span><span class="mk-arrow">${отвори ? '▾' : '▸'}</span>`;
      глава.setAttribute('aria-expanded', отвори ? 'true' : 'false');
      c.appendChild(глава);
      const тяло = el('div', 'mk-body');
      тяло.hidden = !отвори;
      неща.forEach((н, i) => {
        const к = загл + '|' + i;
        const r = реже(el('button', 'qd-row' + (мои[к] ? ' done' : ''))); r.type = 'button';
        r.innerHTML = `<span class="jr-check">${мои[к] ? '✔' : ''}</span><span>${esc(н)}</span>`;
        r.setAttribute('aria-pressed', мои[к] ? 'true' : 'false');
        r.addEventListener('click', () => {
          // 🔴 известният клас: складът се четеше ВЕДНЪЖ при рисуването. Чантата
          //    за родилния дом (preg20.js) чете същия ключ — а една карта, стояла
          //    отворена от снощи, записваше вчерашното копие отгоре. Прясно.
          const сега = load('bl_buy', {});
          сега[к] = !сега[к];
          // 🔴 25.08 (dev/pylna_pamet.js, пълна памет): „✔" се пускаше и когато
          //    записът е паднал — списъкът за купуване изглеждаше отметнат, а на
          //    другия ден беше празен. Отметката тръгва само след потвърден запис.
          if (!save('bl_buy', сега)) return;
          r.classList.toggle('done', !!сега[к]);
          r.setAttribute('aria-pressed', сега[к] ? 'true' : 'false');
          r.querySelector('.jr-check').textContent = сега[к] ? '✔' : '';
          const г = неща.filter((x, j) => сега[загл + '|' + j]).length;
          глава.querySelector('.mk-cnt').textContent = г === неща.length ? '✔ готово' : г + ' / ' + неща.length;
          fx().buzz(5);
        });
        тяло.appendChild(r);
      });
      c.appendChild(тяло);
      глава.addEventListener('click', () => {
        тяло.hidden = !тяло.hidden;
        глава.classList.toggle('open', !тяло.hidden);
        глава.setAttribute('aria-expanded', тяло.hidden ? 'false' : 'true');
        глава.querySelector('.mk-arrow').textContent = тяло.hidden ? '▸' : '▾';
      });
    });
    // 🚨 22.07 (армия, RED): списъкът предлагаше „Гнездо за спане“ и
    //   „Шезлонг/люлка“ като най-обикновени покупки, а собствената библиотека
    //   на приложението ги нарежда сред нещата с реален риск за съня. Мама
    //   отмяташе реда и купуваше точно това, което Вита ѝ забранява две стаи
    //   по-нататък. Редовете остават (индексни ключове!), но истината е тук.
    c.appendChild(el('p', 'jr-privacy',
      '🛏️ За спане важи едно, независимо какво пише на кутията: <strong>по гръб, на твърд равен матрак, в празно легло</strong>. ' +
      'Гнезда, шезлонги, люлки, позиционери, обиколници и възглавнички са за буден престой до теб — бебето не спи в тях.'));
    return c;
  }

  // ═══════════ ⚖️ 4.2.8 КОГА ЩЕ УДВОИ ТЕГЛОТО ═══════════

  function doubleCard() {
    const a = age();
    // проход 4: теглата се пазят в bl_growth с поле .w (rooms2 калкулатор), НЕ в
    // несъществуващия bl_weights/.kg → картата никога не се раждаше. Съживена от
    // вече дадените ѝ мерки, без нищо ново да се въвежда.
    // 🔴 ИЗМЕРЕНО 11.08 (обиколка по картите): картата смяташе с каквото завари.
    //    Мерено на живо: тегло „3,2“ (със запетая, както го пише български
    //    телефон) → „~Invalid Date · NaN кг · след NaN дни“; запис без дата →
    //    „удвоява на 27.06.2070 г., след 16026 дни“; две мерки в ЕДИН ден
    //    (мама поправя сгрешено число) → 0.1 кг се размяташе като дневен темп
    //    и картата обещаваше удвояване след месец. Сега броим само мерки, които
    //    СА число и СА дата, и искаме поне седмица между първата и последната —
    //    иначе честно си казваме, че още не мога.
    const записи = load('bl_growth', []).filter(x => {
      if (!x || !x.d) return false;
      const t = new Date(x.d + (String(x.d).length === 10 ? 'T12:00' : ''));
      return !isNaN(t) && isFinite(+x.w) && +x.w > 0;
    });
    if (!a || записи.length < 2) return null;
    const c = card('Кога ще удвои теглото ⚖️ ' + sub('от ТВОИТЕ мерки, не от таблица'));
    const дата = x => new Date(x.d + (String(x.d).length === 10 ? 'T12:00' : ''));
    const с = записи.slice().sort((x, y) => дата(x) - дата(y));
    const първо = с[0], последно = с[с.length - 1];
    const дни = Math.round((дата(последно) - дата(първо)) / 86400000);
    const темп = дни > 0 ? (+последно.w - +първо.w) / дни : 0;   // кг на ден
    const цел = +първо.w * 2;
    // „вече го удвои“ е ФАКТ от мерките — не зависи от темп, затова е пръв
    if (+последно.w >= цел) {
      c.appendChild(el('p', 'db-big', `🎉 Вече го удвои!`));
      c.appendChild(el('p', 'jr-privacy', `От <strong>${esc(+първо.w)} кг</strong> до <strong>${esc(+последно.w)} кг</strong>. Обикновено става около 4-6 месеца — но „обикновено“ не е закон.`));
      return c;
    }
    if (дни < 7) {
      c.appendChild(el('p', 'jr-privacy', 'Мерките ти са много близо една до друга — за темп ми трябва поне седмица между първата и последната. Отбележи теглото пак след няколко дни и ще сметна.'));
      return c;
    }
    if (темп <= 0) {
      c.appendChild(el('p', 'jr-privacy', 'Още нямам достатъчно мерки, за да смятам темпа. Отбележи теглото няколко пъти.'));
      return c;
    }
    const остават = Math.round((цел - +последно.w) / темп);
    const кога = new Date(Date.now() + остават * 86400000);
    c.appendChild(el('p', 'db-big', `~${кога.toLocaleDateString('bg-BG')}`));
    c.appendChild(el('p', 'jr-privacy',
      `При сегашния му темп ще удвои първото измерено тегло (<strong>${esc(+първо.w)} кг</strong> → ${цел.toFixed(1)} кг) някъде след <strong>${window.BL_BROI ? BL_BROI(остават, 'ден', 'дни') : остават + ' ' + (остават === 1 ? 'ден' : 'дни')}</strong>.<br>
       <small>Сметнато от ${с.length} твои мерки за ${дни} дни. Това е игра с числата, не прогноза — бебетата не растат по линия, а на пристъпи.</small>`));
    return c;
  }

  // ═══════════ 🧷 4.2.10 ПЕЛЕНИ: ОБЩО ДОСЕГА ═══════════

  function diapersTotalCard() {
    const a = age();
    const d = load('bl_diapers', {});
    // проход 3 T15: bl_diapers пази ОБЕКТИ { wet, dirty } — старото +x беше NaN→0,
    // затова картата НИКОГА не се показваше. Смятаме wet+dirty и броим само дни
    // с реален запис (иначе празни дни смъкват средното — капанът от rooms17).
    // 🟡 11.08 (обиколка във времето): ден-ключ с БЪДЕЩА дата (сбъркан телефонен
    //    часовник, който после се сверява, или прелетян часови пояс) влизаше
    //    наравно с миналите. Измерено наживо: bl_diapers['2026-08-13'] при днешна
    //    дата 11.08 → „Отбелязани за 2 дни · средно 9.0 на ден“, тоест средното
    //    се дели на ден, който още не е дошъл — а картата се казва „досега“.
    //    НЕ трие нищо: ключът си стои в localStorage и се появява САМ, щом този
    //    ден настъпи. Низовете 'ГГГГ-ММ-ДД' се сравняват коректно като текст.
    //    ПЪТ НАЗАД: махни `&& k <= днес`.
    const днес = today();
    const дниЗапис = Object.keys(d).filter(k => { const x = d[k] || {}; return (+x.wet || 0) + (+x.dirty || 0) > 0 && k <= днес; });
    const общо = дниЗапис.reduce((s, k) => { const x = d[k] || {}; return s + (+x.wet || 0) + (+x.dirty || 0); }, 0);
    if (!общо) return null;
    const c = card('Пелени: общо досега 🧷 ' + sub('числото, което никой не ти казва'));
    const дни = дниЗапис.length;
    const средно = (общо / Math.max(1, дни)).toFixed(1);
    c.appendChild(el('p', 'db-big', общо));
    const минути = общо * 3;
    const часове = Math.round(минути / 60);
    // 🟡 11.08 (обиколка във времето): в първите дни числото беше малко и редът
    //    излизаше „това са 1 часа от живота ти“, а при съвсем малко — „0 часа“.
    //    Числото и думата до него не бива да си противоречат.
    const времеТекст = часове < 1 ? `<strong>${минути} минути</strong>`
      : `<strong>${часове} ${часове === 1 ? 'час' : 'часа'}</strong>`;
    c.appendChild(el('p', 'jr-privacy',
      `Отбелязани за <strong>${дни}</strong> ${дни === 1 ? 'ден' : 'дни'} · средно <strong>${средно}</strong> на ден.<br>
       По около 3 минути всяка — това са ${времеТекст} от живота ти. Никой няма да ти благодари за тях. Аз ти благодаря.`));
    // 🔴 ИЗМЕРЕНО 11.08: бутонът пишеше „Копирано 💜“ ВЕДНАГА, без да чака
    //    clipboard — а в конзолата стоеше NotAllowedError („Document is not
    //    focused“). Мама вижда „копирано“, лепи в чата и няма нищо. А телефон
    //    без share И без clipboard (всеки http, всеки стар WebView) не правеше
    //    абсолютно НИЩО при натискане. Общият помощник чака отговора и при
    //    отказ показва самия текст, за да го вземе с пръст.
    const ЕТИКЕТ = '📤 Сподели числото';
    const b = пръст(el('button', 'jr-chip', ЕТИКЕТ)); b.type = 'button';
    b.addEventListener('click', () => {
      const т = `${window.BL_BROI ? BL_BROI(общо, 'пелена', 'пелени') : общо + ' ' + (общо === 1 ? 'пелена' : 'пелени')}. ${часове < 1 ? минути + ' минути' : часове + (часове === 1 ? ' час' : ' часа')}. И нито едно „благодаря“. 😄 (Бейби Ленд)`;
      сподели(b, т, ЕТИКЕТ);
    });
    c.appendChild(b);
    return c;
  }

  // ═══════════ ❓ 4.4.4 ПРЕГЛЕДИТЕ: КАКВО ДА ПИТАМ ═══════════

  const ПИТАЙ = [
    [0, 2, ['Наддава ли достатъчно?', 'Жълтеницата минава ли както трябва?', 'Пъпчето наред ли е?', 'Кога е следващата ваксина?', 'Витамин D — колко и докога?']],
    [2, 5, ['Как е по кривата на растежа?', 'Реакцията от ваксината нормална ли беше?', 'Кога започваме захранване?', 'Колко трябва да спи на тази възраст?', 'Тортиколис/предпочита ли една страна?']],
    [5, 9, ['Захранването върви ли както трябва?', 'Трябва ли добавка желязо?', 'Зъбите — има ли за какво да се тревожа?', 'Сяда ли навреме?', 'Кръвна картина трябва ли?']],
    [9, 12, ['Пълзи и се изправя ли както трябва?', 'Бърбори ли достатъчно за възрастта?', 'Храненето — достатъчно ли е разнообразно?', 'Кога е следващата ваксина?', 'Слух и зрение — проверявали ли сме ги?']],
    [12, 14, ['Прохождането в срок ли е?', 'Кога спираме шишето?', 'Говори ли достатъчно?', 'Кога е следващата ваксина?', 'Слух и зрение — проверявали ли сме ги?']],
    [14, 99, ['Расте ли по своята крива?', 'Речта в норма ли е?', 'Храненето — да се тревожа ли за избирателността?', 'Кога е следващият профилактичен?', 'Зъболекар — кога за първи път?']]
  ];

  function askPedCard(опц) {
    const a = age();
    if (!a) return null;
    const набор = ПИТАЙ.find(([x, y]) => a.months >= x && a.months < y) || ПИТАЙ[ПИТАЙ.length - 1];
    // 25.11 (одит G-09): опц.вградена → не карта, а блок вътре в „Бележка за прегледа 🩺“ (rooms3.js).
    //    Всичко останало е същото: същите 5 реда, същият ключ, същото еднократно пренасяне на bl_qped.
    //    ПЪТ НАЗАД: без опц (или BL_ZA_PREGLEDA_VKL = false) — самостоятелната карта както досега.
    const вградена = !!(опц && опц.вградена);
    let c;
    if (вградена) { c = el('div', 'qd-age'); c.appendChild(el('h5', 'jr-elabel', 'Въпроси за тази възраст ❓')); }
    else c = card('Какво да питам педиатъра ❓ ' + sub('за тази възраст'));
    // 💭 11.08 (обиколка като майка): петте реда се отмятаха в bl_qped и оттам
    //    не мърдаха. В същата стая обаче стои „Какво искам да го попитам 💭“
    //    (checkups.js), която изрично обещава „Списъкът е един и същ навсякъде“,
    //    и „Бележка за прегледа“, която печата ТОЗИ списък. Мама отмяташе „Кога
    //    е следващата ваксина?“ с мисълта, че си го е записала — в кабинета го
    //    нямаше. Сега ✔ значи „записах си го“ и въпросът влиза в общия ключ
    //    (bl_doc_questions). Отметката се ЧЕТЕ от него, за да не се разминат
    //    двете карти, ако тя изтрие въпроса другаде.
    //    Път назад: bl_qped не се трие — старите отметки се пренасят веднъж
    //    (флаг bl_qped_merged) и записът остава непокътнат.
    const ОБЩ = 'bl_doc_questions';
    try {
      if (localStorage.getItem('bl_qped_merged') === null) {
        const стари = load('bl_qped', {});
        const общ = load(ОБЩ, []);
        ПИТАЙ.forEach(([от, , въпроси]) => въпроси.forEach((q, i) => {
          if (стари[от + '|' + i] && !общ.includes(q)) общ.push(q);
        }));
        save(ОБЩ, общ.slice(-30));
        localStorage.setItem('bl_qped_merged', '1');
      }
    } catch (e) {}
    // 🔴 ИЗМЕРЕНО 11.08 (обиколка по картите): редът долу обещава „Отметнатото
    //    влиза в «Какво искам да го попитам 💭» в тази стая“ — а картата 💭 стои
    //    на ЕДИН екран разстояние НАД тази и НЕ се пречертаваше. Измерено:
    //    отмятам „Сяда ли навреме?“ → списъкът горе остава без него, докато не
    //    изляза и не вляза пак в стаята. Мама решава, че не се е записало, и го
    //    добавя на ръка → същият въпрос два пъти в кабинета.
    //    checkups.js изрично е оставил кука за това: `вбокс._пречертай`.
    const ръцете = () => [...document.querySelectorAll('#roRoom .ck-q, #roRoom .ck-qs')];
    const освежиСъседа = () => ръцете().forEach(б => { try { if (typeof б._пречертай === 'function') б._пречертай(); } catch (e) {} });
    const редове = [];
    набор[2].forEach(q => {
      const има = load(ОБЩ, []).includes(q);
      const r = реже(el('button', 'qd-row' + (има ? ' done' : ''))); r.type = 'button';
      r.setAttribute('aria-pressed', има ? 'true' : 'false');
      r.innerHTML = `<span class="jr-check">${има ? '✔' : ''}</span><span>${esc(q)}</span>`;
      const сложи = състояние => {
        r.classList.toggle('done', състояние);
        r.setAttribute('aria-pressed', състояние ? 'true' : 'false');
        r.querySelector('.jr-check').textContent = състояние ? '✔' : '';
      };
      редове.push(() => сложи(load(ОБЩ, []).includes(q)));
      r.addEventListener('click', () => {
        const общ = load(ОБЩ, []);
        const j = общ.indexOf(q);
        if (j >= 0) общ.splice(j, 1); else общ.push(q);
        // 🔴 25.08 (dev/lazhliv_uspeh.js): отметката светваше и „Записах го в
        //    списъка за лекаря ✔" излизаше и при паднал запис — а въпросът не
        //    стигаше нито до 💭 картата, нито до бележката за прегледа.
        if (!save(ОБЩ, общ.slice(-30))) return;
        сложи(j < 0);
        каз(r, j < 0 ? 'Записах го в списъка за лекаря ✔' : 'Махнах го от списъка.');
        освежиСъседа();
        fx().buzz(6);
      });
      c.appendChild(r);
    });
    // и обратната посока: изтрие ли въпрос в 💭 картата, ✔ тук трябва да падне.
    // Слушателят си отива сам, щом стаята се пречертае (картата се откача).
    document.addEventListener('click', function пази(e) {
      if (!c.isConnected) { document.removeEventListener('click', пази, true); return; }
      if (c.contains(e.target)) return;
      setTimeout(() => { if (c.isConnected) редове.forEach(f => f()); }, 0);
    }, true);
    c.appendChild(el('p', 'jr-privacy', вградена
      ? 'Отметнатото влиза в списъка ти по-горе и в печата.'
      : 'Отметнатото влиза в „Какво искам да го попитам 💭“ и в „Бележка за прегледа“.'));
    c.appendChild(el('p', 'jr-privacy', 'Няма глупав въпрос. Питай и за най-дребното.'));
    return c;
  }
  // 25.11 (одит G-09): за „Бележка за прегледа 🩺“ (rooms3.js) — вградения блок. ПЪТ НАЗАД: BL_ZA_PREGLEDA_VKL = false.
  window.BL_PITAY_PED = askPedCard;

  // ═══════════ 📅 4.5.2 НАЙ-ТЕЖКИЯТ ТИ ДЕН ═══════════

  const ДНИ = ['неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'събота'];

  function hardDayCard() {
    // проход 4: чекините се пазят в bl_checkins (мн.ч.) с поле .m — не в
    // несъществуващия bl_checkin/.mood → картата никога не се раждаше.
    const чек = load('bl_checkins', {});
    const ключове = Object.keys(чек);
    if (ключове.length < 10) return null;
    const c = card('Най-тежкият ти ден 📅 ' + sub('от отговорите ти на „Как си днес“'));
    const сума = new Array(7).fill(0), брой = new Array(7).fill(0);
    ключове.forEach(д => {
      const v = typeof чек[д] === 'number' ? чек[д] : (чек[д] && чек[д].m);
      if (typeof v !== 'number') return;
      const w = new Date(д).getDay();
      if (isNaN(w)) return;
      сума[w] += v; брой[w]++;
    });
    const ср = сума.map((s, i) => брой[i] ? s / брой[i] : null);
    // 🔴 г13/86: без праг ден с ЕДИН чекин можеше да стане „най-тежкият“, а
    //   съседната bestHourCard (rooms14.js:154) иска поне 2 — двете карти в една
    //   стая печатаха противоположни присъди кой ден е тежък. Един език.
    const валидни = ср.map((x, i) => [x, i]).filter(([x, i]) => x !== null && брой[i] >= 2);
    if (валидни.length < 3) {
      c.appendChild(el('p', 'jr-privacy', 'Още малко чекини и ще ти покажа кой ден те мачка най-много.'));
      return c;
    }
    const най_тежък = валидни.reduce((a, b) => a[0] < b[0] ? a : b);
    const най_лек = валидни.reduce((a, b) => a[0] > b[0] ? a : b);
    const g = el('div', 'hd-grid');
    for (let i = 1; i <= 7; i++) {
      const d = i % 7;
      const v = ср[d];
      const b = el('div', 'hd-col');
      b.innerHTML = `<div class="hd-bar" style="--h:${v === null ? 6 : Math.round(v / 5 * 100)}%"></div>
        <span class="hd-l">${ДНИ[d].slice(0, 2)}</span>`;
      // 📱 стълбчетата бяха ням шарен ред: без число, без ден, без обяснение
      //    накъде е „по-тежко“. title не се вижда с пръст → и aria-label.
      const мярка = v === null ? 'няма чекин'
        : (брой[d] < 2 ? 'само 1 чекин — малко е, за да броя' : 'средно ' + v.toFixed(1) + ' от 5 · ' + брой[d] + ' чекина');
      b.title = ДНИ[d] + ' — ' + мярка;
      b.setAttribute('role', 'img');
      b.setAttribute('aria-label', ДНИ[d] + ': ' + мярка);
      if (v !== null && брой[d] < 2) b.classList.add('hd-thin'), b.style.opacity = '.5';
      if (d === най_тежък[1]) b.classList.add('hd-worst');
      g.appendChild(b);
    }
    c.appendChild(g);
    // „във“ пред дума, започваща с в/ф — иначе картата чете като чужд превод
    const вДен = д => (д[0] === 'в' || д[0] === 'ф' ? 'във ' : 'в ') + '<strong>' + д + '</strong>';
    c.appendChild(el('p', 'jr-privacy',
      `По-нисък стълб = по-тежък ден. Най-тежко ти е ${вДен(ДНИ[най_тежък[1]])}, най-леко ${вДен(ДНИ[най_лек[1]])}.<br>
       <small>Броя само дни с поне 2 чекина — иначе един случаен ден щеше да съди цялата седмица. Знаейки го, можеш да не планираш нищо тежко точно тогава. Това е малка власт, но е власт.</small>`));
    return c;
  }

  // ═══════════ 📺 4.6.3 ЕКРАННОТО ВРЕМЕ ═══════════

  function screenCard() {
    const a = age();
    const c = card('Екранното време 📺 ' + sub('брояч без вина'));
    const out = el('p', 'db-big', '0 мин.');
    const row = el('div', 'jr-quick');
    // 🔴 известният клас: `st` се четеше веднъж при рисуването. Пишем прясно.
    const четиДнес = () => +(load('bl_screen', {})[today()] || 0);
    const пиши = v => { const s = load('bl_screen', {}); s[today()] = v; save('bl_screen', s); };
    let преди = null;                       // за „↩ върни“ след нулиране
    // 32 · 3.Н15 (22.12): един ден не казва нищо, седмицата казва нещо, без да съди — 7 плюшени стълбчета
    //   (последните 7 дни от същия bl_screen) и „средно N мин./ден“ само от дните със запис. ПЪТ НАЗАД: махни „седм“.
    const седм = el('div', 'sc-week'); седм.setAttribute('role', 'img');
    const ДН = ['Н', 'П', 'В', 'С', 'Ч', 'П', 'С'];
    function седмица() {
      const s = load('bl_screen', {});
      const дни = [];
      for (let i = 6; i >= 0; i--) { const д = new Date(Date.now() - i * 864e5); const к = localDate(д); дни.push({ д, има: к in s, v: +(s[к] || 0) }); }
      const сЗапис = дни.filter(x => x.има);
      const връх = Math.max(60, ...дни.map(x => x.v));
      const ср = сЗапис.length ? Math.round(сЗапис.reduce((a, x) => a + x.v, 0) / сЗапис.length) : 0;
      седм.innerHTML = '<div class="sc-bars">' + дни.map((x, i) => '<span class="sc-col' + (i === 6 ? ' sc-dnes' : '') + '"><i style="transform:scaleY(' + (x.v / връх).toFixed(3) + ')"></i><b>' + ДН[x.д.getDay()] + '</b></span>').join('') + '</div>' +
        (сЗапис.length > 1 ? '<p class="sc-avg">средно <strong>' + ср + ' мин./ден</strong> · от ' + сЗапис.length + ' дни със запис</p>' : '');
      седм.setAttribute('aria-label', 'Последните 7 дни: ' + дни.map(x => x.v + ' мин.').join(', ') + (сЗапис.length > 1 ? '. Средно ' + ср + ' минути на ден.' : ''));
    }
    const обнови = () => { out.textContent = четиДнес() + ' мин.'; коментар(); седмица(); };
    [10, 20, 30].forEach(м => {
      const b = пръст(el('button', 'jr-chip', '+' + м)); b.type = 'button';
      // ♿ 11.08 (клавиатура-четец): „+10" се чете като голо число — без мерната
      //    единица не личи, че са минути.
      b.setAttribute('aria-label', 'Още ' + м + ' минути');
      b.addEventListener('click', () => { const стара = четиДнес(); пиши(стара + м); обнови(); fx().buzz(6); отмениПлюс(м, стара, стара + м); });
      row.appendChild(b);
    });
    // 32 · ПР38 ekran-undo (bl-ekrani, 23.12): „+10/+20/+30“ пишеше в bl_screen без път назад — едно
    //   случайно докосване с бебе на ръка оставаше в седмицата. Ред „↩ Отмени“ за 10 s (role=status,
    //   бутон ≥44 px, като .v32v-undo във v32c-vecher.js): връща стойността отпреди натискането, но САМО
    //   ако днешното число още е това, което този бутон записа (иначе нищо не презаписва). Без докосване
    //   редът изчезва след 10 s и записът остава. ПЪТ НАЗАД: махни „отмениПлюс(…)“ от click горе,
    //   функцията отмениПлюс, „отмХ“ и „c.appendChild(отмХ);“ долу.
    const отмХ = el('div', 'sc-undo-h');
    function отмениПлюс(м, стара, записана) {
      отмХ.textContent = ''; clearTimeout(отмХ._t);
      const р = el('p', 'v32v-undo sc-undo', 'Добавих ' + м + ' мин. ');
      const б = пръст(el('button', 'jr-chip', '↩ Отмени')); б.type = 'button';
      б.setAttribute('aria-label', 'Отмени последните ' + м + ' минути');
      б.addEventListener('click', () => {
        clearTimeout(отмХ._t); р.remove();
        if (четиДнес() !== записана) { каз(row, 'Числото вече е променено — оставих го както е.'); return; }
        пиши(стара); обнови(); fx().buzz(6);
        каз(row, 'Отменено — пак са ' + стара + ' мин.');
      });
      р.appendChild(б); отмХ.appendChild(р);   // 32 · ПР38г: role=status на вмъкнат ред не се обявява → BL_FX.say
      if (window.BL_FX && BL_FX.say) BL_FX.say('Добавих ' + м + ' мин.'); else р.setAttribute('role', 'status');
      отмХ._t = setTimeout(() => р.remove(), 10000);
    }
    // 🔴 ИЗМЕРЕНО 11.08: „↺ нула“ при вече нула не правеше НИЩО видимо — нито
    //    числото мърда, нито редът отдолу. Мама натиска пак и пак. А при число
    //    над нулата триеше целия ден БЕЗ път назад.
    const нула = пръст(el('button', 'jr-chip', '↺ нула')); нула.type = 'button';
    нула.setAttribute('aria-label', 'Нулирай днешното екранно време');
    const върни = пръст(el('button', 'jr-chip', '↩ върни')); върни.type = 'button'; върни.hidden = true;
    нула.addEventListener('click', () => {
      const v = четиДнес();
      if (!v) { каз(row, 'Днес и без това е на нула. 💜'); return; }
      преди = v; пиши(0); обнови(); fx().buzz(6);
      върни.hidden = false;
      каз(row, 'Нулирах днешните ' + v + ' минути.');
      clearTimeout(върни._t); върни._t = setTimeout(() => { върни.hidden = true; }, 15000);
    });
    върни.addEventListener('click', () => {
      if (преди == null) { каз(row, 'Няма какво да върна.'); return; }
      пиши(преди); обнови(); върни.hidden = true;
      каз(row, 'Върнах ги — пак са ' + преди + ' минути.');
      преди = null;
    });
    row.appendChild(нула); row.appendChild(върни);
    const бел = el('p', 'jr-privacy', '');
    function коментар() {
      // 🔴 ИЗМЕРЕНО след първата ми поправка (същият известен клас, но обратно):
      //    числото горе четеше ПРЯСНО, а този ред четеше копието `st` отпреди
      //    рисуването. Резултат: „60 мин.“ отгоре и „Нула днес“ отдолу, в една
      //    и съща карта. Числото и думата до него не бива да си противоречат.
      const v = четиДнес();
      // 🔴 г13/65: при непопълнена рождена дата BL_AGE връща null и картата падаше
      //   в клона ЗА НАД 2 ГОДИНИ — на мама на четиримесечно пишеше „В рамките на
      //   обичайното“, тихо, без да каже, че гади. Празното поле вече води към
      //   по-внимателния клон и си признава, че не знае възрастта.
      бел.innerHTML = (!a || a.devMonths < 24)
        ? ((v === 0 ? 'Днес още нищо.'
           : v <= 20 ? 'Случва се. Един епизод в тежък ден не е повреда.'
           : 'Днес е било тежко, а? Няма страшно. Утре е нов ден. <br><small>Препоръката преди 2 години е практически без екрани — но препоръките не гледат бебе сами.</small>')
          + (a ? '' : '<br><small>Задай рождена дата в „Моето бебе“ и ще меря по възрастта.</small>'))
        : (v <= 60 ? 'В рамките на обичайното.' : 'Днес е било доста. Утре пробвай с една игра вместо това.');
    }
    обнови();
    c.appendChild(out); c.appendChild(седм); c.appendChild(row); c.appendChild(отмХ); c.appendChild(бел);   // 32 · ПР38 ekran-undo: отмХ — ПЪТ НАЗАД: махни „c.appendChild(отмХ);“
    c.appendChild(el('p', 'jr-privacy',
      'Този брояч <strong>не те съди</strong>. Просто виждаш колко е.'));
    return c;
  }

  // ═══════════ 📖 4.6.7 ПЪРВИТЕ ПРИКАЗКИ ═══════════

  const КНИГИ = [
    [0, 4, '🖤', 'Черно-бели картинки', 'Още не вижда цветовете добре. Контрастът е това, което го грабва. Книжка от плат или картон с едри черно-бели фигури.'],
    [4, 8, '🪞', 'Книжки с огледалце и текстури', 'Пипа повече, отколкото гледа. Книжките се дъвчат — това е част от четенето на тази възраст.'],
    // t18 т.16: какво да търси — KB ig-knijki („картонените с големи снимки на познати неща“) и rz-edna-godina-igri (9–20 м.: „книжка с дебели страници“)
    [8, 14, '🐄', 'Едно нещо на страница + звук', '„Кравата казва муу.“ Едра картинка, дума, звук. Търси картонена книжка с дебели страници и големи снимки на познати неща. Ще иска СЪЩАТА книжка сто пъти. Това е ученето.'],
    [14, 20, '🚪', 'Книжки с капачета', 'Вдига капачето, намира изненада. Учи, че нещата съществуват, дори когато не се виждат.'],
    [20, 36, '📚', 'Кратки истории с ритъм', 'Римите и повторенията са магия. Ще ги казва наизуст преди да чете.'],
    // 32 · гл.3 Подредба 3 (23.12): до 6 г. — само от KB zn6-bg-avtori (kb.js, 12–96 м.) и zn6-knizhka-po-tema (18–72 м.):
    //   имената на авторите и заглавията, без текстовете им; tip-овете са преразказани, без нови твърдения
    // t18 т.9 (преглед 9 м./3 г., 23.12): „Влакче през града“ е свободен стих — махнато оттук; остава „Патенца“ (KB zn6-bg-avtori).
    //   „детето скоро почва да го казва с теб“ — KB kn-edna-i-sashta (8–48 м.: предугажда думата и я казва преди теб).
    //   „Баба Меца и Заю Баю“ е дълга за един запис от 5 минути → „на части“. Без цитати от текстовете.
    [36, 48, '📚', 'Кратки стихчета и приказки с животни', 'Започни с най-кратките стихчета на Леда Милева — например „Патенца“: кратко, с повторение и звук. В „Дядо и ряпа“ на Ран Босилек с всеки нов помощник едно и също се повтаря наново — детето скоро почва да го казва с теб. „Баба Меца и Заю Баю“ е по-дълга — четете я на части, по няколко страници на вечер. Прочети едно стихче пет вечери подред и на петата спри преди последната дума — често детето я казва вместо теб.'],   // 18т т.17: KB kn-edna-i-sashta
    [48, 72, '📖', 'Разкази, народни приказки и книжка по тема', 'Елин Пелин — „Глупавият вълк“, „Знам и Мога“; „Български народни приказки“, събрани от Ангел Каралийчев. Книжка за градината, тъмното или новото бебе не решава проблема, но дава на детето думи. Спирай по страниците и питай: „Как мислиш, че се чувства тя?“']
  ];

  function booksCard() {
    const a = age();
    const м = a ? a.devMonths : 8;
    const c = card('Първите книжки 📖 ' + sub('какво се чете на каква възраст'));
    // 🔴 г13/253: при празна памет `м` падаше на 8 месеца мълчаливо — на бременна
    //   или мама на новородено точно нейните редове излизаха избледнени като
    //   „минали“. Без дата не подчертаваме и не зачеркваме нищо; казваме си го.
    if (!a) c.appendChild(el('p', 'jr-privacy', 'Задай рождена дата в „Моето бебе“ и ще подчертая етапа, който е вашият.'));
    КНИГИ.forEach(([x, y, e, име, оп]) => {
      const сега = a && м >= x && м < y;
      const r = el('div', 'bk-row' + (сега ? ' bk-now' : '') + (a && м >= y ? ' bk-past' : ''));
      // 🟡 11.08 (обиколка): подзаглавието обещава „какво се чете на каква
      //   възраст“, а възрастта я нямаше НИКЪДЕ в текста — стоеше само като
      //   цвят на реда, и то само ако има рождена дата. Пишем я.
      r.innerHTML = `<span class="bk-e">${e}</span><span class="bk-t"><strong>${esc(име)}</strong> <small>· ${x}-${y} м.</small><br><small>${esc(оп)}</small></span>`;
      c.appendChild(r);
    });
    c.appendChild(el('p', 'jr-privacy',
      'Четенето на бебе не е за историята — то е за <strong>гласа ти</strong> и за това, че седите заедно. Затова „грешна“ книжка няма.'));
    return c;
  }

  // ═══════════ 📚 32 · гл.3 ПОДРЕДБА 3 + НОВО 6 (23.12): ЕДНА КАРТА „КНИЖКИТЕ“ + „ПРОЧЕТИ Я С ТВОЯ ГЛАС“ ═══════════
  // „Книжките ни“ (rooms3.js — списък и любима, на session) и „Първите книжки“ (горе — по възраст) стават ЕДНА карта
  // на мястото на „Книжките ни“: горе — какво се чете на тази възраст (до 6 г., по devMonths; и за второто дете),
  // отдолу — нашите книжки (СЪЩИЯТ bl_books [{t, fav, ts}], който чете и river.js) с 💜 и „🎤 Прочети я с твоя глас“.
  // Добавяне, махане и всеки запис — с „↩ Отмени“ 10 s.
  // Гласът (Ново 6): ключ bl_book_rec = { '<ts на книжката>': { t, a: dataURL, g, кой, d, s } } — g и кой са едно и също
  //   (g го чете v32c-glas.js „Гласовете вкъщи“). Показва се САМО ако bl_book_rec е в BL_STORE.MEDIA_KEYS (IndexedDB);
  //   иначе base64 би пукнал квотата на localStorage → дотогава редовете са без бутона, всичко друго работи.
  // ПЪТ НАЗАД: в ПАКЕТИ върни „root.appendChild(booksCard());“ (старата карта на rooms3 пак се показва).
  const КЛ_КН = 'bl_book_rec';
  const КН_МАКС = 300;                                   // 5 минути
  const КН_ТАВАН = 3 * 1024 * 1024;                      // байта аудио (≈ 4 MB base64); стигне ли го — спира и ПАЗИ прочетеното
  const КН_КОЙ = ['мама', 'тати', 'баба'];
  const гласВБазата = () => !!(window.BL_STORE && Array.isArray(BL_STORE.MEDIA_KEYS) && BL_STORE.MEDIA_KEYS.indexOf(КЛ_КН) > -1);
  const мсс = с => Math.floor(с / 60) + ':' + String(Math.max(0, Math.round(с)) % 60).padStart(2, '0');
  let кнТекущ = null;                                    // едно нещо наведнъж: запис ИЛИ свирене → { б, спри }
  function кнСпри() { const т = кнТекущ; кнТекущ = null; if (т) try { т.спри(); } catch (e) {} }
  const кнБутон = (т, етикет, клас) => { const б = пръст(el('button', 'jr-chip' + (клас ? ' ' + клас : ''), т)); б.type = 'button'; if (етикет) б.setAttribute('aria-label', етикет); return б; };
  // t18 т.6 (преглед 9 м./3 г.): до 18 м. бебето не „разгръща книжката, докато слуша“ — книжките се дъвчат (КНИГИ 4–8 м.;
  //   KB rz-edna-godina-igri „дори да я дъвче“), а в скута върви най-лесно (KB kn-kak-se-chete). Възрастта — както в книжкитеКарта:
  //   първото дете по Math.floor(devMonths), второто по Math.floor(.months); true само ако ВСИЧКИ деца са под 18 м.
  function кнСамоМалки() {
    const м = [];
    const б1 = load('bl_baby', {}); const а1 = б1 && б1.birth && window.BL_AGE ? BL_AGE(б1.birth) : null; if (а1) м.push(Math.floor(а1.devMonths));
    const б2 = window.BL_BABY2 && BL_BABY2.has && BL_BABY2.has() ? (BL_BABY2.get() || {}) : null; const а2 = б2 && б2.birth && window.BL_AGE ? BL_AGE(б2.birth) : null; if (а2) м.push(Math.floor(а2.months));
    return м.length > 0 && м.every(x => x < 18);
  }
  const КН_МАЛКО = 'някой близък го държи в скута си, разлиства книжката и пуска твоя глас';   // след „когато не си до бебето,“

  // кн = { t, ts }; връзка = { наново(), отмени(текст, назад) } — от картата
  function лентаКнига(кн, връзка) {
    const ид = String(кн.ts);
    const л = el('div', 'bk-voice');
    let кой = 'мама', записва = false, отворено = false;
    const бел = el('p', 'bk-vnote', '');
    function рисувай() {
      if (записва) return;
      const з = load(КЛ_КН, {})[ид];
      л.innerHTML = '';
      if (з && typeof з.a === 'string' && з.a) {
        const чий = з.кой || з.g || 'мама';
        const надпис = '▶️ ' + esc(чий) + ' · ' + мсс(з.s || 0);
        const п = кнБутон(надпис, 'Пусни „' + кн.t + '“ с гласа на ' + чий, 'bk-play');
        п.setAttribute('aria-pressed', 'false');
        п.addEventListener('click', () => {
          if (кнТекущ && кнТекущ.б === п) { кнСпри(); return; }
          кнСпри();
          const a = new Audio(з.a); if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(a, п);
          let наб = null;
          const край = () => { if (наб) наб.disconnect(); п.innerHTML = надпис; п.setAttribute('aria-pressed', 'false'); };
          // 23.12 строгият звук през window.BL_SVIRI (v32c-zvuk.js, зарежда след rooms10.js → вика се при клика):
          //   тихо начало 700 ms · „спри“ веднага · скрит таб → спира и не тръгва само · картичката на системата се маха при спиране.
          const спри = () => { if (window.BL_SVIRI) BL_SVIRI.спри(a); else try { a.pause(); a.currentTime = 0; } catch (e) {} край(); };
          кнТекущ = { б: п, спри };
          a.addEventListener('ended', () => { if (кнТекущ && кнТекущ.б === п) кнТекущ = null; край(); });
          const неТръгна = () => { if (кнТекущ && кнТекущ.б === п) кнТекущ = null; край(); бел.textContent = 'Телефонът не пусна звука. Натисни пак.'; };
          const св = window.BL_SVIRI;
          if (св) св.пусни(a, { медия: { title: 'Книжка: ' + кн.t, artist: 'Гласът на ' + чий }, наСпиране: () => { if (кнТекущ && кнТекущ.б === п) кнСпри(); } }).catch(неТръгна);
          else a.play().catch(неТръгна);
          п.textContent = '⏯️ Спри'; п.setAttribute('aria-pressed', 'true');   // ⏯️ има плюшена рисунка (pl-plyush.js), ⏸ — не
          // мама излезе от стаята → гласът не остава да чете в празното
          наб = new MutationObserver(() => { const ов = document.getElementById('roomOverlay'); if ((!п.isConnected || (ов && ов.hidden && ов.contains(п))) && кнТекущ && кнТекущ.б === п) кнСпри(); });
          наб.observe(document.body, { childList: true, subtree: true });
          { const ов = document.getElementById('roomOverlay'); if (ов) наб.observe(ов, { attributes: true, attributeFilter: ['hidden'] }); }   // 32 преглед: затварянето на стаята само крие overlay-а
        });
        const н = кнБутон('🎤 Наново', 'Запиши „' + кн.t + '“ наново');
        н.addEventListener('click', () => запиши(з));
        const тр = кнБутон('🗑️', 'Изтрий записа на „' + кн.t + '“', 'bk-vdel');
        let сигурна = false, час = null;
        тр.addEventListener('click', () => {
          if (!сигурна) {
            сигурна = true; тр.textContent = 'Да изтрия ли записа?'; бел.textContent = 'Натисни пак, за да го изтриеш.';
            clearTimeout(час); час = setTimeout(() => { сигурна = false; тр.textContent = '🗑️'; бел.textContent = ''; }, 6000);
            return;
          }
          clearTimeout(час); кнСпри();
          const в = load(КЛ_КН, {}); const старо = в[ид]; delete в[ид];
          if (!save(КЛ_КН, в)) return;
          fx().buzz(6);
          връзка.наново();
          връзка.отмени('Изтрих записа на „' + кн.t + '“.', () => { const в2 = load(КЛ_КН, {}); в2[ид] = старо; save(КЛ_КН, в2); връзка.наново(); }, ид);
        });
        л.appendChild(п); л.appendChild(н); л.appendChild(тр);
      } else if (!отворено) {
        const о = кнБутон('🎤 Прочети я с твоя глас', 'Запиши как четеш „' + кн.t + '“ — до 5 минути', 'bk-glas');
        о.setAttribute('aria-expanded', 'false');
        о.addEventListener('click', () => { отворено = true; рисувай(); const п = л.querySelector('.bk-go'); if (п) try { п.focus(); } catch (e) {} });
        л.appendChild(о);
      } else {
        л.appendChild(el('span', 'bk-koi', 'Кой чете?'));
        КН_КОЙ.forEach(г => {
          const ч = кнБутон(г, 'Чете ' + г, 'bk-g' + (г === кой ? ' on' : ''));
          ч.setAttribute('aria-pressed', String(г === кой));
          ч.addEventListener('click', () => { кой = г; рисувай(); });
          л.appendChild(ч);
        });
        const з2 = кнБутон('🎤 Започни', 'Започни записа на „' + кн.t + '“', 'bk-go');
        з2.addEventListener('click', () => запиши(null));
        const от = кнБутон('Не сега', 'Затвори записа');
        от.addEventListener('click', () => { отворено = false; бел.textContent = ''; рисувай(); });
        л.appendChild(з2); л.appendChild(от);
        if (!бел.textContent) бел.textContent = кнСамоМалки() ? 'Прочети я веднъж на глас, до 5 минути. После, когато не си до бебето, ' + КН_МАЛКО + '.' : 'Прочети я веднъж на глас, до 5 минути. После детето разгръща книжката и те слуша — и когато не си до него.';
      }
      л.appendChild(бел);
    }
    async function запиши(старо) {
      кнСпри();
      if (старо && (старо.кой || старо.g)) кой = старо.кой || старо.g;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { бел.textContent = 'Този телефон не позволява запис оттук.'; return; }
      let поток;
      try { поток = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { бел.textContent = 'Микрофонът не е позволен. Ако размислиш — от настройките на браузъра.'; return; }
      let мр;
      try { мр = new MediaRecorder(поток, { audioBitsPerSecond: 32000 }); } catch (e) { try { мр = new MediaRecorder(поток); } catch (e2) { поток.getTracks().forEach(t => t.stop()); бел.textContent = 'Този телефон не позволява запис оттук.'; return; } }
      const парчета = []; let сек = 0, байта = 0, отказ = false, пълно = false, будно = null, тик = null, наб = null;
      try { if (navigator.wakeLock && navigator.wakeLock.request) будно = await navigator.wakeLock.request('screen'); } catch (e) {}
      записва = true;
      л.innerHTML = '';
      const гот = кнБутон('', 'Спри и запази записа', 'bk-stop');
      const отк = кнБутон('Откажи', 'Откажи записа, без да го пазиш');
      const надпис = () => { гот.textContent = 'Готово · ' + мсс(сек) + ' от 5:00'; };
      надпис();
      л.appendChild(el('span', 'bk-dot', '')); л.appendChild(гот); л.appendChild(отк);
      бел.textContent = 'Чети спокойно и обръщай страниците на глас. Екранът няма да угасне.';
      л.appendChild(бел);
      const край = () => { if (мр.state !== 'inactive') try { мр.stop(); } catch (e) {} };
      гот.addEventListener('click', край);
      отк.addEventListener('click', () => { отказ = true; край(); });
      кнТекущ = { б: гот, спри: край };                    // друг бутон или излизане = спира и ПАЗИ прочетеното
      мр.ondataavailable = e => { if (e.data && e.data.size) { парчета.push(e.data); байта += e.data.size; if (байта >= КН_ТАВАН) { пълно = true; край(); } } };
      мр.onstop = () => {
        clearInterval(тик); if (наб) наб.disconnect();
        поток.getTracks().forEach(t => t.stop());
        try { if (будно) будно.release(); } catch (e) {}
        if (кнТекущ && кнТекущ.б === гот) кнТекущ = null;
        записва = false;
        if (отказ) { бел.textContent = ''; рисувай(); return; }
        const блоб = new Blob(парчета, { type: мр.mimeType || 'audio/webm' });
        if (сек < 2 || !блоб.size) { бел.textContent = 'Записът е твърде кратък — пробвай пак.'; рисувай(); return; }
        const чт = new FileReader();
        чт.onload = () => {
          const в = load(КЛ_КН, {});
          в[ид] = { t: кн.t, a: чт.result, g: кой, кой, d: Date.now(), s: сек };
          if (!save(КЛ_КН, в)) { бел.textContent = 'Паметта е пълна — записът не се запази.'; рисувай(); return; }
          fx().buzz(10);
          връзка.наново();
          връзка.отмени((пълно ? 'Паметта на телефона стигна дотук — пазя прочетеното. ' : '') + 'Записах „' + кн.t + '“. Стои само на този телефон.', () => {
            const в2 = load(КЛ_КН, {}); if (старо) в2[ид] = старо; else delete в2[ид]; save(КЛ_КН, в2); връзка.наново();
          }, ид);
        };
        чт.onerror = () => { бел.textContent = 'Записът не можа да се прочете. Пробвай пак.'; рисувай(); };
        чт.readAsDataURL(блоб);
      };
      try { мр.start(1000); } catch (e) {                 // спрян или зает микрофон → не оставаме в „Готово · 0:00“
        поток.getTracks().forEach(t => t.stop()); try { if (будно) будно.release(); } catch (x) {}
        if (кнТекущ && кнТекущ.б === гот) кнТекущ = null;
        записва = false; бел.textContent = 'Микрофонът не тръгна. Пробвай пак след малко.'; рисувай(); return;
      }
      тик = setInterval(() => { сек++; надпис(); if (сек >= КН_МАКС) край(); }, 1000);
      // излизане от стаята или прерисуван списък → микрофонът се затваря, а прочетеното се пази
      наб = new MutationObserver(() => { const ов = document.getElementById('roomOverlay'); if (!л.isConnected || (ов && ов.hidden && ов.contains(л))) край(); });
      наб.observe(document.body, { childList: true, subtree: true });
      { const ов = document.getElementById('roomOverlay'); if (ов) наб.observe(ов, { attributes: true, attributeFilter: ['hidden'] }); }   // 32 преглед: затворена стая → микрофонът се затваря, прочетеното се пази
    }
    рисувай();
    return л;
  }

  // възрастта на реда: до 24 м. — в месеци, после — в години
  const възрЕт = (x, y) => y <= 24 ? x + '–' + y + ' м.' : (x < 24 ? x + ' м.' : x / 12) + '–' + y / 12 + ' г.';
  const редЗа = м => КНИГИ.find(([x, y]) => м >= x && (м < y || (y === 72 && м === 72)));
  function наВъзраст(а, коригирай) {
    const к = (коригирай && а.corr) || а, ym = к.ym, г = Math.floor(ym / 12);
    const т = ym < 1 ? к.totalDays + (к.totalDays === 1 ? ' ден' : ' дни') : ym < 24 ? ym + (ym === 1 ? ' месец' : ' месеца') : г + (г === 1 ? ' година' : ' години');
    return 'на ' + т + (коригирай && а.corr ? ' (коригирани)' : '');
  }
  function преместиКлюч(старо, ново) {   // закачането, сгъването и броенето (polish.js cardKey — първият текст на заглавието)
    ['bl_pins', 'bl_folds', 'bl_carduse'].forEach(к => { const о = load(к, {}); if (о && о[старо] != null && о[ново] == null) { о[ново] = о[старо]; delete о[старо]; save(к, о); } });
  }
  function книжкитеКарта() {
    // първото дете — по devMonths (коригираната възраст на недоносените); второто — по своята дата, без корекцията
    // на първото (bl_preterm е за първото, rooms2.js pretermWeeks)
    const деца = [];
    const б1 = load('bl_baby', {});
    const а1 = б1 && б1.birth && window.BL_AGE ? BL_AGE(б1.birth) : null;
    if (а1) деца.push({ име: (typeof б1.name === 'string' && б1.name.trim()) || '', а: а1, м: Math.floor(а1.devMonths), кор: true });
    const б2 = window.BL_BABY2 && BL_BABY2.has && BL_BABY2.has() ? (BL_BABY2.get() || {}) : null;
    const а2 = б2 && б2.birth && window.BL_AGE ? BL_AGE(б2.birth) : null;
    if (а2) деца.push({ име: (typeof б2.name === 'string' && б2.name.trim()) || '', а: а2, м: Math.floor(а2.months), кор: false });
    const c = card('Книжките 📚 ' + sub('какво се чете на тази възраст · и нашите книжки'));
    c.classList.add('bk-card');
    const ред = (r, сега) => { const [x, y, e, име, оп] = r; const д = el('div', 'bk-row' + (сега ? ' bk-now' : '')); д.innerHTML = '<span class="bk-e">' + e + '</span><span class="bk-t"><strong>' + esc(име) + '</strong> <small>· ' + възрЕт(x, y) + '</small><br><small>' + esc(оп) + '</small></span>'; return д; };
    деца.forEach(д => {
      const р = редЗа(д.м);
      if (!р) return;
      c.appendChild(el('p', 'bk-h', '📖 Какво се чете ' + (деца.length > 1 && д.име ? 'за ' + esc(д.име) + ' ' : '') + наВъзраст(д.а, д.кор)));
      c.appendChild(ред(р, true));
    });
    if (!деца.length) c.appendChild(el('p', 'jr-privacy', 'Задай рождена дата в „Моето бебе“ и ще покажа какво се чете на вашата възраст.'));
    const вс = el('details', 'bk-all');
    вс.appendChild(el('summary', '', 'Всички възрасти до 6 години'));
    КНИГИ.forEach(r => вс.appendChild(ред(r, деца.some(д => редЗа(д.м) === r))));
    вс.appendChild(el('p', 'jr-privacy', 'Четенето заедно не е само за историята — то е за <strong>гласа ти</strong> и за това, че сте един до друг. Затова „грешна“ книжка няма.'));   // t18 т.14: и за 3–6 г., не „на бебе“
    if (!деца.length) вс.open = true;
    c.appendChild(вс);
    // ── нашите книжки ──
    c.appendChild(el('p', 'bk-h', '📚 Нашите книжки'));
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'заглавие…'; inp.maxLength = 60; inp.setAttribute('aria-label', 'Заглавие на книжката');
    const add = пръст(el('button', 'jr-chip', '+ Добави')); add.type = 'button'; add.setAttribute('aria-label', 'Добави книжката в списъка');   // t18 т.2: бележката долу назовава бутона
    addRow.appendChild(inp); addRow.appendChild(add);
    const list = el('div', 'nt-list');
    const сираци = el('div', 'bk-orph');
    const връщане = el('p', 'bk-undo'); връщане.hidden = true; връщане.setAttribute('role', 'status');
    const книжки = () => load('bl_books', []).filter(x => x && typeof x.t === 'string');
    const гласове = () => { const з = гласВБазата() ? load(КЛ_КН, {}) : {}; return з && typeof з === 'object' ? з : {}; };
    // лентата „↩ Отмени“ стои ДО реда, за който е (ts), иначе — точно над списъка; прерисуването я пренася
    function постави() { const ts = връщане._ts; const р = ts != null ? [...c.querySelectorAll('.bk-book[data-ts]')].find(x => x.dataset.ts === String(ts)) : null; if (р) р.after(връщане); else addRow.after(връщане); }
    function отмени(текст, назад, ts) {
      връщане._ts = ts == null ? null : ts;
      връщане.innerHTML = ''; връщане.appendChild(document.createTextNode(текст + ' '));
      const б = кнБутон('↩ Отмени', 'Отмени: ' + текст);
      б.addEventListener('click', () => { clearTimeout(връщане._ч); връщане.hidden = true; връщане.innerHTML = ''; назад(); fx().buzz(6); });
      връщане.appendChild(б); връщане.hidden = false; постави();
      clearTimeout(връщане._ч); връщане._ч = setTimeout(() => { връщане.hidden = true; връщане.innerHTML = ''; }, 10000);
    }
    const връзка = { наново: () => рисувай(), отмени };   // лентата на гласа подава ts на книжката
    const добави = () => {
      const v = inp.value.trim();
      if (!v) { каз(addRow, 'Как се казва книжката? 📖', inp); return; }
      const в = книжки(); const нова = { t: v, fav: false, ts: Date.now() };
      в.push(нова);
      if (!save('bl_books', в)) return;                       // пълна памет → заглавието остава в полето
      inp.value = ''; fx().buzz(8); рисувай();
      отмени('Добавих „' + v + '“.', () => { const в2 = книжки(); const k = в2.findIndex(x => x.t === нова.t && x.ts === нова.ts); if (k > -1) { в2.splice(k, 1); save('bl_books', в2); } рисувай(); });
    };
    add.addEventListener('click', добави);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добави(); } });
    function рисувай() {
      if (връщане.parentNode) връщане.remove();
      const в = книжки();
      const гл = гласВБазата();
      const з = гласове();                                      // един прочит — аудиото е тежко
      list.innerHTML = в.length ? '' : '<p class="jr-privacy">Първата книжка се помни цял живот. Коя е вашата? 📖</p>';
      в.slice().sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0)).forEach(it => {
        const р = el('div', 'nt-row bk-book'); р.dataset.ts = String(it.ts);
        р.innerHTML = '<div class="nt-txt">📖 ' + esc(it.t) + '</div><div class="nt-meta">' +
          '<button class="jr-chip bk-fav" type="button" aria-pressed="' + (it.fav ? 'true' : 'false') + '" aria-label="' + (it.fav ? 'Махни „' + esc(it.t) + '“ от любимите' : 'Направи „' + esc(it.t) + '“ любима') + '">' + (it.fav ? '💜 любима' : '🤍 направи любима') + '</button>' +
          '<button class="nt-del" type="button" aria-label="Махни „' + esc(it.t) + '“ от книжките">🗑️</button></div>';
        р.querySelectorAll('button').forEach(пръст);
        р.querySelector('.bk-fav').addEventListener('click', () => { const в2 = книжки(); const м = в2.find(x => x.t === it.t && x.ts === it.ts); if (м) { м.fav = !м.fav; if (save('bl_books', в2)) fx().buzz(6); } рисувай(); });
        р.querySelector('.nt-del').addEventListener('click', () => {
          const в2 = книжки(); const k = в2.findIndex(x => x.t === it.t && x.ts === it.ts);
          if (k < 0) return;
          const подр = в2.slice().sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0)); const и = подр.indexOf(в2[k]); const съсед = и > 0 ? подр[и - 1].ts : null;
          const махната = в2.splice(k, 1)[0];
          if (!save('bl_books', в2)) return;
          fx().buzz(6); рисувай();
          const сГлас = !!(гласВБазата() && гласове()[String(махната.ts)]);
          отмени('Махнах „' + махната.t + '“.' + (сГлас ? ' Записът ти остава — долу е.' : ''), () => {
            const в3 = книжки(); if (!в3.some(x => x.t === махната.t && x.ts === махната.ts)) { в3.splice(Math.min(k, в3.length), 0, махната); save('bl_books', в3); }
            рисувай();
          }, сГлас ? махната.ts : съсед);
        });
        if (гл) р.appendChild(лентаКнига(it, връзка));
        list.appendChild(реже(р));
      });
      // записи на книжки, махнати от списъка — не се губят (Ново 6)
      сираци.innerHTML = '';
      if (гл) {
        const има = new Set(в.map(x => String(x.ts)));
        const сами = Object.keys(з).filter(к => !има.has(к) && з[к] && typeof з[к].a === 'string' && з[к].a);
        if (сами.length) сираци.appendChild(el('p', 'bk-oh', 'Записи на книжки, махнати от списъка:'));
        сами.forEach(к => {
          const ред = el('div', 'nt-row bk-book bk-orow', '<div class="nt-txt">📖 ' + esc(з[к].t || 'книжка') + '</div>');
          ред.dataset.ts = к;
          ред.appendChild(лентаКнига({ t: з[к].t || 'книжка', ts: к }, връзка));
          сираци.appendChild(реже(ред));
        });
      }
      впрТекст(в.length);   // t18 т.2/т.6
      if (!връщане.hidden) постави();
    }
    c.appendChild(addRow); c.appendChild(връщане); c.appendChild(list); c.appendChild(сираци);
    // t18 т.2 + т.6: празен списък → как се стига до записа (бутонът „🎤 Прочети я с твоя глас“ излиза чак до добавена книжка);
    //   с книжки → до 18 м. бебето слуша в скута на близък, после детето разгръща книжката само. Текстът се сменя в рисувай().
    let впр = гласВБазата() ? c.appendChild(el('p', 'jr-privacy bk-vpriv', '')) : null;
    const впрТекст = n => { if (!впр) return; const т = n ? '🎤 До 5 минути на книжка. ' + (кнСамоМалки() ? 'Когато не си до бебето, ' + КН_МАЛКО + '.' : 'Детето разгръща истинската книжка, докато слуша.') + ' Записът стои само на този телефон.' : '🎤 Напиши заглавието и натисни „+ Добави“ — до книжката ще се появи „Прочети я с твоя глас“, до 5 минути. Записът стои само на този телефон.'; if (впр.dataset.t !== т) { const н = el('p', 'jr-privacy bk-vpriv', ''); н.dataset.t = т; н.textContent = т; if (впр.parentNode) впр.replaceWith(н); впр = н; } };   // само при смяна; НОВ <p> — pl-plyush.js обвива емоджито веднъж на елемент (dataset.plW), стар <p> с нов текст оставаше с голо 🎤
    рисувай();
    // гласовете са в IndexedDB (store.js) → щом складът е зареден, лентите се прерисуват (ако не се записва в момента)
    if (гласВБазата() && window.BL_STORE && BL_STORE.init && BL_STORE.init.then) BL_STORE.init.then(() => { if (c.isConnected && !(кнТекущ && кнТекущ.б && кнТекущ.б.classList.contains('bk-stop'))) рисувай(); }, () => {});
    return c;
  }

  // ═══════════ 📄 4.7.5 ДОКУМЕНТИТЕ ПО ВЪЗРАСТ ═══════════

  function docsCard() {
    const c = card('Документите 📄 ' + sub('кое кога се вади'));
    const Д = [
      ['Първите дни', ['Съобщение за раждане (дава го болницата)', 'Акт за раждане — от общината', 'ЕГН — идва с акта']],
      ['До месец', ['Избор на личен лекар (педиатър)', 'Здравна книжка на детето', 'Здравно осигуряване']],
      ['Първите месеци', ['Детски надбавки — ако отговаряте на условията', /* 🟠 11.08: „Лична карта/паспорт“ — детето получава лична карта чак на 14 г. */ 'Паспорт на детето — ако ще пътувате (лична карта чак от 14 г.)', 'Записване в детска градина (в някои градове се чака година+)']]
    ];
    const мои = load('bl_docs', {});
    Д.forEach(([загл, неща]) => {
      const шапка = el('p', 'mk-h', '');
      const брой = el('span', 'mk-cnt', '');
      const пребрий = () => {
        const с = load('bl_docs', {});
        const г = неща.filter((x, j) => с[загл + '|' + j]).length;
        брой.textContent = г === неща.length ? ' · ✔ готово' : ' · ' + г + ' / ' + неща.length;
      };
      шапка.textContent = загл; шапка.appendChild(брой);
      c.appendChild(шапка);
      неща.forEach((н, i) => {
        const к = загл + '|' + i;
        const r = реже(el('button', 'qd-row' + (мои[к] ? ' done' : ''))); r.type = 'button';
        r.innerHTML = `<span class="jr-check">${мои[к] ? '✔' : ''}</span><span>${esc(н)}</span>`;
        r.setAttribute('aria-pressed', мои[к] ? 'true' : 'false');
        r.addEventListener('click', () => {
          // прясно четене: същият ключ, същата карта — но мама може да е отворила
          // стаята вчера и да е оставила телефона отключен
          const сега = load('bl_docs', {});
          сега[к] = !сега[к];
          // 🔴 25.08 (dev/pylna_pamet.js, пълна памет): същото и тук — документите
          //    се отмятаха на екрана, без да влизат в паметта.
          if (!save('bl_docs', сега)) return;
          r.classList.toggle('done', !!сега[к]);
          r.setAttribute('aria-pressed', сега[к] ? 'true' : 'false');
          r.querySelector('.jr-check').textContent = сега[к] ? '✔' : '';
          пребрий(); fx().buzz(5);
        });
        c.appendChild(r);
      });
      пребрий();
    });
    c.appendChild(el('p', 'jr-privacy',
      'Сроковете и условията се менят — за точните питай в общината или НОИ. Аз знам реда, те знаят днешните правила.'));
    return c;
  }

  // ═══════════ свързване ═══════════

  const ПАКЕТИ = {
    'Бременност': root => { [fearsCard, kicksClockCard, buyCard].forEach(f => { const c = f(); if (c) root.appendChild(c); }); },
    'Моето бебе': root => { [doubleCard, diapersTotalCard].forEach(f => { const c = f(); if (c) root.appendChild(c); }); },
    // 25.11 (одит G-09): петте реда стоят вътре в „Бележка за прегледа 🩺“ — тук не се лепи втора карта.
    //    Лепи се пак, ако новата бележка я няма (стар кеширан rooms3.js). ПЪТ НАЗАД: BL_ZA_PREGLEDA_VKL = false.
    'Здраве и SOS': root => { if (window.BL_ZA_PREGLEDA_VKL !== false && window.BL_ZA_PREGLEDA_SLIVA === true) return; const c = askPedCard(); if (c) root.appendChild(c); },
    'Дневник на мама': root => { const c = hardDayCard(); if (c) root.appendChild(c); },
    // 32 · гл.3 Подредба 3: „Книжките 📚“ застава на мястото на „Книжките ни“ (rooms3.js); „Първите книжки“ е вътре в нея.
    //   ПЪТ НАЗАД: върни „root.appendChild(booksCard());“ вместо редовете след screenCard().
    'Развитие и игри': root => {
      кнСпри();                                     // стаята се рисува наново → нищо от старата не свири и не записва
      root.appendChild(screenCard());
      преместиКлюч('Развитие и игри|Книжките ни 📚', 'Развитие и игри|Книжките 📚');
      преместиКлюч('Развитие и игри|Първите книжки 📖', 'Развитие и игри|Книжките 📚');
      const нова = книжкитеКарта();
      const стара = [...root.querySelectorAll(':scope > .jr-card')].find(к => { const з = к.querySelector('.jr-title'); return з && /^Книжките ни/.test(з.textContent.trim()); });
      if (стара) стара.replaceWith(нова); else root.appendChild(нова);
    },
    'Инструменти': root => { root.appendChild(docsCard()); }
  };

  Object.keys(ПАКЕТИ).forEach(стая => {
    const база = window.ROOM_FEATURES && window.ROOM_FEATURES[стая];
    if (!база) return;
    window.ROOM_FEATURES[стая] = root => { база(root); ПАКЕТИ[стая](root); };
  });
})();
