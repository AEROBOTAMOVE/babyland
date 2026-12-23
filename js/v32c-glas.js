// ═══════════════════════════════════════════════════════════
// 🏡 32 · ГЛАСОВЕТЕ ВКЪЩИ + ГЛАСЪТ РАСТЕ (план 32, глава 3 · bl-ekrani)
//  Ново 7   „Гласовете вкъщи 🏡“ — семейните записи на един рафт, по глас. Едно докосване пуска;
//           песните и шшш се въртят до таймера 10/20/30 мин, последната минута утихват. Оттук нищо не се трие.
//  Ново 15  „Гласът расте 🎙️“ — bl_baby_sounds по месец на възрастта (в „Творби и спомени“), „▶ Чуй как растеше“.
//  САМО ЧЕТЕ (след BL_STORE.init): bl_lull_rec, bl_voice_songs, bl_voice_shh, bl_zvuci_glas, bl_voice_rod,
//  bl_book_rec (3.Н6, щом го има), bl_baby_sounds. Кой пее — BL_GAMES2.кой (3.Н8, bl_glas_koy).
//  НОВ КЛЮЧ НЯМА · НОВ ЗАПИС НЯМА (затова и „Отмени“ не трябва).
//  ЗАРЕЖДА СЕ СЛЕД games2.js, polish.js, pl-igri.js и v32c-vecher.js (ROOM_FEATURES се обвива отвън).
//  ПЪТ НАЗАД: махни <script> реда на този файл и <link> реда на css/v32c-glas.css.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const СТАЯ = 'Развитие и игри';
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const fx = () => window.BL_FX || { buzz() {} };
  const card = (т, под) => { const c = el('section', 'jr-card v32g'); c.appendChild(el('h4', 'jr-title', т + (под ? ' <span class="jr-sub">' + под + '</span>' : ''))); return c; };
  const пем = е => '<span class="pl-em" aria-hidden="true">' + е + '</span>';
  const готов = () => (window.BL_STORE && BL_STORE.init && BL_STORE.init.then) ? BL_STORE.init.then(() => {}, () => {}) : Promise.resolve();
  const G = () => window.BL_GAMES2 || {};
  const ЛИЦА = { мама: '👩', тати: '👨', баба: '👵', дядо: '🎩', детето: '👶' };
  const лице = к => (G().лице ? G().лице(к) : (ЛИЦА[к] || '🙂'));
  const койЛ = име => (G().кой ? G().кой(име) : (/^👵/.test(име) ? 'баба' : /^🧩/.test(име) ? 'детето' : 'мама'));
  const Главна = т => т ? т.charAt(0).toUpperCase() + т.slice(1) : '';
  const МЕС = ['ян', 'фев', 'март', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
  const кратко = ts => { const д = new Date(+ts); return д.getDate() + ' ' + МЕС[д.getMonth()] + ' ' + д.getFullYear(); };
  const тихо = () => document.documentElement.getAttribute('data-motion') === 'reduce' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // възрастта по правилото: devMonths е дробно → Math.floor
  const месеци = рождена => { const а = рождена && window.BL_AGE ? BL_AGE(рождена) : null; return а && а.devMonths != null && isFinite(а.devMonths) ? Math.floor(а.devMonths) : null; };
  const бебеМ = () => месеци((load('bl_baby', {}) || {}).birth);
  // името на рафта: без префикса (👵/🧩/📖) и без емоджито в края — видът вече носи своя знак
  const чисто = с => (String(с || '').replace(/^(👵|🧩|📖)\s*/u, '').replace(/(\s*(🎤|[\p{Extended_Pictographic}][\uFE0F\u200D\p{Extended_Pictographic}]*))+\s*$/u, '').trim()) || String(с || '');

  // ── общият плейър: едно аудио наведнъж; таймер за сън и утихване като games2.js 3.Н7 ──
  const П = { a: null, бут: null, часовник: null, минути: 20, наСпри: null };
  function спри() {
    const н = П.наСпри; П.наСпри = null;
    пустиСтражите();
    if (П.часовник) { clearInterval(П.часовник); П.часовник = null; }
    // 23.12 строгият звук: спирането, тихото начало, скритият таб и заключеният екран минават през window.BL_SVIRI
    //   (v32c-zvuk.js, зарежда се след този файл → вика се в момента на клика; няма ли го — обикновено play/pause).
    if (П.a) {
      const а = П.a; а.onended = null; П.a = null;
      if (window.BL_SVIRI) BL_SVIRI.спри(а); else try { а.pause(); а.currentTime = 0; } catch (e) {}
      try { а.volume = 1; } catch (e) {}
    }
    if (П.бут) { П.бут.classList.remove('on'); П.бут.setAttribute('aria-pressed', 'false'); П.бут = null; }
    if (н) try { н(); } catch (e) {}
  }
  const сила = (a, v) => { if (window.BL_SVIRI) BL_SVIRI.сила(a, v); else try { a.volume = Math.max(0, Math.min(1, v)); } catch (e) {} };
  function часовник(a) {
    if (П.часовник) clearInterval(П.часовник);
    const край = Date.now() + П.минути * 60000;
    сила(a, 1);
    if (window.BL_SVIRI) BL_SVIRI.до(a, край, () => { if (П.a === a) спри(); });   // таймерът и при заключен екран
    П.часовник = setInterval(() => {
      const ост = край - Date.now();
      if (ост <= 0) { спри(); return; }
      if (ост < 60000) сила(a, ост / 60000);
    }, 1000);
  }
  function пусни(з, бут, вКръг, наКрай) {
    спри();
    const a = new Audio(з.a); a.loop = !!вКръг;
    if (!вКръг) if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(a, бут);
    П.a = a; П.бут = бут || null;
    const остава = вКръг && window.BL_SVIRI && BL_SVIRI.вън && BL_SVIRI.вън();   // 23.12 (ББ ЛЕНД): „в кръг“ = звук за сън → продължава в друга стая, лентата го показва
    if (бут) { бут.classList.add('on'); бут.setAttribute('aria-pressed', 'true'); if (!остава) пазиСе(); }
    // при поредица (Ново 15) краят на един запис не бива да „спира поредицата“ — затова наСпри се отвързва
    const край = () => { if (П.a !== a) return; const нататък = наКрай && !document.hidden; if (нататък) П.наСпри = null; спри(); if (нататък) наКрай(); };   // преглед 23.12: „ended“ при скрит таб (пазачът kratak) = спиране, не край → поредицата не тръгва сама
    a.onended = край;
    const св = window.BL_SVIRI;
    if (св) св.пусни(a, {
      заСън: !!вКръг, котва: бут || null, име: з.име,          // „в кръг“ с таймер може да върви при заключен екран до таймера; всичко друго спира при скрит таб
      медия: { title: з.име, artist: з.кой === 'друг' ? 'Семеен запис' : 'Гласът на ' + з.кой, album: з.албум || 'Гласовете вкъщи' },
      наСпиране: () => { if (П.a === a) спри(); }   // скрит таб / „спри“ на заключения екран → и поредицата спира (П.наСпри)
    }).catch(край);
    else a.play().catch(край);
    if (вКръг) часовник(a);
  }
  // мама излезе от стаята → гласът не остава да свири в празното. Стражите живеят само докато свири:
  //   картата е махната от DOM (нова стая) ИЛИ стаята е скрита (helper.js скрийНаистина: roomOverlay.hidden = true, DOM-ът остава).
  let стражи = null;
  function пазиСе() {
    if (стражи) return;
    const ов = document.getElementById('roomOverlay');
    const н1 = new MutationObserver(() => { if (П.бут && !document.body.contains(П.бут)) спри(); });
    н1.observe(document.body, { childList: true, subtree: true });
    const н2 = ов ? new MutationObserver(() => { if (ов.hidden && П.бут && ов.contains(П.бут)) спри(); }) : null;
    if (н2) н2.observe(ов, { attributes: true, attributeFilter: ['hidden'] });
    стражи = [н1, н2];
  }
  function пустиСтражите() { if (стражи) стражи.forEach(н => { if (н) н.disconnect(); }); стражи = null; }

  // ═══════════ 🏡 НОВО 7 · ГЛАСОВЕТЕ ВКЪЩИ ═══════════
  // вид: [знак, надпис, върти ли се до таймера]
  const ВИД = { песен: ['🎵', 'песен', true], приказка: ['📖', 'приказка', false], книжка: ['📚', 'книжка', false], игра: ['🧸', 'игра на баба', false], гатанка: ['🎭', 'гатанка', false], шшш: ['💤', 'шшш за сън', true], звук: ['🐣', 'звук', false], разказ: ['💬', 'разказ', false] };
  const РЕД_ВИД = Object.keys(ВИД), РЕД_КОЙ = ['мама', 'тати', 'баба', 'дядо', 'детето', 'друг'];
  const мястоКой = к => { const i = РЕД_КОЙ.indexOf(к); return i < 0 ? 99 : i; };
  function събери() {
    const р = [];
    const lr = load('bl_lull_rec', {});
    Object.keys(lr).forEach(име => {
      if (typeof lr[име] !== 'string' || !lr[име]) return;
      const вид = /^👵/.test(име) ? 'игра' : /^🧩/.test(име) ? 'гатанка' : /^📖/.test(име) ? 'приказка' : 'песен';
      р.push({ a: lr[име], име: чисто(име), вид, кой: койЛ(име), ts: 0 });
    });
    load('bl_voice_songs', []).forEach(x => { if (x && x.a) р.push({ a: x.a, име: чисто(x.label) || 'песен', вид: 'песен', кой: x.кой || 'мама', ts: +x.ts || 0 }); });
    load('bl_voice_shh', []).forEach(x => { if (x && x.a) р.push({ a: x.a, име: 'Шшш', вид: 'шшш', кой: x.кой || 'мама', ts: +x.ts || 0 }); });
    const зв = load('bl_zvuci_glas', {});
    Object.keys(зв).forEach(з => { const x = зв[з]; if (x && x.a) р.push({ a: x.a, име: з, вид: 'звук', кой: x.кой || 'мама', ts: +x.ts || 0 }); });
    // 3.Н6 „Прочети я с твоя глас“ (rooms10.js: bl_book_rec = { '<ts>': { t, a, g, кой, d, s } }) — щом го има; иначе нищо
    const кн = load('bl_book_rec', {});
    Object.keys(кн).forEach(к => { const x = кн[к]; if (x && x.a) р.push({ a: x.a, име: x.t || 'Книжка', вид: 'книжка', кой: x.g || x.кой || 'мама', ts: +x.d || 0 }); });
    // 2 Ново 8: баба/дядо отговарят на въпрос (bl_voice_rod, label = 'баба · въпросът')
    load('bl_voice_rod', []).forEach(x => {
      if (!x || !x.a) return;
      const м = /^(баба|дядо)\s*·\s*(.*)$/.exec(String(x.label || ''));
      р.push({ a: x.a, име: (м && м[2]) || 'Разказ', вид: 'разказ', кой: м ? м[1] : 'друг', ts: +x.ts || 0 });
    });
    return р;
  }
  function картаГласове() {
    const c = card('Гласовете вкъщи 🏡', 'песни, шшш и звуци с гласовете на семейството · едно докосване');
    c.dataset.v32g = 'glasove';
    const тяло = el('div', 'v32g-body', '<p class="jr-hint">Събирам записите…</p>');
    const таймер = el('button', 'jr-chip v32g-timer', ''); таймер.type = 'button';
    таймер.setAttribute('aria-label', 'Таймер за сън: песните и шшш спират след избраните минути');
    const надпис = () => { таймер.innerHTML = пем('⏲️') + ' спират след ' + П.минути + ' мин'; };
    надпис();
    таймер.addEventListener('click', () => {
      П.минути = П.минути === 10 ? 20 : П.минути === 20 ? 30 : 10; надпис(); fx().buzz(6);
      if (П.a && П.a.loop) часовник(П.a);   // сменен таймер по време на песен → брои отначало, както games2.js
    });
    c.appendChild(тяло);
    function рисувай() {
      const р = събери();
      тяло.innerHTML = '';
      if (!р.length) {
        // 32 · 18т (преглед т.3): празната карта не е задънена улица — бутон право до „Песнички“ (BL_DO_KARTA, search.js)
        //   и указания с думите от самите бутони, без емоджи в кавичките (pl-plyush обвива емоджито и разкъсва кавичките).
        //   Бутонът за баба: games2.js запишиТекст → „Запиши гласа на баба“. Шшш: extras.js soundsCard „Звуци за сън“
        //   (стая „Моето бебе“) → бутон „Моят глас“ (5.Н9, bl_voice_shh). Звуците: games2.js „Три неща“ → „Звуци“ → „Моят глас“ (3.Н9).
        //   ПЪТ НАЗАД: scratchpad/v32_backup/impl/v32c-glas.js.18t.bak.
        const м = бебеМ(), звуци = G().изключени && !G().изключени() && (м == null || м <= 18);
        тяло.appendChild(el('p', 'jr-hint', 'Тук ще са гласовете на семейството. Песен с гласа на баба: в „Песнички“ докосни песен, избери „баба“ и натисни „Запиши гласа на баба“.'));
        const към = el('button', 'jr-btn v32g-kym', пем('🎵') + ' Запиши първата песен'); към.type = 'button';
        към.addEventListener('click', () => {
          fx().buzz(6);
          const цел = /Песнички(?![а-яА-Я])|Приспивни песнички|Още песнички/;
          if (window.BL_DO_KARTA) { BL_DO_KARTA(СТАЯ, цел); return; }
          const п = [...document.querySelectorAll('#roRoom .jr-card')].find(к => цел.test((к.querySelector('.jr-title') || {}).textContent || ''));
          if (!п) return;
          if (п.classList.contains('folded')) { const ф = п.querySelector('.jr-title .fold-btn'); if (ф) ф.click(); }
          п.scrollIntoView({ behavior: тихо() ? 'auto' : 'smooth', block: 'start' });
        });
        тяло.appendChild(към);
        тяло.appendChild(el('p', 'jr-hint', 'Шшш за сън се записва в „Моето бебе“: карта „Звуци за сън“, бутон „Моят глас“.' + (звуци ? ' Тати може да каже „Мууу“: в „Три неща за бебето“ натисни „Звуци“, после „Моят глас“.' : '')));
        return;
      }
      [...new Set(р.map(x => x.кой))].sort((a, b) => мястоКой(a) - мястоКой(b)).forEach(к => {
        const св = р.filter(x => x.кой === к).sort((a, b) => (РЕД_ВИД.indexOf(a.вид) - РЕД_ВИД.indexOf(b.вид)) || (b.ts - a.ts));
        const гр = el('div', 'v32g-glas'); гр.setAttribute('role', 'group'); гр.setAttribute('aria-label', Главна(к));
        гр.appendChild(el('p', 'v32g-koy', пем(лице(к)) + ' ' + esc(Главна(к)) + ' <small>' + св.length + '</small>'));
        const рафт = el('div', 'v32g-raft');
        св.forEach(x => {
          const б = el('button', 'v32g-t', пем(ВИД[x.вид][0]) + '<b>' + esc(x.име) + '</b><small>' + esc(ВИД[x.вид][1]) + '</small>'); б.type = 'button';
          б.setAttribute('aria-pressed', 'false');
          б.setAttribute('aria-label', 'Пусни „' + x.име + '“ — ' + (x.кой === 'друг' ? 'семеен запис' : 'гласът на ' + x.кой));
          б.addEventListener('click', () => { if (П.бут === б) { спри(); return; } пусни(x, б, ВИД[x.вид][2]); fx().buzz(6); });
          рафт.appendChild(б);
        });
        гр.appendChild(рафт); тяло.appendChild(гр);
      });
      тяло.appendChild(таймер);
      тяло.appendChild(el('p', 'jr-privacy', '🔒 Записите стоят само на този телефон. Тук само се слушат — изтриват се там, където са записани.'));
    }
    готов().then(рисувай);
    return c;
  }

  // ═══════════ 🎙️ НОВО 15 · ГЛАСЪТ РАСТЕ ═══════════
  // bl_baby_sounds по месец на възрастта в деня на записа: BL_AGE(рождена, датаНаЗаписа).ym — цели календарни месеци
  // (етикет на спомен, не праг за развитие). Норми не се показват — KB dv-govor и rz-bebe-1-3-meseca се разминават.
  // Съветът долу е от KB rz-gukane (tip, до: 12) — затова само до 12 м. Второ дете: dete:2 = второто (rooms3.js:1528), без поле = първото.
  const ЕТ = { 'гукане': '🐣', 'смях': '😂', 'дума': '💬', 'първа дума': '⭐', 'друго': '🎙️' };
  const възраст = ym => ym < 1 ? 'първия месец' : ym < 24 ? ym + ' м.' : Math.floor(ym / 12) + ' г.' + (ym % 12 ? ' ' + (ym % 12) + ' м.' : '');
  function картаРасте() {
    const ч = window.BL_CHAS || {};
    const две = !!(ч.има2 && ч.има2());
    let дете = две && ч.дете ? ч.дете() : 1;
    const c = card('Гласът расте 🎙️', 'звуковите мигове по месеци');
    c.dataset.v32g = 'raste';
    const децаР = el('div', 'jr-quick'); децаР.setAttribute('role', 'group'); децаР.setAttribute('aria-label', 'Чии звуци');
    const тяло = el('div', 'v32g-body', '<p class="jr-hint">Събирам звуците…</p>');
    const всички = el('button', 'jr-btn v32g-all', '▶ Чуй как растеше'); всички.type = 'button';
    c.appendChild(децаР); c.appendChild(тяло);
    let тече = false, текущи = [], лента = null;
    const рождена = () => дете === 2 ? ((window.BL_BABY2 && BL_BABY2.get && (BL_BABY2.get() || {}).birth) || '') : ((load('bl_baby', {}) || {}).birth || '');
    const име = () => (ч.имеДете ? ч.имеДете(дете) : '') || 'бебето';
    const мигове = () => load('bl_baby_sounds', []).filter(x => x && x.a && (дете === 2 ? x.dete === 2 : x.dete !== 2)).sort((a, b) => (+a.ts || 0) - (+b.ts || 0));
    function редСпри() { тече = false; всички.textContent = '▶ Чуй как растеше'; }
    function следващ(i) {
      if (!тече) return;
      const ов = document.getElementById('roomOverlay');   // 32 преглед: стаята се затвори в паузата между два записа
      if (i >= текущи.length || !c.isConnected || (ов && ов.hidden && ов.contains(c)) || document.hidden) { редСпри(); return; }   // 23.12: скрит таб в паузата → поредицата спира, не продължава сама
      const x = текущи[i];
      if (лента && x._б) { const li = x._б.closest('li'); if (li) try { лента.scrollTo({ left: li.offsetLeft - 12, behavior: тихо() ? 'auto' : 'smooth' }); } catch (e) {} }
      П.наСпри = null;
      пусни({ a: x.a, име: x._ет, кой: 'детето', албум: 'Гласът расте' }, x._б, false, () => setTimeout(() => следващ(i + 1), 700));
      П.наСпри = редСпри;   // друг бутон спря звука → и поредицата спира, надписът се връща
    }
    всички.addEventListener('click', () => {
      if (тече) { спри(); редСпри(); return; }
      тече = true; всички.textContent = '⏹ Спри'; fx().buzz(6); следващ(0);
    });
    function рисувай() {
      if (П.бут && c.contains(П.бут)) спри();
      редСпри();
      текущи = мигове();
      тяло.innerHTML = ''; лента = null;
      if (!текущи.length) {
        // 32 · UX2г P7 (bl-ekrani, 23.12): от 24 м. без бебешките думи — „първите изречения“ по KB zn8b-2-3-godini („от отделни думи
        //   към кратки изречения“), само думи, нов факт няма. + бутон право до картата (BL_DO_KARTA, search.js — както „Запиши първата песен“).
        //   Възрастта: дете 1 → Math.floor(devMonths) (месеци), дете 2 → Math.floor(months).
        //   ПЪТ НАЗАД: scratchpad/v32_backup/impl/v32c-glas.js.ux.bak (върни единия ред с „гукане, смях, първа дума“ и махни бутона).
        const р0 = рождена(), а0 = р0 && window.BL_AGE ? BL_AGE(р0) : null;
        const м0 = дете === 2 ? (а0 && а0.months != null && isFinite(а0.months) ? Math.floor(а0.months) : null) : месеци(р0);
        const звуциТ = м0 != null && м0 >= 24 ? 'първите изречения, песничка, смях' : 'гукане, смях, първа дума';
        тяло.appendChild(el('p', 'jr-hint', 'Тук ще растат звуците на ' + esc(име()) + ': ' + звуциТ + '. Записват се в „Моето бебе“ → „Звукови мигове 🎙️“ (до 20 секунди) — тук ги виждаш подредени по месеци.'));
        const редК = el('div', 'jr-quick');
        const към = el('button', 'jr-chip v32g-kymz', пем('🎙️') + ' Към „Звукови мигове“'); към.type = 'button';
        към.addEventListener('click', () => {
          fx().buzz(6);
          if (window.BL_DO_KARTA) { BL_DO_KARTA('Моето бебе', /Звукови мигове/); return; }
          if (window.MamaHelper) MamaHelper.open('Моето бебе');
        });
        редК.appendChild(към); тяло.appendChild(редК);
        return;
      }
      const б = рождена(), групи = [];
      текущи.forEach(x => {
        const а = б && x.ts && window.BL_AGE ? BL_AGE(б, new Date(+x.ts)) : null;
        const к = а && а.ym != null ? а.ym : -1;
        let г = групи[групи.length - 1];
        if (!г || г.к !== к) { г = { к, x: [] }; групи.push(г); }
        г.x.push(x);
      });
      лента = el('ol', 'v32g-lenta');
      лента.setAttribute('aria-label', 'Звуците по месеци');
      групи.forEach(г => {
        const li = el('li', 'v32g-mes');
        li.appendChild(el('p', 'v32g-mt', г.к < 0 ? 'без възраст' : esc(възраст(г.к))));
        г.x.forEach(x => {
          const ет = x.първаДума ? 'първа дума' : (x.label || 'звук');
          const р = el('button', 'v32g-mig', пем(ЕТ[ет] || '🎙️') + '<b>' + esc(ет) + '</b><small>' + (x.ts ? кратко(x.ts) : '') + '</small>'); р.type = 'button';
          р.setAttribute('aria-pressed', 'false');
          р.setAttribute('aria-label', 'Пусни: ' + ет + (x.ts ? ', ' + кратко(x.ts) : ''));
          р.addEventListener('click', () => { const беше = П.бут === р; if (тече) { спри(); редСпри(); } if (беше) { спри(); return; } пусни({ a: x.a, име: ет, кой: 'детето', албум: 'Гласът расте' }, р, false); });
          x._б = р; x._ет = ет;
          li.appendChild(р);
        });
        лента.appendChild(li);
      });
      тяло.appendChild(лента);
      тяло.appendChild(всички);
      const м = месеци(б);
      if (м != null && м <= 12) тяло.appendChild(el('p', 'jr-hint', '💡 Гукането е разговор: кажи нещо, спри, изчакай пет секунди и повтори звука, който бебето издаде.'));   // KB rz-gukane (tip)
    }
    if (две) {
      [1, 2].forEach(д => {
        const б = el('button', 'jr-chip' + (д === дете ? ' on' : ''), esc((ч.имеДете && ч.имеДете(д)) || (д === 1 ? 'първото' : 'второто'))); б.type = 'button';
        б.setAttribute('aria-pressed', д === дете ? 'true' : 'false');
        б.addEventListener('click', () => {
          дете = д;
          децаР.querySelectorAll('.jr-chip').forEach(x => { const он = x === б; x.classList.toggle('on', он); x.setAttribute('aria-pressed', он ? 'true' : 'false'); });
          рисувай(); fx().buzz(6);
        });
        децаР.appendChild(б);
      });
    } else децаР.hidden = true;
    готов().then(рисувай);
    return c;
  }

  // ═══════════ свързване (като v32c-vecher.js края) ═══════════
  // polish.js organize() изпразва root и подрежда :scope > .jr-card по кътчета → картите влизат ПРЕДИ веригата,
  // после всяка се мести: гласовете — точно след „Песнички 🎵“ (ако е в същото кътче), иначе в края на своето кътче.
  const кътче = н => { let е = н && н.previousElementSibling; while (е && !е.classList.contains('sec-head')) е = е.previousElementSibling; return е; };
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES[СТАЯ];
  if (база) window.ROOM_FEATURES[СТАЯ] = root => {
    const мои = [];
    try { мои.push(картаГласове()); } catch (e) {}
    try {
      const м = бебеМ(), имаМиг = load('bl_baby_sounds', []).some(x => x && x.a);
      const складГотов = !!(window.BL_STORE && BL_STORE.isReady && BL_STORE.isReady());
      // голямо дете без нито един звук не получава празна карта; докато складът не е зареден — не знаем, показваме
      if (имаМиг || м == null || м <= 24 || !складГотов) мои.push(картаРасте());
    } catch (e) {}
    мои.forEach(c => root.appendChild(c));
    база(root);
    // заглавието започва с медала (.jr-medal, polish.js decorate) → сравняваме само текстовите възли, както polish.js
    const голо = к => { const т = к.querySelector('.jr-title'); return т ? [...т.childNodes].filter(н => н.nodeType === 3).map(н => н.textContent).join('').trim() : ''; };
    const песни = [...root.querySelectorAll('.jr-card')].find(к => /^Песнички/.test(голо(к)));
    мои.forEach(c => {
      if (!c.parentElement) return;
      if (c.dataset.v32g === 'glasove' && песни && песни.parentElement === c.parentElement && кътче(песни) === кътче(c)) { песни.after(c); return; }
      let е = c.nextElementSibling, посл = c;
      while (е && !е.classList.contains('sec-head')) { посл = е; е = е.nextElementSibling; }
      if (посл !== c) посл.after(c);
    });
  };
})();
