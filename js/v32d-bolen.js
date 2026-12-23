// ═══════════════════════════════════════════════════════════════════════════
// 🤒 32 · 5.Н15 — „БОЛЕН ДЕН“: един екран вместо пет карти (Здраве и SOS).
//   Превключвател горе в стаята. Включен: едно поле °C с присъдата (правилата на „Температурен ориентир“,
//   rooms2.js ~ред 2955 — същите прагове по възраст), лекарствата от последните 24 ч по часове (часовникът
//   bl_chas + „Дневник на даденото“ bl_meds), мокрите пелени за последните 6 ч, „Пие ли?“ да/не, бележка —
//   и всичко пада в ЕДНА лента. Пише САМО в съществуващите ключове: bl_temps, bl_chas (BL_CHAS.отбележи),
//   bl_diapers + bl_diapers_log (BL_NACHALO32.запис.пелена), bl_notes_health. Нов е само bl_bolen_den
//   { вкл: ts|null, епизоди: [{ от, до }] } — кога е бил болният ден, за лекаря.
//   Докато е включен, четирите повтарящи се карти (Температурен дневник, Дневник на даденото, Болничният
//   епизод, Нощта с болно дете) се свиват под „Покажи всички карти“; ориентирът със знаците остава.
//   Без дози, без марки: „Колко и как — на кутията и при педиатъра“.
//   ПЪТ НАЗАД: махни <script src="js/v32d-bolen.js"> от index.html (ключът bl_bolen_den остава безвреден).
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (window.BL_BOLEN_DEN) return;
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const чм = т => { const д = new Date(т); return String(д.getHours()).padStart(2, '0') + ':' + String(д.getMinutes()).padStart(2, '0'); };
  const КЛ = 'bl_bolen_den';
  // 33 · v1049 (преглед 2): при две деца всяко има свой „Болен ден“ — второто пази в bl_bolen_den@2 (storage.js брои „@2“
  //   в същата категория). Двама болни наведнъж: всяко дете се включва, изключва и пази епизодите си само.
  const кл = д => (двеДеца() && (д || детеСега()) === 2 ? КЛ + '@2' : КЛ);
  const състояние = д => { const с = load(кл(д), null); return с && typeof с === 'object' ? { вкл: typeof с.вкл === 'number' ? с.вкл : null, епизоди: Array.isArray(с.епизоди) ? с.епизоди : [] } : { вкл: null, епизоди: [] }; };
  const ДУБЛИ = [/Температурен дневник/, /Дневник на даденото/, /Болничният епизод/, /Нощта с болно дете/];
  // 33 · v1049 · второ дете: картата е за АКТИВНОТО дете — възрастта за присъдата (BL_BEBE), градусите и пелените (BL_DK),
  //   лекарствата от часовника (своиДози/следващи за същото дете). „Дневник на даденото“ (bl_meds) е на първото дете —
  //   при активно второ не влиза. Ключът се хваща при записа, за да маха „Върни“ при същото дете. Смяна на детето → прерисуване.
  //   ПЪТ НАЗАД: двеДеца = () => false (всичко е както преди, по първото дете).
  const двеДеца = () => { try { return !!(window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2()); } catch (e) { return false; } };
  const детеСега = () => { try { return двеДеца() && BL_CHAS.дете() === 2 ? 2 : 1; } catch (e) { return 1; } };
  const кД = (к, д) => { try { return двеДеца() && window.BL_DK ? BL_DK(к, д || детеСега()) : к; } catch (e) { return к; } };
  //   Второ дете БЕЗ рождена дата (или с дата напред) не взима възрастта на първото (както BL_BEBE пада към bl_baby) —
  //   без дата присъдата е по най-строгото правило, както при едно дете без дата.
  const имеЧ = и => (/^(първото|второто)$/.test(и) ? и + ' дете' : и);   // имеДете дава „второто“ без име — както v32a-zhivi
  const заИме = д => { const б = бебе(д); let и = б.name; if (!и) { try { и = BL_CHAS.имеДете(д); } catch (e) {} } return имеЧ(String(и || '').trim()) || (д === 2 ? 'второто дете' : 'първото дете'); };
  const бебе = д => {
    const дд = д || детеСега();
    if (двеДеца() && дд === 2) { const в = load('bl_baby2', {}) || {}; const ок = в.birth && new Date(в.birth + 'T00:00:00') <= new Date(); let и = ''; try { и = BL_CHAS.имеДете(2); } catch (e) {} return { name: имеЧ(и) || String(в.name || '').trim() || 'второто дете', birth: ок ? в.birth : '' }; }
    return load('bl_baby', {}) || {};
  };
  const съоб = (т, върни) => { if (window.BL_NACHALO32 && BL_NACHALO32.съобщи) BL_NACHALO32.съобщи({ текст: т, върни, безВръщане: !върни }); };

  // присъдата — същите прагове като „Температурен ориентир“ (rooms2.js evalTemp)
  function присъда(t, д) {
    const б = бебе(д);
    let мес = null;
    if (б.birth) { const р = new Date(б.birth + 'T12:00'); if (!isNaN(р)) мес = (Date.now() - р) / (30.4375 * 864e5); }
    const band = мес == null ? 0 : мес < 3 ? 0 : мес < 6 ? 1 : 2;
    if (t < 34 || t > 43) return { cls: '', т: '🤍 ' + String(t).replace('.', ',') + '° не е температура, която тяло може да има — мери пак.' };
    if (band === 0 && t >= 38) return { cls: 'tmp-red', т: '🚨 Под 3 месеца всяка температура над 38° е за ЛЕКАР ВЕДНАГА. Не изчаквай.' };
    if (t >= 40) return { cls: 'tmp-red', т: '🚨 Много висока температура — свържи се с лекар/спешна помощ.' };
    if (band === 1 && t >= 39) return { cls: 'tmp-warn', т: '⚠️ Над 39° на тази възраст — обади се на лекар, особено ако детето изглежда болно.' };
    if (t >= 38) return { cls: 'tmp-warn', т: 'Има температура. Гледай ДЕТЕТО: пие ли, мокри ли са пелените, успокоява ли се? Знаците са в „Температурен ориентир“ отдолу.' };
    if (t >= 37.5) return { cls: 'tmp-ok', т: 'Леко повишена. Наблюдавай, дай течности, не увивай много.' };
    return { cls: 'tmp-ok', т: 'В нормата. 😊' };
  }

  function лекарства(откога, д) {
    const out = []; const дд = двеДеца() ? (д || детеСега()) : undefined;
    try { if (window.BL_CHAS && BL_CHAS.своиДози) BL_CHAS.своиДози(откога, дд).forEach(x => out.push({ ts: x.ts, n: x.n })); } catch (e) {}
    // „Дневник на даденото“ е по дете: записите на второто носят dete: 2 (rooms3.js, както rooms5/chasovnik)
    (load('bl_meds', []) || []).forEach(x => { if (x && typeof x.ts === 'number' && x.ts > откога && (!дд || (дд === 2 ? x.dete === 2 : x.dete !== 2))) out.push({ ts: x.ts, n: (window.BL_MEDS_IME ? BL_MEDS_IME(x) : x).n }); });
    return out.sort((a, b) => a.ts - b.ts);
  }
  function лента(откога, д) {
    const р = [];
    (load(кД('bl_temps', д), []) || []).forEach(x => { if (x && x.ts > откога) р.push({ ts: x.ts, e: '🌡️', t: String(x.v).replace('.', ',') + '°', гор: x.v >= 38 }); });
    лекарства(откога, д).forEach(x => р.push({ ts: x.ts, e: '💊', t: x.n }));
    (load(кД('bl_diapers_log', д), []) || []).forEach(x => { if (x && x.t > откога) р.push({ ts: x.t, e: x.k === 'wet' ? '💧' : '💩', t: x.k === 'wet' ? 'мокра пелена' : 'пелена с изхождане' }); });
    (load('bl_notes_health', []) || []).forEach(x => { if (x && typeof x.d === 'number' && x.d > откога && (!двеДеца() || ((д || детеСега()) === 2 ? x.dete === 2 : x.dete !== 2))) р.push({ ts: x.d, e: '📝', t: String(x.t || '').slice(0, 80) }); });
    return р.sort((a, b) => b.ts - a.ts);
  }

  function карта(root) {
    const c = el('section', 'jr-card v32d-bd');
    c.appendChild(el('h4', 'jr-title', 'Болен ден 🤒 <span class="jr-sub">всичко на един екран — за теб и за лекаря</span>'));
    const тяло = el('div', 'v32d-bd-in'); c.appendChild(тяло);
    function скрийДубли(вкл) {
      if (!root) return;
      [...root.querySelectorAll('section.jr-card')].forEach(к => {
        const з = ((к.querySelector('.jr-title') || к).textContent || '').slice(0, 50);
        if (ДУБЛИ.some(r => r.test(з))) к.classList.toggle('v32d-bd-skrita', вкл && !root.classList.contains('v32d-bd-vsichki'));
      });
    }
    function рисувай() {
      const д = детеСега();
      const с = състояние(д);
      try { const под = c.querySelector('.jr-title .jr-sub'); if (под) под.textContent = двеДеца() ? 'за ' + заИме(д) + ' · всичко на един екран' : 'всичко на един екран — за теб и за лекаря'; } catch (e) {}
      тяло.innerHTML = '';
      if (!с.вкл) {
        тяло.appendChild(el('p', 'jr-privacy', 'Детето е болно? Включи „Болен ден“ — температурата, лекарствата, пелените и бележките стават една лента.'));
        const вкл = el('button', 'jr-btn v32d-bd-on', '🤒 Включи „Болен ден“'); вкл.type = 'button';
        вкл.addEventListener('click', () => { const с2 = състояние(д); с2.вкл = Date.now(); if (save(кл(д), с2)) рисувай(); });
        тяло.appendChild(вкл);
        if (с.епизоди.length) { const п = с.епизоди[с.епизоди.length - 1]; тяло.appendChild(el('p', 'jr-hint', 'Последният болен ден: ' + [...new Set([п.от, п.до].map(x => new Date(x).toLocaleDateString('bg-BG', { day: 'numeric', month: 'long' })))].join(' – ') + ' · пази се за прегледа.'));
          // 24.12 (преглед): лентата от последния епизод — при второто дете „Бележка за прегледа“ още е само за първото
          const ст = лента(п.от, д).filter(x => x.ts <= п.до);
          if (ст.length) { const пд = el('details', 'v32d-bd-lenta'); const см = el('summary', '', '🧾 Лентата от тогава'); см.style.cssText = 'min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700'; пд.appendChild(см);
            пд.appendChild(el('div', '', ст.slice(0, 40).map(x => '<div class="ep-row' + (x.гор ? ' hot' : '') + '"><span class="ep-e">' + x.e + '</span><span class="ep-t">' + esc(x.t) + '</span><span class="ep-d">' + new Date(x.ts).toLocaleString('bg-BG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</span></div>').join(''))); тяло.appendChild(пд); } }
        скрийДубли(false);
        return;
      }
      const откога = Math.min(с.вкл, Date.now() - 24 * 3600000);
      // 1) °C с присъдата
      const тр = el('div', 'v32d-bd-red');
      const вх = el('input', 'jr-word'); вх.type = 'number'; вх.step = '0.1'; вх.inputMode = 'decimal'; вх.placeholder = '°C'; вх.setAttribute('aria-label', 'Температура в градуси');
      const зап = el('button', 'jr-chip', '📌 Запиши'); зап.type = 'button';
      тр.appendChild(вх); тр.appendChild(зап); тяло.appendChild(тр);
      const прис = el('p', 'tmp-out'); прис.setAttribute('aria-live', 'polite'); прис.hidden = true; тяло.appendChild(прис);
      const чети = () => parseFloat(String(вх.value).replace(',', '.'));
      вх.addEventListener('input', () => { const t = чети(); if (isNaN(t)) { прис.hidden = true; return; } const п = присъда(t, д); прис.className = 'tmp-out ' + п.cls; прис.textContent = п.т; прис.hidden = false; });
      зап.addEventListener('click', () => {
        const t = чети(); if (isNaN(t) || t < 34 || t > 43) { вх.focus(); return; }
        const ts = Date.now(); const кТ = кД('bl_temps', д); const а = load(кТ, []) || []; а.push({ v: Math.round(t * 10) / 10, ts });
        if (!save(кТ, а.slice(-80))) return;
        try { if (window.BL_TEMPS_REDRAW) BL_TEMPS_REDRAW(); } catch (e) {}
        съоб('Записах ' + String(t).replace('.', ',') + '°', () => { const б = load(кТ, []) || []; const i = б.findIndex(x => x && x.ts === ts); if (i >= 0) { б.splice(i, 1); save(кТ, б); } рисувай(); return true; });
        рисувай();
      });
      // 2) лекарствата по часове + „Дадох“
      const лк = лекарства(Date.now() - 24 * 3600000, д);
      const лБ = el('div', 'v32d-bd-blok');
      лБ.appendChild(el('p', 'v32d-bd-h', '💊 Лекарства · последните 24 ч'));
      лБ.appendChild(el('p', 'v32d-bd-t', лк.length ? лк.map(x => esc(x.n) + ' — ' + чм(x.ts)).join('<br>') : 'Нищо не е записано.'));
      try {
        const сл = window.BL_CHAS && BL_CHAS.следващи ? BL_CHAS.следващи(д) : [];
        сл.filter(x => x && x.следв).forEach(x => лБ.appendChild(el('p', 'jr-hint', esc(x.ime) + ': по твоята бележка — най-рано ' + чм(x.следв))));
      } catch (e) {}
      if (window.BL_CHAS && BL_CHAS.отбележи) {
        const ред = el('div', 'jr-quick');
        (BL_CHAS.РЕДОВЕ || []).filter(р => р.lek).forEach(р => {
          const б = el('button', 'jr-chip', '+ ' + esc(р.ime)); б.type = 'button';
          б.addEventListener('click', () => { const ts = Date.now(); const дК = детеСега(); if (!BL_CHAS.отбележи(р.id, ts)) return; съоб(р.ime + ' · ' + чм(ts), () => { BL_CHAS.махниДоза(р.id, ts, дК); рисувай(); return true; }); рисувай(); });
          ред.appendChild(б);
        });
        лБ.appendChild(ред);
      }
      лБ.appendChild(el('p', 'jr-hint', 'Колко и как — на кутията и при педиатъра.'));
      тяло.appendChild(лБ);
      // 3) мокри пелени за 6 ч · 4) пие ли
      const шест = Date.now() - 6 * 3600000;
      const мокри = (load(кД('bl_diapers_log', д), []) || []).filter(x => x && x.k === 'wet' && x.t > шест).length;
      const пБ = el('div', 'v32d-bd-blok v32d-bd-dve');
      const пЛ = el('div', '', '<p class="v32d-bd-h">💧 Мокри пелени · 6 ч</p><p class="v32d-bd-chislo">' + мокри + '</p>');
      if (window.BL_NACHALO32 && BL_NACHALO32.запис) { const б = el('button', 'jr-chip', '+ мокра'); б.type = 'button'; б.addEventListener('click', () => { const з = BL_NACHALO32.запис.пелена('wet'); if (з) { съоб(з.текст, () => { з.върни(); рисувай(); return true; }); рисувай(); } }); пЛ.appendChild(б); }
      const пД = el('div', '', '<p class="v32d-bd-h">🥤 Пие ли?</p>');
      const пиеРед = el('div', 'jr-quick');
      [['да', '🥤 Пие'], ['не', '🚫 Не иска']].forEach(([в, т]) => {
        const б = el('button', 'jr-chip', т); б.type = 'button';
        б.addEventListener('click', () => {
          const кога = Date.now(); const н = load('bl_notes_health', []) || []; н.push(Object.assign({ t: в === 'да' ? '🥤 Пие' : '🚫 Не иска да пие', d: кога }, д === 2 ? { dete: 2 } : {}));   // dete: 2 — чия е бележката, както bl_meds
          if (!save('bl_notes_health', н)) return;
          съоб(в === 'да' ? 'Пие ✔' : 'Не иска да пие — гледай мокрите пелени', () => { const н2 = load('bl_notes_health', []) || []; const i = н2.findIndex(x => x && x.d === кога); if (i >= 0) { н2.splice(i, 1); save('bl_notes_health', н2); } рисувай(); return true; });
          рисувай();
        });
        пиеРед.appendChild(б);
      });
      пД.appendChild(пиеРед);
      пБ.appendChild(пЛ); пБ.appendChild(пД); тяло.appendChild(пБ);
      if (мокри === 0 && Date.now() - с.вкл > 6 * 3600000) тяло.appendChild(el('p', 'tmp-out tmp-warn', '⚠️ Няма мокра пелена от 6 часа — обади се на лекар днес.'));
      // 5) бележка
      const бР = el('div', 'v32d-bd-red');
      const бел = el('input', 'jr-word'); бел.placeholder = 'Бележка: обрив, кашлица, какво каза лекарят…'; бел.maxLength = 200; бел.setAttribute('aria-label', 'Бележка за болния ден');
      const бБ = el('button', 'jr-chip', '📝 Запиши'); бБ.type = 'button';
      бБ.addEventListener('click', () => { const т = бел.value.trim(); if (!т) { бел.focus(); return; } const н = load('bl_notes_health', []) || []; н.push(Object.assign({ t: т, d: Date.now() }, д === 2 ? { dete: 2 } : {})); if (save('bl_notes_health', н)) рисувай(); });
      бР.appendChild(бел); бР.appendChild(бБ); тяло.appendChild(бР);
      // 6) лентата
      const л = лента(откога, д);
      const лЛ = el('div', 'v32d-bd-lenta');
      лЛ.innerHTML = '<p class="v32d-bd-h">🧾 Лентата</p>' + (л.length ? л.slice(0, 30).map(x => '<div class="ep-row' + (x.гор ? ' hot' : '') + '"><span class="ep-e">' + x.e + '</span><span class="ep-t">' + esc(x.t) + '</span><span class="ep-d">' + new Date(x.ts).toLocaleString('bg-BG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</span></div>').join('') : '<p class="jr-privacy">Още нищо — всеки запис отгоре пада тук.</p>');
      тяло.appendChild(лЛ);
      // долу: всички карти / изключи
      const дол = el('div', 'jr-quick v32d-bd-dolu');
      const вс = el('button', 'jr-chip', root && root.classList.contains('v32d-bd-vsichki') ? 'Скрий повторените карти' : 'Покажи всички карти'); вс.type = 'button';
      вс.addEventListener('click', () => { if (!root) return; root.classList.toggle('v32d-bd-vsichki'); рисувай(); });
      const изк = el('button', 'jr-chip', '✔ Оздравя — изключи'); изк.type = 'button';
      изк.addEventListener('click', () => {
        const с2 = състояние(д); if (!с2.вкл) return;
        с2.епизоди.push({ от: с2.вкл, до: Date.now() }); с2.епизоди = с2.епизоди.slice(-20); с2.вкл = null;
        if (save(кл(д), с2)) { съоб(д === 2 ? 'Епизодът е пазен тук, в „Болен ден“ — покажи го на лекаря.' : 'Епизодът е пазен за лекаря — „Бележка за прегледа“ го печата.'); рисувай(); }
      });
      дол.appendChild(вс); дол.appendChild(изк); тяло.appendChild(дол);
      скрийДубли(true);
    }
    рисувай();
    // картите в стаята се строят след нас → свиваме повторените, щом се появят
    setTimeout(рисувай, 0);
    const приДете = () => { if (!c.isConnected) { document.removeEventListener('bl:dete', приДете); return; } рисувай(); };
    document.addEventListener('bl:dete', приДете);
    return c;
  }

  const база = window.ROOM_FEATURES && window.ROOM_FEATURES['Здраве и SOS'];
  if (база) window.ROOM_FEATURES['Здраве и SOS'] = root => {
    база(root);
    try { root.insertBefore(карта(root), root.children[1] || null); } catch (e) {}
  };
  window.BL_BOLEN_DEN = { състояние, присъда, лента };
})();
