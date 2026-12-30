// ═══════════════════════════════════════════════════════════
// 22.12 (план 32 · гл.6 Ново 1, 2, 3) — 🌷 ТЯЛОТО МИ: трите нови карти в „Жената в мен“
//   1) „Първите 6 седмици“ — денят след раждането, един ред за седмицата и знаците (AWHONN POST-BIRTH).
//      Скрива се след ден 84.
//   2) „Тазово дъно · 3 минути“ — плюшен кръг се свива и отпуска: 10 бавни (10 с) и 10 бързи свивания
//      (NHS Squeezy / NHS „Pelvic floor exercises“). Вибрация при старт, без глас и без звук.
//      Свършеното влиза в „Днес успях да…“ (bl_wins, етикет '🌷 Тазово дъно'), „Отмени“ 10 с.
//   3) „Обратно към движението“ — светофар по седмици от раждането (Goom, Donnelly, Brockwell 2019,
//      „Returning to running postnatal“) и 3 отметки за симптоми (bl_wm_dvizh) → физиотерапевт за тазово дъно.
//   Денят се брои от НАЙ-СКОРОШНОТО раждане (bl_baby / bl_baby2 — и при второ дете). Без бебе — картите ги няма.
//   order8.js ги слага в кътчето „🌷 Тялото ми“ по заглавията. ЗАРЕЖДА СЕ СЛЕД women5.js.
//   ПЪТ НАЗАД: махни <script> реда на този файл от index.html — нищо друго не зависи от него.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const СТАЯ = 'Жената в мен';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const sub = s => '<span class="jr-sub">' + s + '</span>';
  const fx = () => window.BL_FX || { cheer() {}, buzz() {} };
  const двуц = n => String(n).padStart(2, '0');
  const днес = () => { const д = new Date(); return д.getFullYear() + '-' + двуц(д.getMonth() + 1) + '-' + двуц(д.getDate()); };
  const наПауза = () => !!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused());

  // ден след НАЙ-СКОРОШНОТО раждане (0 = денят на раждането); null — няма родено бебе
  function денСлед() {
    const дати = [load('bl_baby', {}), load('bl_baby2', {})].map(б => б && б.birth).filter(Boolean)
      .map(д => { const т = new Date(д); т.setHours(0, 0, 0, 0); return т.getTime(); }).filter(т => !isNaN(т));
    if (!дати.length) return null;
    const д0 = new Date(); д0.setHours(0, 0, 0, 0);
    const ден = Math.round((д0.getTime() - Math.max(...дати)) / 864e5);
    return ден >= 0 ? ден : null;
  }

  // ── стил (един път) — тъмна тема и reduced-motion; само transform ──
  function стил() {
    if (document.getElementById('v32bTyalotoCss')) return;
    const с = el('style'); с.id = 'v32bTyalotoCss';
    с.textContent = [
      '.ty-day{margin:4px 0 8px;font-weight:800;font-size:17px;color:#7a2f55}',
      '.ty-week{margin:0 0 10px;padding:10px 12px;border-radius:14px;background:#fdf1f5;line-height:1.45}',
      '.ty-sig{margin:8px 0;padding:10px 12px;border-radius:14px;line-height:1.45}',
      '.ty-sig b{display:block;margin-bottom:4px}',
      '.ty-sig ul{margin:0;padding-left:18px}.ty-sig li{margin:3px 0}',
      '.ty-112{background:#fde8e8;color:#7a1414}.ty-dr{background:#fff4df;color:#5e3d05}',
      '.ty-112 a{color:#b3121b;font-weight:800}',
      '.ty-src{font-size:12px;color:#6d6478;margin-top:6px}',
      '.ty-ring{position:relative;width:150px;height:150px;margin:10px auto 6px;display:grid;place-items:center}',
      '.ty-ring i{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9f1 0,#f6b3cb 45%,#df7aa3 100%);box-shadow:inset 0 -4px 0 rgba(120,20,60,.18),0 6px 14px rgba(200,69,122,.25);transition:transform 1.2s cubic-bezier(.45,0,.55,1)}',
      '.ty-ring.stegni i{transform:scale(.72)}.ty-ring.burzo i{transition-duration:.35s}',
      '.ty-ring span{position:relative;font-weight:800;font-size:15px;color:#5a1838;text-align:center;line-height:1.25}',
      '.ty-ring span small{display:block;font-weight:700;font-size:12.5px;opacity:.85}',
      '.ty-stat{text-align:center;margin:0 0 8px;font-weight:700;color:#5d596f}',
      '.ty-light{display:flex;gap:10px;align-items:flex-start;margin:6px 0;padding:10px 12px;border-radius:14px;background:#f6f3ee;opacity:.6}',
      '.ty-light.on{opacity:1;background:#eef8f0;box-shadow:inset 0 0 0 2px #8fcf9f}',
      '.ty-light .ty-dot{flex:none;width:22px;height:22px;border-radius:50%;margin-top:1px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.15)}',
      '.ty-g{background:#7cc58a}.ty-y{background:#f2c14e}.ty-r{background:#e98a8a}',
      '.ty-sym{display:flex;flex-direction:column;gap:6px;margin:8px 0}',
      '.ty-physio{margin:8px 0;padding:10px 12px;border-radius:14px;background:#fff4df;color:#5e3d05;font-weight:700}',
      'html[data-theme="dark"] .ty-day{color:#ffc2d6}',
      'html[data-theme="dark"] .ty-week{background:#3a2632;color:#f6e3ec}',
      'html[data-theme="dark"] .ty-112{background:#4a1d1d;color:#ffd9d9}html[data-theme="dark"] .ty-112 a{color:#ffb3b3}',
      'html[data-theme="dark"] .ty-dr,html[data-theme="dark"] .ty-physio{background:#3f321b;color:#ffe7b8}',
      'html[data-theme="dark"] .ty-light{background:#2b2a30;color:#eee}html[data-theme="dark"] .ty-light.on{background:#203626}',
      'html[data-theme="dark"] .ty-src,html[data-theme="dark"] .ty-stat{color:#cfc6d8}',
      '@media (prefers-reduced-motion:reduce){.ty-ring i{transition:none}}'
    ].join('\n');
    document.head.appendChild(с);
  }

  // ═══════════ 1) ПЪРВИТЕ 6 СЕДМИЦИ ═══════════
  // Седмичните редове казват само това, което NHS казва без числа за всяка жена.
  function седмицаРед(ден) {
    const с = Math.floor(ден / 7) + 1;
    if (с <= 2) return 'Седмица ' + с + ': кървенето е най-силно в първите дни и постепенно отслабва. Почивката не е мързел — тялото заздравява.';
    if (с <= 5) return 'Седмица ' + с + ': кървенето обикновено става по-слабо и по-светло. Ако отново се усили — кажи на лекаря.';
    if (с <= 8) return 'Седмица ' + с + ': това е времето за прегледа след раждането. В „Моят преглед“ има готови въпроси за него.';
    return 'Седмица ' + с + ': тялото още се възстановява — бавното е нормално. Знаците отдолу важат и сега.';
  }
  function първитеCard() {
    const ден = денСлед();
    if (ден == null || ден > 84 || наПауза()) return null;
    const c = card('Първите 6 седмици 🌷 ' + sub('денят след раждането и знаците, които не чакат'));
    c.appendChild(el('p', 'ty-day', ден === 0 ? 'Днес е денят на раждането' : 'Ден ' + ден + ' след раждането'));
    c.appendChild(el('p', 'ty-week', седмицаРед(ден)));
    c.appendChild(el('div', 'ty-sig ty-112',
      '<b>🚨 Звънни на <a href="tel:112">112</a>:</b><ul>' +
      '<li>болка в гърдите или задух</li><li>гърч</li><li>мисли да нараниш себе си или бебето</li></ul>'));
    c.appendChild(el('div', 'ty-sig ty-dr',
      '<b>Звънни на лекаря днес</b> (а при обилно кървене — веднага):<ul>' +
      '<li>кървене, което напоява превръзка за час, или съсиреци колкото яйце и по-големи</li>' +
      '<li>шев или рана, която не зараства, зачервена е или тече</li>' +
      '<li>зачервен, подут, топъл или болезнен прасец</li>' +
      '<li>температура 38 °C и нагоре</li>' +
      '<li>главоболие, което не минава с обезболяващо, или промени в зрението</li></ul>'));
    c.appendChild(el('p', 'ty-src', 'По знаците POST-BIRTH на AWHONN и страниците на NHS за тялото след раждане. Картата изчезва след 12-ата седмица.'));
    return c;
  }

  // ═══════════ 1а) ДВА ВЪПРОСА ЗА НАСТРОЕНИЕТО (план 32 · 8.23) ═══════════
  // 23.12 (v1049): двата въпроса, които NICE (CG192) дава за всяка среща след раждането — вместо десетте от Единбургската скала:
  //   30 секунди и без точки. Отговорът НЕ се записва никъде. Да → какво да каже на лекаря, дума по дума.
  //   ПЪТ НАЗАД: махни дваCard от НОВИ долу.
  function дваCard() {
    const ден = денСлед();
    if (ден == null || ден < 14 || ден > 365 || наПауза()) return null;
    const c = card('Два въпроса за теб 🤍 ' + sub('половин минута · отговорът не се записва'));
    const отг = [null, null], изход = el('div'); изход.setAttribute('aria-live', 'polite');
    const ДУМИ = ['често съм тъжна или без надежда', 'нищо не ме радва'];
    const покажи = () => {
      if (отг.indexOf(null) >= 0) { изход.innerHTML = ''; return; }
      const да = ДУМИ.filter((_, i) => отг[i]);
      изход.innerHTML = да.length
        ? '<div class="ty-sig ty-dr"><b>Кажи го на личния си лекар или на акушерката тази седмица.</b>Можеш да го прочетеш оттук: „През последния месец ' + да.join(' и ') + '.“<br>Случва се на много майки и се лекува. Започне ли се рано, минава по-бързо.</div>' +
          '<div class="ty-sig ty-112">Имаш ли мисли да нараниш себе си или бебето, звънни на <a href="tel:112">112</a> сега и не оставай сама.</div>'
        : '<p class="ty-week">Хубаво. Промени ли се нещо, картата е тук.</p>';
      if (да.length) {
        const ред = el('div', 'jr-quick');
        const ст = el('button', 'jr-chip', '📖 Бейби блус или депресия'); ст.type = 'button';
        ст.addEventListener('click', () => { if (window.BL_ARTICLES) BL_ARTICLES.open('lib-5deb0a50'); });
        const лу = el('button', 'jr-chip', '💬 Поговори с Луна'); лу.type = 'button';
        лу.addEventListener('click', () => { if (!window.MamaHelper) return; MamaHelper.open('Дневник на мама'); setTimeout(() => { if (MamaHelper.showTab) MamaHelper.showTab('chat'); }, 500); });
        ред.appendChild(ст); ред.appendChild(лу); изход.appendChild(ред);
      }
    };
    ['През последния месец често ли си тъжна, потисната или без надежда?', 'А често ли нещата, които обичаш, не те радват?'].forEach((въпрос, i) => {
      const вп = el('p', 'ty-week', въпрос); if (i) вп.style.marginTop = '14px'; c.appendChild(вп);
      const ред = el('div', 'jr-quick'); ред.setAttribute('role', 'group'); ред.setAttribute('aria-label', въпрос);
      [['Да', true], ['Не', false]].forEach(([т, v]) => {
        const б = el('button', 'jr-chip', т); б.type = 'button'; б.style.minWidth = '72px'; б.setAttribute('aria-pressed', 'false');
        б.addEventListener('click', () => { отг[i] = v; ред.querySelectorAll('button').forEach(x => { const н = x === б; x.classList.toggle('on', н); x.setAttribute('aria-pressed', String(н)); }); fx().buzz(8); покажи(); });
        ред.appendChild(б);
      });
      c.appendChild(ред);
    });
    c.appendChild(изход);
    c.appendChild(el('p', 'ty-src', 'Въпросите са по препоръката на NICE за срещите след раждането. Не са диагноза.'));
    return c;
  }

  // ═══════════ 2) ТАЗОВО ДЪНО · 3 МИНУТИ ═══════════
  const ЕТИКЕТ = '🌷 Стегнах тазовото дъно';   // 30.12 (v1103): същият като в rooms.js (беше „🌷 Тазово дъно“)
  const имаДнес = () => { const w = load('bl_wins', {}); return Array.isArray(w && w[днес()]) && w[днес()].indexOf(ЕТИКЕТ) >= 0; };
  function отбележи(да) {
    const w = load('bl_wins', {}) || {}; const т = днес();
    const с = new Set(Array.isArray(w[т]) ? w[т] : []);
    if (да) с.add(ЕТИКЕТ); else с.delete(ЕТИКЕТ);
    w[т] = [...с]; return save('bl_wins', w);
  }
  // [фаза, секунди]: 10 бавни (стегни 10 · отпусни 4), после 10 бързи (1 · 1) ≈ 160 с
  function план() {
    const п = [];
    for (let i = 1; i <= 10; i++) { п.push(['бавно', 10, i]); п.push(['пауза', 4, i]); }
    for (let i = 1; i <= 10; i++) { п.push(['бързо', 1, i]); п.push(['пауза-б', 1, i]); }
    return п;
  }
  function тазовоCard() {
    if (денСлед() == null) return null;
    const c = card('Тазово дъно · 3 минути 🌷 ' + sub('кръгът се свива — стягаш; отпуска се — отпускаш'));
    c.appendChild(el('p', 'jr-privacy', 'Стегни мускулите, все едно спираш едновременно газове и уриниране, и задръж. Дишай спокойно, не стягай корема и седалището. 10 бавни и 10 бързи — по възможност три пъти на ден.'));
    const ринг = el('div', 'ty-ring', '<i aria-hidden="true"></i><span>Готова ли си?<small>натисни „Започни“</small></span>');
    ринг.setAttribute('aria-live', 'polite');
    const стат = el('p', 'ty-stat', имаДнес() ? 'Днес ✔ — записано в „Днес успях да…“' : '');
    const ред = el('div', 'jr-chips');
    const старт = el('button', 'jr-chip', '▶ Започни'); старт.type = 'button';
    const стоп = el('button', 'jr-chip jr-chip-soft', '■ Спри'); стоп.type = 'button'; стоп.hidden = true;
    ред.appendChild(старт); ред.appendChild(стоп);
    let т = 0, стъпки = [], и = 0;
    const надпис = (а, б) => { ринг.querySelector('span').innerHTML = а + '<small>' + б + '</small>'; };
    function спри(край) {
      clearTimeout(т); т = 0; старт.hidden = false; стоп.hidden = true;
      ринг.classList.remove('stegni', 'burzo');
      if (!край) { надпис('Спряно', 'всяко свиване се брои'); return; }
      надпис('Готово 🌷', 'за днес');
      if (!имаДнес() && отбележи(true)) {
        стат.innerHTML = 'Днес ✔ — записано в „Днес успях да…“ ';
        const отм = el('button', 'jr-chip jr-chip-soft', 'Отмени'); отм.type = 'button';
        отм.addEventListener('click', () => { отбележи(false); стат.textContent = 'Махнато.'; fx().buzz(6); });
        стат.appendChild(отм); setTimeout(() => { if (отм.isConnected) отм.remove(); }, 10000);
        fx().cheer('Тазовото дъно — за днес ✔');
      }
    }
    function стъпка() {
      if (!c.isConnected) { clearTimeout(т); return; }
      if (и >= стъпки.length) { спри(true); return; }
      const [фаза, сек, н] = стъпки[и++];
      const стяга = фаза === 'бавно' || фаза === 'бързо';
      ринг.classList.toggle('burzo', фаза === 'бързо' || фаза === 'пауза-б');
      ринг.classList.toggle('stegni', стяга);
      if (стяга) { try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} }
      if (фаза === 'бавно') надпис('Стегни и задръж', 'бавно ' + н + ' от 10 · 10 секунди');
      else if (фаза === 'пауза') надпис('Отпусни', 'почивка');
      else if (фаза === 'бързо') надпис('Стегни!', 'бързо ' + н + ' от 10');
      else надпис('Отпусни', 'бързо ' + н + ' от 10');
      т = setTimeout(стъпка, сек * 1000);
    }
    старт.addEventListener('click', () => { стъпки = план(); и = 0; старт.hidden = true; стоп.hidden = false; стъпка(); });
    стоп.addEventListener('click', () => спри(false));
    c.appendChild(ринг); c.appendChild(стат); c.appendChild(ред);
    c.appendChild(el('p', 'ty-src', 'По NHS: упражненията действат, ако се правят редовно — обикновено след около 3 месеца. Ако изпускането не минава или има тежест надолу, кажи на лекаря.'));
    return c;
  }

  // ═══════════ 3) ОБРАТНО КЪМ ДВИЖЕНИЕТО ═══════════
  const СИМПТОМИ = ['Изпускам урина или газове', 'Тежест или натиск надолу', 'Болка в таза, кръста или белега при движение'];
  function движениеCard() {
    const ден = денСлед();
    if (ден == null || ден > 365) return null;
    const с = Math.floor(ден / 7);
    const c = card('Обратно към движението 🚦 ' + sub('седмица ' + (с + 1) + ' след раждането'));
    const св = [
      [с < 6, 'ty-g', '0–6 седмици', 'Ходене, дишане и тазово дъно. Разходката с количката е напълно достатъчна.'],
      [с >= 6 && с < 12, 'ty-y', '6–12 седмици', 'Ниско натоварване: бързо ходене, плуване (след поне 7 дни без кървене), упражнения за тазово дъно и корем.'],
      [с >= 12, 'ty-r', 'След 12 седмици', 'Бягане и скачане — ако няма изпускане, тежест надолу или болка.']
    ];
    св.forEach(([на, цв, кога, какво]) => c.appendChild(el('div', 'ty-light' + (на ? ' on' : ''),
      '<span class="ty-dot ' + цв + '" aria-hidden="true"></span><span><b>' + кога + (на ? ' · ти си тук' : '') + '</b><br>' + какво + '</span>')));
    c.appendChild(el('p', 'jr-privacy', '<strong>Имаш ли нещо от това?</strong>'));
    const st = load('bl_wm_dvizh', {}); if (!Array.isArray(st.s)) st.s = [];
    const кутия = el('div', 'ty-sym');
    const физио = el('p', 'ty-physio', 'Покажи го на физиотерапевт за тазово дъно, преди да тичаш или да скачаш. Не е „нормално след раждане“ — лекува се.');
    const рисувай = () => { физио.hidden = !st.s.length; };
    СИМПТОМИ.forEach(т => {
      const б = el('button', 'jr-win' + (st.s.indexOf(т) >= 0 ? ' done' : ''), '<span class="jr-check">' + (st.s.indexOf(т) >= 0 ? '✔' : '') + '</span> ' + т);
      б.type = 'button'; б.setAttribute('role', 'checkbox'); б.setAttribute('aria-checked', st.s.indexOf(т) >= 0 ? 'true' : 'false');
      б.addEventListener('click', () => {
        const i = st.s.indexOf(т); if (i >= 0) st.s.splice(i, 1); else st.s.push(т);
        if (!save('bl_wm_dvizh', { s: st.s, d: днес() })) { if (i >= 0) st.s.push(т); else st.s.pop(); return; }
        const да = st.s.indexOf(т) >= 0;
        б.classList.toggle('done', да); б.querySelector('.jr-check').textContent = да ? '✔' : ''; б.setAttribute('aria-checked', да ? 'true' : 'false');
        рисувай(); fx().buzz(8);
      });
      кутия.appendChild(б);
    });
    c.appendChild(кутия); c.appendChild(физио); рисувай();
    c.appendChild(el('p', 'ty-src', 'По британските насоки за връщане към бягане след раждане (Goom, Donnelly, Brockwell, 2019). След секцио и при болка — първо лекар.'));
    return c;
  }

  // ═══════════ свързване ═══════════
  // 🪤 polish.js обвива ROOM_FEATURES още при зареждане (polish.js:724-725) и подрежда кътчетата ВЪТРЕ в обвивката.
  //   Карта, добавена от външна обвивка, идва след подредбата и пада под „Короната“ (видяно в проба v32ty2).
  //   Затова влизаме в масива на women5 (BL_WOMEN5.НОВИ — women5 го чете при всяко отваряне на стаята):
  //   картите се рисуват преди подредбата, независимо дали този файл е зареден преди или след polish.js.
  const НОВИ = [първитеCard, дваCard, тазовоCard, движениеCard].map(f => () => { стил(); return f(); });
  if (window.BL_WOMEN5 && Array.isArray(BL_WOMEN5.НОВИ)) НОВИ.forEach(f => BL_WOMEN5.НОВИ.push(f));
  window.BL_V32B_TYALOTO = { денСлед, НОВИ };
})();
