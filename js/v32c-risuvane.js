// ═══════════════════════════════════════════════════════════
// 🖍️ 32 · РИСУВАМЕ ЗАЕДНО — ЧОВЕЧЕТО РАСТЕ (план 32, глава 3 · Ново 11 · bl-ekrani)
//  Карта „Рисуваме заедно 🖍️“ в „Развитие и игри“ (кътче „🎨 Творби и спомени“, точно над „Рисунките по месеци“):
//   · задачата на месеца по етапа на рисуването (12–72 м.), вариантът се сменя по календарния месец;
//   · „📷 Снимай рисунката“ НЕ прави своя галерия — натиска input-а на „Рисунките по месеци“ (expr.js photoListCard),
//     снимката влиза там и мама пише надписа както винаги; новият запис получава z = етапа (и d = 2 за второто дете);
//   · „↩ Отмени“ 10 s; „Човечето на 3, 4 и 5 години“ от 36 м. — по една рисунка за всяка година.
//  КЛЮЧ: нов няма. В bl_art_months (медия, store.js MEDIA_KEYS) се добавят незадължителните полета z и d —
//  photoListCard не ги чете, архивът ги носи. Второ дете: d = 2; без d — първото.
//  Всеки факт е от kb.js или от банката игри (data.js) — източникът стои до реда.
//  ЗАРЕЖДА СЕ СЛЕД expr.js, rooms15.js, dev.js, polish.js (ROOM_FEATURES се обвива отвън).
//  ПЪТ НАЗАД: махни <script> реда на този файл и <link> реда на css/v32c-risuvane.css.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const СТАЯ = 'Развитие и игри';
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const fx = () => window.BL_FX || { buzz() {}, cheer() {} };
  const card = (т, под) => { const c = el('section', 'jr-card v32p'); c.appendChild(el('h4', 'jr-title', т + (под ? ' <span class="jr-sub">' + под + '</span>' : ''))); return c; };
  const готов = () => (window.BL_STORE && BL_STORE.init && BL_STORE.init.then) ? BL_STORE.init.then(() => {}, () => {}) : Promise.resolve();
  // възрастта по правилото: devMonths е дробно → Math.floor
  const месеци = (рождена, второ) => { const а = рождена && window.BL_AGE ? BL_AGE(рождена) : null; const м = а ? (второ ? а.months : а.devMonths) : null; return м != null && isFinite(м) ? Math.floor(м) : null; };   // второто — без корекцията на първото
  function бутон(текст, aria, клас) {
    const б = el('button', 'jr-chip' + (клас ? ' ' + клас : ''), текст); б.type = 'button';
    if (aria) б.setAttribute('aria-label', aria);
    return б;
  }
  // заглавието започва с медала (.jr-medal, polish.js) → сравняваме само текстовите възли, както polish.js mountToc
  const голо = к => { const т = к.querySelector('.jr-title'); return т ? [...т.childNodes].filter(н => н.nodeType === 3).map(н => н.textContent).join('').trim() : ''; };
  const картаПо = (къде, начало) => [...къде.querySelectorAll('.jr-card')].find(к => голо(к).indexOf(начало) === 0) || null;
  // общо: запис с „Отмени“ за 10 секунди
  function отмени(къде, текст, връщане) {
    const стар = къде.querySelector('.v32p-undo'); if (стар) стар.remove();
    const р = el('p', 'v32p-undo', esc(текст) + ' ');
    const б = бутон('↩ Отмени');
    б.addEventListener('click', () => { р.remove(); връщане(); });
    // 32 · ПР38 aria (bl-ekrani, 23.12): редът се вмъкваше с role=status И текста наведнъж — четците често го пропускат (pr38_js_aria_steps.js).
    //   Сега думите отиват в BL_FX.say (жив регион, сложен предварително в горния прозорец); без say — пак role=status.
    //   ПЪТ НАЗАД: върни „р.setAttribute('role', 'status')“ преди appendChild (scratchpad v32_backup/impl/v32c-risuvane.js.pr38.bak).
    р.appendChild(б); къде.appendChild(р);
    if (window.BL_FX && BL_FX.say) BL_FX.say(текст); else р.setAttribute('role', 'status');
    setTimeout(() => р.remove(), 10000);
  }
  // децата в прозореца 12–72 м.: 1 = bl_baby, 2 = bl_baby2 (baby2.js)
  function деца() {
    const р = [];
    const б = load('bl_baby', {}) || {};
    if (б.birth) р.push({ н: 1, име: String(б.name || '').trim() || 'първото', birth: б.birth, м: месеци(б.birth) });
    const б2 = window.BL_BABY2 && BL_BABY2.has && BL_BABY2.has() && BL_BABY2.get ? (BL_BABY2.get() || {}) : null;
    if (б2 && б2.birth) р.push({ н: 2, име: String(б2.name || '').trim() || 'второто', birth: б2.birth, м: месеци(б2.birth, true) });
    return р;
  }

  // ═══════════ 🖍️ НОВО 11 · РИСУВАМЕ ЗАЕДНО ═══════════
  // Редът „драскулка → кръг → главоного → човече → семейство“ и прозорците са НАШ ред; KB дава само точките.
  const МЕСЕЦ = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
  const ЕТАПИ = [
    { id: 'draskulka', от: 12, до: 29, е: '🖍️', т: 'Драскулка от рамото',
      в: ['Залепи голям лист на стената или на плочките в банята и дай дебел пастел. Изправеният лист работи за рамото по-добре от масата.',            // KB igr-boichki-draskulki tip; rz-molivche tip (дебели пастели)
          'Боички за пръсти на голям лист — те обикновено тръгват след годинката. Не питай „какво е това“, а „разкажи ми“. Ако глътне боя — Токсикологичният център е на 02 9154 233.'],   // KB igr-boichki-draskulki core + follow
      бел: 'Драскането тръгва между 12 и 18 месеца и идва от рамото — затова е едро и излиза от листа. Това е точното начало, не немарливост.' },   // KB rz-molivche core, igr-boichki-draskulki core
    { id: 'krag', от: 30, до: 41, е: '🎨', т: 'Кръгче до кръгче',
      в: ['Нарисувай кръг на твоя лист, а то — свой кръг до твоя. Не поправяй хватката: пръстите чакат мускулите.',   // KB zn8b-3-4-godini follow („не копира кръг“), rz-molivche core
          'Залепете голям лист на стената и рисувайте под музика — бавна и бърза. Накрая нарисувай кръг, а то — свой кръг до твоя.'],   // data.js „Голям лист на стената“ u (k igr-boichki-draskulki); 18т т.7: заглавието е „Кръгче до кръгче“ → кръгът и тук
      бел: 'Към 3 години детето рисува кръг, когато първо му покажеш как. Да държи молива с три пръста, като възрастен, идва чак към 4–6 години — не се учи насила.' },   // 18т т.12: KB zn4b-na-3-godini core (CDC: „Рисува кръг, когато му покажеш“); rz-molivche core (хватката с три пръста към 4-6 г., не се учи насила)
    { id: 'glavonogo', от: 42, до: 53, е: '👶', т: 'Човече с глава и крачета',
      в: ['Рисувайте едно до друго — ти себе си, то себе си. Питай за главата, ръцете и краката, без да поправяш. Напиши датата отзад.',   // data.js „Рисуваме човече“ x (k zn8b-3-4-godini)
          'Счупи пастел на парченце, дълго колкото нокътя ти, и рисувайте човечета с него. За такова парче няма къде да се хванат пет пръста. Ако вкъщи има и по-малко дете, след рисуването прибери парченцата в кутия с капак — малкото може да глътне такова парче.'],   // KB rz-molivche tip — нарочно от 42 м.; 18т т.8: KB sf-drebni-chasti-golyamo (core: голямото играе, малкото наблизо → глътнато нещо; tip: кутия с капак), rz-molivche core (дребното топче запушва). Без възраст в текста — KB не дава праг.
      бел: 'Човече с глава и две крачета се появява към третата-четвъртата година, не по-рано. Към 4 години — човече с поне три части; гледа се дали има напредък.' },   // KB igr-boichki-draskulki core, zn8b-3-4-godini core
    { id: 'chovek', от: 54, до: 59, е: '👧', т: 'Човечето расте',
      в: ['Нарисувайте пак човече. Сложете до него онова отпреди година и го разгледайте заедно.',
          'Рисувайте едно до друго — ти себе си, то себе си. Питай за ръцете и краката, без да поправяш.'],   // data.js „Рисуваме човече“ x
      бел: 'Гледа се дали има напредък.' },   // KB zn8b-3-4-godini core
    { id: 'semeystvo', от: 60, до: 72, е: '💜', т: 'Семейството ни',
      в: ['Нарисувайте цялото семейство. Отдолу то може да напише букви от името си.',   // data.js „Рисуваме човече“ u; KB zn8b-5-6-godini core
          'Днес то рисува теб, а ти — него. Напишете датата отзад.'],                    // data.js „Рисуваме човече“ x
      бел: 'Около 5–6 години детето пише букви от името си.' }   // KB zn8b-5-6-godini core
  ];
  const ЧОВЕЧЕ = ['glavonogo', 'chovek', 'semeystvo'];
  const етапЗа = м => (м == null ? null : ЕТАПИ.find(е => м >= е.от && м <= е.до) || null);

  function картаРисуваме() {
    const всички = деца().filter(д => етапЗа(д.м));
    if (!всички.length) return null;
    let кое = всички[0], наблюдател = null, чака = null;
    const c = card('Рисуваме заедно 🖍️', 'задачата на месеца · снимката влиза в „Рисунките по месеци“');
    c.dataset.v32p = 'risuvame';
    const избор = el('div', 'jr-quick v32p-deca'); избор.setAttribute('role', 'group'); избор.setAttribute('aria-label', 'За кое дете');
    const тяло = el('div', 'v32p-zad');
    const бел = el('p', 'v32p-note', ''); бел.setAttribute('aria-live', 'polite');
    const човечето = el('div', 'v32p-chov');
    if (всички.length > 1) всички.forEach(д => {
      const ч = бутон(esc(д.име), 'Задачата за ' + д.име);
      ч.addEventListener('click', () => { кое = д; рисувай(); fx().buzz(6); });
      избор.appendChild(ч);
    });
    else избор.hidden = true;
    function рисувай() {
      избор.querySelectorAll('.jr-chip').forEach((ч, i) => { const да = всички[i] === кое; ч.classList.toggle('on', да); ч.setAttribute('aria-pressed', String(да)); });
      const е = етапЗа(кое.м), м = new Date().getMonth();
      бел.textContent = '';
      тяло.innerHTML = '<p class="v32p-mes">Задачата за ' + МЕСЕЦ[м] + (всички.length > 1 ? ' · ' + esc(кое.име) : '') + '</p>' +
        '<h5 class="v32p-et">' + е.е + ' ' + esc(е.т) + '</h5>' +
        '<p class="v32p-tx">' + esc(е.в[м % е.в.length]) + '</p>' +
        '<p class="cs-note">' + esc(е.бел) + '</p>';
      // 18т т.11: два бутона за снимка един под друг („Добави снимка“ на галерията) → този казва, че е за задачата,
      //   а редът под него — къде отива. Редът се вижда само когато галерията е точно отдолу (data-v32p-dolu, свързването долу).
      const сн = бутон('📷 Снимай рисунката от задачата', 'Снимай рисунката от задачата — влиза в „Рисунките по месеци“', 'v32p-snap');
      сн.addEventListener('click', () => снимай(е));
      тяло.appendChild(сн);
      тяло.appendChild(el('p', 'v32p-dolu', 'Влиза в галерията точно отдолу.'));
      рисувайЧовечето();
    }
    function рисувайЧовечето() {
      човечето.innerHTML = '';
      if (кое.м < 36 || !window.BL_AGE) return;
      const сп = load('bl_art_months', []).filter(x => x && x.img && x.ts && x.z);
      const наДете = x => (кое.н === 2 ? x.d === 2 : x.d !== 2);
      const години = г => сп.filter(x => { if (!наДете(x)) return false; const а = BL_AGE(кое.birth, new Date(+x.ts)); const м = а ? (кое.н === 2 ? а.months : а.devMonths) : null; return м != null && Math.floor(Math.floor(м) / 12) === г; });
      const плочки = [3, 4, 5].map(г => { const в = години(г); return { г, x: в.filter(x => ЧОВЕЧЕ.indexOf(x.z) > -1).pop() || в.pop() || null }; });
      if (!плочки.some(п => п.x)) { човечето.appendChild(el('p', 'jr-privacy', 'Снимай по едно нарисувано човече на 3, 4 и 5 години — трите рисунки ще застанат тук една до друга.')); return; }
      човечето.appendChild(el('h5', 'v32p-et', 'Човечето на 3, 4 и 5 години'));
      const ред = el('div', 'v32p-row3');
      плочки.forEach(п => {
        const ф = el('figure', 'v32p-tile' + (п.x ? '' : ' empty'));
        ф.innerHTML = п.x ? '<img src="' + esc(п.x.img) + '" alt="Рисунката на ' + п.г + ' години" loading="lazy"><figcaption>на ' + п.г + ' г.</figcaption>'
          : '<span aria-hidden="true"></span><figcaption>на ' + п.г + ' г. — предстои</figcaption>';
        ред.appendChild(ф);
      });
      човечето.appendChild(ред);
    }
    function пусниНаблюдателя() { if (наблюдател) { наблюдател.disconnect(); наблюдател = null; } clearTimeout(чака); }
    function снимай(е) {
      const стая = c.closest('#roRoom') || document;
      const гал = картаПо(стая, 'Рисунките по месеци');
      const вход = гал && гал.querySelector('input[type="file"]');
      const мрежа = гал && гал.querySelector('.pho-grid');
      if (!вход || !мрежа) { бел.textContent = 'Галерията „Рисунките по месеци“ я няма в стаята — добави снимката оттам.'; return; }
      пусниНаблюдателя();
      const от = Date.now(), дете = кое.н;
      наблюдател = new MutationObserver(() => {
        const сп = load('bl_art_months', []);
        let к = -1;
        for (let i = сп.length - 1; i >= 0; i--) { const x = сп[i]; if (x && x.img && +x.ts >= от && !x.z) { к = i; break; } }
        if (к < 0) return;
        пусниНаблюдателя();
        сп[к].z = е.id; if (дете === 2) сп[к].d = 2;
        const ts = сп[к].ts, img = сп[к].img;
        if (!save('bl_art_months', сп)) return;
        fx().buzz(10); рисувайЧовечето();
        отмени(c, 'Рисунката влезе в „Рисунките по месеци“.', () => {
          const без = гал.querySelector('.pho-note button[aria-label="без надпис"]');
          if (без && без.offsetParent) без.click();   // отвореният надпис иначе би легнал на предишната рисунка (expr.js:108)
          const с2 = load('bl_art_months', []); const и = с2.findIndex(x => x && x.ts === ts);
          if (и > -1) { с2.splice(и, 1); if (!save('bl_art_months', с2)) return; }
          мрежа.querySelectorAll('.pho-cell img').forEach(im => { if (im.getAttribute('src') === img) { const кл = im.closest('.pho-cell'); if (кл) кл.remove(); } });
          рисувайЧовечето(); fx().buzz(6);
        });
      });
      наблюдател.observe(мрежа, { childList: true });
      чака = setTimeout(пусниНаблюдателя, 180000);
      // мама затвори избора без снимка → наблюдателят не бива да хване по-късна снимка от самата галерия
      вход.addEventListener('cancel', пусниНаблюдателя, { once: true });
      вход.click();   // в същия жест на мама — файловият избор се разрешава
    }
    c.appendChild(избор); c.appendChild(тяло); c.appendChild(бел); c.appendChild(човечето);
    рисувай();
    готов().then(рисувайЧовечето);   // bl_art_months е медия: истинският ѝ прочит е след BL_STORE.init
    return c;
  }

  // ═══════════ свързване (като v32c-vecher.js края) ═══════════
  // polish.js organize() изпразва root и подрежда :scope > .jr-card по кътчета → картата влиза ПРЕДИ веригата
  // (подзаглавието носи „Рисунките“ → dev.js RULES /рисунк/ → 'dt' „🎨 Творби и спомени“), после се мести точно
  // над „Рисунките по месеци“, ако е в същото кътче; иначе в края на своето кътче.
  const кътче = н => { let е = н && н.previousElementSibling; while (е && !е.classList.contains('sec-head')) е = е.previousElementSibling; return е; };
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES[СТАЯ];
  if (база) window.ROOM_FEATURES[СТАЯ] = root => {
    let мояна = null;
    try { мояна = картаРисуваме(); } catch (e) {}
    if (мояна) root.appendChild(мояна);
    база(root);
    if (!мояна || !мояна.parentElement) return;
    const гал = картаПо(root, 'Рисунките по месеци');
    if (гал && гал !== мояна && гал.parentElement === мояна.parentElement && кътче(гал) === кътче(мояна)) { гал.before(мояна); мояна.dataset.v32pDolu = '1'; return; }   // 18т т.11: „отдолу“ е вярно само тук
    let е = мояна.nextElementSibling, посл = мояна;
    while (е && !е.classList.contains('sec-head')) { посл = е; е = е.nextElementSibling; }
    if (посл !== мояна) посл.after(мояна);
  };
})();
