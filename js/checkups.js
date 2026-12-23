// ═══════════════════════════════════════════════════════════
// 🩺 ТРИ ТРАКЕРА (одит 22.07) — пренос на вече доказани модели
//
// 1) ПРОФИЛАКТИЧНИТЕ ПРЕГЛЕДИ на бебето (bl_baby_checkups)
//    Огледален пренос на „Календарчето на прегледите" от бременността
//    (preg20). Възрастите са ОРИЕНТИРИ — личният лекар води графика.
//
// 2) ПОДГОТОВКА ЗА ПРЕГЛЕД (снапшот) — събира в един екран числата, които
//    мама вече е записала (тегло, температури, зъбки, етапи), че да не ги
//    търси в кабинета. Нищо ново не се пита — само се събира.
//    Вътре в него стои и „Какво искам да го попитам 💭“ (bl_doc_questions).
//    СЪЩИЯТ списък се показва самостоятелно и в „Здраве и SOS“ и
//    „Захранване“ — там, където въпросът реално хрумва. Един ключ, един
//    списък, три врати към него.
//
// 3) ЦИКЪЛЪТ СЕ ВРЪЩА (bl_period) — тиха лична хроника в „Жената в мен".
//
// Всичко локално. Без дози, без диагнози.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const fx = () => window.BL_FX || { buzz: function () {} };
  const дата = ts => { const d = new Date(ts); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); };
  // 🔴 19.08 (ИЗМЕРЕНО, dev/vremeto.js — 6 разминавания от 17 сценария):
  //    връщаше се `a.months` — ДРОБНО число по среден месец от 30.4375 дни
  //    (бебе на 1 ден = 0.033; на годинка = 11.99). А редовете долу са
  //    ЦЕЛИ месеци и се сравняват точно: `m >= от && m <= до`. Затова:
  //      · бебе на 1 ДЕН: 0.033 > 0 → „Първите дни у дома“ се рисуваше като
  //        ПРОПУСНАТ преглед, а светваше „На 1 месец“. Мама, изписана вчера,
  //        отваря картата и вижда, че вече е закъсняла.
  //      · в деня, в който бебето става на 1 месец (банерът горе празнува
  //        „1-месечнина“): 1.018 не влиза в [1,1] → редът „На 1 месец“ пак
  //        е ПРОПУСНАТ, а свети „На 2 месеца“.
  //      · на 6 месеца и 2 дни: „На 6 месеца“ е пропуснат, свети „На 9“.
  //    Тоест НИТО ЕДИН ред не можеше да светне на своя месец освен в деня
  //    на самото число — а до 12-ия месец дори тогава не (11.99 < 12).
  //    Календарният месец на приложението е `ym` (BL_AGE) — по него се
  //    празнува месечнината и по него се смятат ваксините. Взимаме него.
  //    ПЪТ НАЗАД: `return a.months;` и `/ 2629800000` без Math.round.
  function възрастМесеци() {
    try {
      const b = JSON.parse(localStorage.getItem('bl_baby') || '{}');
      if (!b.birth) return null;
      if (window.BL_AGE) { const a = BL_AGE(b.birth); if (a && a.ym != null) return a.ym; }
      return Math.floor((Date.now() - new Date(b.birth).getTime()) / 2629800000);
    } catch (e) { return null; }
  }

  // ═══════════ 1) ПРОФИЛАКТИЧНИТЕ ПРЕГЛЕДИ ═══════════
  // [месец-от, месец-до, емоджи, име, какво обикновено се гледа]
  const ПРЕГЛЕДИ = [
    [0, 0, '🏠', 'Първите дни у дома', 'тегло, пъпче, жълтеница, кърмене — патронажна сестра или личен лекар'],
    [1, 1, '👶', 'На 1 месец', 'растеж, рефлекси, как върви храненето, въпросите ти'],
    // 🔴 11.08 (обиколка като майка): пишеше „първите ваксини по календара“, а
    //    самото приложение казва другаде обратното — календарът на ваксините
    //    (rooms2.js) и библиотеката започват с „Хепатит Б + БЦЖ — в родилния
    //    дом“. Две карти в един джоб не бива да си противоречат за това кога
    //    бебето е било бодено за пръв път.
    [2, 2, '💉', 'На 2 месеца', 'преглед и ваксини по календара (първите са още в родилния дом)'],
    [3, 3, '📏', 'На 3 месеца', 'растеж, ваксини, вдига ли главичка'],
    [4, 4, '🌱', 'На 4 месеца', 'растеж, ваксини, обръща ли се, следи ли с очи'],
    [6, 6, '🥄', 'На 6 месеца', 'растеж, седи ли с опора, време за захранване, витамини'],
    [9, 9, '🚼', 'На 9 месеца', 'растеж, пълзи ли, хваща ли с пръстчета, храна с парченца'],
    [12, 12, '🎂', 'На годинка', 'растеж, изправяне и прохождане, първи думички, ваксини'],
    [15, 18, '🧸', 'Към 15–18 месеца', 'ходене, речник, самостоятелност, ваксини'],
    [24, 24, '🎈', 'На 2 години', 'растеж, говор, поведение, зъбки'],
    [36, 36, '🖍️', 'На 3 години', 'растеж, говор и разбиране, зрение и слух, готовност за градина']
  ];

  function прегледиКарта(root) {
    const c = card('Профилактичните прегледи 🩺 <span class="jr-sub">кое кога — ориентири, личният лекар води</span>');
    const m = възрастМесеци();
    const бях = load('bl_baby_checkups', {});
    // кой ред да свети: точното попадение по възраст, а ако сме „между" два
    // прегледа (напр. 5 месеца) — светва СЛЕДВАЩИЯТ предстоящ, за да знае мама
    // накъде гледа, вместо да не свети нищо.
    let индексСега = -1;
    if (m != null) {
      индексСега = ПРЕГЛЕДИ.findIndex(([от, до]) => m >= от && m <= до);
      if (индексСега < 0) индексСега = ПРЕГЛЕДИ.findIndex(([от]) => от > m);
    }
    ПРЕГЛЕДИ.forEach(([от, до, е, име, какво], i) => {
      const мина = m != null && m > до;
      const сега = i === индексСега;
      const r = el('button', 'pg20-calrow' + (бях[i] ? ' done' : '') + (сега ? ' now' : '') + (мина && !бях[i] ? ' past' : ''));
      r.type = 'button';
      // ♿ 11.08: редовете са отметки, но четецът ги четеше като обикновени
      //    бутони — без да казва кои вече са отметнати.
      r.setAttribute('aria-pressed', бях[i] ? 'true' : 'false');
      r.innerHTML = '<span class="pg20-calw">' + (от === до ? от + ' м.' : от + '–' + до + ' м.') + '</span>' +
        '<span class="pg20-cale">' + е + '</span>' +
        '<span class="pg20-calt"><strong>' + esc(име) + '</strong><small>' + esc(какво) + '</small></span>' +
        '<span class="jr-check">' + (бях[i] ? '✔' : '') + '</span>';
      r.addEventListener('click', () => {
        const б = load('bl_baby_checkups', {});
        б[i] = !б[i]; save('bl_baby_checkups', б);
        // класът се вдига по СТОЙНОСТТА в склада, не сляпо — иначе една
        // размината рисунка обръща отметката наопаки завинаги.
        r.classList.toggle('done', !!б[i]);
        r.classList.toggle('past', !!(мина && !б[i]));
        r.setAttribute('aria-pressed', б[i] ? 'true' : 'false');
        r.querySelector('.jr-check').textContent = б[i] ? '✔' : '';
        fx().buzz(6);
      });
      c.appendChild(r);
    });
    c.appendChild(el('p', 'jr-privacy', 'Месеците са „обикновено около“ — точния график и ваксините ги води твоят личен лекар. Отметни ✔ където сте били.'));
    root.appendChild(c);
  }

  // ═══════════ ВЪПРОСИТЕ КЪМ ЛЕКАРЯ — ЕДИН списък, няколко стаи ═══════════
  // Ключът е един (bl_doc_questions), значи и списъкът е един: където и да го
  // запише мама, стои навсякъде. Затова кутията е извадена тук — веднъж
  // написана, показвана и вътре в „Готова за прегледа“, и като самостоятелна
  // карта в стаите, където въпросът реално хрумва.
  //   опции.самостоятелна — без вътрешното заглавие (картата вече го носи)
  //   опции.пример        — какво да пише в празното поле в тази стая
  function въпросиБокс(опции) {
    const o = опции || {};
    const вбокс = el('div', o.самостоятелна ? 'ck-qs' : 'ck-q');
    if (!o.самостоятелна) вбокс.appendChild(el('h5', 'jr-elabel', 'Какво искам да го попитам 💭'));
    const списък = el('div', 'ck-qlist');
    function рисувайВъпроси() {
      const q = load('bl_doc_questions', []);
      списък.innerHTML = '';
      if (!q.length) { списък.appendChild(el('p', 'jr-hint', 'Хрумне ли ти въпрос в 3 през нощта — запиши го тук. В кабинета всичко се забравя.')); return; }
      q.forEach((x, i) => {
        const ред2 = el('div', 'ob-myrow');
        ред2.appendChild(el('span', 'ob-mytxt', esc(x)));
        const del = el('button', 'jr-chip ob-del', '✕'); del.type = 'button';
        del.setAttribute('aria-label', 'Изтрий въпроса');
        del.addEventListener('click', () => {
          // Списъкът е общ за няколко стаи — щом може да е бил пипнат другаде,
          // трием ТОЗИ въпрос, а не „каквото стои на позиция i“.
          const д = load('bl_doc_questions', []);
          const j = д[i] === x ? i : д.indexOf(x);
          if (j < 0) { рисувайВъпроси(); return; }
          д.splice(j, 1); save('bl_doc_questions', д); рисувайВъпроси();
        });
        ред2.appendChild(del);
        списък.appendChild(ред2);
      });
    }
    вбокс.appendChild(списък);
    const addRow = el('div', 'jr-addrow');
    const inp = el('input'); inp.type = 'text'; inp.maxLength = 200; inp.className = 'jr-word';
    inp.placeholder = o.пример || 'напр. „Защо се буди в 4 всяка нощ?“';
    inp.setAttribute('aria-label', 'Запиши въпрос към лекаря');
    const add = el('button', 'jr-chip', '+ Добави'); add.type = 'button';
    // 🔴 11.08 (обиколка по картите): „+ Добави“ на празно поле не правеше
    //    НИЩО — нито дума, нито мигване. Мама натиска, натиска, после решава,
    //    че картата е счупена. Сега курсорът отива в полето и то си казва защо.
    const шушу = el('p', 'jr-hint', ''); шушу.hidden = true;
    шушу.setAttribute('aria-live', 'polite');
    function запиши() {
      const v = inp.value.trim();
      if (!v) {
        шушу.textContent = '💭 Напиши въпроса тук — и после бутни „+ Добави“.';
        шушу.hidden = false; inp.focus();
        return;
      }
      // 🔴 26.08 (ИЗМЕРЕНО с пълна памет): отговорът на save се хвърляше и
      //    полето се чистеше винаги. Мама пише въпрос ЗА ПРЕГЛЕДА, натиска,
      //    въпросът изчезва и от паметта, и от екрана — а тя отива при
      //    лекаря с празен лист. Полето се чисти САМО след потвърден запис.
      //    ПЪТ НАЗАД: махни проверката и върни голото save.
      const q = load('bl_doc_questions', []); q.push(v);
      if (!save('bl_doc_questions', q.slice(-30))) {
        шушу.textContent = '😕 Не можах да го запазя — виж съобщението горе. Въпросът ти стои тук.';
        шушу.hidden = false;
        return;
      }
      inp.value = ''; шушу.hidden = true; рисувайВъпроси(); fx().buzz(8);
      // тих знак, че е прието — без нов екран, без нищо за затваряне
      add.textContent = '✔ Записах го'; add.classList.add('on');
      clearTimeout(запиши._t);
      запиши._t = setTimeout(() => { if (add.isConnected) { add.textContent = '+ Добави'; add.classList.remove('on'); } }, 1800);
    }
    add.addEventListener('click', запиши);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); запиши(); } });
    addRow.appendChild(inp); addRow.appendChild(add);
    вбокс.appendChild(addRow);
    вбокс.appendChild(шушу);
    рисувайВъпроси();
    вбокс._пречертай = рисувайВъпроси;   // за да може стаята да я освежи отвън
    return вбокс;
  }
  // 25.11 (одит G-09 · петте карти за прегледа → „Бележка за прегледа 🩺“): кутията се дава навън,
  //    за да стои ВЪТРЕ в бележката (rooms3.js). Същият ключ bl_doc_questions, нищо не се мести.
  //    ПЪТ НАЗАД: window.BL_ZA_PREGLEDA_VKL = false — старите карти се връщат, износът не пречи.
  window.BL_VAPROSI_BOKS = въпросиБокс;

  // Самостоятелната карта — за стаите извън „Моето бебе“.
  // Подзаглавието носи „питам педиатъра“ нарочно: order4.js подрежда картите по
  // ТЕКСТА на заглавието и така тази отива в кътчето „🩺 За лекаря“.
  function въпросиКарта(root, пример) {
    const c = card('Какво искам да го попитам 💭 <span class="jr-sub">питам педиатъра — записано сега, докато ти е в главата</span>');
    const бокс = въпросиБокс({ самостоятелна: true, пример: пример });
    c.appendChild(бокс);
    // 25.11 (одит G-09): „Готова за прегледа“ вече не се лепи — сочим там, където списъкът живее и се печата.
    //    ПЪТ НАЗАД: при BL_ZA_PREGLEDA_VKL = false текстът е старият.
    c.appendChild(el('p', 'jr-privacy', слятаБележка()
      ? 'Това е общият списък. Всеки въпрос излиза и в „Бележка за прегледа“ в „Здраве и SOS“ — там се и печата. 💜'
      : 'Това е общият списък. Всеки въпрос излиза и в „Готова за прегледа“ в „Моето бебе“. 💜'));
    // 💭 11.08: „Какво да питам педиатъра ❓“ (rooms10.js) вече пише в СЪЩИЯ ключ
    //    с отметка ✔. Кутията обаче се рисуваше веднъж, при строежа на стаята —
    //    мама отмяташе въпроса една карта по-горе и тук не се появяваше нищо до
    //    следващото отваряне, тоест „един и същ списък“ изглеждаше като лъжа.
    //    Същият лек като в снапшота по-долу: пречертаваме след докосване в стаята.
    //    🔴 11.08 (обиколка по картите, ИЗМЕРЕНО В БРАУЗЪРА): бележката отдолу
    //    („слушателят си отива с root“) беше ПРЕДПОЛОЖЕНИЕ и то грешно. Стаята
    //    се пресъздава в ЕДИН И СЪЩ #roRoom — измерено: 5 отваряния = 5 живи
    //    клик-слушателя, 10 = 10, без таван. Всеки държи в шепата си цялото
    //    старо DOM-дърво на стаята, значи телефонът на мама трупа памет цял ден.
    //    Лекът е слушателят сам да си тръгне, щом картата му вече не е на екрана.
    //    Път назад: махаш реда с removeEventListener — връща се старото държане.
    let пречертай = null;
    const приДокосване = () => {
      if (!бокс.isConnected) { root.removeEventListener('click', приДокосване, true); clearTimeout(пречертай); return; }
      clearTimeout(пречертай);
      пречертай = setTimeout(() => { if (бокс.isConnected && бокс._пречертай) бокс._пречертай(); }, 350);
    };
    root.addEventListener('click', приДокосване, true);
    root.appendChild(c);
  }

  // ═══════════ 2) ПОДГОТОВКА ЗА ПРЕГЛЕД (снапшот) ═══════════
  // 25.11 (одит G-09): кутията с числата е извадена от картата, за да я ползва и „Бележка за
  //    прегледа 🩺“ (rooms3.js). снапшотКарта я ползва НЕПРОМЕНЕНА (без опции = старият вид).
  //    опции.лекарства — добавя ред „Дадено (7 дни)“: bl_meds + дозите от часовника (BL_LEK_DOZI),
  //    само име и час — без дози. ПЪТ НАЗАД: без опцията редът го няма.
  function снапшотКутия(опции) {
    const о9 = опции || {};
    const кутия = el('div', 'ck-snap');

    function ред(е, заглавие, стойност) {
      const r = el('div', 'ck-srow');
      // .ck-st е класът на личицата по дъгата в дневника — тук е .ck-sti,
      // иначе неговите правила лягаха върху този ред (и обратно).
      r.innerHTML = '<span class="ck-se">' + е + '</span><span class="ck-sti"><strong>' + esc(заглавие) + '</strong><small>' + стойност + '</small></span>';
      return r;
    }

    function рисувай() {
      кутия.innerHTML = '';
      let имаНещо = false;

      // тегло — последно измерване
      // 🔴 26.08 (ИЗМЕРЕНО): крив запис даваше „Тегло последно: undefined кг"
      //    в картата, която мама показва НА ЛЕКАРЯ. По-добре редът да липсва.
      const g = load('bl_growth', []).filter(x => x && x.w != null && x.w !== '' && isFinite(Number(x.w)));
      if (g.length) {
        имаНещо = true;
        const last = g[g.length - 1];
        let txt = 'последно: <strong>' + esc(String(last.w)) + ' кг</strong>';
        if (last.p != null) txt += ' · около ' + esc(String(last.p)) + '-и перцентил';   // 20.12: G5.11
        if (last.d) txt += ' · ' + esc(String(last.d));
        if (g.length > 1) {
          const пред = g[g.length - 2];
          const разлика = Math.round((last.w - пред.w) * 100) / 100;
          if (!isNaN(разлика)) txt += '<br>от предишното: ' + (разлика >= 0 ? '+' : '') + разлика + ' кг';
        }
        кутия.appendChild(ред('⚖️', 'Тегло', txt));
      }

      // температури — последните няколко
      const t = load('bl_temps', []);
      if (t.length) {
        имаНещо = true;
        // 🔴 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): при крив bl_temps тук се
        //    изписваше „undefined° (NaN.NaN.NaN)" — и то в картата, която
        //    мама показва НА ЛЕКАРЯ. Измислена температура е по-лоша от
        //    липсваща: по нея се взимат решения.
        //    ПЪТ НАЗАД: махаш .filter(...) — един израз.
        const посл = t.filter(x => x && x.v != null && x.v !== '' && isFinite(Number(x.v)) && isFinite(x.ts))
          .slice(-5).reverse()
          .map(x => esc(String(x.v)) + '° (' + дата(x.ts) + ')').join(' · ');
        кутия.appendChild(ред('🌡️', 'Последни температури', посл));
      }

      // 💊 25.11 (одит G-09): само в „Бележка за прегледа“ — даденото за 7 дни, както го печата
      //    бележката (bl_meds + дозите от „⏳ Преди колко време?“). Име и час, без дози.
      if (о9.лекарства) {
        const от7 = Date.now() - 7 * 86400000;
        const чч = ts => { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
        const лек = load('bl_meds', []).filter(x => x && x.n && isFinite(x.ts) && x.ts >= от7).map((window.BL_MEDS_IME || (x => x)))
          .concat(typeof window.BL_LEK_DOZI === 'function' ? (function () { try { return window.BL_LEK_DOZI(от7) || []; } catch (e) { return []; } })() : [])
          .filter(x => x && x.n && isFinite(x.ts))
          .sort((a2, b2) => a2.ts - b2.ts).slice(-5).reverse();
        if (лек.length) {
          имаНещо = true;
          кутия.appendChild(ред('💊', 'Дадено (7 дни)', лек.map(x => esc(String(x.n)) + ' (' + дата(x.ts) + ' ' + чч(x.ts) + ')').join(' · ')));
        }
      }

      // 💉 11.08: „📌 Днес имахме ваксина“ (rooms6.js) пишеше в bl_vax_log, а
      //    ключът се четеше само в собствената си карта. Тази карта е точно
      //    „числата ти, събрани на едно място“ — датата на ваксината е едно от
      //    тях. Гола дата, без тълкуване: какво значи тя казва лекарят.
      const vx = load('bl_vax_log', []).map(d => new Date(d).getTime()).filter(t => !isNaN(t)).sort((a2, b2) => a2 - b2);
      if (vx.length) {
        имаНещо = true;
        const посл = vx[vx.length - 1];
        const ден0 = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
        const дни = Math.round((ден0(Date.now()) - ден0(посл)) / 86400000);
        const кога = дни === 0 ? ' · днес' : дни === 1 ? ' · вчера' : (дни > 1 && дни <= 30) ? ' · преди ' + дни + ' дни' : '';
        кутия.appendChild(ред('💉', 'Отбелязана ваксина', 'последна: <strong>' + дата(посл) + '</strong>' + кога));
      }

      // зъбки
      const z = load('bl_teeth', []);
      if (z.length) { имаНещо = true; кутия.appendChild(ред('🦷', 'Зъбки', 'изникнали: <strong>' + z.length + '</strong>')); }

      // етапи — колко отметнати
      const ms = load('bl_ms_done', {});
      const бр = Object.keys(ms).filter(k => ms[k]).length;
      if (бр) { имаНещо = true; кутия.appendChild(ред('🌱', 'Етапи', 'отметнати: <strong>' + бр + '</strong> (виж „Развитие“)')); }

      // пелени днес — знак за хранене/хидратация
      const dp = load('bl_diapers', {});
      const днес = (function () { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
      if (dp[днес]) {
        имаНещо = true;
        кутия.appendChild(ред('💧', 'Пелени днес', 'мокри: <strong>' + (dp[днес].wet || 0) + '</strong> · с изхождане: <strong>' + (dp[днес].dirty || 0) + '</strong>'));
      }

      if (!имаНещо) {
        кутия.appendChild(el('p', 'jr-hint', 'Тук се събира записаното другаде: тегло, температури, зъбки, етапи. Започни да отбелязваш и ще го намериш готово.'));
      }
    }
    рисувай();
    return { кутия: кутия, рисувай: рисувай };
  }
  window.BL_ZA_PREGLEDA_CHISLA = снапшотКутия;

  function снапшотКарта(root) {
    const c = card('Готова за прегледа 📋 <span class="jr-sub">числата ти, събрани на едно място — за да не ги търсиш в кабинета</span>');
    const { кутия, рисувай } = снапшотКутия();
    c.appendChild(кутия);

    // 🔴 11.08 (обиколка като майка): кутията се рисуваше ВЕДНЪЖ, при строежа на
    //    стаята. Мама смяташе теглото две карти по-горе, отбелязваше пелена и
    //    зъбче — и тази карта продължаваше да твърди „Още няма нищо“, макар
    //    числото вече да беше записано. Появяваше се чак след рестарт на
    //    приложението. „Празно“ казваше „няма“, а имаше.
    //    Всички тези числа се пишат с ДОКОСВАНЕ в същата стая — затова
    //    пречертаваме след докосване тук, както „Кога яде за последно“ се
    //    размразява сама.
    //    🔴 11.08 (ИЗМЕРЕНО): тук пишеше „слушателят си отива с root при
    //    затваряне на стаята“ — не си отива. #roRoom е един и същ елемент при
    //    всяко отваряне (измерено: 5 отваряния = 5 живи слушателя). Сега сам
    //    се отвързва, щом кутията му е откачена.
    let превчертай = null;
    const приДокосванеС = () => {
      if (!кутия.isConnected) { root.removeEventListener('click', приДокосванеС, true); clearTimeout(превчертай); return; }
      clearTimeout(превчертай);
      превчертай = setTimeout(() => { if (кутия.isConnected) рисувай(); }, 350);
    };
    root.addEventListener('click', приДокосванеС, true);

    // въпросите към лекаря — свои, запазват се (същата кутия, която стои и
    // самостоятелно в „Здраве и SOS“ и „Захранване“ — списъкът е един)
    c.appendChild(въпросиБокс());

    c.appendChild(el('p', 'jr-privacy', 'Нищо от това не заменя прегледа — просто ти спестява „ама колко беше теглото…“ пред лекаря. 💜'));
    root.appendChild(c);
  }

  // ═══════════ 3) ЦИКЪЛЪТ СЕ ВРЪЩА (Жената в мен) ═══════════
  function цикълКарта(root) {
    const c = card('Цикълът се връща 🌙 <span class="jr-sub">тиха лична хроника — само за теб</span>');
    const out = el('p', 'bb-feed', '');
    const списък = el('p', 'bb-feed'); списък.style.opacity = '.85'; списък.style.fontSize = '.92em';
    // 🌙 22.12 (план 32 · гл.6 Надграждане 13): картата беше „тиха лична хроника“, а най-честото погрешно убеждение
    //   след раждане е „докато кърмя и няма цикъл, не мога да забременея“. Докато няма отбелязан цикъл и бебето е под
    //   12 месеца — един ред и чип към статията. Цифри и съвети за метод няма; те са в статията. ПЪТ НАЗАД: махни „кърмене“.
    const кърмене = el('div', 'cu-kurmene'); кърмене.hidden = true;
    кърмене.innerHTML = '<p class="jr-hint">Овулацията идва преди първото кървене — кърменето не пази сигурно.</p>';
    const чипК = el('button', 'jr-chip jr-chip-soft', '📖 Кърменето не е предпазване ›'); чипК.type = 'button';
    чипК.addEventListener('click', () => { if (window.BL_ARTICLES && BL_ARTICLES.open) BL_ARTICLES.open('lib-16251200'); });
    кърмене.appendChild(чипК);
    const подГодина = () => { try { const б = load('bl_baby', {}); const в = б && б.birth && window.BL_AGE ? BL_AGE(б.birth) : null; return !!(в && в.ym != null && в.ym < 12); } catch (e) { return false; } };

    function рисувай() {
      const log = load('bl_period', []);
      кърмене.hidden = !(!log.length && подГодина());
      if (!log.length) {
        out.innerHTML = 'Още няма отбелязано. Върне ли се цикълът — отбележи тук и ще ти помня ритъма.';
        списък.innerHTML = '';
        return;
      }
      const посл = log[log.length - 1];
      // 🟠 11.08 (обиколка във времето): броеше 24-часови блокове, не КАЛЕНДАРНИ
      //    дни. Отбелязано вчера в 22:00 и погледнато днес в 13:00 → 15 часа →
      //    „0“ → редът пишеше „Последно отбелязано: 10.8.2026 (днес)“. Датата и
      //    думата до нея си противоречаха, а мама няма как да познае коя е вярната.
      //    Сега денят се мери от полунощ до полунощ, както го брои и тя.
      const ден0 = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
      const дни = Math.round((ден0(Date.now()) - ден0(посл)) / 86400000);
      out.innerHTML = 'Последно отбелязано: <strong>' + дата(посл) + '</strong>' +
        (дни < 0 ? '' : дни === 0 ? ' (днес)' : дни === 1 ? ' (вчера)' : ' — преди ' + дни + ' дни');
      if (log.length >= 3) {
        const инт = [];
        for (let i = 1; i < log.length; i++) инт.push(Math.round((log[i] - log[i - 1]) / 86400000));
        const посл3 = инт.slice(-3).sort((a, b) => a - b);
        const мед = посл3[Math.floor(посл3.length / 2)];
        if (мед > 10 && мед < 90) списък.innerHTML = 'Твоят ритъм напоследък: около <strong>' + мед + ' дни</strong> между отбелязванията.';
        else списък.innerHTML = 'Първите цикли след раждане често са неравни — това е нормално.';
      } else {
        списък.innerHTML = 'След още няколко отбелязвания ще виждаш ритъма си.';
      }
    }

    c.appendChild(out); c.appendChild(списък); c.appendChild(кърмене);
    const row = el('div', 'jr-quick');
    // 🔴 11.08 (обиколка по картите): и двата бутона умееха да МЪЛЧАТ. „Върна се
    //    днес“ в рамките на 3 дни от предишното отбелязване не правеше нищо и не
    //    казваше нищо — мама натиска пак и пак, мислейки, че не е уцелила. „Върни
    //    последното“ на празен списък — също. Пазачът срещу дублите остава; само
    //    вече си отваря устата.
    const думичка = el('p', 'jr-hint', ''); думичка.hidden = true;
    думичка.setAttribute('aria-live', 'polite');
    const кажи = т => { думичка.textContent = т; думичка.hidden = false; };
    const b = el('button', 'jr-chip', '🌙 Върна се днес'); b.type = 'button';
    b.addEventListener('click', () => {
      const log = load('bl_period', []);
      const днес = Date.now();
      if (log.length && (днес - log[log.length - 1]) < 86400000 * 3) {   // без дубли в 3 дни
        кажи('Вече го отбелязах на ' + дата(log[log.length - 1]) + ' — държа само първия ден, за да не се раздвои ритъмът ти. Ако е било грешка, „↺ Върни последното“ го маха. 💜');
        fx().buzz(6);
        return;
      }
      думичка.hidden = true;
      log.push(днес); save('bl_period', log.slice(-24));
      рисувай(); fx().buzz(8);
    });
    const undo = el('button', 'jr-chip', '↺ Върни последното'); undo.type = 'button';
    undo.addEventListener('click', () => {
      const log = load('bl_period', []);
      if (!log.length) { кажи('Още няма какво да върна — списъкът е празен.'); return; }
      думичка.hidden = true;
      log.pop(); save('bl_period', log); рисувай(); fx().buzz(6);
    });
    row.appendChild(b); row.appendChild(undo);
    c.appendChild(row); c.appendChild(думичка);
    рисувай();
    c.appendChild(el('p', 'jr-privacy', 'При кърмене цикълът може да се върне след месеци — или да подрани. И двете са нормални. Помни: може да забременееш и ПРЕДИ първия цикъл. 💜'));
    root.appendChild(c);
  }

  // 🔴 г13/162: „Прегледите“ и снапшот-картата се закачаха на DOMContentLoaded —
  //   тоест СЛЕД като polish.js вече е опаковал стаята с organize(). Лепяха се
  //   НАД готовата подредба: висяха под всички заглавия на кътчета, съдържанието
  //   горе не ги изброяваше, търсенето в стаята ги пропускаше. Синхронно, като
  //   rooms8.js. (rooms2.js вече е регистрирал „Моето бебе“ преди този файл.)
  if (window.ROOM_FEATURES && window.ROOM_FEATURES['Моето бебе']) {
    const o = window.ROOM_FEATURES['Моето бебе'];
    window.ROOM_FEATURES['Моето бебе'] = function (root) {
      o(root);
      try { прегледиКарта(root); } catch (e) {}
      // 25.11 (одит G-09): „Готова за прегледа 📋“ вече живее вътре в „Бележка за прегледа 🩺“
      //    (Здраве и SOS) — числата + въпросите + печат на едно място. Кодът стои, само не се лепи.
      //    Лепи се пак, ако новата бележка я няма (стар кеширан rooms3.js) — нищо не изчезва.
      //    ПЪТ НАЗАД: window.BL_ZA_PREGLEDA_VKL = false.
      if (!слятаБележка()) { try { снапшотКарта(root); } catch (e) {} }
    };
  }

  // 25.11 (одит G-09): ЕДИН ключ за цялото сливане. Вкл. по подразбиране; false = петте стари карти.
  //    BL_ZA_PREGLEDA_SLIVA се вдига от rooms3.js — само ако новата бележка наистина е заредена.
  function слятаБележка() { return window.BL_ZA_PREGLEDA_VKL !== false && window.BL_ZA_PREGLEDA_SLIVA === true; }

  // 💭 Въпросът към лекаря не хрумва в „Моето бебе“. Хрумва в 23:40 в „Здраве
  //   и SOS“ (детето гори, утре е работен ден) и на масата в „Захранване“
  //   (първата реакция към нова храна). Дотук списъкът живееше само в снапшота
  //   при „Моето бебе“ — тоест мама трябваше да СЕ СЕТИ да отиде другаде.
  //   Списъкът е ЕДИН (bl_doc_questions), стаите са три.
  //   Синхронно, както „Моето бебе“: rooms2.js регистрира и двете стаи в reg()
  //   и се зарежда ПРЕДИ този файл в index.html. Проверено и че никой след нас
  //   не ПРЕЗАПИСВА тези две стаи (=), а само ги ОБВИВА: feedsafe.js, order4.js,
  //   rooms3–rooms19. Ако някой ден някой присвои направо — картата изчезва
  //   мълчаливо, точно както щеше да стане тук с „Жената в мен“ (виж долу).
  const ВЪПРОСИ_СТАИ = {
    'Здраве и SOS': 'напр. „Този обрив трябва ли да се гледа?“',
    'Захранване': 'напр. „Кога яйце?“'   // 20.12 (G2.10): беше отрязано до „яйц“
  };
  Object.keys(ВЪПРОСИ_СТАИ).forEach(стая => {
    if (!window.ROOM_FEATURES || !window.ROOM_FEATURES[стая]) return;
    const о = window.ROOM_FEATURES[стая];
    const пример = ВЪПРОСИ_СТАИ[стая];
    window.ROOM_FEATURES[стая] = function (root) {
      о(root);
      // 25.11 (одит G-09): в „Здраве и SOS“ списъкът стои вътре в „Бележка за прегледа 🩺“ —
      //    втора карта със СЪЩИЯ списък в същата стая е дубъл. „Захранване“ остава (решението
      //    „един списък, три врати“ е негово). ПЪТ НАЗАД: window.BL_ZA_PREGLEDA_VKL = false.
      if (стая === 'Здраве и SOS' && слятаБележка()) return;
      // 23.12 (план 32 · Съкр.9): извън „Здраве“ — само „+ въпрос за педиатъра“. ПЪТ НАЗАД: BL_PREGLED_EDNA_KARTA = false.
      if (еднаКарта()) { try { бързВъпросКарта(root, пример); } catch (e) {} return; }
      try { въпросиКарта(root, пример); } catch (e) {}
    };
  });

  // „Жената в мен“ ОСТАВА на DOMContentLoaded: women.js се зарежда СЛЕД този
  // файл и ПРИСВОЯВА стаята (women.js: `ROOM_FEATURES['Жената в мен'] = base`),
  // а не я обвива — синхронно закачане тук би било изтрито безследно.
  //
  // 🔴 05.08: но точно затова тази карта беше улучена от г13/162 — същия дефект,
  //   който по-горе е поправен за другите две. polish.js обвива ВСИЧКИ стаи
  //   синхронно при зареждане (polish.js: `base(root); organize(root, room)`).
  //   Нашето обвиване идва на DOMContentLoaded, тоест ОТВЪН polish — значи
  //   цикълКарта се лепеше СЛЕД като organize() вече е подредил кътчетата.
  //   Измерено в браузъра: картата беше последното дете на стаята (68 от 69),
  //   под заглавието „👑 Короната“, извън всички кътчета.
  //   Лек: рисуваме я ПРЕДИ веригата, в още празния root. Тогава organize()
  //   я вижда като нормална карта и я слага в своето кътче (order8.js → w4
  //   „🕵️‍♀️ Тайните“, при „Моят преглед“).
  //   Път назад: разменяш двата реда обратно (o2(root) първи).
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.ROOM_FEATURES) return;
    if (window.ROOM_FEATURES['Жената в мен']) {
      const o2 = window.ROOM_FEATURES['Жената в мен'];
      window.ROOM_FEATURES['Жената в мен'] = function (root) {
        try { цикълКарта(root); } catch (e) {}
        o2(root);
      };
    }
  });
  // ═══ 23.12 (план 32 · гл.5 Съкр.9, искане на session) ЕДНА карта за прегледа — „Бележка за прегледа 🩺“ в „Здраве и SOS“ ═══
  //   Бележката (rooms3.js) вече носи въпросите от всички стаи (един ключ bl_doc_questions — пишат го checkups,
  //   rooms10, dev, articles, Мила, вечерта), числата и „Печат“/„Сподели“. Липсваше СЛЕДВАЩИЯТ ПРЕГЛЕД — слагаме го
  //   най-горе в нея: (1) записан в „Какво предстои“ (bl_events, бъдеща дата, думите преглед/лекар/ваксина),
  //   (2) по възраст — първият неотметнат профилактичен преглед от „Профилактичните прегледи“ (същият ключ
  //   bl_baby_checkups, „✔ Бяхме“ с „Отмени“ 10 s). Прегледите за мама (бременност/акушер) НЕ влизат — това е детската бележка.
  //   В „Захранване“ пълната карта с въпросите става „+ въпрос за педиатъра“ (същият ключ, „Отмени“ 10 s).
  //   „Профилактичните прегледи“ остават в „Моето бебе“ — към тях водят pl-zdrave.js и kb, и бутонът „Всички прегледи“.
  //   Нови ключове: няма. Второ дете: bl_baby_checkups е общ, както в картата на прегледите досега.
  //   ПЪТ НАЗАД: window.BL_PREGLED_EDNA_KARTA = false — бележката без блока, „Захранване“ с пълната карта.
  const еднаКарта = () => window.BL_PREGLED_EDNA_KARTA !== false && слятаБележка();
  const ДНИ_С = ['нед', 'пон', 'вт', 'ср', 'четв', 'пет', 'съб'];
  const мнМ = н => н === 1 ? 'месец' : 'месеца';
  function следващПреглед() {
    const out = { събитие: null, ред: null, m: възрастМесеци() };
    if (out.m != null && out.m < 0) out.m = null;
    try {
      const днес0 = new Date(); днес0.setHours(0, 0, 0, 0);
      const ев = load('bl_events', []);
      // проверка 23.12: „Моят преглед“ (women5.js:187) и бременните записи (същият списък като helper.js БРЕМЕННО) — вън.
      const сп = ев.filter(x => x && typeof x.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.d) && !x.otpusk && !x.preg && !x.za &&
          /преглед|лекар|педиат|ваксин|контрол|💉|🩺/i.test((x.t || '') + ' ' + (x.e || '')) &&
          !/бремен|акуш|гинек|ехограф|седмиц|термин|раждан|женска консултац|скрининг|фетал|биохим|околоплод|токо|нст|птк|мо(ят|й) преглед|за мен|за мама/i.test(x.t || ''))
        .map(x => ({ x, дни: Math.round((new Date(x.d + 'T00:00:00') - днес0) / 864e5) }))
        .filter(о => о.дни >= 0 && о.дни <= 400).sort((a, b) => a.дни - b.дни);
      if (сп.length) out.събитие = сп[0];
    } catch (e) {}
    if (out.m != null) {
      const бях = load('bl_baby_checkups', {});
      const i = ПРЕГЛЕДИ.findIndex(([, до], j) => !бях[j] && до >= out.m);
      if (i >= 0) { const [от, до, е, име, какво] = ПРЕГЛЕДИ[i]; out.ред = { i, от, до, е, име, какво, сега: out.m >= от && out.m <= до, след: Math.max(0, от - out.m) }; }
    }
    return out;
  }
  // Стаята се досглобява (content-visibility, сгънати кътчета) — един scrollIntoView не стига: целим, докато застане (≤3 s);
  //   разгъва сгъната карта с нейния бутон ▾; докосне ли мама екрана — спира (както pl-zdrave.js докарай).
  function докарайК(к) {
    if (к.classList.contains('folded')) { const fb = к.querySelector('.jr-title .fold-btn'); if (fb) fb.click(); else к.classList.remove('folded'); }
    let с = к.parentElement;
    while (с && с !== document.body) { const о = getComputedStyle(с).overflowY; if ((о === 'auto' || о === 'scroll') && с.scrollHeight > с.clientHeight) break; с = с.parentElement; }
    if (!с || с === document.body) { try { к.scrollIntoView({ block: 'start' }); } catch (e) {} return; }
    let опит = 0, добри = 0, пипна = false;
    const пусни = () => { пипна = true; };
    с.addEventListener('touchstart', пусни, { passive: true, once: true }); с.addEventListener('wheel', пусни, { passive: true, once: true });
    (function цел() {
      if (пипна || !к.isConnected) return;
      const д = Math.round(к.getBoundingClientRect().top - с.getBoundingClientRect().top - 8);
      if (Math.abs(д) <= 16) добри++; else { добри = 0; с.scrollTop += д; }
      if (добри < 2 && ++опит < 15) setTimeout(цел, 200);
    })();
  }
  function къмПрофилактичните() {
    if (!window.MamaHelper || !MamaHelper.open) return;
    MamaHelper.open('Моето бебе');
    const от = Date.now(); let опит = 0;
    const търси = () => {
      const стая = document.getElementById('roRoom');
      const к = стая && [...стая.querySelectorAll('.jr-card')].find(x => { const з = x.querySelector('.jr-title'); return з && /Профилактичните прегледи/.test(з.textContent); });
      if (к && Date.now() - от >= 900 && !стая.querySelector('.ro-skel') && к.offsetParent !== null) {
        докарайК(к); return;
      }
      if (++опит < 40) setTimeout(търси, 150);
    };
    setTimeout(търси, 300);
  }
  function следващБлок() {
    const б = el('div', 'ck-next');
    function рисувай(съобщ) {
      const с = следващПреглед();
      б.innerHTML = '';
      if (!с.събитие && с.m == null) { б.hidden = true; return; }
      б.hidden = false;
      б.appendChild(el('h5', 'jr-elabel', 'Следващият преглед 📅'));
      if (с.събитие) {
        const д = new Date(с.събитие.x.d + 'T12:00:00'), дн = с.събитие.дни;
        б.appendChild(el('p', 'ck-next-ev', esc(с.събитие.x.e || '📌') + ' <strong>' + esc(с.събитие.x.t || 'Преглед') + '</strong> — ' +
          (дн === 0 ? 'днес' : дн === 1 ? 'утре' : 'след ' + дн + ' дни') + ', ' + ДНИ_С[д.getDay()] + ' ' + д.getDate() + '.' + (д.getMonth() + 1) + '.'));
      }
      if (с.ред) {
        const р = с.ред;
        const кога = р.сега ? 'обикновено около сега' : 'след около ' + р.след + ' ' + мнМ(р.след);
        const ред = el('div', 'ck-next-row');
        ред.innerHTML = '<span class="ck-next-e" aria-hidden="true">' + р.е + '</span><span class="ck-next-t"><strong>' + esc(р.име) + '</strong> · ' + кога +
          '<small>ориентир по възраст, личният лекар води · ' + esc(р.какво) + '</small></span>';
        б.appendChild(ред);
        const бут = el('div', 'ck-next-act');
        const бях = el('button', 'jr-chip', '✔ Бяхме'); бях.type = 'button';
        бях.setAttribute('aria-label', 'Отбележи „' + р.име + '“ като минат');
        бях.addEventListener('click', () => {
          const м = load('bl_baby_checkups', {}); const беше = !!м[р.i];
          м[р.i] = true; if (!save('bl_baby_checkups', м)) return;
          fx().buzz(6);
          рисувай({ текст: '✔ „' + р.име + '“ е отметнат.', отмени: () => { const м2 = load('bl_baby_checkups', {}); if (беше) м2[р.i] = true; else delete м2[р.i]; save('bl_baby_checkups', м2); рисувай(); } });
        });
        if (съобщ) { бях.disabled = true; setTimeout(() => { бях.disabled = false; }, 800); }
        бут.appendChild(бях);
        бут.appendChild(всички());
        б.appendChild(бут);
      } else if (с.m != null) {
        б.appendChild(el('p', 'jr-hint', с.m > 36 ? 'Профилактичните прегледи по възраст оттук нататък ги планира личният лекар.' : 'Прегледите по възраст до момента са отметнати. 💜'));
        const бут = el('div', 'ck-next-act'); бут.appendChild(всички()); б.appendChild(бут);
      }
      if (съобщ) {
        const ш = el('p', 'jr-hint ck-next-und', esc(съобщ.текст) + ' ');
        ш.setAttribute('role', 'status');
        const о = el('button', 'jr-chip', 'Отмени'); о.type = 'button';
        const край = setTimeout(() => { if (ш.isConnected) ш.remove(); }, 10000);
        о.addEventListener('click', () => { clearTimeout(край); ш.remove(); съобщ.отмени(); });
        ш.appendChild(о); б.appendChild(ш);
      }
    }
    function всички() { const в = el('button', 'jr-chip', 'Всички прегледи →'); в.type = 'button'; в.addEventListener('click', къмПрофилактичните); return в; }
    рисувай();
    return б;
  }
  window.BL_SLEDVASHT_PREGLED = { данни: следващПреглед, блок: следващБлок };

  // „+ въпрос за педиатъра“ — малката врата в другите стаи. Подзаглавието носи „искам да го попитам“ (order4.js FEED → 📓 Помним, както старата карта).
  function бързВъпросКарта(root, пример) {
    const c = card('Въпрос за педиатъра 💭 <span class="jr-sub">искам да го попитам · питам педиатъра — отива в „Бележка за прегледа“</span>');
    const отвори = el('button', 'jr-chip ck-qq-open', '+ въпрос за педиатъра'); отвори.type = 'button';
    отвори.setAttribute('aria-expanded', 'false');
    const ред = el('div', 'jr-addrow'); ред.hidden = true;
    const inp = el('input'); inp.type = 'text'; inp.maxLength = 200; inp.className = 'jr-word';
    inp.placeholder = пример || 'напр. „Кога яйце?“'; inp.setAttribute('aria-label', 'Запиши въпрос към педиатъра');
    const зап = el('button', 'jr-chip', 'Запиши'); зап.type = 'button';
    ред.appendChild(inp); ред.appendChild(зап);
    const шушу = el('p', 'jr-hint', ''); шушу.hidden = true; шушу.setAttribute('aria-live', 'polite');
    const брой = el('p', 'jr-privacy', '');
    const пиши = () => { const н = load('bl_doc_questions', []).length; брой.textContent = н ? 'В бележката за прегледа (Здраве и SOS): ' + н + (н === 1 ? ' въпрос' : ' въпроса') + '.' : 'Въпросите се събират в „Бележка за прегледа“ в „Здраве и SOS“ — там се и печатат.'; };
    отвори.addEventListener('click', () => { ред.hidden = !ред.hidden; отвори.setAttribute('aria-expanded', String(!ред.hidden)); if (!ред.hidden) inp.focus(); });
    let край = null;
    const запиши = () => {
      const v = inp.value.trim();
      if (!v) { шушу.textContent = '💭 Напиши въпроса и натисни „Запиши“.'; шушу.hidden = false; inp.focus(); return; }
      const преди = load('bl_doc_questions', []);
      const q = преди.concat([v]).slice(-30);
      if (!save('bl_doc_questions', q)) { шушу.textContent = '😕 Не можах да го запазя — въпросът ти стои тук.'; шушу.hidden = false; return; }
      inp.value = ''; fx().buzz(8); пиши();
      шушу.innerHTML = '✔ Записах го. '; шушу.hidden = false;
      const о = el('button', 'jr-chip', 'Отмени'); о.type = 'button';
      о.addEventListener('click', () => {
        clearTimeout(край);
        const сега = load('bl_doc_questions', []);
        if (JSON.stringify(сега) === JSON.stringify(q)) save('bl_doc_questions', преди);   // никой не го е пипал → точно старото, с изпадналия
        else { const j = сега.lastIndexOf(v); if (j >= 0) { сега.splice(j, 1); save('bl_doc_questions', сега); } }
        шушу.textContent = 'Махнах го.'; пиши();
      });
      шушу.appendChild(о);
      clearTimeout(край); край = setTimeout(() => { if (шушу.isConnected) шушу.hidden = true; }, 10000);
    };
    зап.addEventListener('click', запиши);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); запиши(); } });
    пиши();
    c.appendChild(отвори); c.appendChild(ред); c.appendChild(шушу); c.appendChild(брой);
    root.appendChild(c);
  }

  // Блокът влиза в бележката ВЪТРЕ (не нова карта): обвиваме „Здраве и SOS“ на DOMContentLoaded — най-отвън,
  //   след rooms3.js (който рисува бележката) и polish.js (подредбата). Вика ли го rooms3 сам — не дублираме.
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.ROOM_FEATURES || !window.ROOM_FEATURES['Здраве и SOS']) return;
    const о3 = window.ROOM_FEATURES['Здраве и SOS'];
    window.ROOM_FEATURES['Здраве и SOS'] = function (root) {
      о3(root);
      try {
        if (!еднаКарта() || !root) return;
        const к = [...root.querySelectorAll('.jr-card')].find(x => { const з = x.querySelector(':scope > .jr-title'); return з && /Бележка за прегледа/.test(з.textContent)   /* пред заглавието стои иконка 🩺 */; });
        if (!к || к.querySelector('.ck-next')) return;
        const з = к.querySelector(':scope > .jr-title');
        з.after(следващБлок());
      } catch (e) {}
    };
  });
})();
