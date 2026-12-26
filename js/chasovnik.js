// ═══════════════════════════════════════════════════════════
// ⏳ „ПРЕДИ КОЛКО ВРЕМЕ ДАДОХ?“ — на „Днес“
//
// Нощта в 03:10. Дете с 39. Мама дава Нурофен полузаспала. В 06:40 детето
// пак гори и тя НЕ ПОМНИ дали е било в 3 или в 1. Това е единственият
// въпрос, на който приложението може да отговори със сигурност — защото е
// въпрос за ЧАСОВНИКА, не за медицината.
//
// ⚖️ ГРАНИЦАТА (нарочна, не пропусната):
//   • Часът — ДА. Приложението го помни точно.
//   • Дозата (мл, мг, по колко на килограм) — НЕ. Това е предписание.
//     Никъде в този файл няма число за количество.
//   • Интервалът и максимумът за 24 ч НЕ се обявяват като наша истина —
//     стоят като поле, което мама сменя за 2 докосвания, с надпис
//     „провери кутията“. Числото по подразбиране е ОТПРАВНА ТОЧКА, не съвет.
//
// 🕳️ ЗАМРАЗЕНИТЕ ТАЙМЕРИ: скрит таб спира setInterval (dev/browser-skrit-tab).
//    Затова изтеклото време се СМЯТА при рисуване и при връщане на екрана,
//    а интервалът е само козметика. Ако таймерът умре, числото пак е вярно.
//
// Зарежда се СЛЕД daily.js (същата верига BL_TODAY_BIND) и след fx.js.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const fx = () => window.BL_FX || { confetti() {}, cheer() {}, buzz() {}, pop() {} };

  // 🍼🍼 25.11 (решение на собственика, вълна 3): „Преди колко време?“ е ОТДЕЛНО за всяко дете. Първото дете
  //    остава на СТАРИТЕ ключове (bl_chas, bl_chas_nastr, bl_chas_vidimi) — нищо не се мести и не се губи;
  //    второто (BL_BABY2) е на същите с „@2“. Кое е активно: bl_chas_dete (1|2), избира се горе в картата.
  //    Градусите на второто дете отиват в bl_temps@2 (стаите са на първото — решение от baby2.js).
  //    ПЪТ НАЗАД: bl_chas_dete = 1 (или без второ дете) — всичко е точно както преди.
  const има2 = () => !!(window.BL_BABY2 && BL_BABY2.has && BL_BABY2.has());
  const дете = () => { if (!има2()) return 1; try { return JSON.parse(localStorage.getItem('bl_chas_dete')) === 2 ? 2 : 1; } catch (e) { return 1; } };
  const суф = д => ((д || дете()) === 2 ? '@2' : '');
  const КЛЮЧ = д => 'bl_chas' + суф(д);          // { id: { t: epoch, hist: [epoch…] } }
  const КЛЮЧ_Н = д => 'bl_chas_nastr' + суф(д);  // { id: { h: часа, max: брой } }
  const КЛЮЧ_В = д => 'bl_chas_vidimi' + суф(д); // [id…] — кои редчета мама е пуснала
  const ТЕМП = д => 'bl_temps' + суф(д);
  const имеДете = д => (д || дете()) === 2 ? (((window.BL_BABY2 && BL_BABY2.име) ? BL_BABY2.име('') : '') || 'второто') : (((load('bl_baby', {}) || {}).name || '').trim() || 'първото');

  // ⚠️ Числата тук са ОТПРАВНА ТОЧКА от кутията, не наше предписание.
  //    Мама ги сменя с едно докосване; педиатърът има последната дума.
  const РЕДОВЕ = [
    { id: 'nurofen', ime: 'Ибупрофен', emo: '💊', h: 6, max: 3, lek: true, pod: '' },   // 18.11: без марки (правило на собственика); id остава — пази записаното
    { id: 'paracet', ime: 'Парацетамол', emo: '💊', h: 6, max: 4, lek: true, pod: '' },
    { id: 'temp', ime: 'Мерих температура', emo: '🌡️', h: 0, max: 0 },
    { id: 'hrana', ime: 'Хранене', emo: '🍼', h: 0, max: 0 },
    { id: 'aki', ime: 'Изхождане', emo: '💩', h: 0, max: 0 },
    { id: 'drugo', ime: 'Друго лекарство', emo: '💊', h: 0, max: 0, lek: true },   // 20.12: 🧴 ставаше ваничката за къпане
  ];
  const наИме = {}; РЕДОВЕ.forEach(р => { наИме[р.id] = р; });

  // ── времето с думи, както го казва българка ────────────────────────────
  function предиДумите(ms) {
    const м = Math.floor(ms / 60000);
    if (м < 0) return 'след малко';           // часовникът е местен, може да подскочи
    if (м < 2) return 'току-що';
    if (м < 60) return 'преди ' + м + ' мин';
    const ч = Math.floor(м / 60), ост = м % 60;
    if (ч >= 48) return 'преди ' + Math.floor(ч / 24) + ' дни';
    if (ч >= 24) return 'преди ' + Math.floor(ч / 24) + ' ден' + (Math.floor(ч / 24) > 1 ? 'а' : '');
    if (!ост) return 'преди ' + ч + ' ч';
    return 'преди ' + ч + ' ч ' + ост + ' мин';
  }
  const часДумите = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  // 🔤 09.09 (видяно ЖИВО в чата): пишеше „това е 2-та доза". На български
  //   женският род е 1-ва · 2-ра · 3-та · 4-та · 5-а. Едно окончание за
  //   всички числа звучи като машина — точно в изречението, което майката
  //   ще препрочете два пъти в три през нощта.
  const ОКОНЧАНИЕ = { 1: '-ва', 2: '-ра', 3: '-та', 4: '-та' };
  const редНаДоза = n => n + (ОКОНЧАНИЕ[n] || '-а');

  // 22.11 (сверено с NHS на 22.11.2026): парацетамол за деца ≥ 4 ч между дозите, до 4 за 24 ч; при 2–3 мес. — до 2.
  //    Ибупрофен: на 6–8 ч, до 3 за 24 ч; под 3 мес. не. Затова под 3 месеца (известна рождена дата) НЯМА начални числа.
  //    ПЪТ НАЗАД: махни подТриМесеца() и „мл“ по-долу.
  function подТриМесеца(д) {
    try { const b = (д || дете()) === 2 ? ((window.BL_BABY2 && BL_BABY2.get) ? BL_BABY2.get() : {}) : load('bl_baby', {}); if (!b || !b.birth) return (д || дете()) === 2;   // второ дете без дата: възрастта е неизвестна → без начални числа
      const рд = new Date(b.birth + 'T00:00:00'); const м = (Date.now() - рд.getTime())   /* 24.12: „const д“ засенчваше параметъра → ReferenceError → защитата никога не работеше */  / 86400e3 / 30.44; return isFinite(м) && м >= 0 && м < 3; } catch (e) { return false; }
  }
  function настройка(р, д) {
    const н = load(КЛЮЧ_Н(д), {})[р.id] || {};
    const мл = р.lek && подТриМесеца(д);   // без начални числа при най-малките
    // 22.11 · мояH/мояM: записано ли е от НЕЯ — началните числа не са „твоята бележка“ и картата не бива да го казва
    return { h: (typeof н.h === 'number' ? н.h : (мл ? 0 : р.h)), max: (typeof н.max === 'number' ? н.max : (мл ? 0 : р.max)), мояH: typeof н.h === 'number', мояM: typeof н.max === 'number' };
  }
  function пишиНастройка(id, поле, стойност) {
    const вс = load(КЛЮЧ_Н(), {});
    const мое = (вс[id] && typeof вс[id] === 'object') ? вс[id] : {};
    мое[поле] = стойност; вс[id] = мое;
    return save(КЛЮЧ_Н(), вс);
  }

  // 🍼 15.09 (E2E „родила“, RODILA-3): „Преди колко време? · Хранене — Още нищо“, а в
  //   същия екран картата „Днес“ казваше „Хранене преди 4ч 49м“. Храненето се пише и от
  //   стаята (бързият запис → bl_feed + bl_feedlog, таймерът за кърмене → bl_nursing), а
  //   часовникът четеше само своя bl_chas. За реда „hrana“ се взима най-новото от всички.
  // 23.12 (v1049): стаите вече пишат храненето и на второто дете (rooms2, 8.6) → и часовникът чете/пише неговия дневник.
  //   ПЪТ НАЗАД: const КХ = k => k; и условието „=== 1“ при петте викания.
  const КХ = (k, дд) => (window.BL_DK ? BL_DK(k, дд || дете()) : k);
  function вънХранене(дд) {
    const ts = [];
    const f = load(КХ('bl_feed', дд), null); if (f && f.t) ts.push(+f.t);
    const н = load(КХ('bl_nursing', дд), []); if (Array.isArray(н)) н.forEach(x => { if (x && x.ts) ts.push(+x.ts); });
    const л = load(КХ('bl_feedlog', дд), []); if (Array.isArray(л)) л.forEach(x => { if (x) ts.push(+x); });
    const ok = ts.filter(x => x > 0 && x <= Date.now() + 60000);
    return ok.length ? Math.max.apply(null, ok) : 0;
  }
  // 🍼 25.11 (одит G-07 · една истина за храненето): „Хранене“ оттук пишеше САМО в bl_chas — помощничката,
  //    „Нашият ден“, „Седмицата в картинка“ и „Спрямо вчера“ не го виждаха. Сега записът отива и в общия
  //    дневник: bl_feedlog (времето) и bl_feed {t, s:'chas'} (последното — само ако там няма по-ново).
  //    Страната от предишното бързо „Ляво/Дясно“ не се губи: пази се в bl_feed.lr / lrT (четат го rooms2).
  //    ↺ / „махни последния“ / „Кога беше наистина?“ пипат и тях — само СВОЕТО време, а bl_feed само ако
  //    е още нашият запис. bl_chas остава както беше. ПЪТ НАЗАД: window.BL_G07_SLIV = false.
  const ЛОГ_ТАВАН = 200;          // същият таван като бързия запис в rooms2.js
  const храненеПреди = {};        // ts → bl_feed отпреди нашия запис (само в паметта, за ↺)
  const сливане = () => window.BL_G07_SLIV !== false;
  function храненеВДневника(t, дд) {
    if (!сливане()) return true;
    const пред = load(КХ('bl_feed', дд), null);
    храненеПреди[t] = пред;
    const л = load(КХ('bl_feedlog', дд), []); л.push(t);
    let ok = save(КХ('bl_feedlog', дд), л.slice(-ЛОГ_ТАВАН));
    if (!(пред && typeof пред.t === 'number' && пред.t > t)) {
      const нов = { t: t, s: 'chas' };
      if (пред && (пред.s === 'left' || пред.s === 'right') && typeof пред.t === 'number') { нов.lr = пред.s; нов.lrT = пред.t; }
      else if (пред && (пред.lr === 'left' || пред.lr === 'right') && typeof пред.lrT === 'number') { нов.lr = пред.lr; нов.lrT = пред.lrT; }
      ok = save(КХ('bl_feed', дд), нов) && ok;
    }
    return ok;
  }
  function храненеОтДневника(ts, дд) {
    if (!сливане()) return;
    const л = load(КХ('bl_feedlog', дд), []); const i = л.lastIndexOf(ts);
    if (i >= 0) { л.splice(i, 1); save(КХ('bl_feedlog', дд), л); }
    const f = load(КХ('bl_feed', дд), null);
    if (f && f.t === ts && f.s === 'chas') {
      const пред = храненеПреди[ts];
      if (пред !== undefined) save(КХ('bl_feed', дд), пред);
      else {
        // след презареждане снимката я няма: най-новото останало, със страна при близнаци до 60 s
        const ост = [];
        if ((f.lr === 'left' || f.lr === 'right') && typeof f.lrT === 'number') ост.push({ t: f.lrT, s: f.lr });
        load(КХ('bl_nursing', дд), []).forEach(x => { if (x && typeof x.ts === 'number' && x.ts > 0) ост.push({ t: x.ts, s: x.s === 'Л' ? 'left' : x.s === 'Д' ? 'right' : 'bottle' }); });
        л.forEach(x => { if (typeof x === 'number' && x > 0) ост.push({ t: x, s: 'chas' }); });
        const ок = ост.filter(x => x.t <= Date.now() + 60000);
        if (ок.length) {
          const макс = Math.max.apply(null, ок.map(x => x.t));
          const близо = ок.filter(x => x.t >= макс - 60000);
          save(КХ('bl_feed', дд), близо.find(x => x.s !== 'chas') || близо.find(x => x.t === макс));
        } else save(КХ('bl_feed', дд), null);
      }
    }
    delete храненеПреди[ts];
  }
  function храненеПоправи(старо, ново, дд) {
    if (!сливане() || typeof старо !== 'number') return;
    const л = load(КХ('bl_feedlog', дд), []); const i = л.lastIndexOf(старо);
    if (i < 0) return;   // стар запис отпреди сливането — живее само в bl_chas, както преди
    л[i] = ново; save(КХ('bl_feedlog', дд), л);
    const пред = храненеПреди[старо];
    const f = load(КХ('bl_feed', дд), null);
    if (f && f.t === старо && f.s === 'chas') {
      if (пред && typeof пред.t === 'number' && пред.t > ново) save(КХ('bl_feed', дд), пред);
      else save(КХ('bl_feed', дд), Object.assign({}, f, { t: ново }));
    }
    if (пред !== undefined) { храненеПреди[ново] = пред; delete храненеПреди[старо]; }
  }
  // 💊 25.11 (одит G-02): „Дневник на даденото“ в Здраве (rooms3, bl_meds = [{ n, ts }]) и този часовник
  //    бяха два отделни свята: Парацетамол, записан там, тук беше „Не знам — още не си отбелязвала“, а броят
  //    за 24 ч не го виждаше. Сега часовникът ЧЕТЕ и дневника (по името), без да пише в него — така никоя
  //    доза не се брои два пъти. Обратната посока: BL_LEK_DOZI() долу, четат я дневникът, епизодът и бележката.
  //    ПЪТ НАЗАД: махни отДневника() и реда в запис() — часовникът пак гледа само bl_chas.
  const ИМЕ_ЛЕК = {
    nurofen: /(нурофен|ибупрофен|ибу(?![а-я])|advil|бруфен)/i,
    paracet: /(парацетамол|панадол|ефералган|цефекон|paracetamol)/i,
  };
  function отДневника(id, д) {
    const re = ИМЕ_ЛЕК[id]; if (!re) return [];
    const м = load('bl_meds', []); const дд = д || дете();
    return м.filter(x => x && isFinite(x.ts) && re.test(String(x.n || '')) && (дд === 2 ? x.dete === 2 : x.dete !== 2)).map(x => +x.ts).filter(t => t > 0 && t <= Date.now() + 60000);
  }
  function запис(вс, id, дт) {
    const дд = дт || дете();
    const з = Object.assign({}, (вс[id] && typeof вс[id] === 'object') ? вс[id] : {});
    if (id === 'hrana') { const в = вънХранене(дд); if (в > (з.t || 0)) з.t = в; }
    const д = отДневника(id, дд);
    if (д.length) {
      const свои = Array.isArray(з.hist) ? з.hist : [];
      з.hist = свои.concat(д.filter(t => свои.indexOf(t) < 0)).sort((a, b) => a - b);
      const м = Math.max.apply(null, д); if (м > (з.t || 0)) з.t = м;
    }
    return з;
  }
  // Дозите, записани ТУК (без тези от дневника — те си стоят там). За епизода, бележката и дневника.
  function своиДози(откога, д) {
    const деца = (д === 1 || д === 2) ? [д] : (има2() ? [1, 2] : [1]); const out = [];
    деца.forEach(дд => {
      const вс = load(КЛЮЧ(дд), {});
      РЕДОВЕ.filter(р => р.lek).forEach(р => {
        const з = вс[р.id]; const h = з && Array.isArray(з.hist) ? з.hist : (з && з.t ? [з.t] : []);
        h.forEach(t => { if (typeof t === 'number' && t > (откога || 0)) out.push({ n: р.ime + (има2() ? ' · ' + имеДете(дд) : ''), ts: t, id: р.id, дете: дд, отЧасовника: true }); });
      });
    });
    return out.sort((a, b) => a.ts - b.ts);
  }
  // ↺ 25.11 (одит G-01): махане на ЕДИН запис (последния или посочения). Температурата си взима и градусите.
  function махниДоза(id, ts, дт) {
    const д = дт || дете();
    const вс = load(КЛЮЧ(д), {}); const з = вс[id];
    if (!з || typeof з !== 'object') return false;
    const h = Array.isArray(з.hist) ? з.hist.slice() : (з.t ? [з.t] : []);
    const i = h.lastIndexOf(ts); if (i < 0) return false;
    h.splice(i, 1); з.hist = h;
    if (h.length) з.t = Math.max.apply(null, h); else delete з.t;
    if (!h.length && !з.t) delete вс[id]; else вс[id] = з;
    if (!save(КЛЮЧ(д), вс)) return false;
    if (id === 'temp') { const т = load(ТЕМП(д), []); const ост = т.filter(x => !(x && x.ts === ts)); if (ост.length !== т.length) save(ТЕМП(д), ост); }
    if (id === 'hrana') храненеОтДневника(ts, д);   // 25.11 (G-07): и от общия дневник — само това време
    document.querySelectorAll('#todaySection .ch-row').forEach(r => { if (r._опресни) r._опресни(); });
    ['BL_TEMPS_REDRAW', 'BL_EPISODE_REDRAW'].forEach(f => { try { if (typeof window[f] === 'function') window[f](); } catch (e) {} });
    return true;
  }

  // ── записът ────────────────────────────────────────────────────────────
  function отбележи(id, кога) {
    const вс = load(КЛЮЧ(), {});
    const з = (вс[id] && typeof вс[id] === 'object') ? вс[id] : {};
    з.t = кога;
    // 🧹 История САМО за брояча на 24-те часа (за разлика от дневника, който
    //    е спомен и няма таван). 60 записа стигат и за най-тежката нощ.
    const h = Array.isArray(з.hist) ? з.hist : [];
    h.push(кога); з.hist = h.filter(x => typeof x === 'number').sort((a, b) => a - b).slice(-60);
    вс[id] = з;
    return save(КЛЮЧ(), вс);
  }
  const дозиЗа24 = (з, сега) => (Array.isArray(з && з.hist) ? з.hist : []).filter(t => сега - t < 24 * 3600e3).length;

  // ── едно редче ─────────────────────────────────────────────────────────
  function рисувайРед(р, корен) {
    const ред = el('div', 'ch-row'); ред.dataset.id = р.id;

    const бут = el('button', 'ch-hit'); бут.type = 'button';
    бут.innerHTML = '<span class="ch-emo">' + р.emo + '</span><span class="ch-ime">' + esc(р.ime) + '</span>';
    бут.setAttribute('aria-label', 'Отбележи сега: ' + р.ime);

    const дясно = el('div', 'ch-right');
    const кога = el('button', 'ch-kolko'); кога.type = 'button';
    кога.setAttribute('aria-label', 'Промени часа за ' + р.ime);
    дясно.appendChild(кога);

    const под = el('p', 'ch-pod');
    const поправка = el('div', 'ch-fix'); поправка.hidden = true;

    ред.appendChild(бут); ред.appendChild(дясно); ред.appendChild(под); ред.appendChild(поправка);
    // 25.11 (одит G-01): „още една?“ при второ докосване до 60 s · „↺ Върни“ 10 s след запис · градусите (G-04)
    const пак = el('div', 'ch-fix ch-pak'); пак.hidden = true; пак.setAttribute('role', 'alert');
    const върни = el('div', 'ch-fix ch-varni'); върни.hidden = true; върни.setAttribute('aria-live', 'polite');
    const град = р.id === 'temp' ? el('div', 'ch-fix ch-grad') : null; if (град) град.hidden = true;
    ред.appendChild(пак); ред.appendChild(върни); if (град) ред.appendChild(град);

    // ── поправката: „не сега — беше в 03:00“ ──
    const вход = el('input', 'ch-time'); вход.type = 'time'; вход.setAttribute('aria-label', 'Час, в който беше');
    const ок = el('button', 'ch-ok', 'Запиши'); ок.type = 'button';
    const отказ = el('button', 'ch-cancel', 'Откажи'); отказ.type = 'button';
    поправка.appendChild(el('span', 'ch-fix-t', 'Кога беше наистина?'));
    const редП = el('div', 'ch-fix-row'); редП.appendChild(вход); редП.appendChild(ок); редП.appendChild(отказ);
    поправка.appendChild(редП);
    // 25.11 (одит G-01в): „Кога беше наистина?“ само местеше часа — сгрешеният запис нямаше как да се махне.
    const махни = el('button', 'ch-cancel', 'Не беше · махни последния'); махни.type = 'button';
    const редМ = el('div', 'ch-fix-row'); редМ.appendChild(махни); поправка.appendChild(редМ);
    махни.addEventListener('click', () => {
      const з = load(КЛЮЧ(), {})[р.id] || {}; const h = Array.isArray(з.hist) ? з.hist : (з.t ? [з.t] : []);
      if (!h.length) { под.innerHTML = '<span class="ch-tih">Тук няма какво да махна. Записаното в „Дневник на даденото“ се маха оттам (🗑).</span>'; поправка.hidden = true; return; }
      if (!махниДоза(р.id, Math.max.apply(null, h))) { под.innerHTML = '<span class="ch-red">😕 Не успях да го махна — пробвай пак.</span>'; return; }
      поправка.hidden = true; fx().buzz(8); опресни();
    });

    // ── интервалът и максимумът: полета, не присъда ──
    let настр = null;
    if (р.lek) {
      настр = el('div', 'ch-set'); настр.hidden = true;
      настр.innerHTML = '<span class="ch-set-t">Каквото пише на КУТИЯТА ти (или каквото ти каза педиатърът):</span>';
      const р1 = el('div', 'ch-set-row');
      const л1 = el('label', 'ch-lab', 'на всеки'); const и1 = el('input', 'ch-num'); и1.type = 'text'; и1.inputMode = 'numeric'; и1.maxLength = 2; и1.setAttribute('aria-label', 'На колко часа');
      const л1б = el('span', 'ch-lab', 'ч');
      const л2 = el('label', 'ch-lab', '· най-много'); const и2 = el('input', 'ch-num'); и2.type = 'text'; и2.inputMode = 'numeric'; и2.maxLength = 2; и2.setAttribute('aria-label', 'Най-много дози за 24 часа');
      const л2б = el('span', 'ch-lab', 'дози / 24 ч');
      р1.appendChild(л1); р1.appendChild(и1); р1.appendChild(л1б);
      // 20.12 (обиколка G2.28): „дози / 24 ч“ падаше сам на нов ред → втората половина се пренася цялата
      const гр2 = el('span', 'ch-set-grp'); гр2.style.cssText = 'display:inline-flex;align-items:center;gap:6px;white-space:nowrap';
      гр2.appendChild(л2); гр2.appendChild(и2); гр2.appendChild(л2б); р1.appendChild(гр2);
      настр.appendChild(р1);
      const бел = el('p', 'ch-set-warn'); настр.appendChild(бел);
      const потв = el('button', 'ch-cancel', 'Така е на кутията'); потв.type = 'button'; потв.style.minHeight = '44px'; потв.style.marginTop = '8px';   // тих бутон: мама първо гледа кутията
      потв.setAttribute('aria-label', 'Така е на кутията: запиши числата за ' + р.ime); настр.appendChild(потв);
      // текстът на бележката се пише в опресниНастр(): „твои“ само ако мама ги е записала
      // 22.11 (чат „session“, instrumenti_funkc_proba): полетата се показваха само ПЪРВИЯ път — щом числото се
      //    запише, от екрана вече не можеше да се поправи, а „най-рано в“ и таванът се смятат по него. Постоянен
      //    бутон: отваря и затваря полетата колкото пъти трябва. ПЪТ НАЗАД: махни зъб и редът с него.
      const зъб = el('button', 'ch-cancel', '⚙ Числата от кутията'); зъб.type = 'button';
      зъб.style.gridColumn = '1 / -1'; зъб.style.justifySelf = 'start'; зъб.style.minHeight = '44px';
      зъб.setAttribute('aria-expanded', 'false'); зъб.setAttribute('aria-label', 'Числата от кутията: интервал и таван за ' + р.ime);
      const опресниНастр = () => {
        const нн = настройка(р); и1.value = нн.h || ''; и2.value = нн.max || '';
        бел.innerHTML = '⚠️ ' + (нн.мояH && нн.мояM ? 'Тези две числа са <b>твои</b> — приложението само ги помни.'
          : нн.мояH || нн.мояM ? (нн.h > 0 && нн.max > 0 ? 'Едното число е <b>твое</b>, другото е <b>начално</b> — запиши и него от кутията.' : 'Едното число е <b>твое</b>, другото още го няма — запиши и него от кутията.')
          : 'Това са <b>началните</b> числа, докато запишеш своите от кутията.') + ' Не са съвет и не заместват листовката.';
        зъб.setAttribute('aria-expanded', String(!настр.hidden));
        const няма = !(нн.h > 0) && !(нн.max > 0);
        if (няма) бел.innerHTML = '⚠️ Още няма числа. Запиши ги от кутията (или каквото ти каза педиатърът). Не са съвет и не заместват листовката.';
        потв.hidden = !((!нн.мояH && нн.h > 0) || (!нн.мояM && нн.max > 0));   // само ако има НЕЙНО за записване: число > 0, което още не е нейно
      };
      потв.addEventListener('click', () => {
        const ч = и => parseInt(String(и.value).replace(/[^0-9]/g, ''), 10); const a = ч(и1), b = ч(и2);
        if (a >= 1 && a <= 24) пишиНастройка(р.id, 'h', a);
        if (b >= 1 && b <= 24) пишиНастройка(р.id, 'max', b);
        опресни(); опресниНастр();
      });
      ред._опресниНастр = опресниНастр; опресниНастр();
      зъб.addEventListener('click', () => { настр.hidden = !настр.hidden; опресниНастр(); });
      ред.appendChild(зъб);
      ред.appendChild(настр);
      и1.addEventListener('change', () => { const v = parseInt(String(и1.value).replace(/[^0-9]/g, ''), 10); if (v >= 1 && v <= 24) { пишиНастройка(р.id, 'h', v); опресни(); опресниНастр(); } else и1.value = настройка(р).h || ''; });
      и2.addEventListener('change', () => { const v = parseInt(String(и2.value).replace(/[^0-9]/g, ''), 10); if (v >= 1 && v <= 24) { пишиНастройка(р.id, 'max', v); опресни(); опресниНастр(); } else и2.value = настройка(р).max || ''; });
      ред._поле1 = и1; ред._поле2 = и2; ред._настр = настр;
    }

    // ── опресняване (СМЯТА, не помни) ──
    function опресни() {
      const вс = load(КЛЮЧ(), {}); const з = запис(вс, р.id); const сега = Date.now();
      if (!з.t) {
        кога.textContent = 'още не';   // 20.12 (G2.27): „—“ се четеше като „минус/махни“
        кога.classList.remove('ch-warn', 'ch-soon'); кога.classList.add('ch-prazno');
        под.innerHTML = '<span class="ch-tih">Натисни, щом стане.</span>';
        return;
      }
      const мин = сега - з.t;
      кога.textContent = предиДумите(мин); кога.classList.remove('ch-prazno');
      кога.title = 'в ' + часДумите(з.t) + ' — докосни, за да поправиш';
      кога.classList.remove('ch-warn', 'ch-soon');
      const н = настройка(р);
      let ред2 = 'в <b>' + часДумите(з.t) + '</b>';
      if (р.id === 'temp') {   // 25.11 (G-04): градусите от същото мерене, ако ги има
        const т = load(ТЕМП(), []).filter(x => x && isFinite(x.v) && Math.abs((+x.ts) - з.t) <= 120000).pop();
        if (т) ред2 += ' · <b>' + String(т.v).replace('.', ',') + '°</b>';
      }
      if (р.lek && н.h > 0) {
        const следв = з.t + н.h * 3600e3;
        if (сега < следв) {
          кога.classList.add('ch-soon');
          ред2 += н.мояH ? ' · по твоята бележка следващата е <b>най-рано в ' + часДумите(следв) + '</b>' : ' · по началните ' + н.h + ' ч, провери кутията: <b>най-рано в ' + часДумите(следв) + '</b>';
        } else {
          ред2 += н.мояH ? ' · твоите ' + н.h + ' ч минаха' : ' · началните ' + н.h + ' ч минаха, провери кутията';
        }
      }
      // 22.11 (чат „session“): таванът стоеше вътре в „н.h > 0“ — мама, записала само „най-много“, не получаваше предупреждение.
      if (р.lek) {
        const бр = дозиЗа24(з, сега);
        if (бр > 0) {
          ред2 += ' · <b>' + бр + '</b> ' + (бр === 1 ? 'доза' : 'дози') + ' за 24 ч';
          if (н.max > 0 && бр >= н.max) {
            кога.classList.add('ch-warn');
            ред2 += '<br><span class="ch-red">' + (н.мояM ? 'Стигна твоя таван (' : 'Стигна началния таван, провери кутията (') + н.max + '). Ако детето пак гори — това вече е разговор с педиатъра, не с кутията. При много зле дете: <b>112</b>.</span>';
          }
        }
      }
      под.innerHTML = ред2;
      if (р.lek && ред._поле1) { const нн = настройка(р); ред._поле1.value = нн.h || ''; ред._поле2.value = нн.max || ''; }
    }
    ред._опресни = опресни;

    // 🔴 25.11 (одит G-01, видяно: две докосвания през 150 ms = „2 дози за 24 ч“ и нищо за махане).
    //    В 3 през нощта палецът трепва. Второ докосване до 60 s НЕ пише — пита „още една?“; всеки запис
    //    има „↺ Върни“ за 10 s, а „Кога беше наистина?“ има „Не беше · махни“.
    //    ПЪТ НАЗАД: върни стария слушател (отбележи + опресни) и махни пак/върни/град.
    const ДВОЙНО_MS = 60000;
    let таймерВ = null;
    const чч = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    function покажиВърни(t) {
      върни.innerHTML = '';
      върни.appendChild(el('span', 'ch-fix-t', 'Записах „' + esc(р.ime) + '“ в ' + чч(t) + '.'));
      const рВ = el('div', 'ch-fix-row'); const б = el('button', 'ch-cancel', '↺ Върни'); б.type = 'button';
      б.setAttribute('aria-label', 'Върни: махни записа „' + р.ime + '“ от ' + чч(t));
      б.addEventListener('click', () => {
        clearTimeout(таймерВ); върни.hidden = true; if (град) град.hidden = true;
        if (!махниДоза(р.id, t)) { под.innerHTML = '<span class="ch-red">😕 Не успях да го махна — пробвай пак.</span>'; return; }
        if (настр && !настр.hidden) { настр.hidden = true; if (ред._опресниНастр) ред._опресниНастр(); }   // 20.12 (G2.28): записът го няма → и числата се прибират
        fx().buzz(8); опресни();
      });
      рВ.appendChild(б); върни.appendChild(рВ); върни.hidden = false;
      clearTimeout(таймерВ); таймерВ = setTimeout(() => { върни.hidden = true; }, 10000);
    }
    function покажиГрадуси(t) {
      if (!град) return;
      град.innerHTML = '';
      град.appendChild(el('span', 'ch-fix-t', 'Колко градуса? (по желание — отива и в „Температурен дневник“)'));
      const рГ = el('div', 'ch-fix-row');
      const вх = el('input', 'ch-num ch-grad-in'); вх.type = 'text'; вх.inputMode = 'decimal'; вх.maxLength = 4; вх.placeholder = '37,8';
      вх.setAttribute('aria-label', 'Градуси (по желание)'); вх.style.width = '5.5em';
      const ок2 = el('button', 'ch-ok', 'Запиши'); ок2.type = 'button';
      const не2 = el('button', 'ch-cancel', 'Без градуси'); не2.type = 'button';
      const каз = el('span', 'ch-fix-t'); каз.hidden = true;
      const пиши = () => {
        const v = parseFloat(String(вх.value || '').replace(',', '.'));
        if (!(v >= 34 && v <= 43)) { каз.textContent = 'Напиши градусите като 37,8 (между 34 и 43).'; каз.hidden = false; вх.focus(); return; }
        const т = load(ТЕМП(), []).filter(x => !(x && x.ts === t));
        т.push({ v: Math.round(v * 10) / 10, ts: t });
        if (!save(ТЕМП(), т.slice(-80))) { каз.textContent = '😕 Паметта е пълна — градусите НЕ са записани.'; каз.hidden = false; return; }
        ['BL_TEMPS_REDRAW', 'BL_EPISODE_REDRAW'].forEach(f => { try { if (typeof window[f] === 'function') window[f](); } catch (e) {} });
        град.hidden = true; fx().buzz(8); опресни();
      };
      ок2.addEventListener('click', пиши);
      вх.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); пиши(); } });
      не2.addEventListener('click', () => { град.hidden = true; });
      рГ.appendChild(вх); рГ.appendChild(ок2); рГ.appendChild(не2);
      град.appendChild(рГ); град.appendChild(каз); град.hidden = false;
    }
    function запишиСега() {
      const t = Date.now();
      пак.hidden = true;
      if (!отбележи(р.id, t)) { под.innerHTML = '<span class="ch-red">😕 Паметта на телефона е пълна — часът НЕ е записан. Изтрий нещо и бутни пак.</span>'; return; }
      const вДневника = р.id === 'hrana' ? храненеВДневника(t, дете()) : true;   // 25.11 (G-07): и в общия дневник на храненето
      fx().buzz(10); fx().pop && fx().pop(бут);
      опресни();
      if (р.lek && ред._настр && ред._настр.hidden && !load(КЛЮЧ_Н(), {})[р.id]) { ред._настр.hidden = false; ред._опресниНастр(); } // първия път показваме полетата ВЕДНЪЖ (и бутонът знае, че са отворени)
      покажиВърни(t); покажиГрадуси(t);
      if (!вДневника) върни.appendChild(el('span', 'ch-fix-t', '(Часът е тук, но „Кога яде за последно?“ може да не се обнови — паметта е пълна.)'));
    }
    бут.addEventListener('click', () => {
      const з = запис(load(КЛЮЧ(), {}), р.id); const мин = Date.now() - (з.t || 0);
      if (з.t && мин >= 0 && мин < ДВОЙНО_MS) {
        пак.innerHTML = '';
        пак.appendChild(el('span', 'ch-fix-t', '„' + esc(р.ime) + '“ е отбелязано преди ' + Math.max(1, Math.round(мин / 1000)) + ' сек. ' + (р.lek ? 'Още една доза ли е?' : 'Още веднъж ли е?')));
        const рП = el('div', 'ch-fix-row');
        const да = el('button', 'ch-ok', р.lek ? 'Да, още една доза' : 'Да, още веднъж'); да.type = 'button';
        const не = el('button', 'ch-cancel', 'Не, същото е'); не.type = 'button';
        да.addEventListener('click', запишиСега);
        не.addEventListener('click', () => { пак.hidden = true; });
        рП.appendChild(да); рП.appendChild(не); пак.appendChild(рП); пак.hidden = false;
        try { не.focus({ preventScroll: true }); } catch (e) {}
        return;
      }
      запишиСега();
    });

    кога.addEventListener('click', () => {
      const вс = load(КЛЮЧ(), {}); const з = вс[р.id] || {};
      поправка.hidden = !поправка.hidden;
      if (!поправка.hidden) { const d = new Date(з.t || Date.now()); вход.value = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); вход.focus(); }
    });
    отказ.addEventListener('click', () => { поправка.hidden = true; });
    ок.addEventListener('click', () => {
      const m = /^([0-9]{1,2}):([0-9]{2})$/.exec(String(вход.value || ''));
      if (!m) { вход.focus(); return; }
      const сега = new Date(); const d = new Date(сега.getTime());
      d.setHours(parseInt(m[1], 10), parseInt(m[2], 10), 0, 0);
      // ⏪ Ако часът е В БЪДЕЩЕТО, тя говори за ВЧЕРА (в 23:40, а сега е 01:10).
      if (d.getTime() > сега.getTime()) d.setDate(d.getDate() - 1);
      const вс = load(КЛЮЧ(), {}); const з = (вс[р.id] && typeof вс[р.id] === 'object') ? вс[р.id] : {};
      const h = Array.isArray(з.hist) ? з.hist.slice() : [];
      const старо = h.length ? h[h.length - 1] : null;   // 25.11 (G-07): кое време местим — за общия дневник
      if (h.length) h[h.length - 1] = d.getTime(); else h.push(d.getTime());   // поправяме ПОСЛЕДНИЯ, не добавяме нов
      з.t = d.getTime(); з.hist = h.sort((a, b) => a - b).slice(-60); вс[р.id] = з;
      if (!save(КЛЮЧ(), вс)) { под.innerHTML = '<span class="ch-red">😕 Паметта е пълна — поправката НЕ е записана.</span>'; return; }
      // 25.11 (G-07): храненето се мести и в bl_feedlog/bl_feed; ако е ново (празна история) — влиза в дневника
      // 24.12 (MS7): поправен е часът на температурата → мести се и самият запис, иначе дневникът и „от колко часа“ остават със стария
      if (р.id === 'temp' && старо != null) {
        const т = load(ТЕМП(), []); const има = т.filter(x => x && isFinite(x.v) && Math.abs((+x.ts) - старо) <= 120000).pop(); if (има) има.ts = d.getTime();   // същото мерене, както се показва горе (±2 мин)
        if (има) { т.sort((a, b) => (+a.ts || 0) - (+b.ts || 0)); if (save(ТЕМП(), т)) { try { window.BL_TEMPS_REDRAW && BL_TEMPS_REDRAW(); window.BL_EPISODE_REDRAW && BL_EPISODE_REDRAW(); } catch (e) {} } }
      }
      if (р.id === 'hrana') { if (старо != null) храненеПоправи(старо, d.getTime(), дете()); else храненеВДневника(d.getTime(), дете()); }
      поправка.hidden = true; fx().buzz(8); опресни();
    });

    опресни();
    корен.appendChild(ред);
    return ред;
  }

  // ── картата ────────────────────────────────────────────────────────────
  function mountChasovnik(container) {
    const inner = container.querySelector('.td-inner');
    if (!inner || inner.classList.contains('td-welcome') || inner.querySelector('.ch-card')) return;

    const c = el('div', 'ch-card');
    c.innerHTML = '<span class="ch-title">⏳ Преди колко време?</span>'
      + '<p class="ch-sub">Едно докосване сега — сигурен отговор в 3 през нощта.</p>';
    // 🍼🍼 25.11 (вълна 3): при второ дете — избор „за кого“. Всяко дете има свой часовник; смяната пренарежда картата.
    if (има2()) {
      const деца = el('div', 'ch-fix-row ch-deca'); деца.setAttribute('role', 'group'); деца.setAttribute('aria-label', 'За кое дете е часовникът');
      деца.style.margin = '6px 0 2px';
      деца.appendChild(el('span', 'ch-fix-t', 'За кого:'));
      [1, 2].forEach(д => {
        const б = el('button', д === дете() ? 'ch-ok' : 'ch-cancel', esc(имеДете(д))); б.type = 'button';
        б.setAttribute('aria-pressed', String(д === дете())); б.dataset.dete = String(д); б.style.minHeight = '44px';
        б.addEventListener('click', () => {
          if (д === дете()) return;
          save('bl_chas_dete', д);
          try { document.dispatchEvent(new CustomEvent('bl:dete', { detail: д })); } catch (e) {}   // приДете долу пренарежда картата
          const нова = container.querySelector('.ch-card .ch-deca button[data-dete="' + д + '"]'); if (нова) try { нова.focus({ preventScroll: true }); } catch (e) {}
        });
        деца.appendChild(б);
      });
      c.appendChild(деца);
    }
    const тяло = el('div', 'ch-body');
    c.appendChild(тяло);

    const видими = load(КЛЮЧ_В(), []);   // 22.11: беше null → load() отхвърляше масива и добавеното изчезваше
    const записи = load(КЛЮЧ(), {});
    // 23.12 (план 32 · 5.Съкр.1, session): по подразбиране само Хранене + Мерих температура. Двете лекарства излизат
    //   сами при ≥38° в последните 72 ч или при запис на лекарство в последните 72 ч; иначе се крият (историята остава)
    //   и се връщат с „+ …“. Пуснатото ръчно (bl_chas_vidimi) си стои. ПЪТ НАЗАД: върни ['nurofen','paracet','hrana'] и старото условие.
    const Т72 = 72 * 3600e3, сега = Date.now();
    const скороЛек = id => !!(записи[id] && записи[id].t && сега - записи[id].t < Т72);
    const треска = (load(ТЕМП(), []) || []).some(x => x && +x.v >= 38 && +x.ts && сега - x.ts < Т72);   // преглед 23.12: ТЕМП() — и второто дете
    const лекНужен = треска || скороЛек('nurofen') || скороЛек('paracet');
    //   преглед 23.12: лекНужен стои ОТГОРЕ и на запазения списък (иначе след първото „+“ температурата не вадеше лекарствата)
    const ЛЕК = ['nurofen', 'paracet'];
    const основа = видими.length ? видими : ['hrana', 'temp'];
    const пуснати = лекНужен ? ЛЕК.filter(id => основа.indexOf(id) < 0).concat(основа) : основа;
    const редове = [];
    РЕДОВЕ.forEach(р => {
      const стар = !!записи[р.id] && !(р.id === 'nurofen' || р.id === 'paracet') || скороЛек(р.id) || (лекНужен && !!записи[р.id]);
      if (пуснати.indexOf(р.id) >= 0 || стар) редове.push(рисувайРед(р, тяло));
    });

    // „+ още“ — само за онези, които още ги няма
    const още = РЕДОВЕ.filter(р => !редове.some(x => x && x.dataset && x.dataset.id === р.id) && пуснати.indexOf(р.id) < 0 && !(записи[р.id] && (р.id !== 'nurofen' && р.id !== 'paracet' || скороЛек(р.id) || лекНужен)));
    // 26.12 (подредба): „+ …“ и тихото напомняне стоят зад един ред — на началото остават само двата брояча.
    //   Лекарствата пак излизат сами при температура (лекНужен). ПЪТ НАЗАД: c.appendChild(добави) и c.appendChild(нап).
    const повече = el('details', 'ch-oshte'); повече.innerHTML = '<summary>Добави друго или напомняне</summary>';
    if (още.length) {
      const добави = el('div', 'ch-add');
      още.forEach(р => {
        const b = el('button', 'ch-add-b', '+ ' + р.emo + ' ' + esc(р.ime)); b.type = 'button';
        b.addEventListener('click', () => {
          const сп = load(КЛЮЧ_В(), []); const нов = сп.length ? сп.slice() : основа.slice();   // 23.12: без самите лекарства от температурата — те пак се крият след 72 ч
          if (нов.indexOf(р.id) < 0) нов.push(р.id);
          save(КЛЮЧ_В(), нов);
          b.remove();
          редове.push(рисувайРед(р, тяло));
          if (!тяло.parentNode.querySelector('.ch-add-b')) добави.remove();
        });
        добави.appendChild(b);
      });
      повече.appendChild(добави);
    }

    // 🔔 25.11 (вълна 3, по желание — изключено по подразбиране): тихо известие, щом минат НЕЙНИТЕ часове от кутията.
    //    Само записаното от нея (мояH) — началните числа не будят никого. Честно: работи, докато приложението е
    //    отворено или скоро ползвано; не е будилник. ПЪТ НАЗАД: bl_chas_napomni = false (или махни този блок).
    const нап = el('div', 'ch-fix ch-napomni');
    const нБ = el('button', 'ch-cancel', ''); нБ.type = 'button'; нБ.style.minHeight = '44px';
    const нК = el('span', 'ch-fix-t'); нК.style.fontWeight = '400';
    const нарисувайН = (каз) => {
      const вкл = load('bl_chas_napomni', false) === true;
      нБ.textContent = вкл ? '🔔 Тихо напомняне: включено' : '🔕 Тихо напомняне: изключено';
      нБ.setAttribute('aria-pressed', String(вкл));
      // 20.12 (G0.15): без главни букви като викане — „твоите“ е получер
      if (каз) нК.textContent = каз;
      else нК.innerHTML = 'Когато минат <strong>твоите</strong> часове от кутията (само ако си ги записала), телефонът ти казва тихо. Работи, докато приложението е отворено или скоро ползвано — не е будилник.';
    };
    нБ.addEventListener('click', () => {
      if (load('bl_chas_napomni', false) === true) { save('bl_chas_napomni', false); нарисувайН(); return; }
      if (!('Notification' in window)) { нарисувайН('Този телефон не позволява известия от приложението. Часовникът тук си показва всичко както досега.'); return; }
      const включи = () => { save('bl_chas_napomni', true); нарисувайН(); провериНапомняния(); };
      if (Notification.permission === 'granted') return включи();
      if (Notification.permission === 'denied') { нарисувайН('Известията са спрени в настройките на телефона за това приложение — пусни ги оттам и натисни пак.'); return; }
      try { Promise.resolve(Notification.requestPermission()).then(п => { if (п === 'granted') включи(); else нарисувайН('Без разрешение за известия не мога да ти кажа. Часовникът тук си показва всичко както досега.'); }); } catch (e) { нарисувайН('Не успях да поискам разрешение за известия.'); }
    });
    нап.appendChild(нБ); нап.appendChild(нК); нарисувайН();
    повече.appendChild(нап); c.appendChild(повече);

    c.appendChild(el('p', 'ch-legal', 'Приложението пази <b>часа</b>. Дозата — колко и как — е на кутията и при твоя педиатър. Ако детето е много зле, не чакай часовника: <b>112</b>.'));

    // ═══════════════════════════════════════════════════════════════════
    // ⬆️ КОГАТО ТРЯБВА — ГОРЕ. Иначе — по реда си.
    //
    //   Измерено на живо: картата стоеше на 2103 пиксела от началото на
    //   страница от 12 466. Това е добре за въпроса „кога го храних",
    //   но не и за 3 през нощта с дете, което гори — точно тогава жената
    //   няма да скролва две трети от екрана.
    //   Затова: НОЩ (22–06) или ЖИВА доза лекарство (в последните 8 ч)
    //   я вдига веднага след чиповете. Денем и без дадено лекарство
    //   остава долу и не заема мястото на нищо.
    //   ⚠️ Не се мести НИКОГА след като е сложена — местене под пръста
    //   на майката е по-лошо от няколко реда скрол.
    // ═══════════════════════════════════════════════════════════════════
    const час = new Date().getHours();
    const нощ = (час >= 22 || час < 6);
    const живаДоза = РЕДОВЕ.some(р => р.lek && записи[р.id] && записи[р.id].t
      && (Date.now() - записи[р.id].t) < 8 * 3600e3);
    const котва = inner.querySelector('.td-chips') || inner.querySelector('.td-tip');
    if ((нощ || живаДоза) && котва && котва.nextSibling) {
      c.classList.add('ch-gore');
      inner.insertBefore(c, котва.nextSibling);
    } else {
      inner.appendChild(c);
    }

    // 🧊 Скритият таб замразява таймерите. Затова: смятаме и при ВРЪЩАНЕ.
    const опресниВсички = () => редове.forEach(р => { try { р._опресни(); } catch (e) {} });
    const тик = setInterval(() => { if (!document.body.contains(c)) { clearInterval(тик); document.removeEventListener('visibilitychange', приВръщане); document.removeEventListener('bl:dete', приДете); return; } опресниВсички(); }, 60000);
    const приВръщане = () => { if (!document.hidden) опресниВсички(); };
    document.addEventListener('visibilitychange', приВръщане);
    // 23.12 (v1049): детето се сменя и от „👶 Име ⇄“ на Начало и от стаите — картата се пренарежда, иначе горе стои „Ана“, а
    //   докосването записва при Боби. ПЪТ НАЗАД: махни приДете и върни „c.remove(); mountChasovnik(container)“ в бутона горе.
    const приДете = () => { document.removeEventListener('bl:dete', приДете); if (!document.body.contains(c)) return; clearInterval(тик); document.removeEventListener('visibilitychange', приВръщане); c.remove(); try { mountChasovnik(container); } catch (e) {} };
    document.addEventListener('bl:dete', приДете);
  }

  // ═══ 25.11 (вълна 3): следващата доза по НЕЙНИТЕ числа · тихото напомняне ═══
  //   следващи(д) — за картата „Нощта с болно дете“ (rooms5.js): само лекарствата с отбелязан час; „следв“ има
  //   САМО когато интервалът е записан от нея (мояH). Без наши интервали.
  function следващи(д) {
    const дд = д || дете(); const вс = load(КЛЮЧ(дд), {}); const сега = Date.now();
    return РЕДОВЕ.filter(р => р.lek).map(р => {
      const з = запис(вс, р.id, дд); if (!з.t) return null;
      const н = настройка(р, дд);
      return { id: р.id, ime: р.ime, дете: дд, t: з.t, бр24: дозиЗа24(з, сега), max: н.max, мояM: н.мояM, h: н.h, мояH: н.мояH, следв: н.мояH && н.h > 0 ? з.t + н.h * 3600e3 : null };
    }).filter(Boolean);
  }
  const РОДИТЕЛЕН = { nurofen: 'Ибупрофена', paracet: 'Парацетамола', drugo: 'другото лекарство' };
  function покажиИзвестие(заглавие, тяло, таг) {
    const оп = { body: тяло, tag: таг, silent: true, icon: 'icons/icon-192.png' };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        return navigator.serviceWorker.getRegistration().then(reg => { if (reg && reg.showNotification) return reg.showNotification(заглавие, оп); new Notification(заглавие, оп); }).catch(() => { try { new Notification(заглавие, оп); } catch (e) {} });
      }
      new Notification(заглавие, оп);
    } catch (e) {}
  }
  function провериНапомняния() {
    if (load('bl_chas_napomni', false) !== true) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const сега = Date.now(); const пратени = load('bl_chas_napomneno', {}); let смяна = false;
    (има2() ? [1, 2] : [1]).forEach(д => следващи(д).forEach(x => {
      if (!x.следв || сега < x.следв || сега - x.следв > 6 * 3600e3) return;   // само скоро минало — не будим за вчерашното
      const кл = д + '|' + x.id + '|' + x.t; if (пратени[кл]) return;
      покажиИзвестие('Бейби Ленд · ⏳', 'Минаха ' + x.h + ' ч от ' + (РОДИТЕЛЕН[x.id] || x.ime) + ' (по твоята бележка). Провери кутията.' + (има2() ? ' · ' + имеДете(д) : ''), 'bl-chas-' + кл);
      пратени[кл] = сега; смяна = true;
    }));
    if (смяна) { Object.keys(пратени).forEach(к => { if (сега - пратени[к] > 3 * 86400e3) delete пратени[к]; }); save('bl_chas_napomneno', пратени); }
  }
  setInterval(провериНапомняния, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) провериНапомняния(); });
  setTimeout(провериНапомняния, 4000);

  // ── свързване: СЪЩАТА верига ───────────────────────────────────────────
  const предишното = window.BL_TODAY_BIND;
  window.BL_TODAY_BIND = function (container, baby, a) {
    if (предишното) предишното(container, baby, a);
    try { mountChasovnik(container); } catch (e) {}
  };

  // ═══════════════════════════════════════════════════════════════════════
  // 💬 ЖИВИЯТ ОТГОВОР В ЧАТА
  //
  //   В 06:40 майката не отваря „Днес" — тя пише на помощничката, защото
  //   така е свикнала. Питането „кога му дадох нурофен" е ЕДИНСТВЕНИЯТ
  //   въпрос в приложението, чийто отговор не може да се напише отнапред.
  //
  //   ⚠️ НАРОЧНО ТЕСЕН: иска и ВЪПРОСНА рамка (кога / преди колко / в колко),
  //   и ДЕЙСТВИЕ (дадох / сложих / мерих / храних…). „дадох му нурофен"
  //   само по себе си НЕ влиза — това е разказ, не въпрос, и трябва да си
  //   получи картата. Проверено и в двете посоки в dev/chasovnikat.js.
  //   Ако няма записан час, НЕ мълчим и не лъжем — казваме, че не знаем,
  //   и обясняваме къде се записва. Един път, без натякване.
  // ═══════════════════════════════════════════════════════════════════════
  const ВЪПРОСНО = /(кога|преди колко|в колко|колко време|последн[ияото]+ път|кой час)/i;
  const ЗА_КОЕ = [
    { id: 'nurofen', re: /(нурофен|ибупрофен|ибу(?![а-я])|advil|бруфен)/i },
    { id: 'paracet', re: /(парацетамол|панадол|ефералган|цефекон|paracetamol)/i },
    { id: 'drugo', re: /(лекарств|сироп|хапче|свещичк|антибиотик|капк)/i },
    { id: 'temp', re: /(температур|градус|термометър)/i },
    { id: 'hrana', re: /(храних|нахраних|ядох|яде|суче|кърмих|мляко|шише|биберон)/i },
    { id: 'aki', re: /(аки|ака|акал|голяма нужда|изходи|пелена)/i },
  ];
  const ДЕЙСТВИЕ = /(дадох|дадохме|даде|сложих|пих|изпи|мерих|измерих|храних|нахраних|кърмих|смених|аках?|акал|за последно)/i;   // 24.12: „кога яде Мия за последно“ — така се казва и картата

  function живОтговор(текст) {
    const t = String(текст || '').toLowerCase();
    if (!ВЪПРОСНО.test(t)) return null;
    const цел = ЗА_КОЕ.find(x => x.re.test(t));
    if (!цел) return null;
    // за лекарствата „кога му дадох" стига; за храна/аки искаме и глагол,
    // за да не хващаме „кога да започна с мляко"
    const лек = наИме[цел.id] && наИме[цел.id].lek;
    if (!лек && !ДЕЙСТВИЕ.test(t)) return null;
    if (!лек && /(^|\s)да\s+(я\s+|го\s+)?(яде|суче|пие|храня|кърмя|дам|давам)/.test(t)) return null;   // „кога да яде за последно преди сън“ иска съвет, не час
    if (/(може ли|трябва ли|как да|защо|колко пъти на ден|на колко часа може)/i.test(t)) return null;

    const р = наИме[цел.id];
    // 25.11 (две деца): питането по име на детето води до неговия часовник; иначе — активното
    let дд = дете(); if (има2()) { const и1 = имеДете(1).toLowerCase(), и2 = имеДете(2).toLowerCase(); if (и2 && и2 !== 'второто' && t.includes(и2)) дд = 2; else if (и1 && и1 !== 'първото' && t.includes(и1)) дд = 1; }
    const вс = load(КЛЮЧ(дд), {}); const з = запис(вс, цел.id, дд);
    const чие = има2() ? '<b>' + esc(имеДете(дд)) + ':</b> ' : '';
    if (!з || !з.t) {
      // 22.12 (план 32 · ново 15): „⏳ Отбележи сега“ направо от разговора — една стъпка вместо три.
      //   Записва САМО на детето, за което е питано (дд). ПЪТ НАЗАД: върни голия низ (без chips).
      const html = чие + 'Не знам — още не си отбелязвала „' + esc(р.ime) + '“. '
        + 'Ако е било току-що, отбележи го оттук — следващия път ще ти кажа точния час.';
      return { html: html, chips: [{ label: '⏳ Отбележи „' + р.ime + '“ сега', fn: function () {
        const t = Date.now(); const преди = load(КЛЮЧ(дд), {});
        const стар = JSON.parse(JSON.stringify(преди || {}));
        const вс2 = load(КЛЮЧ(дд), {}); const з2 = (вс2[цел.id] && typeof вс2[цел.id] === 'object') ? вс2[цел.id] : {};
        з2.t = t; з2.hist = (Array.isArray(з2.hist) ? з2.hist : []).concat([t]).slice(-60); вс2[цел.id] = з2;
        if (!save(КЛЮЧ(дд), вс2)) return { ok: false, text: 'Паметта е пълна — не успях.' };
        if (цел.id === 'hrana') храненеВДневника(t, дд);
        return { ok: true, text: 'Отбелязах ' + часДумите(t), undo: function () { save(КЛЮЧ(дд), стар); if (цел.id === 'hrana') храненеОтДневника(t, дд); } };
      } }] };
    }
    const сега = Date.now();
    let ред = чие + '<b>' + предиДумите(сега - з.t) + '</b> — в ' + часДумите(з.t) + '.';
    if (р.lek) {
      const н = настройка(р, дд);
      if (н.h > 0) {
        const следв = з.t + н.h * 3600e3;
        ред += сега < следв
          ? (н.мояH ? ' По твоята бележка следващата е най-рано в <b>' : ' По началните ' + н.h + ' ч (провери кутията) следващата е най-рано в <b>') + часДумите(следв) + '</b>.'
          : (н.мояH ? ' Твоите ' : ' Началните ') + н.h + ' ч минаха' + (н.мояH ? '.' : ', провери кутията.');
      }
      const бр = дозиЗа24(з, сега);
      if (бр > 0) ред += ' Това е ' + редНаДоза(бр) + ' доза за 24 часа';
      if (бр > 0 && н.max > 0 && бр >= н.max) ред += ' — ' + (н.мояM ? 'стигна твоя таван (' : 'стигна началния таван, провери кутията (') + н.max + '). Ако детето пак гори, това вече е разговор с педиатъра. При много зле дете: <b>112</b>.';
      else if (бр > 0) ред += '.';
      ред += '<br><span style="opacity:.75">Часът го пазя аз. Колко и как — на кутията и при педиатъра.</span>';
    }
    return ред;
  }
  window.BL_ZHIVI_OTGOVORI = window.BL_ZHIVI_OTGOVORI || [];
  window.BL_ZHIVI_OTGOVORI.push(живОтговор);

  // за проверчиците
  const имеЗаЕкран = д => { const и = имеДете(д); return /^(първото|второто)$/.test(и) ? и.charAt(0).toUpperCase() + и.slice(1) + ' дете' : и; };
  window.BL_CHAS = { имеЗаЕкран: имеЗаЕкран, предиДумите: предиДумите, РЕДОВЕ: РЕДОВЕ, отбележи: отбележи, дозиЗа24: дозиЗа24, живОтговор: живОтговор, своиДози: своиДози, махниДоза: махниДоза, следващи: следващи, дете: дете, има2: има2, имеДете: имеДете, провериНапомняния: провериНапомняния };
  // 25.11 (G-02): дневникът на даденото, болничният епизод и бележката за прегледа четат и дозите от часовника
  window.BL_LEK_DOZI = своиДози;
  // 25.11 (вълна 3): запис от bl_meds с името на детето, щом децата са две (dete:2 = второто, без поле = първото)
  window.BL_MEDS_IME = x => (x && има2()) ? Object.assign({}, x, { n: x.n + ' · ' + имеДете(x.dete === 2 ? 2 : 1) }) : x;
})();
