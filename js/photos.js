// ═══════════════════════════════════════════════════════════
// СНИМКИТЕ НА ЕДНО МЯСТО (план 19, част 12.12) — в Инструменти
//
// 12.12.1  Всички снимки, филтър по вид
// 12.12.2  Колко място заемат + чистене
// 12.12.5  ⚠️ ПРАВИЛОТО: снимките на бебето НЕ се качват никъде. Никога.
//
// Снимките са пръснати в 8 ключа (месечни, на деня, коремчето, рисунки,
// обриви, храна-физиономии). Тук се събират, за да ги виждаш наведнъж —
// и за да можеш да чистиш, ако телефонът се напълни.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js — 126 ключа × 17 форми отрова):
  //    формата се проверяваше само ОТВЪН. ВЪТРЕ в масива можеше да седи
  //    `null` (внесено копие от друг телефон, прекъснат запис, стара версия)
  //    и първото `x.ts` събаряше картата. 59 карти умираха точно така —
  //    същият дефект като истинския `bl_custom_lists = [null]`.
  //    `безДупки` маха дупките ПРЕДИ някой да ги пипне.
  //    ЗАЩО Е БЕЗОПАСНО: никъде в проекта `null` не се пази в масив като
  //    „празно място" (проверено с grep за push(null) / fill(null) / [i]=null)
  //    — списъците са ЗАПИСИ, не решетки, тоест изместен индекс не значи нищо.
  //    ПЪТ НАЗАД: сменяш `безДупки(v)` обратно с `v` — един знак.
  // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): проверката за форма пазеше САМО
  //    масив-срещу-обект. Ключ с ЧИСЛО по подразбиране (bl_metime_start = 0)
  //    приемаше {} спокойно — после „сега минус {}" даваше NaN и на екрана
  //    на мама светеше часовник „NaN:NaN". простФормат пази и трите прости
  //    вида. Числов низ („15") се ПРЕВРЪЩА, не се хвърля — стари версии са
  //    пазили числа като низове и изхвърлянето би загубило истински данни.
  //    Връща undefined, когато няма мнение — не null, защото null е законна
  //    стойност по подразбиране на много места тук.
  //    ПЪТ НАЗАД: махаш от load реда, който вика простФормат.
  const простФормат = (v, d) => {
    const т = typeof d;
    if (т === 'number') {
      if (typeof v === 'number' && isFinite(v)) return v;
      if (typeof v === 'string' && v.trim() !== '' && isFinite(Number(v))) return Number(v);
      return d;
    }
    if (т === 'string') return typeof v === 'string' ? v : d;
    if (т === 'boolean') return typeof v === 'boolean' ? v : d;
    return undefined;
  };
  const безДупки = (v, дълб) => {
    if (!v || typeof v !== 'object') return v;
    const д = дълб || 0;
    if (д > 6) return v;                       // вложен боклук: спираме, не обикаляме вечно
    if (Array.isArray(v)) {
      for (let i = v.length - 1; i >= 0; i--) {
        if (v[i] === null || v[i] === undefined) v.splice(i, 1);
        else безДупки(v[i], д + 1);
      }
      return v;
    }
    for (const кл in v) if (Object.prototype.hasOwnProperty.call(v, кл)) безДупки(v[кл], д + 1);
    return v;
  };
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; const прим = простФормат(v, d); if (прим !== undefined) return прим; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return безДупки(v); } catch (e) { return d; } };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const sub = s => '<span class="jr-sub">' + s + '</span>';

  // ── откъде идват снимките (вид, ключ, форма) ──
  const ИЗТОЧНИЦИ = [
    { вид: 'месечни', e: '📅', k: 'bl_photos', форма: 'obj' },        // {месец: dataURL}
    { вид: 'на деня', e: '📸', k: 'bl_dayphoto', форма: 'obj' },      // {дата: dataURL}
    { вид: 'коремчето', e: '🤰', k: 'bl_bump', форма: 'obj' },        // {седмица: dataURL}
    { вид: 'рисунки', e: '🎨', k: 'bl_art', форма: 'arr-img' },       // [{img, ts}]
    // 🔴 05.08 (СКЕПТИКЪТ към №181): картата, която пълнеше bl_art, е махната от
    //    rooms3.js — новите драскулки отиват САМО в bl_art_months, а той не беше
    //    тук. Тоест „Всичките ти снимки“ повече никога нямаше да види НОВА рисунка.
    //    Старите са прелети в bl_art_months, затова дедуп по ts срещу bl_art —
    //    иначе всяка стара излиза по два пъти и в брояча, и в лентата.
    { вид: 'рисунки', e: '🎨', k: 'bl_art_months', форма: 'arr-img', дедуп: 'bl_art' },
    { вид: 'физиономии', e: '😋', k: 'bl_food_faces', форма: 'arr-img' }
  ];

  // 32 · 2.П5 + 2.П4: един източник за броя — същият като Албумите (BL_ALBUMI.всички(), по-долу в този файл).
  //    Досега тук се броеше без „Ти в кадъра“ и без ехото, а коремчето излизаше и при пауза → „34“ тук,
  //    „41“ в Албумите. ПЪТ НАЗАД: махни блока if — остава старото събиране отдолу.
  function събери() {
    if (window.BL_ALBUMI && BL_ALBUMI.всички) {
      try { return BL_ALBUMI.всички().map(x => ({ вид: x.вид, e: x.e, img: x.img, key: String(x.ид).split(':')[0], sub: String(x.ид).split('#')[0].split(':').slice(1).join(':') })); } catch (e) {}
    }
    const всички = [];
    ИЗТОЧНИЦИ.forEach(и => {
      const raw = load(и.k, и.форма === 'obj' ? {} : []);
      if (и.форма === 'obj') {
        Object.entries(raw || {}).forEach(([ключ, dataURL]) => {
          if (typeof dataURL === 'string' && dataURL.startsWith('data:')) {
            всички.push({ вид: и.вид, e: и.e, img: dataURL, key: и.k, sub: ключ });
          }
        });
      } else {
        (raw || []).forEach(x => {
          if (x && typeof x.img === 'string' && x.img.startsWith('data:')) {
            // прелетите записи носят СЪЩИЯ ts в двата ключа — броим ги веднъж
            if (и.дедуп && x.ts && всички.some(y => y.key === и.дедуп && y.sub === x.ts)) return;
            всички.push({ вид: и.вид, e: и.e, img: x.img, key: и.k, sub: x.ts || '' });
          }
        });
      }
    });
    return всички;
  }

  function размерВПамет() {
    let bytes = 0;
    ИЗТОЧНИЦИ.concat([{ k: 'bl_echo' }, { k: 'bl_wm_inframe' }]).forEach(и => { bytes += (localStorage.getItem(и.k) || '').length; });   // 32 · 2.П4: и ехото, и „Ти в кадъра“
    // медията вече може да е в IndexedDB — питаме store-а за истинския размер
    if (window.BL_STORE && BL_STORE.usage) {
      const u = BL_STORE.usage();
      return u.mediaKB || Math.round(bytes / 1024);
    }
    return Math.round(bytes / 1024);
  }

  // 32 · 2 Подредба 3: „Мястото на снимките“ — колко са, колко място, свали в галерията, напомняне за копието и вход
  //    към Албумите. Решетката с филтри отпада: Албумите показват същите снимки по-добре.
  //    ПЪТ НАЗАД: старата карта е в photoHubCard_star.js (scratchpad p32) — сложи я на мястото на тази.
  function photoHubCard() {
    const c = card('Мястото на снимките 📸 ' + sub('колко са и къде стоят'));
    const снимки = събери();
    const kb = размерВПамет();
    const размер = kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB';
    c.appendChild(el('p', 'jr-privacy',
      снимки.length
        ? '<strong>' + снимки.length + '</strong> ' + (window.BL_BROI ? BL_BROI.дума(снимки.length, 'снимка', 'снимки') : (снимки.length === 1 ? 'снимка' : 'снимки')) + ' · заемат около <strong>' + размер + '</strong>'
        : 'Още няма снимки. Като добавиш от стаите, ще се събират тук.'));
    c.appendChild(el('p', 'jr-privacy',
      '🔒 Тези снимки са <strong>само на този телефон</strong>. Приложението не ги качва никъде и не ги изпраща на никого.'));
    if (!снимки.length) return c;

    // напомнянето за копието — същото броене като чипа на „Днес“ (polish.js 2.С4), само за четене
    const last = load('bl_backup_last', '');
    let нови = 0;
    try { const сн0 = load('bl_backup_ids', null); const има = new Set((сн0 && last && сн0.ids) || []); нови = BL_ALBUMI.всички().map(x => String(x.ид).split('#')[1] || String(x.ид)).filter(и => !има.has(и)).length; } catch (e) {}
    const дни = last ? Math.floor((Date.now() - new Date(last)) / 86400000) : null;
    const напомни = el('div', 'v32d-myasto-kop');
    напомни.innerHTML = '<p>💾 ' + (last
      ? 'Последното резервно копие е от <strong>' + esc(new Date(last).toLocaleDateString('bg-BG', { day: 'numeric', month: 'long', year: 'numeric' })) + '</strong>' + (нови ? ' · ' + нови + ' ' + (нови === 1 ? 'снимка не е' : 'снимки не са') + ' в него' : ' · всичките са в него')
      : 'Още нямаш резервно копие. Смениш ли или загубиш телефона, снимките остават само тук.') + '</p>';
    if (!last || нови || дни > 30) {
      const кК = el('button', 'jr-chip', '💾 Направи копие'); кК.type = 'button'; кК.style.minHeight = '44px';
      кК.addEventListener('click', () => {
        const к = [...document.querySelectorAll('#roRoom section.jr-card')].find(x => /Резервно копие/.test((x.querySelector('.jr-title') || x).textContent.slice(0, 40)));
        if (!к) return;
        if (window.BL_SLIV) BL_SLIV.покажи(к);   // гл.5 Съкр.13: копието е таб в „Моите данни“
        if (к.classList.contains('folded')) { const ф = к.querySelector('.fold-btn'); if (ф) ф.click(); }
        к.scrollIntoView({ block: 'start' }); к.classList.add('v32d-flash'); setTimeout(() => к.classList.remove('v32d-flash'), 1700);
      });
      напомни.appendChild(кК);
    }
    c.appendChild(напомни);

    const ред = el('div', 'jr-quick v32d-myasto-red');
    const кАлб = el('button', 'jr-btn', '📚 Отвори албумите'); кАлб.type = 'button'; кАлб.style.minHeight = '44px';
    кАлб.addEventListener('click', () => { if (window.BL_ALBUMI) BL_ALBUMI.отвори(кАлб); });
    // 12.12.3: свали всичките наведнъж — за да ги пренесеш в галерията на телефона (архивът е в копието)
    const свали = el('button', 'jr-btn ph-export', '⬇️ Свали в галерията (' + снимки.length + ')'); свали.type = 'button'; свали.style.minHeight = '44px';
    const бележка = el('p', 'jr-privacy', ''); бележка.hidden = true;
    свали.addEventListener('click', async () => {
      if (свали.disabled) return;
      свали.disabled = true;
      let свалени = 0;
      for (let i = 0; i < снимки.length; i++) {
        свали.textContent = 'Свалям… ' + (i + 1) + '/' + снимки.length;
        try { const a = document.createElement('a'); a.href = снимки[i].img; a.download = 'baby-land-' + (снимки[i].вид || 'снимка') + '-' + (i + 1) + '.jpg'; a.click(); свалени++; await new Promise(r => setTimeout(r, 350)); } catch (e) {}
      }
      свали.disabled = false;
      свали.textContent = '⬇️ Свали в галерията (' + снимки.length + ')';
      бележка.hidden = false;
      бележка.textContent = свалени
        ? 'Изпратени са ' + свалени + ' към телефона. Ако той е попитал „да свалиш ли няколко файла“ — трябва да си му отговорила „да“.'
        : 'Нищо не тръгна — този браузър спира свалянето. Снимките си остават тук, при теб.';
    });
    ред.appendChild(кАлб); ред.appendChild(свали);
    c.appendChild(ред); c.appendChild(бележка);
    return c;
  }

  // ═══════════════════════════════════════════════════════════
  // 📚 АЛБУМИТЕ (27.10) — по месеци, по години, специални, любими
  //
  // Нищо ново не се снима: албумите се ПОДРЕЖДАТ сами от снимките, които мама
  // вече е сложила из стаите. Пишем само един малък ключ — bl_alb_meta
  // {ид: {f: 1, t: 'надпис'}} — за ❤️ и надписите. Медията не се пипа.
  // Хартията: 📖 фотокнига през системния печат (PDF за студио/принтер) и,
  // ако е зареден BL_FIZ (expr.js), карта 10×15, колаж и плакат на годината.
  // ⚠️ Правилото 12.12.5 важи и тук: нищо не напуска телефона без натиск на мама.
  // ПЪТ НАЗАД: махаш този блок и двата реда за свързване най-долу.
  // ═══════════════════════════════════════════════════════════
  const МЕС = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
  const МЕТА = 'bl_alb_meta';
  const снимкаЛи = u => typeof u === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,/.test(u);
  const поДата = s => { const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(s || '')); if (!m) return null; const д = new Date(+m[1], +m[2] - 1, +(m[3] || 1)); return isNaN(д) ? null : д; };
  const отTs = ts => { if (typeof ts === 'number' && ts > 1e11) { const д = new Date(ts); return isNaN(д) ? null : д; } return поДата(ts); };
  const дума = (n, е, мн) => window.BL_BROI ? BL_BROI.дума(n, е, мн) : (n === 1 ? е : мн);
  const датаТекст = д => д ? д.getDate() + ' ' + МЕС[д.getMonth()] + ' ' + д.getFullYear() : '';
  // снимка само с месец („Ти в кадъра“) показва „октомври 2026“, не измислено 1-во число
  const датаНа = с => !с.д ? '' : с.сМесец ? МЕС[с.д.getMonth()] + ' ' + с.д.getFullYear() : датаТекст(с.д);
  const мета = () => load(МЕТА, {});
  // 🔎 преглед 27.10: ❤️ и надписът вървят СЪС СНИМКАТА, не със слота — нова снимка за „3 месеца“
  //   не наследява чуждия надпис, а две ехографии от един преглед не делят едно сърце.
  //   Отпечатъкът е лек: дължината + всеки 97-и знак от dataURL-а.
  const отпечатък = s => { let h = 5381; for (let i = 0; i < s.length; i += 97) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); };
  // клампване като BL_DATE (data.js): 31 януари + 1 месец = 28/29 февруари, не 3 март
  const плюсМесеци = (д, n) => window.BL_DATE ? BL_DATE.addMonths(д, n) : new Date(д.getFullYear(), д.getMonth() + n, Math.min(д.getDate(), new Date(д.getFullYear(), д.getMonth() + n + 1, 0).getDate()));
  const пишиМета = (ид, промяна) => {
    const м = мета(); const x = Object.assign({}, м[ид], промяна);
    // t: '' остава — изтритият надпис е избор на мама и не бива да се връща при следващото отваряне
    if (!x.f) delete x.f; if (x.t == null) delete x.t;
    if (Object.keys(x).length) м[ид] = x; else delete м[ид];
    try { localStorage.setItem(МЕТА, JSON.stringify(м)); return true; } catch (e) { return false; }
  };

  function бебе() {
    const б = load('bl_baby', { name: '', birth: '' }) || {};
    return { име: String(б.name || '').trim(), раждане: поДата(б.birth) };
  }
  function възрастНа(д, раждане) {
    if (!д || !раждане) return '';
    // като BL_AGE (rooms2.js) и банера: роденото на 31.01 на 28.02 е „1 месец“
    let м = (д.getFullYear() - раждане.getFullYear()) * 12 + д.getMonth() - раждане.getMonth();
    if (плюсМесеци(раждане, м) > д) м--;
    if (м < 0) return 'чакането';
    return м === 0 ? 'първият месец' : м + ' ' + дума(м, 'месец', 'месеца');
  }

  // Всяка снимка с дата (ако има) и откъде е. Обривите (bl_rash) НЕ са спомен.
  function всички() {
    const { раждане } = бебе();
    const м = мета();
    const наПауза = !!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused());
    const out = [];
    const сложи = (ид, img, вид, e, д, бележка, extra) => {
      if (!снимкаЛи(img)) return;
      ид += '#' + отпечатък(img);
      const мм = м[ид] || {};
      // авто = етикетът, който сме измислили ние („3 месеца“, „20 седм.“) — не е надпис на мама
      const авто = вид === 'месечни' || вид === 'чакането' ? (бележка || '') : '';
      out.push(Object.assign({ ид, img, вид, e, д, надпис: typeof мм.t === 'string' ? мм.t : (бележка || ''), авто, f: !!мм.f }, extra || {}));
    };
    Object.entries(load('bl_photos', {}) || {}).forEach(([мес, img]) => {
      const n = parseInt(мес, 10); if (!(n >= 0)) return;
      сложи('bl_photos:' + n, img, 'месечни', '📅', раждане ? плюсМесеци(раждане, n) : null, n === 0 ? 'раждането 🐣' : n + ' ' + дума(n, 'месец', 'месеца'), { мес: n });
    });
    Object.entries(load('bl_dayphoto', {}) || {}).forEach(([ден, img]) => сложи('bl_dayphoto:' + ден, img, 'на деня', '📸', поДата(ден), ''));
    // ключът е само „ГГГГ-ММ“ — денят е неизвестен: без „1 октомври“, без възраст, без „На този ден“
    Object.entries(load('bl_wm_inframe', {}) || {}).forEach(([мес, img]) => сложи('bl_wm_inframe:' + мес, img, 'ти в кадъра', '💃', поДата(мес), '', { сМесец: true }));
    const видяни = new Set();
    ['bl_art_months', 'bl_art'].forEach(k => (load(k, []) || []).forEach((x, i) => {
      // двойникът се познава по ts — но само ако има ts и снимката е цяла (повреденото копие не крие доброто)
      if (!x || !снимкаЛи(x.img)) return;
      if (x.ts != null) { if (видяни.has(x.ts)) return; видяни.add(x.ts); }
      сложи(k + ':' + (x.ts != null ? x.ts : 'i' + i), x.img, 'рисунки', '🎨', отTs(x.ts), x.note || '');
    }));
    // 32 · 2.Н10: снимките от „Първите пъти“ (bl_firsts_img {име: снимка}) — свой албум „🌟 Първите пъти“
    { const пп = load('bl_firsts', {}) || {}; Object.entries(load('bl_firsts_img', {}) || {}).forEach(([f, img]) => сложи('bl_firsts_img:' + f, img, 'първите пъти', '🌟', поДата(пп[f]), f)); }
    (load('bl_food_faces', []) || []).forEach((x, i) => x && сложи('bl_food_faces:' + (x.ts != null ? x.ts : 'i' + i), x.img, 'първите вкусове', '😋', отTs(x.ts), x.note || ''));
    // 🤍 Като в годишника: при „пауза на очакването“ бременността не излиза. Снимките стоят непипнати.
    if (!наПауза) {
      Object.entries(load('bl_bump', {}) || {}).forEach(([с, img]) => сложи('bl_bump:' + с, img, 'чакането', '🤰', null, с + ' седм.', { седм: +с || 0 }));
      // думите на мама към ехото (x.t) са НЕЙНИ — пазят се отделно, за да стигнат до картата
      (load('bl_echo', []) || []).forEach((x, i) => x && сложи('bl_echo:' + (x.d || i) + ':' + (x.w || ''), x.img, 'чакането', '🩻', поДата(x.d), (x.w ? x.w + ' седм. · ' : '') + (x.t || ''), { седм: +x.w || 0, думи: String(x.t || '').trim() }));
    }
    return out;
  }

  function албуми(сн) {
    const { раждане } = бебе();
    const поВреме = (a, b) => (a.д ? +a.д : 0) - (b.д ? +b.д : 0);
    const месеци = new Map(), години = new Map();
    сн.forEach(с => {
      if (!с.д) return;
      const км = с.д.getFullYear() + '-' + String(с.д.getMonth() + 1).padStart(2, '0');
      if (!месеци.has(км)) месеци.set(км, []); месеци.get(км).push(с);
      const кг = String(с.д.getFullYear());
      if (!години.has(кг)) години.set(кг, []); години.get(кг).push(с);
    });
    const нов = (ид, име, под, снимки, вид) => {
      снимки = снимки.slice().sort(поВреме);
      const корица = снимки.find(x => x.f) || снимки[0];
      return { ид, име, под, снимки, корица, вид };
    };
    const мес = [...месеци.keys()].sort().reverse().map(к => {
      const [г, м] = к.split('-').map(Number);
      // мерено в ПОСЛЕДНИЯ ден на месеца — роденото на 30.03 не е „чакането“ в собствения си месец
      const възр = възрастНа(new Date(г, м, 0), раждане);
      return нов('m:' + к, МЕС[м - 1] + ' ' + г, възр, месеци.get(к), 'месец');
    });
    const год = [...години.keys()].sort().reverse().map(к => нов('y:' + к, 'Годината ' + к, '', години.get(к), 'година'));
    const спец = [];
    const люб = сн.filter(x => x.f);
    if (люб.length) спец.push(нов('s:fav', '❤️ Любимите', 'избраните от теб', люб, 'спец'));
    const мм = сн.filter(x => x.вид === 'месечни').sort((a, b) => a.мес - b.мес);
    if (мм.length) { const а = нов('s:mes', '📅 Месец по месец', 'как порасна', мм, 'серия'); а.снимки = мм; а.корица = мм.find(x => x.f) || мм[мм.length - 1]; спец.push(а); }
    [['чакането', '🤰 Чакането', 'коремчето и ехографиите'], ['на деня', '📸 Снимката на деня', ''], ['първите вкусове', '😋 Първите вкусове', 'гримасите при нова храна'],
      ['първите пъти', '🌟 Първите пъти', 'усмивка, зъбче, стъпка'], ['рисунки', '🎨 Рисунките', ''], ['ти в кадъра', '💃 Ти в кадъра', 'мама също е в историята']].forEach(([вид, име, под]) => {
      const x = сн.filter(с => с.вид === вид);
      if (!x.length) return;
      const а = нов('s:' + вид, име, под, x, 'спец');
      if (вид === 'чакането') а.снимки = x.slice().sort((a, b) => a.седм - b.седм);
      спец.push(а);
    });
    return { мес, год, спец };
  }

  // „На този ден“: същата дата в минали години; за малкото бебе — и същото число в минали месеци.
  function наТозиДен(сн) {
    const днес = new Date(); днес.setHours(0, 0, 0, 0);
    const out = [];
    сн.forEach(с => {
      if (!с.д || с.сМесец || с.д >= днес || с.д.getDate() !== днес.getDate()) return;
      const мес = (днес.getFullYear() - с.д.getFullYear()) * 12 + днес.getMonth() - с.д.getMonth();
      if (мес <= 0) return;
      const год = мес % 12 === 0 ? мес / 12 : 0;
      out.push({ с, мес, етикет: год ? 'преди ' + год + ' ' + дума(год, 'година', 'години') : 'преди ' + мес + ' ' + дума(мес, 'месец', 'месеца') });
    });
    return out.sort((a, b) => b.мес - a.мес).slice(0, 8);
  }

  // ── 📖 фотокнигата: системният печат → „Запази като PDF“ → студио или принтер ──
  function фотокнига(а) {
    if (!window.BL_EXPR || !BL_EXPR.printOverlay) return false;
    const { име, раждане } = бебе();
    const ред = с => [с.надпис, датаНа(с), а.вид !== 'месец' && с.д && !с.сМесец ? възрастНа(с.д, раждане) : ''].filter(x => x && x !== 'чакането').map(esc).join(' · ');
    // името на албума е вече в главата на листа (printOverlay) — на корицата не се повтаря
    const корица = `<div class="alb-bk-cover"><img src="${esc(а.корица.img)}" alt=""><p>${esc(име || 'Нашето бебе')} ·${а.снимки.length} ${дума(а.снимки.length, 'снимка', 'снимки')}</p></div>`;
    // 32 · 2.Н16: „1 голяма · 2 · 4 на лист“ и „A4 · A5 · квадрат 20×20“ (@page size); в „Месец по месец“ — разделител „3 месеца · 6,2 кг“ от bl_growth.
    //    ПЪТ НАЗАД: върни цикъла по 2 и printOverlay(а.име, html…) от photos_predi_N16.js; махни книгаОпц/книгаЛистове.
    const тегла = (load('bl_growth', []) || []).filter(x => x && x.d && x.w != null && x.w !== '').sort((x, y) => (x.d < y.d ? -1 : 1));
    const тегМес = м => { if (!раждане || м == null) return ''; const до = плюсМесеци(раждане, м); const в = тегла.filter(x => Math.abs(new Date(x.d + 'T12:00') - до) <= 15 * 864e5); if (!в.length) return ''; const най = в.reduce((б, x) => Math.abs(new Date(x.d + 'T12:00') - до) < Math.abs(new Date(б.d + 'T12:00') - до) ? x : б); return String(най.w).replace('.', ',') + ' кг'; };
    const раздел = с => а.вид !== 'серия' || с.мес == null ? '' : '<p class="v32d-bk-sep">' + [с.мес === 0 ? 'Раждането' : с.мес + ' ' + дума(с.мес, 'месец', 'месеца'), тегМес(с.мес)].filter(Boolean).map(esc).join(' · ') + '</p>';
    const листове = n => { let h = ''; for (let i = 0; i < а.снимки.length; i += n) h += '<div class="alb-bk-pg v32d-bk-n' + n + '">' + а.снимки.slice(i, i + n).map(с => `<figure>${раздел(с)}<img src="${esc(с.img)}" data-v32id="${esc(с.ид || '')}" alt=""><figcaption>${ред(с)}</figcaption></figure>`).join('') + '</div>'; return h; };
    BL_EXPR.printOverlay(а.име, корица + '<div class="v32d-bk-lst">' + листове(книгаОпц.n) + '</div>', { cls: 'alb-book v32d-bk-' + книгаОпц.р });
    // 2.Н2: книгата печата оригиналите, където ги има
    const печКн = () => { const лл = document.getElementById('printHolder'); if (!лл) return; лл.querySelectorAll('img[data-v32id]').forEach(async и => { const с = а.снимки.find(x => x.ид === и.dataset.v32id); if (!с) return; const u = await печатнаНа(с); if (u !== с.img) { и.src = u; и.classList.add('v32d-pr'); } }); };
    печКн();
    const л = document.getElementById('printHolder'); const бар = л && л.querySelector('.pr-bar'); const лист = л && л.querySelector('.pr-sheet');
    if (бар && лист) {
      const оп = el('div', 'v32d-bk-opt no-print');
      const група = (етикет, ключ, вар) => { const г = el('div', 'v32d-bk-g'); г.setAttribute('role', 'group'); г.setAttribute('aria-label', етикет); г.appendChild(el('span', 'v32d-bk-l', етикет)); вар.forEach(([в, т]) => { const b = el('button', 'jr-chip' + (книгаОпц[ключ] === в ? ' on' : ''), т); b.type = 'button'; b.setAttribute('aria-pressed', String(книгаОпц[ключ] === в)); b.dataset.v = в; b.addEventListener('click', () => { книгаОпц[ключ] = в; г.querySelectorAll('button').forEach(x => { const да = x.dataset.v == String(в); x.classList.toggle('on', да); x.setAttribute('aria-pressed', String(да)); }); приложи(); }); г.appendChild(b); }); return г; };
      const приложи = () => {
        лист.querySelector('.v32d-bk-lst').innerHTML = листове(книгаОпц.n); печКн();
        лист.classList.remove('v32d-bk-a4', 'v32d-bk-a5', 'v32d-bk-sq'); лист.classList.add('v32d-bk-' + книгаОпц.р);
        let ст = document.getElementById('v32dBkPage'); if (!ст) { ст = document.createElement('style'); ст.id = 'v32dBkPage'; document.head.appendChild(ст); }
        ст.textContent = '@page { size: ' + ({ a4: 'A4', a5: 'A5', sq: '200mm 200mm' })[книгаОпц.р] + '; margin: 10mm; }';
      };
      оп.appendChild(група('На лист', 'n', [[1, '1 голяма'], [2, '2'], [4, '4']]));
      оп.appendChild(група('Размер', 'р', [['a4', 'A4'], ['a5', 'A5'], ['sq', 'квадрат 20×20']]));
      бар.appendChild(оп); приложи();
      // листът се затваря → правилото за размера си отива, другите печати остават A4
      const махни = () => { const ст = document.getElementById('v32dBkPage'); if (ст) ст.remove(); };
      const наблюд = new MutationObserver(() => { if (л.hidden || !л.contains(оп)) { махни(); наблюд.disconnect(); } });
      наблюд.observe(л, { attributes: true, attributeFilter: ['hidden'], childList: true });
    }
    return true;
  }
  const книгаОпц = { n: 2, р: 'a4' };
  // 32 · 2.Н2: печатната версия (1800 px) от BL_PECHAT, ако я има; иначе смалената от паметта
  const печURL = new Map();
  async function печатнаНа(с) {
    if (!с || !с.ид || !window.BL_PECHAT) return с ? с.img : '';
    if (печURL.has(с.ид)) return печURL.get(с.ид);
    const b = await BL_PECHAT.вземи(с.ид); if (!b) return с.img;
    const u = URL.createObjectURL(b); печURL.set(с.ид, u); return u;
  }

  // ── 32 · 2.Н3 + 2.Н4: пакет за студиото и „Свали всичките“. Телефон: „Сподели“ на пакети по 10 (всеки пакет — ново докосване,
  //    така иска браузърът); компютър: един ZIP без компресия (собствен кодер, без външна библиотека).
  //    ПЪТ НАЗАД: махни блока до „/2.Н3“ и бутоните „За студиото“ / „Свали всичките“.
  const CRC = (() => { const т = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; т[n] = c >>> 0; } return т; })();
  const crc32 = б => { let c = 0xFFFFFFFF; for (let i = 0; i < б.length; i++) c = CRC[(c ^ б[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  async function zip(файлове) {   // [{име, blob}] → Blob (метод 0 „store“, имена в UTF-8 — бит 11)
    const enc = new TextEncoder(); const части = [], централ = []; let отм = 0;
    const д = new Date(); const дТ = ((д.getHours() << 11) | (д.getMinutes() << 5) | (д.getSeconds() >> 1)) & 0xFFFF, дД = (((д.getFullYear() - 1980) << 9) | ((д.getMonth() + 1) << 5) | д.getDate()) & 0xFFFF;
    for (const ф of файлове) {
      const данни = new Uint8Array(await ф.blob.arrayBuffer()); const име = enc.encode(ф.име); const к = crc32(данни);
      const лх = new DataView(new ArrayBuffer(30));
      лх.setUint32(0, 0x04034b50, true); лх.setUint16(4, 20, true); лх.setUint16(6, 0x0800, true); лх.setUint16(8, 0, true); лх.setUint16(10, дТ, true); лх.setUint16(12, дД, true);
      лх.setUint32(14, к, true); лх.setUint32(18, данни.length, true); лх.setUint32(22, данни.length, true); лх.setUint16(26, име.length, true); лх.setUint16(28, 0, true);
      части.push(лх.buffer, име, данни);
      const цх = new DataView(new ArrayBuffer(46));
      цх.setUint32(0, 0x02014b50, true); цх.setUint16(4, 20, true); цх.setUint16(6, 20, true); цх.setUint16(8, 0x0800, true); цх.setUint16(10, 0, true); цх.setUint16(12, дТ, true); цх.setUint16(14, дД, true);
      цх.setUint32(16, к, true); цх.setUint32(20, данни.length, true); цх.setUint32(24, данни.length, true); цх.setUint16(28, име.length, true); цх.setUint32(42, отм, true);
      централ.push(цх.buffer, име);
      отм += 30 + име.length + данни.length;
    }
    const цДълж = централ.reduce((с, ч) => с + (ч.byteLength || ч.length), 0);
    const край = new DataView(new ArrayBuffer(22));
    край.setUint32(0, 0x06054b50, true); край.setUint16(8, файлове.length, true); край.setUint16(10, файлове.length, true); край.setUint32(12, цДълж, true); край.setUint32(16, отм, true);
    return new Blob(части.concat(централ, [край.buffer]), { type: 'application/zip' });
  }
  const телефонЛи = () => !(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  const дКлюч = д => д.getFullYear() + '-' + String(д.getMonth() + 1).padStart(2, '0') + '-' + String(д.getDate()).padStart(2, '0');
  const наБлоб = async src => (await fetch(src)).blob();
  function етикетНа(с, а) {
    const { раждане } = бебе();
    if (с.вид === 'месечни' && с.мес != null) return с.мес === 0 ? 'раждането' : с.мес + ' ' + дума(с.мес, 'месец', 'месеца');
    const в = с.д && !с.сМесец ? възрастНа(с.д, раждане) : '';
    return в && в !== 'чакането' ? в : (а ? а.име.replace(/^[^\p{L}\d]+/u, '') : '');
  }
  // студио: 1800×1200 (10×15 при 300 точки), легнала или права според снимката, изрязано „cover“; кант 3 мм = 35 px
  async function студиоФайл(с, кант) {
    const img = new Image(); img.src = await печатнаНа(с); await img.decode();   // 2.Н2
    const легн = img.naturalWidth >= img.naturalHeight; const W = легн ? 1800 : 1200, H = легн ? 1200 : 1800;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const к = кант ? 35 : 0, w = W - 2 * к, h = H - 2 * к; const м = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / м, sh = h / м; x.imageSmoothingQuality = 'high';
    x.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, к, к, w, h);
    return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
  }
  // пакетите: телефон → share по 10 (бутонът казва „1/4 пакета“); компютър → ZIP
  async function изнеси(файлове, бутон, имеZip, съоб) {
    if (!файлове.length) return;
    const ф = файлове.map(x => new File([x.blob], x.име, { type: x.blob.type || 'image/jpeg', lastModified: x.д ? +x.д : Date.now() }));
    if (телефонЛи() && navigator.canShare && navigator.share && navigator.canShare({ files: ф.slice(0, 1) })) {
      const пакети = []; for (let i = 0; i < ф.length; i += 10) пакети.push(ф.slice(i, i + 10));
      let и = 0; const ст = бутон.textContent;
      const следващ = async () => {
        try { await navigator.share({ files: пакети[и] }); } catch (e) { if (e && e.name === 'AbortError') { бутон.textContent = ст; бутон.onclick = null; бутон._v32пак = null; съоб('Добре, спрях. Натисни пак, когато искаш. 🤍'); return; } }
        и++;
        if (и >= пакети.length) { бутон.textContent = ст; бутон._v32пак = null; съоб('Готово 💜 — ' + ф.length + ' ' + дума(ф.length, 'снимка', 'снимки') + '.'); return; }
        бутон.textContent = '💾 Запази следващите ' + пакети[и].length + ' · ' + (и + 1) + '/' + пакети.length + ' пакета';
        съоб('Пакет ' + и + ' от ' + пакети.length + ' е готов. Натисни за следващия.');
      };
      бутон._v32пак = следващ;
      if (пакети.length > 1) бутон.textContent = '💾 Запази ' + пакети[0].length + ' снимки · 1/' + пакети.length + ' пакета';
      await следващ();
      return;
    }
    const з = await zip(файлове);
    const u = URL.createObjectURL(з); const a = document.createElement('a'); a.href = u; a.download = имеZip.replace(/[\\/:*?"<>|]+/g, ' ') + '.zip'; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    съоб('Готово 💜 — ' + файлове.length + ' ' + дума(файлове.length, 'снимка', 'снимки') + ' в един ZIP.');
  }
  async function свалиВсички(а, бутон) {
    if (бутон._v32пак) { бутон._v32пак(); return; }
    const { име } = бебе(); бутон.disabled = true; съобщи('Подреждам снимките… ⏳');
    try {
      const ф = [];
      for (const с of а.снимки) {
        let b = await наБлоб(с.img);
        if (с.д && window.BL_FIZ && BL_FIZ.exifДата && /jpe?g/.test(b.type)) b = await BL_FIZ.exifДата(b, с.д);
        const осн = [с.д ? дКлюч(с.д) : '', име || 'Бейби Ленд', етикетНа(с, а)].filter(Boolean).join(' ').replace(/[\\/:*?"<>|]+/g, ' ');
        let n = осн + '.jpg', k = 2; while (ф.some(x => x.име === n)) n = осн + ' (' + (k++) + ').jpg';
        ф.push({ име: n, blob: b, д: с.д });
      }
      бутон.disabled = false;
      await изнеси(ф, бутон, (име ? име + ' · ' : '') + а.име.replace(/^[^\p{L}\d]+/u, ''), съобщи);
    } catch (e) { бутон.disabled = false; съобщи('🤍 Не стана — пробвай пак.'); }
  }
  async function лист4(сп, а) {
    if (!window.BL_EXPR || !BL_EXPR.печатЛист) return;
    const { име } = бебе();
    let h = '<p class="v32d-a6-tip no-print">Всяка снимка е 10,5×14,8 см (A6) — режи по сивите линии. В прозореца за печат: „Без полета“ и махни „Горен и долен колонтитул“.</p>';
    for (let i = 0; i < сп.length; i += 4) {
      h += '<div class="v32d-a6-pg">' + сп.slice(i, i + 4).map(с => `<div class="v32d-a6-c"><img src="${esc(с.img)}" data-v32id="${esc(с.ид || '')}" alt=""><span>${esc([име, етикетНа(с, а)].filter(Boolean).join(' · '))}</span></div>`).join('') + '</div>';
    }
    const л = BL_EXPR.печатЛист(а.име + ' · 4 на лист', h, { cls: 'v32d-a6' });
    if (л) л.querySelectorAll('img[data-v32id]').forEach(async и => { const с = сп.find(x => x.ид === и.dataset.v32id); if (!с) return; const u = await печатнаНа(с); if (u !== с.img) и.src = u; });
  }
  // ── 2 Ново 6: календарът ──
  const годинаКал = () => { const д = new Date(); return д.getMonth() >= 9 ? д.getFullYear() + 1 : д.getFullYear(); };
  function календарСнимки() {
    // любимите първо, после месечните по ред, после другите — 12 различни, ако ги има
    const вс = сн.filter(x => x.вид !== 'чакането');
    const ред = вс.filter(x => x.f).concat(вс.filter(x => !x.f && x.вид === 'месечни').sort((a, b) => (a.мес || 0) - (b.мес || 0)), вс.filter(x => !x.f && x.вид !== 'месечни'));
    const уник = []; ред.forEach(x => { if (!уник.includes(x)) уник.push(x); });
    return Array.from({ length: 12 }, (_, i) => уник.length ? уник[i % уник.length] : null);
  }
  function календарСъбития(y, m) {
    const out = []; const б = бебе();
    if (б.раждане && б.раждане.getMonth() === m) out.push({ ден: б.раждане.getDate(), текст: '🎂 ' + (б.име || 'бебето') + ' — ' + (y - б.раждане.getFullYear()) + ' ' + дума(y - б.раждане.getFullYear(), 'година', 'години') });
    try { const ид = window.BL_IMEN_DEN && BL_IMEN_DEN.ден(load('bl_baby', {}) || {}); if (ид && ид.mm === m + 1) out.push({ ден: ид.dd, текст: '🎉 имен ден на ' + (б.име || 'бебето') }); } catch (e) {}
    if (window.BL_ROD) out.push(...BL_ROD.вМесец(y, m));
    return out.filter(x => x.текст && !x.текст.endsWith('— 0 години')).sort((a, b) => a.ден - b.ден);
  }
  function календарHTML() {
    const y = годинаКал(); const { име } = бебе(); const снимки = календарСнимки();
    const ДН = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'];
    let h = '<p class="v32d-a6-tip no-print">13 листа А4: корица и 12 месеца. Включи „Фонови графики“ в прозореца за печат. За студио — „📦 13 JPG“ горе.</p>';
    h += '<div class="v32d-kl-pg v32d-kl-kor">' + (снимки[0] ? '<img src="' + esc(снимки[0].img) + '" data-v32id="' + esc(снимки[0].ид || '') + '" alt="">' : '') + '<h3>' + y + '</h3><p>' + esc(име ? 'Календар с ' + име : 'Нашият календар') + '</p><small>За баба, с обич 💛</small></div>';
    for (let m = 0; m < 12; m++) {
      const с = снимки[m]; const съб = календарСъбития(y, m); const дни = new Date(y, m + 1, 0).getDate(); const отм = (new Date(y, m, 1).getDay() + 6) % 7; const сДни = new Set(съб.map(x => x.ден));
      let мр = ДН.map(д => '<b>' + д + '</b>').join(''); for (let i = 0; i < отм; i++) мр += '<span></span>';
      for (let д = 1; д <= дни; д++) { const wd = (отм + д - 1) % 7; мр += '<span class="' + (сДни.has(д) ? 'v32d-kl-ev' : '') + (wd >= 5 ? ' v32d-kl-we' : '') + '">' + д + '</span>'; }
      h += '<div class="v32d-kl-pg">' + (с ? '<img src="' + esc(с.img) + '" data-v32id="' + esc(с.ид || '') + '" alt="">' : '<div class="v32d-kl-noimg">🧸</div>') + '<h4>' + МЕС[m].charAt(0).toUpperCase() + МЕС[m].slice(1) + ' ' + y + '</h4><div class="v32d-kl-grid">' + мр + '</div>' + (съб.length ? '<ul class="v32d-kl-ev-l">' + съб.map(x => '<li><b>' + x.ден + '</b> ' + esc(x.текст) + '</li>').join('') + '</ul>' : '') + '</div>';
    }
    return h;
  }
  function календар() {
    if (!window.BL_EXPR || !BL_EXPR.печатЛист) return;
    const л = BL_EXPR.печатЛист('Календар ' + годинаКал() + ' за баба', календарHTML(), { cls: 'v32d-klnd' }); if (!л) return;
    л.querySelectorAll('img[data-v32id]').forEach(async и => { const с = сн.find(x => x.ид === и.dataset.v32id); if (!с) return; const u = await печатнаНа(с); if (u !== с.img) и.src = u; });
    // 13 JPG за студио: всеки лист → картинка 1240×1754 (A4 при 150 точки)
    const бар = л.querySelector('.pr-bar'); if (!бар) return;
    const jb = el('button', 'jr-chip v32d-kl-jpg', '📦 13 JPG за студио'); jb.type = 'button'; бар.appendChild(jb);
    jb.addEventListener('click', async () => {
      if (jb._v32пак) { jb._v32пак(); return; }
      jb.disabled = true; const ст = jb.textContent; jb.textContent = 'Правя ги… ⏳';
      try {
        const листове = [...л.querySelectorAll('.v32d-kl-pg')]; const ф = []; const { име } = бебе();
        for (let i = 0; i < листове.length; i++) { const b = await листКатоJPG(листове[i]); ф.push({ име: String(i).padStart(2, '0') + ' ' + (i ? МЕС[i - 1] : 'корица') + ' ' + годинаКал() + (име ? ' ' + име : '') + '.jpg', blob: b }); }
        jb.disabled = false; jb.textContent = ст;
        await изнеси(ф, jb, 'Календар ' + годинаКал() + (име ? ' ' + име : ''), т => { jb.title = т; });
      } catch (e) { jb.disabled = false; jb.textContent = ст; }
    });
  }
  // рисува лист от календара на платно — снимка горе, месецът и празниците долу (същото като листа)
  async function листКатоJPG(пг) {
    const W = 1240, H = 1754, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    x.fillStyle = '#fffdf8'; x.fillRect(0, 0, W, H);
    const и = пг.querySelector('img'); let горе = 80;
    if (и) { const img = new Image(); img.src = и.src; try { await img.decode(); const bw = W - 160, bh = пг.classList.contains('v32d-kl-kor') ? 1150 : 900; const м = Math.max(bw / img.naturalWidth, bh / img.naturalHeight); const sw = bw / м, sh = bh / м; x.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 80, 80, bw, bh); горе = 80 + bh; } catch (e) {} }
    x.fillStyle = '#3a3350'; x.textAlign = 'center';
    const з = пг.querySelector('h3, h4'); x.font = '600 ' + (пг.classList.contains('v32d-kl-kor') ? 120 : 64) + 'px Georgia, serif'; x.fillText(з ? з.textContent : '', W / 2, горе + 110);
    if (пг.classList.contains('v32d-kl-kor')) { x.font = '44px sans-serif'; const p = пг.querySelector('p'), s = пг.querySelector('small'); if (p) x.fillText(p.textContent, W / 2, горе + 200); if (s) x.fillText(s.textContent, W / 2, горе + 270); return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9)); }
    const кл = [...пг.querySelectorAll('.v32d-kl-grid > *')]; const cw = (W - 160) / 7, ch = 62; let ред = 0, кол = 0;
    кл.forEach((к, i) => { const yy = горе + 170 + ред * ch, xx = 80 + кол * cw + cw / 2; if (к.classList.contains('v32d-kl-ev')) { x.fillStyle = '#f7c9d8'; x.beginPath(); x.arc(xx, yy - 14, 26, 0, Math.PI * 2); x.fill(); } x.fillStyle = к.tagName === 'B' ? '#9a8fb0' : (к.classList.contains('v32d-kl-we') ? '#c05a7a' : '#3a3350'); x.font = (к.tagName === 'B' ? '600 26px' : '34px') + ' sans-serif'; x.fillText(к.textContent, xx, yy); кол++; if (кол === 7) { кол = 0; ред++; } });
    x.textAlign = 'left'; x.fillStyle = '#3a3350'; x.font = '30px sans-serif';
    [...пг.querySelectorAll('.v32d-kl-ev-l li')].forEach((li, i) => x.fillText(li.textContent, 90, горе + 200 + (ред + 1) * ch + i * 44));
    return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9));
  }
  async function заСтудиото(сп, бутон, кант) {
    if (бутон._v32пак) { бутон._v32пак(); return; }
    const { име } = бебе(); бутон.disabled = true; съобщи('Правя ги за студиото… ⏳');
    try {
      const ф = [];
      for (let i = 0; i < сп.length; i++) { const с = сп[i]; const b = await студиоФайл(с, кант); ф.push({ име: String(i + 1).padStart(2, '0') + ' ' + [име, етикетНа(с, текущ)].filter(Boolean).join(' ').replace(/[\\/:*?"<>|]+/g, ' ') + '.jpg', blob: b, д: с.д }); }
      бутон.disabled = false;
      await изнеси(ф, бутон, (име ? име + ' · ' : '') + 'за студиото', съобщи);
    } catch (e) { бутон.disabled = false; съобщи('🤍 Не стана — пробвай пак.'); }
  }
  // /2.Н3   // 32 · 2.Н16 — помни се до затваряне на приложението

  // ── големият прозорец: списък → албум → снимка на цял екран ──
  let отвън = false;   // 32 · 2 Подредба 1: снимката е отворена от стая, не от Албумите
  let ов = null, сн = [], гр = null, режим = 'мес', текущ = null, лбИ = -1, отКъде = null, чакамНазад = false;
  const физ = () => window.BL_FIZ && typeof BL_FIZ.запази === 'function' ? BL_FIZ : null;

  function правиОв() {
    ов = el('div', 'alb-ov');
    ов.id = 'albOv'; ов.hidden = true;
    ов.setAttribute('role', 'dialog'); ов.setAttribute('aria-modal', 'true'); ов.setAttribute('aria-labelledby', 'albH');
    ов.innerHTML = `<div class="alb-top"><button type="button" class="alb-ic alb-back" aria-label="Назад към албумите" hidden>‹</button><h3 id="albH" class="alb-h"></h3><button type="button" class="alb-ic alb-x" aria-label="Затвори албумите">✕</button></div>
      <div class="alb-body"></div>
      <div class="alb-lb" hidden><div class="alb-lb-top"><span class="alb-lb-n"></span><button type="button" class="alb-ic alb-lb-x" aria-label="Затвори снимката">✕</button></div>
        <div class="alb-lb-st"><button type="button" class="alb-ic alb-lb-p" aria-label="Предишна снимка">‹</button><img class="alb-lb-img" alt="" draggable="false"><button type="button" class="alb-ic alb-lb-s" aria-label="Следваща снимка">›</button></div>
        <div class="alb-lb-info"><p class="alb-lb-d"></p><p class="alb-lb-t"></p><div class="alb-lb-ed" hidden><input type="text" maxlength="80" aria-label="Надпис към снимката" placeholder="напр. първата усмивка"><button type="button" class="jr-chip alb-lb-ok">✓</button></div>
        <div class="alb-lb-act"><button type="button" class="jr-chip alb-fav" aria-pressed="false">🤍 Любима</button><button type="button" class="jr-chip alb-ed">✏️ Надпис</button><button type="button" class="jr-chip alb-k10" hidden>🖼️ Карта 10×15</button><button type="button" class="jr-chip alb-kst" hidden>📱 За телефона</button><button type="button" class="jr-chip v32d-bezlogo" aria-pressed="false" hidden>🏷️ С надпис</button><button type="button" class="jr-chip v32d-lb-smeni" hidden>↻ Смени</button><button type="button" class="jr-chip v32d-lb-del">🗑 Махни</button><input type="file" accept="image/*" class="v32d-lb-file" hidden></div>
        <p class="alb-lb-msg" role="status"></p></div></div>`;
    document.body.appendChild(ов);
    const q = s => ов.querySelector(s);
    q('.alb-x').addEventListener('click', () => затвори());
    q('.alb-back').addEventListener('click', () => { текущ = null; рисувай(); });
    q('.alb-lb-x').addEventListener('click', () => лб(-1));
    q('.alb-lb-p').addEventListener('click', () => лбСтъпка(-1));
    q('.alb-lb-s').addEventListener('click', () => лбСтъпка(1));
    q('.alb-fav').addEventListener('click', () => {
      const с = текущ.снимки[лбИ]; с.f = !с.f;
      if (!пишиМета(с.ид, { f: с.f ? 1 : 0 })) { с.f = !с.f; съобщи('🤍 Паметта е пълна — не успях да запазя.'); }
      сн.forEach(x => { if (x.ид === с.ид) x.f = с.f; });
      гр = албуми(сн); лбПокажи();
      // 32 · 2 Анимация 5: сърцето пулсира (1 → 1.25 → 1, 200 ms), а броят на „Любимите“ мръдва с новото число. Без летящи сърца.
      { const фб = q('.alb-fav'), бр = сн.filter(x => x.f).length, м = q('.alb-lb-msg');
        м.textContent = с.f ? '❤️ В Любимите · ' + бр : '🤍 Извън Любимите · остават ' + бр;
        if (фб.animate && !безДвиж()) { фб.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' }); м.animate([{ transform: 'translateY(6px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' }); } }
    });
    const ред = q('.alb-lb-ed'), вх = ред.querySelector('input');
    const пазиНадпис = () => {
      const с = текущ.снимки[лбИ]; const t = вх.value.trim().slice(0, 80);
      // неуспешният запис не крие полето — написаното от мама остава пред нея
      if (!пишиМета(с.ид, { t })) { съобщи('🤍 Паметта е пълна — надписът не се запази.'); return; }
      с.надпис = t; сн.forEach(x => { if (x.ид === с.ид) x.надпис = t; });
      ред.hidden = true; лбПокажи();
    };
    q('.alb-ed').addEventListener('click', () => { ред.hidden = !ред.hidden; if (!ред.hidden) { вх.value = текущ.снимки[лбИ].надпис || ''; вх.focus(); } });
    q('.alb-lb-ok').addEventListener('click', пазиНадпис);
    вх.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); пазиНадпис(); } });
    const карта = формат => async () => {
      const Ф = физ(); if (!Ф) return;
      const с = текущ.снимки[лбИ]; const { име, раждане } = бебе();
      // договорът на BL_FIZ (expr.js): заглавие едро, подзаглавие розово, а име + дата ги реди той долу
      const възр = с.д && !с.сМесец ? възрастНа(с.д, раждане) : '';
      const заг = с.вид === 'месечни' ? (с.мес === 0 ? 'Раждането' : с.мес + ' ' + дума(с.мес, 'месец', 'месеца'))
        : с.седм ? с.седм + ' ' + дума(с.седм, 'седмица', 'седмици')
        : възр && възр !== 'чакането' ? възр : (с.д ? датаНа(с) : текущ.име.replace(/^[^\p{L}\d]+/u, ''));
      const свой = с.надпис && с.надпис !== с.авто ? с.надпис : (с.думи || '');
      // „Ти в кадъра“ — само месец и година (BL_FIZ приема готов текст за дата)
      const печ = await печатнаНа(с);   // 2.Н2
      await прави(() => Ф.картичка({ img: печ, надпис: свой }, { безЛого: безЛ.getAttribute('aria-pressed') === 'true', заглавие: заг, подзаглавие: свой, име, дата: с.сМесец ? датаНа(с) : (с.д || false), формат }),
        [име || 'Бейби Ленд', заг, формат === 'storis' ? 'телефон' : ''].filter(Boolean).join(' '), кутияБутон(формат), { дата: с.д || null });
    };
    // 32 · 2.Н17: превключвател за малкото лого — по подразбиране остава; „без“ важи за картите от лайтбокса
    const безЛ = q('.v32d-bezlogo');
    безЛ.addEventListener('click', () => { const в = безЛ.getAttribute('aria-pressed') !== 'true'; безЛ.setAttribute('aria-pressed', String(в)); безЛ.textContent = в ? '🏷️ Без надпис' : '🏷️ С надпис'; безЛ.classList.toggle('on', в); });
    const кутияБутон = формат => ов.querySelector(формат === 'storis' ? '.alb-kst' : '.alb-k10');
    // 32 · 2 Подредба 1: „🗑 Махни“ в общия прозорец — второ докосване за решение, после 10 s „↺ Върни“
    { const делБ = q('.v32d-lb-del'); let тм = null;
      делБ.addEventListener('click', () => {
        if (!делБ._сигурна) { делБ._сигурна = true; делБ.textContent = '🗑 Наистина? Натисни пак'; clearTimeout(тм); тм = setTimeout(() => { делБ._сигурна = false; делБ.textContent = '🗑 Махни'; }, 4000); return; }
        делБ._сигурна = false; clearTimeout(тм); делБ.textContent = '🗑 Махни';
        махниСнимка(текущ.снимки[лбИ]);
      }); }
    // 32 · 2 Подредба 1: „↻ Смени“ — нова снимка на СЪЩОТО място (месецът, денят, седмицата), стара → 10 s „↺ Върни“
    { const смБ = q('.v32d-lb-smeni'), смФ = q('.v32d-lb-file');
      смБ.addEventListener('click', () => смФ.click());
      смФ.addEventListener('change', () => {
        const f = смФ.files && смФ.files[0]; смФ.value = ''; const с = текущ && текущ.снимки[лбИ]; if (!f || !с) return;
        const [k, под] = String(с.ид).split('#')[0].split(/:(.*)/s); if (!СМЕНЯЕМИ[k] || под == null) return;
        if (!window.BL_EXPR || !BL_EXPR.shrinkImage) return;
        BL_EXPR.shrinkImage(f, СМЕНЯЕМИ[k], url => {
          const v = load(k, {}) || {}; const старо = v[под]; v[под] = url;
          if (!пишиК(k, v)) { съобщи('🤍 Паметта е пълна — снимката НЕ е сменена.'); return; }
          if (window.BL_PECHAT) BL_PECHAT.пази(k + ':' + под, url, f);
          try { window.dispatchEvent(new CustomEvent('bl:snimki')); } catch (e) {}
          const беше = лбИ; сн = всички(); гр = албуми(сн);
          const ново = [...гр.мес, ...гр.год, ...гр.спец].find(а => а.ид === текущ.ид);
          if (ново) { текущ = ново; const и = ново.снимки.findIndex(x => x.img === url); лб(и >= 0 ? и : беше, true); }
          върниЛента('↻ Смених снимката.', () => { const в = load(k, {}) || {}; if (старо) в[под] = старо; else delete в[под]; пишиК(k, в); });
        }, () => съобщи('Тази снимка не се отваря тук (често е .HEIC от iPhone). Пробвай друга. 😕'));
      }); }
    q('.alb-k10').addEventListener('click', карта('10x15'));
    q('.alb-kst').addEventListener('click', карта('storis'));
    // плъзване с пръст между снимките
    // 🪤 МЕРЕНО (albumi_proba): с мишка браузърът почваше да ВЛАЧИ снимката → pointercancel → нищо.
    //    draggable="false" на картинката + user-drag: none в CSS.
    const ст = q('.alb-lb-st'); let x0 = null;
    // 32 · 2.Н1: два пръста или двойно докосване → до 4× (двойното = 2.5×), местене с пръст; плъзгането към следваща снимка — само при 1×.
    //    Само transform на картинката. ПЪТ НАЗАД: върни трите реда с x0 (photos_predi_N1.js) и махни „зум“.
    const зИмг = q('.alb-lb-img'); const пръсти = new Map(); let щип = null, тегли = null, посл = { t: 0, x: 0, y: 0 };
    const зПиши = () => { зИмг.style.transform = зум.s > 1 ? 'translate(' + зум.x + 'px,' + зум.y + 'px) scale(' + зум.s + ')' : ''; ст.classList.toggle('v32d-zum', зум.s > 1); };
    const зГраници = () => { const р = ст.getBoundingClientRect(); const мх = р.width * (зум.s - 1) / 2, му = р.height * (зум.s - 1) / 2; зум.x = Math.max(-мх, Math.min(мх, зум.x)); зум.y = Math.max(-му, Math.min(му, зум.y)); };
    зумНула = () => { зум.s = 1; зум.x = 0; зум.y = 0; пръсти.clear(); щип = null; тегли = null; зПиши(); };
    ст.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      пръсти.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { ст.setPointerCapture(e.pointerId); } catch (er) {}
      if (пръсти.size === 2) { const [а, б] = [...пръсти.values()]; щип = { d: Math.hypot(а.x - б.x, а.y - б.y) || 1, s: зум.s }; x0 = null; тегли = null; }
      else if (пръсти.size === 1) { x0 = e.clientX; тегли = зум.s > 1 ? { x: e.clientX, y: e.clientY, ox: зум.x, oy: зум.y } : null; }
    });
    ст.addEventListener('pointermove', e => {
      if (!пръсти.has(e.pointerId)) return;
      пръсти.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (щип && пръсти.size >= 2) { const [а, б] = [...пръсти.values()]; зум.s = Math.max(1, Math.min(4, щип.s * Math.hypot(а.x - б.x, а.y - б.y) / щип.d)); зГраници(); зПиши(); }
      else if (тегли) { зум.x = тегли.ox + e.clientX - тегли.x; зум.y = тегли.oy + e.clientY - тегли.y; зГраници(); зПиши(); }
      else if (x0 != null && зум.s === 1 && пръсти.size === 1) { const dx = e.clientX - x0; зИмг.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 60) + 'deg)'; }   // 2 Анимация 2: следва пръста
    });
    const пусни = e => {
      const бешеЩип = !!щип; пръсти.delete(e.pointerId);
      if (пръсти.size < 2) щип = null;
      if (e.type === 'pointercancel') { x0 = null; тегли = null; if (зум.s === 1) зИмг.style.transform = ''; return; }
      if (бешеЩип || пръсти.size) { x0 = null; if (зум.s < 1.05) зумНула(); return; }
      const dx = x0 == null ? 0 : e.clientX - x0; const беше1 = зум.s === 1 && x0 != null; x0 = null; тегли = null;
      if (беше1 && зум.s === 1) { зИмг.style.transform = ''; if (Math.abs(dx) > 10 && Math.abs(dx) <= 50 && зИмг.animate && !безДвиж()) зИмг.animate([{ transform: 'translateX(' + dx + 'px) rotate(' + (dx / 60) + 'deg)' }, { transform: 'translateX(' + (-dx * 0.12) + 'px)', offset: 0.6 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); }   // пружина назад
      // двойно докосване: две пускания до 300 ms, близо едно до друго
      const сега = Date.now();
      if (Math.abs(dx) < 10 && сега - посл.t < 300 && Math.hypot(e.clientX - посл.x, e.clientY - посл.y) < 30) {
        посл.t = 0;
        if (зум.s > 1) зумНула(); else { const р = ст.getBoundingClientRect(); зум.s = 2.5; зум.x = (р.left + р.width / 2 - e.clientX) * 1.5; зум.y = (р.top + р.height / 2 - e.clientY) * 1.5; зГраници(); зПиши(); }
        return;
      }
      посл = { t: сега, x: e.clientX, y: e.clientY };
      if (беше1 && Math.abs(dx) > 50) лбСтъпка(dx < 0 ? 1 : -1);
    };
    ст.addEventListener('pointerup', пусни);
    ст.addEventListener('pointercancel', пусни);
  }

  function съобщи(t) { const p = ов.querySelector('.alb-lb:not([hidden]) .alb-lb-msg') || ов.querySelector('.alb-msg'); if (p) p.textContent = t; }
  // 🔎 преглед 27.10: втори натиск, докато първата се прави, пускаше второ платно и втори файл
  // 32 · 2.Н7: прегледът — проявява се като полароид (opacity + scale, 400 ms); „Назад“ и Esc го затварят (листът()).
  //    ПЪТ НАЗАД: махни функцията и реда „const реш = …“ в прави().
  function преглед(blob, сНадпис) {
    return new Promise(готово => {
      let п = document.getElementById('v32dPrev');
      if (!п) {
        п = el('div', 'v32d-prev'); п.id = 'v32dPrev'; п.setAttribute('role', 'dialog'); п.setAttribute('aria-label', 'Готовата карта');
        п.innerHTML = '<div class="v32d-prev-in"><img class="v32d-prev-img" alt="Готовата карта"><div class="v32d-prev-b"><button type="button" class="jr-btn v32d-prev-ok">💾 Запази</button><button type="button" class="jr-chip v32d-prev-ed">✏️ Друг надпис</button><button type="button" class="jr-chip v32d-prev-x" aria-label="Затвори">✕</button></div></div>';
        (ов || document.body).appendChild(п);
      }
      const и = п.querySelector('img'), url = URL.createObjectURL(blob);
      и.src = url; п.hidden = false; п.classList.remove('v32d-prev-on'); void п.offsetWidth; п.classList.add('v32d-prev-on');
      п.querySelector('.v32d-prev-ed').hidden = !сНадпис;
      const край = р => { п.hidden = true; п._v32затвори = null; setTimeout(() => URL.revokeObjectURL(url), 1000); готово(р); };
      п._v32затвори = край;
      п.querySelector('.v32d-prev-ok').onclick = () => край('save');
      п.querySelector('.v32d-prev-ed').onclick = () => край('edit');
      п.querySelector('.v32d-prev-x').onclick = () => край('close');
      try { п.querySelector('.v32d-prev-ok').focus({ preventScroll: true }); } catch (e) {}
    });
  }
  let правиЗаето = false;
  async function прави(дай, име, бутон, оп) {   // оп.дата → 2.Н5 (име и EXIF с деня на снимката)
    const Ф = физ(); if (!Ф || правиЗаето) return;
    правиЗаето = true; if (бутон) бутон.disabled = true;
    съобщи('Правя я… ⏳');
    try {
      const blob = await дай();
      // 32 · 2.Н7: готовата карта се вижда на екрана, преди да се запише — „💾 Запази · ✏️ Друг надпис · ✕“
      const реш = blob ? await преглед(blob, !!(бутон && бутон.closest('.alb-lb'))) : 'save';
      if (реш !== 'save') { съобщи(''); if (реш === 'edit') { const ед = ов.querySelector('.alb-ed'); if (ед) ед.click(); } return; }
      const как = blob ? await Ф.запази(blob, име, оп) : false;
      съобщи(как === 'share' ? 'Готово 💜 — избери „Запази снимка“ или къде да отиде.'
        : как === 'download' ? 'Готово 💜 — свалена е.'
        : как === 'abort' ? 'Добре, не я запазих. Натисни пак, когато искаш. 🤍'
        : '🤍 Не стана — пробвай пак.');
    } catch (e) {
      // BL_FIZ казва на български какво не е наред („Снимката не се отваря…“) — то стига до мама
      съобщи('🤍 ' + (e && /[а-я]/i.test(e.message || '') ? e.message : 'Не стана — пробвай пак.'));
    } finally { правиЗаето = false; if (бутон) бутон.disabled = false; }
  }

  function плочка(а) {
    const b = el('button', 'alb-tile');
    b.type = 'button';
    b.innerHTML = `<span class="alb-cov"><img src="${esc(а.корица.img)}" alt="" loading="lazy" decoding="async"></span><strong>${esc(а.име)}</strong><small>${а.снимки.length} ${дума(а.снимки.length, 'снимка', 'снимки')}${а.под ? ' · ' + esc(а.под) : ''}</small>`;
    b.addEventListener('click', () => { текущ = а; рисувай(); });
    return b;
  }

  let търсено = '';   // 32 · 2.Н27
  let избирам = false, избрани = [], избАлб = null;   // 32 · 2.Н6
  const зум = { s: 1, x: 0, y: 0 }; let зумНула = () => {};   // 32 · 2.Н1
  function рисувай() {
    const тяло = ов.querySelector('.alb-body');
    const заг = ов.querySelector('.alb-h');
    const назад = ов.querySelector('.alb-back');
    тяло.innerHTML = '';
    тяло.scrollTop = 0;
    const { име } = бебе();
    if (!текущ) {
      заг.textContent = '📚 Албумите' + (име ? ' на ' + име : '');
      назад.hidden = true;
      if (!сн.length) {
        тяло.appendChild(el('p', 'alb-empty', 'Още няма снимки. Сложи месечната снимка в „Моето бебе“, снимката на деня или първата гримаса при нова храна — тук се подреждат сами по месеци и години. 📸'));
        return;
      }
      // 32 · 2.Н27: търсене по надпис, вид или по ред в Историята от същия ден („усмивка, море, баба“). ПЪТ НАЗАД: махни блока до „/2.Н27“.
      {
        const тр = el('div', 'v32d-alb-q');
        const вх = document.createElement('input'); вх.type = 'search'; вх.className = 'jr-word'; вх.placeholder = '🔍 усмивка, море, баба'; вх.setAttribute('aria-label', 'Търси в снимките'); вх.value = търсено;
        const рез = el('button', 'jr-chip v32d-alb-qr'); рез.type = 'button'; рез.hidden = true;
        let нам = [];
        const търси = () => {
          търсено = вх.value; const q = вх.value.trim().toLowerCase();
          if (q.length < 2) { рез.hidden = true; return; }
          const дниИст = new Set();
          try { ((window.BL_RIVER && BL_RIVER.collect()) || []).forEach(x => { if (x && x.ts && String(x.txt || '').toLowerCase().includes(q)) { const д = new Date(x.ts); дниИст.add(д.getFullYear() + '-' + д.getMonth() + '-' + д.getDate()); } }); } catch (e) {}
          нам = сн.filter(с => ((с.надпис || '') + ' ' + (с.вид || '') + ' ' + (с.думи || '')).toLowerCase().includes(q)
            || (с.д && !с.сМесец && дниИст.has(с.д.getFullYear() + '-' + с.д.getMonth() + '-' + с.д.getDate())));
          рез.hidden = false; рез.disabled = !нам.length;
          рез.textContent = нам.length ? 'Виж ' + нам.length + ' ' + дума(нам.length, 'снимка', 'снимки') + ' →' : 'Нищо за „' + вх.value.trim() + '“ — пробвай друга дума';
        };
        let таймер = 0;
        вх.addEventListener('input', () => { clearTimeout(таймер); таймер = setTimeout(търси, 200); });
        вх.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); търси(); if (нам.length) рез.click(); } });
        рез.addEventListener('click', () => { if (!нам.length) return; текущ = { ид: 's:q', име: '🔍 „' + вх.value.trim() + '“', под: '', снимки: нам.slice(), корица: нам[0], вид: 'спец' }; рисувай(); });
        тр.appendChild(вх); тр.appendChild(рез); тяло.appendChild(тр);
        if (търсено.trim().length >= 2) търси();
      }
      // /2.Н27
      // 32 · 2 Подредба 5: снимките от деня на ЕДНИЯ спомен за днес (BL_SPOMEN, river.js) — същият като „Днес“ и героя.
      //    Без river.js — старото правило. ПЪТ НАЗАД: `const дни = наТозиДен(сн);`
      const дни = (() => {
        if (!window.BL_SPOMEN) return наТозиДен(сн);
        const сп = BL_SPOMEN.днес(); if (!сп) return [];
        const д0 = сп.ден;
        return сн.filter(с => с.д && !с.сМесец && с.д.getFullYear() === д0.getFullYear() && с.д.getMonth() === д0.getMonth() && с.д.getDate() === д0.getDate()).slice(0, 8).map(с => ({ с, етикет: сп.кога }));
      })();
      if (дни.length) {
        const к = el('section', 'alb-day');
        к.appendChild(el('h4', '', '🕰️ На този ден'));
        const лента = el('div', 'alb-day-row');
        дни.forEach(({ с, етикет }) => {
          const b = el('button', 'alb-day-it'); b.type = 'button';
          b.innerHTML = `<img src="${esc(с.img)}" alt="" loading="lazy" decoding="async"><span>${esc(етикет)}</span>`;
          b.addEventListener('click', () => { текущ = { ид: 's:den', име: '🕰️ На този ден', под: '', снимки: дни.map(x => x.с), корица: дни[0].с, вид: 'спец' }; рисувай(); лб(дни.findIndex(x => x.с === с)); });
          лента.appendChild(b);
        });
        к.appendChild(лента); тяло.appendChild(к);
      }
      // 32 · 2 Ново 6: „📅 Календар за баба“ — 12 месеца със снимки, отбелязани празници на бебето и Рода. ПЪТ НАЗАД: махни бутона и календар().
      { const кб = el('button', 'jr-chip v32d-kal-b', '📅 Календар ' + годинаКал() + ' за баба'); кб.type = 'button'; кб.style.minHeight = '44px'; кб.addEventListener('click', () => календар()); тяло.appendChild(кб); }
      const сег = el('div', 'alb-seg'); сег.setAttribute('role', 'group'); сег.setAttribute('aria-label', 'Подреди албумите');
      [['мес', 'По месеци', гр.мес.length], ['год', 'По години', гр.год.length], ['спец', 'Специални', гр.спец.length]].forEach(([к, т, n]) => {
        const b = el('button', 'alb-sg' + (режим === к ? ' on' : ''), т + ' · ' + n); b.type = 'button';
        b.setAttribute('aria-pressed', режим === к ? 'true' : 'false');
        b.addEventListener('click', () => { режим = к; рисувай(); });
        сег.appendChild(b);
      });
      тяло.appendChild(сег);
      const решетка = el('div', 'alb-grid');
      const списък = гр[режим];
      списък.forEach(а => решетка.appendChild(плочка(а)));
      if (!списък.length) решетка.appendChild(el('p', 'alb-empty', режим === 'спец' ? 'Натисни 🤍 на снимка, за да влезе в „Любимите“.' : 'Тези снимки нямат дата — виж ги в „Специални“.'));
      тяло.appendChild(решетка);
      const без = сн.filter(x => !x.д).length;
      if (без && режим !== 'спец') тяло.appendChild(el('p', 'alb-note', без + ' ' + дума(без, 'снимка е', 'снимки са') + ' без дата (коремчето, или месечните, докато няма рожден ден в профила) — те са в „Специални“.'));
      return;
    }
    const а = текущ;
    заг.textContent = а.име;
    назад.hidden = false;
    тяло.appendChild(el('p', 'alb-sub', а.снимки.length + ' ' + дума(а.снимки.length, 'снимка', 'снимки') + (а.под ? ' · ' + esc(а.под) : '')));
    const дейст = el('div', 'alb-act');
    const кн = el('button', 'jr-btn', '📖 Фотокнига · PDF'); кн.type = 'button';
    кн.addEventListener('click', () => {
      if (!фотокнига(а)) { съобщи('🤍 Печатът не се отвори — пробвай пак след малко.'); return; }
      // фокусът отива в листа — клавиатурата и четецът стигат до „Принтирай“ и „Затвори“
      const л = листът(), бт = л && л.querySelector('#prPrint');
      try { if (бт) бт.focus({ preventScroll: true }); } catch (e) {}
    });
    дейст.appendChild(кн);
    // 32 · 2 Ново 2: „🖨️ 4 на лист А4“ — 4 снимки A6 (10,5×14,8 см) на лист с линии за рязане; оригиналите за печат, ако ги има.
    //    Избрани ли са снимки (☑️ Избери) — само те. ПЪТ НАЗАД: махни бутона и функцията лист4.
    const л4 = el('button', 'jr-btn v32d-a6b', '🖨️ 4 на лист А4'); л4.type = 'button';
    л4.addEventListener('click', () => лист4(избирам && избрани.length ? избрани.map(i => а.снимки[i]) : а.снимки, а));
    дейст.appendChild(л4);
    // 32 · 2 Ново 3: „🎬 Филмче“ — избраните, иначе любимите (≥2), иначе всички; по дата, до 60 (равномерно, ако са повече).
    //    Двигателят е js/filmche.js. ПЪТ НАЗАД: махни бутона.
    if (window.BL_FILMCHE && а.снимки.length >= 2) {
      const фб = el('button', 'jr-btn v32d-film-b', '🎬 Филмче'); фб.type = 'button';
      фб.addEventListener('click', () => {
        let сп = избирам && избрани.length >= 2 ? избрани.map(i => а.снимки[i]) : (а.снимки.filter(x => x.f).length >= 2 ? а.снимки.filter(x => x.f) : а.снимки.slice());
        if (!(избирам && избрани.length >= 2)) сп.sort((x, y) => (+x.д || 0) - (+y.д || 0));
        if (сп.length > 60) { const к = сп.length / 60; сп = Array.from({ length: 60 }, (_, i) => сп[Math.floor(i * к)]); }
        BL_FILMCHE.отвори({ кадри: сп.map(с => ({ ид: с.ид, img: с.img, надпис: етикетНа(с, а) })), режим: 'филм', заглавие: а.ид === 'година' || /год/i.test(а.име) ? 'Годината на ' + (бебе().име || 'бебето') : а.име.replace(/^[^\p{L}\d]+/u, '') + (бебе().име ? ' · ' + бебе().име : ''), файл: 'Филмче ' + (бебе().име || '') + ' ' + а.име.replace(/^[^\p{L}\d]+/u, '') });
      });
      дейст.appendChild(фб);
    }
    // 2.Н4: всички снимки от албума с датите им (име + EXIF)
    const свБ = el('button', 'jr-btn v32d-sv', '⬇️ Свали всичките · ' + а.снимки.length); свБ.type = 'button';
    свБ.addEventListener('click', () => свалиВсички(а, свБ));
    дейст.appendChild(свБ);
    const Ф = физ();
    if (Ф && а.снимки.length >= 2 && Ф.колаж) {
      const кл = el('button', 'jr-btn', '🧩 Колаж'); кл.type = 'button';
      кл.addEventListener('click', () => {
        const избор = (а.снимки.filter(x => x.f).length >= 4 ? а.снимки.filter(x => x.f) : а.снимки).slice(0, 9);
        прави(() => Ф.колаж(избор.map(с => ({ img: с.img, надпис: с.надпис })), { заглавие: а.име.replace(/^[^\p{L}\d]+/u, ''), подзаглавие: име || '' }), 'baby-land-kolazh.jpg', кл);
      });
      дейст.appendChild(кл);
    }
    if (Ф && Ф.плакат && а.снимки.length >= 2 && (а.вид === 'година' || а.вид === 'серия')) {
      const пл = el('button', 'jr-btn', '🗓️ Плакат на годината'); пл.type = 'button';
      пл.addEventListener('click', () => {
        // по една снимка на месец: любимата, иначе първата — най-много 12
        const пом = new Map();
        а.снимки.forEach(с => {
          const к = а.вид === 'серия' ? с.мес : (с.д ? с.д.getMonth() : -1);
          if (к < 0 || к > 12) return;
          if (!пом.has(к) || (с.f && !пом.get(к).f)) пом.set(к, с);
        });
        let ключове = [...пом.entries()].sort((x, y) => x[0] - y[0]);
        // 13 снимки (раждането + 1…12 месеца): отпада раждането, не първият рожден ден
        if (ключове.length > 12 && ключове[0][0] === 0) ключове = ключове.slice(1);
        const избор = ключове.slice(0, 12).map(([к, с]) => ({ img: с.img, надпис: а.вид === 'серия' ? (к === 0 ? 'Раждането' : к + ' ' + дума(к, 'месец', 'месеца')) : МЕС[к] }));
        // годината е на бебето, не днешната: роденото през юни 2025 → „2025–2026“; без рожден ден — без година
        const { раждане } = бебе();
        let година = false;
        if (а.вид === 'година') година = а.ид.slice(2);
        else if (раждане) { const г1 = раждане.getFullYear(), г2 = new Date(+плюсМесеци(раждане, 12) - 864e5).getFullYear(); година = г1 === г2 ? String(г1) : г1 + '–' + г2; }
        // заглавието не повтаря годината, която плакатът пише розово отдолу
        const заглавие = (а.вид === 'серия' ? 'Първата година' : 'Нашата година') + (име ? ' на ' + име : '');
        // 2.Н2: плакатът с оригиналите (снимките са подредени по ключ — същият ред)
        const сИзб = ключове.slice(0, 12).map(([, с]) => с);
        прави(async () => { for (let i = 0; i < избор.length; i++) избор[i].img = await печатнаНа(сИзб[i]); return Ф.плакат(избор, { заглавие, година, име }); }, 'baby-land-plakat.jpg', пл);
      });
      дейст.appendChild(пл);
    }
    // 32 · 2.Н6: „☑️ Избери“ — мама докосва плочките (номер в ъгъла), долу „🧩 Колаж от N · 📖 Книга от N“. ПЪТ НАЗАД: махни блока до „/2.Н6“ и проверката в клика на плочката.
    if (избАлб !== а.ид) { избАлб = а.ид; избрани = []; избирам = false; }
    const избБ = el('button', 'jr-chip v32d-izb-b' + (избирам ? ' on' : ''), избирам ? '✕ Отказ от избора' : '☑️ Избери'); избБ.type = 'button';
    избБ.setAttribute('aria-pressed', String(избирам));
    избБ.addEventListener('click', () => { избирам = !избирам; избрани = []; рисувай(); });
    if (а.снимки.length >= 2) дейст.appendChild(избБ);
    const избЛента = el('div', 'v32d-izb'); избЛента.hidden = !избирам;
    const избК = el('button', 'jr-btn v32d-izb-k'); избК.type = 'button';
    const избКн = el('button', 'jr-btn v32d-izb-kn'); избКн.type = 'button';
    const избПиши = () => {
      const n = избрани.length;
      избК.textContent = '🧩 Колаж от ' + Math.min(n, 9); избК.disabled = n < 2 || !(Ф && Ф.колаж);
      избКн.textContent = '📖 Книга от ' + n; избКн.disabled = n < 1;
      if (typeof студБ !== 'undefined' && !студБ._v32пак) { студБ.textContent = '🖨️ За студиото · ' + n; студБ.disabled = n < 1; }
      ов.querySelectorAll('.alb-ph .alb-pc').forEach((b, i) => { const к = избрани.indexOf(i); b.classList.toggle('v32d-izb-on', к >= 0); let з = b.querySelector('.v32d-izb-n'); if (к >= 0) { if (!з) { з = el('span', 'v32d-izb-n'); b.appendChild(з); } з.textContent = к + 1; } else if (з) з.remove(); b.setAttribute('aria-pressed', избирам ? String(к >= 0) : 'false'); });
    };
    избК.addEventListener('click', () => { const сп = избрани.slice(0, 9).map(i => а.снимки[i]); if (сп.length < 2) return; прави(() => Ф.колаж(сп.map(с => ({ img: с.img, надпис: с.надпис })), { заглавие: а.име.replace(/^[^\p{L}\d]+/u, ''), подзаглавие: име || '' }), [име || 'Бейби Ленд', 'колаж', а.име.replace(/^[^\p{L}\d]+/u, '')].join(' '), избК); });
    избКн.addEventListener('click', () => { const сп = избрани.map(i => а.снимки[i]); if (!сп.length) return; if (!фотокнига(Object.assign({}, а, { снимки: сп }))) съобщи('🤍 Печатът не се отвори — пробвай пак след малко.'); });
    // 2.Н3: за студиото — избраните, 10×15 при 300 точки; по желание бял кант 3 мм
    const студБ = el('button', 'jr-btn v32d-izb-st'); студБ.type = 'button';
    const кантБ = el('button', 'jr-chip v32d-izb-kant', '⬜ кант 3 мм'); кантБ.type = 'button'; кантБ.setAttribute('aria-pressed', 'false');
    кантБ.addEventListener('click', () => { const в = кантБ.getAttribute('aria-pressed') !== 'true'; кантБ.setAttribute('aria-pressed', String(в)); кантБ.classList.toggle('on', в); });
    студБ.addEventListener('click', () => { const сп = избрани.map(i => а.снимки[i]); if (сп.length) заСтудиото(сп, студБ, кантБ.getAttribute('aria-pressed') === 'true'); });
    избЛента.appendChild(избК); избЛента.appendChild(избКн);
    const студРед = el('div', 'v32d-izb-st-r'); студРед.appendChild(студБ); студРед.appendChild(кантБ);
    студРед.appendChild(el('p', 'v32d-izb-st-n', 'Занеси ги на флашка или ги прати на фото студиото — 10×15 см. Снимките в телефона са смалени, затова на хартия излизат меки; за голям формат дай оригинала от галерията.'));
    избЛента.appendChild(студРед);
    // /2.Н6
    тяло.appendChild(дейст);
    тяло.appendChild(el('p', 'alb-msg', '')).setAttribute('role', 'status');
    тяло.appendChild(el('p', 'alb-note', Ф
      // 🔎 преглед 27.10: снимките тук са смалени (360 px) — на 10×15 излизат по-меки; обещаваме точно това
      ? '📖 PDF-ът става за всяко фото студио или домашен принтер. 🖼️ Картата 10×15 е за телефона и за печат — снимките тук са смалени, затова на хартия са по-меки от оригинала. Всичко се прави тук, в телефона — нищо не се качва.'
      : '📖 PDF-ът става за всяко фото студио или домашен принтер. Прави се тук, в телефона — нищо не се качва.'));
    const решетка = el('div', 'alb-ph');
    а.снимки.forEach((с, i) => {
      const b = el('button', 'alb-pc' + (с.f ? ' fav' : '')); b.type = 'button';
      b.setAttribute('aria-label', 'Снимка ' + (i + 1) + (с.надпис ? ', ' + с.надпис : '') + (с.д ? ', ' + датаТекст(с.д) : ''));
      b.innerHTML = `<img src="${esc(с.img)}" alt="" loading="lazy" decoding="async" width="160" height="160">${с.f ? '<span class="alb-hrt">❤️</span>' : ''}${с.надпис ? '<span class="alb-cap">' + esc(с.надпис) + '</span>' : ''}`;
      b.addEventListener('click', () => {
        if (!избирам) { лб(i); летиОт(b); return; }   // 32 · 2 Анимация 2
        const к = избрани.indexOf(i); if (к >= 0) избрани.splice(к, 1); else избрани.push(i);
        тяло._v32избПиши && тяло._v32избПиши();
      });
      решетка.appendChild(b);
    });
    тяло.appendChild(решетка);
    тяло.appendChild(избЛента);   // под решетката: sticky bottom я държи видима, докато мама превърта
    тяло._v32избПиши = избирам ? избПиши : null; if (избирам) избПиши();
  }

  // 32 · 2 Анимация 2: снимката излита от плочката (FLIP, само transform, 260 ms) и се прибира в нея при затваряне.
  //    Затварянето е мигновено (BL_НАЗАД, Esc), а прибирането го играе копие отгоре. Reduced-motion — нищо.
  //    ПЪТ НАЗАД: махни „летиОт“, „прибериВ“ и реда „letiZad“ в лб().
  const безДвиж = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function летиОт(плочка) {
    const img = ов.querySelector('.alb-lb-img'); if (!img || !img.animate || безДвиж() || !плочка) return;
    const а = плочка.getBoundingClientRect(), б = img.getBoundingClientRect(); if (!а.width || !б.width) return;
    const s = Math.max(а.width / б.width, а.height / б.height);
    const dx = (а.left + а.width / 2) - (б.left + б.width / 2), dy = (а.top + а.height / 2) - (б.top + б.height / 2);
    img.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', borderRadius: '14px' }, { transform: 'none', borderRadius: '0' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    const фон = ов.querySelector('.alb-lb'); if (фон && фон.animate) фон.animate([{ backgroundColor: 'rgba(0,0,0,0)' }, {}], { duration: 260, easing: 'ease-out' });
  }
  function прибериВ(от, src, плочка) {
    if (!от || !от.width || !плочка || безДвиж() || !document.body.animate) return;
    const а = плочка.getBoundingClientRect(); if (!а.width || а.bottom < 0 || а.top > innerHeight) return;
    const к = document.createElement('img'); к.src = src; к.alt = ''; к.className = 'v32d-lb-let';
    к.style.cssText = 'left:' + от.left + 'px;top:' + от.top + 'px;width:' + от.width + 'px;height:' + от.height + 'px';
    (ов || document.body).appendChild(к);
    const s = Math.max(а.width / от.width, а.height / от.height);
    const dx = (а.left + а.width / 2) - (от.left + от.width / 2), dy = (а.top + а.height / 2) - (от.top + от.height / 2);
    const ан = к.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', opacity: .9 }], { duration: 240, easing: 'cubic-bezier(.4,0,.2,1)' });
    ан.onfinish = ан.oncancel = () => к.remove(); setTimeout(() => к.remove(), 600);
  }
  // 32 · 2 Подредба 1: един прозорец за всяка снимка. Махането търси снимката в нейния ключ (по самата снимка,
  //    не по номер), пази стария запис за „↺ Върни“ и казва на картите в стаите да се пречертаят (bl:snimki).
  //    ПЪТ НАЗАД: махни бутона v32d-lb-del, „махниСнимка“ и „отвън“.
  const пишиК = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  function махниСнимка(с) {
    if (!с) return;
    const ключ = String(с.ид).split(':')[0];
    const ключове = ключ === 'bl_art' || ключ === 'bl_art_months' ? ['bl_art_months', 'bl_art'] : [ключ];
    // 28.12 (v1082): две еднакви снимки → махаше се по-ранната, не отворената. Първо се гледа мястото от ид (дата, месец, ts).
    //   ПЪТ НАЗАД: махни „място“ и двете проверки с него.
    const цял = String(с.ид), безОтп = цял.lastIndexOf('#') > 0 ? цял.slice(0, цял.lastIndexOf('#')) : цял, място = безОтп.slice(ключ.length + 1);
    const назад = [];
    for (const k of ключове) {
      let v = null; try { v = JSON.parse(localStorage.getItem(k)); } catch (e) {}   /* 28.12 (v1082): load(k, null) връщаше null за списък → рисунка, ехография и първи вкус не се махаха */ if (!v || typeof v !== 'object') continue;
      if (Array.isArray(v)) { let i = v.findIndex(x => x && x.img === с.img && String(x.ts) === място); if (i < 0) i = v.findIndex(x => x && x.img === с.img); if (i < 0) continue; const it = v.splice(i, 1)[0]; if (!пишиК(k, v)) { съобщи('🤍 Паметта е пълна — снимката НЕ е махната.'); return; } назад.push({ k, i, it }); }
      else { const под = v[място] === с.img ? място : Object.keys(v).find(x => v[x] === с.img); if (под == null) continue; const val = v[под]; delete v[под]; if (!пишиК(k, v)) { съобщи('🤍 Паметта е пълна — снимката НЕ е махната.'); return; } назад.push({ k, под, val }); }
    }
    if (!назад.length) { съобщи('Тази снимка вече я няма тук.'); return; }
    try { window.dispatchEvent(new CustomEvent('bl:snimki')); } catch (e) {}
    const беше = лбИ; сн = всички(); гр = албуми(сн);
    const ново = текущ && [...гр.мес, ...гр.год, ...гр.спец].find(а => а.ид === текущ.ид);
    if (ново && ново.снимки.length) { текущ = ново; лб(Math.min(беше, ново.снимки.length - 1), true); } else лб(-1);
    върниЛента('🗑 Махнах снимката.', () => назад.forEach(н => { const v = load(н.k, н.it ? [] : {}) || (н.it ? [] : {}); if (н.it) v.splice(Math.min(н.i, v.length), 0, н.it); else v[н.под] = н.val; пишиК(н.k, v); }));
  }
  // кои снимки имат свое място (месец, ден, седмица) и с какъв размер ги пише картата им
  const СМЕНЯЕМИ = { bl_photos: 360, bl_dayphoto: 340, bl_bump: 340 };
  // „↺ Върни“ — 10 s, отдолу; живее в body, защото прозорецът може вече да е затворен
  function върниЛента(текст, върни) {
    let т = document.getElementById('v32dAlbUnd'); if (т) т.remove();
    т = el('div', 'v32d-alb-und'); т.id = 'v32dAlbUnd'; т.setAttribute('role', 'status');
    т.innerHTML = esc(текст) + ' <button type="button" class="jr-chip">↺ Върни</button>';
    document.body.appendChild(т);
    const край = setTimeout(() => т.remove(), 10000);
    т.querySelector('button').addEventListener('click', () => {
      clearTimeout(край); т.remove();
      върни();
      try { window.dispatchEvent(new CustomEvent('bl:snimki')); } catch (e) {}
      if (ов && !ов.hidden) { сн = всички(); гр = албуми(сн); if (текущ) текущ = [...гр.мес, ...гр.год, ...гр.спец].find(а => а.ид === текущ.ид) || текущ; рисувай(); if (лбИ >= 0 && текущ.снимки.length) лб(Math.min(лбИ, текущ.снимки.length - 1), true); }
    });
  }
  function лб(i, безФокус) {
    const кутия = ов.querySelector('.alb-lb');
    if (i < 0 && отвън) {   // 2 Подредба 1: снимка, отворена отвън → затварянето връща мама там, откъдето е дошла
      отвън = false; кутия.hidden = true; лбИ = -1;
      setTimeout(() => { if (ов && !ов.hidden && лбИ < 0) затвори(); }, 0);
      return;
    }
    const стар = лбИ;
    const лет = i < 0 && !кутия.hidden && стар >= 0 ? (() => { const и = кутия.querySelector('.alb-lb-img'); return { р: и.getBoundingClientRect(), src: и.src }; })() : null;   // letiZad
    лбИ = i;
    if (i < 0) {
      кутия.hidden = true;
      // албумът се освежава (махнато ❤️ излиза от „Любимите“; празен албум → списъка)
      if (текущ && текущ.ид !== 's:den') текущ = [...гр.мес, ...гр.год, ...гр.спец].find(а => а.ид === текущ.ид) || null;
      // 🔎 преглед 27.10: скролът стои там, където беше, и фокусът се връща на плочката
      const тяло = ов.querySelector('.alb-body'), y = тяло.scrollTop;
      рисувай();
      if (текущ) тяло.scrollTop = y;
      const плочки = текущ ? тяло.querySelectorAll('.alb-pc') : [];
      const пл = плочки.length && стар >= 0 ? плочки[Math.min(стар, плочки.length - 1)] : null;
      try { (пл || ов.querySelector('.alb-x')).focus({ preventScroll: true }); } catch (e) {}
      if (лет && пл) прибериВ(лет.р, лет.src, пл);   // 2 Анимация 2
      return;
    }
    кутия.hidden = false;
    кутия.querySelector('.alb-lb-ed').hidden = true;
    кутия.querySelector('.alb-lb-msg').textContent = '';
    const Ф = физ();
    кутия.querySelector('.alb-k10').hidden = !(Ф && Ф.картичка);
    кутия.querySelector('.alb-kst').hidden = !(Ф && Ф.картичка);
    кутия.querySelector('.v32d-bezlogo').hidden = !(Ф && Ф.картичка);   // 32 · 2.Н17
    лбПокажи();
    // ‹ › не местят фокуса: иначе вторият Enter (или двойното докосване с четеца) затваряше снимката
    if (!безФокус) кутия.querySelector('.alb-lb-x').focus({ preventScroll: true });
  }
  function лбСтъпка(d) {
    if (!текущ || лбИ < 0) return;
    const n = текущ.снимки.length;
    лб((лбИ + d + n) % n, true);
    // новата снимка влиза откъм посоката на пръста — само transform, без четене на размери
    const img = ов.querySelector('.alb-lb-img');
    if (img.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      img.animate([{ transform: 'translateX(' + (d * 36) + 'px) scale(.97)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    }
  }
  function лбПокажи() {
    зумНула();   // 32 · 2.Н1: нова снимка — пак 1×
    const кутия = ов.querySelector('.alb-lb');
    const с = текущ.снимки[лбИ];
    const { раждане } = бебе();
    { const д = кутия.querySelector('.v32d-lb-del'); if (д) { д._сигурна = false; д.textContent = '🗑 Махни'; } }   // 2 Подредба 1
    { const см = кутия.querySelector('.v32d-lb-smeni'); if (см) см.hidden = !СМЕНЯЕМИ[String(с.ид).split(':')[0]]; }
    кутия.querySelector('.alb-lb-img').src = с.img;
    кутия.querySelector('.alb-lb-img').alt = с.надпис || 'снимка';
    кутия.querySelector('.alb-lb-n').textContent = (лбИ + 1) + ' / ' + текущ.снимки.length;
    // 2.Н2: знак „🖨️ готова за печат“, щом има оригинал
    { let зн = кутия.querySelector('.v32d-pr-ok'); if (!зн) { зн = el('span', 'v32d-pr-ok', '🖨️ готова за печат'); кутия.querySelector('.alb-lb-n').after(зн); } зн.hidden = true;
      // 32 · 2.Надгр.2 (одит): без оригинал — честна бележка „📱 само за екран“ (старите снимки са запазени малки)
      const сложи = има => {
        зн.textContent = има ? '🖨️ готова за печат' : '📱 само за екран';
        зн.classList.toggle('v32d-pr-ekran', !има);
        зн.title = има ? 'Има голям оригинал — на хартия ще е остра.' : 'Тази снимка е запазена малка: на екрана е добре, на хартия ще излезе мека.' + (/^(bl_photos|bl_dayphoto|bl_firsts_img):/.test(String(с.ид || '')) ? ' Новите снимки тук пазят и голям оригинал.' : '');
        зн.setAttribute('aria-label', зн.title);
        зн.hidden = false;
      };
      const ид = с.ид; if (window.BL_PECHAT && ид) BL_PECHAT.вземи(ид).then(b => { if (текущ && текущ.снимки[лбИ] && текущ.снимки[лбИ].ид === ид) сложи(!!b); }).catch(() => {}); }
    const възр = с.д && !с.сМесец ? възрастНа(с.д, раждане) : '';
    кутия.querySelector('.alb-lb-d').textContent = [с.e + ' ' + с.вид, датаНа(с), възр && възр !== 'чакането' ? възр : ''].filter(Boolean).join(' · ');
    кутия.querySelector('.alb-lb-t').textContent = с.надпис || '';
    const ф = кутия.querySelector('.alb-fav');
    ф.textContent = с.f ? '❤️ Любима' : '🤍 Любима';
    ф.setAttribute('aria-pressed', с.f ? 'true' : 'false');
    const мн = текущ.снимки.length > 1;
    кутия.querySelector('.alb-lb-p').hidden = !мн;
    кутия.querySelector('.alb-lb-s').hidden = !мн;
  }

  // 🔎 преглед 27.10: фотокнигата (#printHolder, z 400) лежи НАД албумите — Esc, „назад“ и Tab са нейни
  const листът = () => { const л = document.getElementById('printHolder'); if (л && !л.hidden) return л; const п = document.getElementById('v32dPrev'); return п && !п.hidden ? п : null; };
  const затвориЛиста = л => {
    if (л._v32затвори) { л._v32затвори('close'); return; }   // 32 · 2.Н7: прегледът на картата
    л.hidden = true; document.body.classList.remove('printing-open');
    const кн = ов && ов.querySelector('.alb-act .jr-btn');
    try { if (кн) кн.focus({ preventScroll: true }); } catch (e) {}
  };
  function клавиши(e) {
    if (!ов || ов.hidden) return;
    if (e.key === 'Escape' && e.__blСлойПоет) return;   // 32 · 2.Н24: BL_НАЗАД вече направи стъпката (албумиНазад)
    const л = листът();
    if (л) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); затвориЛиста(л); }
      return;
    }
    const лбОтв = !ов.querySelector('.alb-lb').hidden;
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      if (лбОтв) лб(-1); else if (текущ) { текущ = null; рисувай(); } else затвори();
    } else if (лбОтв && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.activeElement && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault(); лбСтъпка(e.key === 'ArrowRight' ? 1 : -1);
    } else if (e.key === 'Tab') {
      // капанът на фокуса: Tab обикаля само в прозореца, не в стаята отдолу
      const корен = лбОтв ? ов.querySelector('.alb-lb') : ов;
      const в = [].filter.call(корен.querySelectorAll('button, input'), x => x.offsetParent !== null && !x.disabled && !x.closest('[hidden]'));
      if (!в.length) return;
      e.stopPropagation();
      if (e.shiftKey && document.activeElement === в[0]) { e.preventDefault(); в[в.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === в[в.length - 1]) { e.preventDefault(); в[0].focus(); }
      else if (!корен.contains(document.activeElement)) { e.preventDefault(); в[0].focus(); }
    }
  }

  function отвори(отБутон) {
    if (!ов) правиОв();
    отКъде = отБутон || document.activeElement;
    сн = всички(); гр = албуми(сн); текущ = null; лбИ = -1; отвън = false;
    if (window.BL_PECHAT && сн.length) BL_PECHAT.чисти(new Set(сн.map(x => x.ид)));   // 2.Н2: оригинали на изтрити/сменени снимки си отиват
    if (режим === 'мес' && !гр.мес.length && гр.спец.length) режим = 'спец';
    ов.querySelector('.alb-lb').hidden = true;
    рисувай();
    ов.hidden = false;
    document.documentElement.classList.add('alb-otvoreni');
    window.addEventListener('keydown', клавиши, true);
    // „назад“ на телефона затваря албумите, не стаята отдолу (helper.js затваря стаята при всеки popstate)
    // 32 · 2.Н24: над друг слой (реката) Албумите стават слой на BL_НАЗАД — иначе неговият слушател (store.js,
    //    записан по-рано) взима нашето history.back() и затваря реката отдолу. ВИДЯНО в проба: река → снимка → ✕ → реката изчезваше.
    надСлой = !!(window.BL_НАЗАД && BL_НАЗАД.отворени().length);
    if (надСлой) BL_НАЗАД.отвори('албуми', албумиНазад);
    else try { history.pushState(Object.assign({}, history.state, { blAlb: 1 }), '', location.href); } catch (e) {}
    requestAnimationFrame(() => { try { ов.querySelector('.alb-x').focus({ preventScroll: true }); } catch (e) {} });
  }
  // 32 · 2.Н24: стъпката „назад“, когато сме слой на BL_НАЗАД — същата като в popstate отдолу
  let надСлой = false;
  function албумиНазад() {
    if (!ов || ов.hidden) return;
    const л = листът();
    if (л) затвориЛиста(л);
    else if (!ов.querySelector('.alb-lb').hidden) лб(-1);
    else if (текущ) { текущ = null; рисувай(); }
    else { затвори(true); return; }
    setTimeout(() => { if (ов && !ов.hidden && надСлой && !BL_НАЗАД.отворени().includes('албуми')) BL_НАЗАД.отвори('албуми', албумиНазад); }, 0);
  }
  function затвори(отИсторията) {
    if (!ов || ов.hidden) return;
    ов.hidden = true;
    document.documentElement.classList.remove('alb-otvoreni');
    window.removeEventListener('keydown', клавиши, true);
    if (надСлой) { надСлой = false; if (!отИсторията) BL_НАЗАД.затворен('албуми'); }
    else if (!отИсторията && history.state && history.state.blAlb) { чакамНазад = true; history.back(); }
    try { if (отКъде && отКъде.isConnected) отКъде.focus({ preventScroll: true }); } catch (e) {}
  }
  // Слушателят е преди този на helper.js (photos.js се зарежда по-рано) — затова
  // stopImmediatePropagation спира затварянето на стаята за „назад“, което е наше.
  window.addEventListener('popstate', e => {
    if (чакамНазад) { чакамНазад = false; e.stopImmediatePropagation(); return; }
    if (ов && !ов.hidden) {
      e.stopImmediatePropagation();
      const л = листът();
      if (л) { затвориЛиста(л); try { history.pushState(Object.assign({}, history.state, { blAlb: 1 }), '', location.href); } catch (er) {} return; }
      const лб0 = ов.querySelector('.alb-lb');
      if (!лб0.hidden || текущ) {
        // стъпка назад вътре в албумите — връщаме и нашето състояние
        if (!лб0.hidden) лб(-1); else { текущ = null; рисувай(); }
        try { history.pushState(Object.assign({}, history.state, { blAlb: 1 }), '', location.href); } catch (er) {}
      } else затвори(true);
    }
  });

  function албумиКарта() {
    const c = card('Албумите 📚 ' + sub('по месеци, по години — и на хартия'));
    const поглед = el('div', 'alb-peek');
    const ред = el('p', 'jr-privacy', 'Снимките, които слагаш из стаите, се подреждат тук сами — по месеци и години, с любими, надписи и фотокнига за печат.');
    const b = el('button', 'jr-btn', '📚 Отвори албумите'); b.type = 'button';
    b.style.minHeight = '44px';
    b.addEventListener('click', () => отвори(b));
    c.appendChild(поглед); c.appendChild(ред); c.appendChild(b);
    // броенето чете медията — чак след като стаята е нарисувана, да не тежи на отварянето
    const после = window.requestIdleCallback || (f => setTimeout(f, 600));
    после(() => {
      if (!c.isConnected) return;
      const всичкиС = всички();
      if (!всичкиС.length) return;
      const г = албуми(всичкиС);
      ред.textContent = всичкиС.length + ' ' + дума(всичкиС.length, 'снимка', 'снимки') + ' · ' + г.мес.length + ' ' + дума(г.мес.length, 'месец', 'месеца') + ' · ' + г.год.length + ' ' + дума(г.год.length, 'година', 'години') + '. Отвори, разгледай, направи книга.';
      всичкиС.slice().sort((a, b2) => (b2.д ? +b2.д : 0) - (a.д ? +a.д : 0)).slice(0, 4).forEach(с => {
        поглед.insertAdjacentHTML('beforeend', `<img src="${esc(с.img)}" alt="" loading="lazy" decoding="async" width="72" height="72">`);
      });
    }, { timeout: 2500 });
    return c;
  }

  window.BL_PHOTOS = { събери, размерВПамет };
  // 32 · 2.Н24: отвори Албумите направо на тази снимка (от реката) — в нейния албум, за да върви ← →.
  //    Няма я в Албумите → false и викащият прави своето. ПЪТ НАЗАД: махни функцията и „отвориСнимка“ долу.
  //    място = „ключ:дата“ — при две еднакви снимки отваря точно докоснатата (28.12, v1082).
  function отвориСнимка(img, място) {
    if (!img) return false;
    const всичкиС = всички(); const с0 = (място && всичкиС.find(x => x.img === img && String(x.ид).startsWith(място + '#'))) || всичкиС.find(x => x.img === img); if (!с0) return false;
    const отвънСега = !ов || ов.hidden;   // 2 Подредба 1
    отвори();
    const с = сн.find(x => x.ид === с0.ид); if (!с) return false;
    const а = [...гр.мес, ...гр.спец, ...гр.год].find(а => (а.снимки || []).includes(с));
    текущ = а || { ид: 's:edna', име: '📸 Снимка', под: '', снимки: [с], корица: с };
    рисувай();
    лб(текущ.снимки.indexOf(с));
    отвън = отвънСега;
    return true;
  }
  window.BL_ALBUMI = { отвори, всички, албуми, отвориСнимка };

  // ── свързване: в Инструменти (всичките снимки) и в Моето бебе (албумите) ──
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES['Инструменти'];
  if (база) window.ROOM_FEATURES['Инструменти'] = root => { база(root); root.appendChild(photoHubCard()); };
  const базаБебе = window.ROOM_FEATURES && window.ROOM_FEATURES['Моето бебе'];
  if (базаБебе) window.ROOM_FEATURES['Моето бебе'] = root => { базаБебе(root); root.appendChild(албумиКарта()); };
})();
