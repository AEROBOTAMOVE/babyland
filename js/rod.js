// ═══════════════════════════════════════════════════════════
// 👵 РОДЪТ — хората около бебето (32 · глава 2, Ново 7)
//
// Карта „Родът 👵“ в „Моето бебе“: кой е (баба, дядо…), име, рожден ден, имен ден по избор.
// На „Днес“ 3 дни по-рано: „В петък е рожденият ден на баба Мария · карта със снимка на Алекс“
// (чипът живее в extras.js BL_TODAY_EXTRAS и чете BL_ROD.предстоящи()). Страница „Родът“ в годишника
// (yearbook.js) и отбелязани дни в календара за баба (photos.js).
// Ключ: bl_rod [{id, роля, име, р: 'YYYY-MM-DD' | '', и: 'Д-М' | ''}] — само на телефона.
// ПЪТ НАЗАД: махни <script src="js/rod.js"> от index.html; другите файлове викат само през `window.BL_ROD &&`.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const МЕС = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
  const ДНИ = ['неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'събота'];
  const РОЛИ = [['баба', '👵'], ['дядо', '👴'], ['леля', '👩'], ['чичо', '👨'], ['кръстница', '🤍'], ['кръстник', '🤍'], ['батко/кака', '🧒'], ['друг', '💛']];
  const емоджи = р => (РОЛИ.find(x => x[0] === р) || РОЛИ[РОЛИ.length - 1])[1];
  const всички = () => (load('bl_rod', []) || []).filter(x => x && (x.име || '').trim());
  const етикет = ч => ((ч.роля && ч.роля !== 'друг' ? ч.роля + ' ' : '') + (ч.име || '').trim()).trim();
  const ДМ = ч => { const м = /^(\d{1,2})-(\d{1,2})$/.exec(ч.и || ''); return м ? { dd: +м[1], mm: +м[2] } : null; };
  const РД = ч => { const м = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ч.р || ''); return м ? { dd: +м[3], mm: +м[2], y: +м[1] } : null; };
  const днес0 = () => { const д = new Date(); return new Date(д.getFullYear(), д.getMonth(), д.getDate()); };
  const следващ = (dd, mm) => { const д0 = днес0(); let с = new Date(д0.getFullYear(), mm - 1, dd); if (с < д0) с = new Date(д0.getFullYear() + 1, mm - 1, dd); return с; };

  // предстоящи(3) → [{ч, вид: 'рожден'|'имен', след, дата, години}] за следващите n дни (0 = днес)
  function предстоящи(n) {
    const out = []; const д0 = днес0();
    всички().forEach(ч => {
      const р = РД(ч), и = ДМ(ч);
      if (р) { const с = следващ(р.dd, р.mm); const след = Math.round((с - д0) / 864e5); if (след <= n) out.push({ ч, вид: 'рожден', след, дата: с, години: с.getFullYear() - р.y }); }
      if (и) { const с = следващ(и.dd, и.mm); const след = Math.round((с - д0) / 864e5); if (след <= n) out.push({ ч, вид: 'имен', след, дата: с }); }
    });
    return out.sort((a, b) => a.след - b.след);
  }
  const кога = (след, дата) => след === 0 ? 'Днес' : след === 1 ? 'Утре' : 'В ' + ДНИ[дата.getDay()];
  // текстът за „Днес“: „В петък е рожденият ден на баба Мария“
  const изречение = п => кога(п.след, п.дата) + ' е ' + (п.вид === 'рожден' ? 'рожденият' : 'именият') + ' ден на ' + етикет(п.ч);
  // всички дни в даден месец (за календара): [{ден, текст}]
  function вМесец(y, m) {
    const out = [];
    всички().forEach(ч => {
      const р = РД(ч), и = ДМ(ч);
      if (р && р.mm === m + 1) out.push({ ден: р.dd, текст: '🎂 ' + етикет(ч) });
      if (и && и.mm === m + 1) out.push({ ден: и.dd, текст: '🎉 ' + етикет(ч) });
    });
    return out;
  }
  // страница за годишника
  function годишникHTML() {
    const сп = всички(); if (!сп.length) return '';
    const ред = ч => { const р = РД(ч), и = ДМ(ч); return '<li><strong>' + емоджи(ч.роля) + ' ' + esc(етикет(ч)) + '</strong>' + (р ? ' · 🎂 ' + р.dd + ' ' + МЕС[р.mm - 1] : '') + (и ? ' · 🎉 ' + и.dd + ' ' + МЕС[и.mm - 1] : '') + '</li>'; };
    return '<div class="yb-page v32d-yb-rod"><h2>👵 Родът</h2><p>Хората, които те обичат от първия ти ден.</p><ul class="pr-list">' + сп.map(ред).join('') + '</ul></div>';
  }
  window.BL_ROD = { всички, предстоящи, изречение, етикет, вМесец, годишникHTML };

  // ═══ 32 · 2 Ново 12: Ръчичка и краче 🖐️ — снимка на отпечатъка + дължина в см; три слота (раждане, 6 м., 1 г.) един до друг ═══
  //    Ключ: bl_otpechatak {ръка: {раж|6м|1г: {img, см, д}}, крак: {…}} — МЕДИЯ (снимки), само на телефона.
  const СЛОТ = [['раж', 'Раждане'], ['6м', '6 месеца'], ['1г', '1 година']];
  const ЧАСТ = [['ръка', '🖐️ Ръчичка'], ['крак', '🦶 Краче']];
  function отпечатъциHTML() {
    const о = load('bl_otpechatak', {}) || {}; let има = false;
    const ред = ([к, наз]) => '<div class="v32d-otp-yb"><h3>' + наз + '</h3><div>' + СЛОТ.map(([с, сн]) => { const з = (о[к] || {})[с]; if (з && (з.img || з.см)) има = true; return '<figure>' + (з && з.img ? '<img src="' + esc(з.img) + '" alt="">' : '<span>—</span>') + '<figcaption>' + сн + (з && з.см ? ' · ' + esc(з.см) + ' см' : '') + '</figcaption></figure>'; }).join('') + '</div></div>';
    const h = ЧАСТ.map(ред).join('');
    return има ? '<div class="yb-page"><h2>🖐️ Ръчичка и краче</h2>' + h + '</div>' : '';
  }
  window.BL_ROD.отпечатъциHTML = отпечатъциHTML;
  function картаОтпечатък() {
    const c = el('section', 'jr-card v32d-otp');
    c.appendChild(el('h4', 'jr-title', 'Ръчичка и краче 🖐️ <span class="jr-sub">отпечатък и дължина — при раждане, на 6 месеца и на годинка</span>'));
    const бел = el('p', 'jr-hint v32d-otp-b'); бел.setAttribute('role', 'status');
    const тяло = el('div', 'v32d-otp-t');
    const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.style.display = 'none';
    let цел = null;
    file.addEventListener('change', () => {
      const f = file.files && file.files[0]; file.value = ''; if (!f || !цел || !window.BL_EXPR) return;
      const [к, с] = цел;
      BL_EXPR.shrinkImage(f, 900, url => {
        const о = load('bl_otpechatak', {}) || {}; const стар = о[к] && о[к][с] ? Object.assign({}, о[к][с]) : null;
        о[к] = о[к] || {}; о[к][с] = Object.assign({}, о[к][с] || {}, { img: url, д: new Date().toISOString().slice(0, 10) });
        if (!save('bl_otpechatak', о)) return; рисувай(); отмени('✔ Снимката е вътре.', () => { const н = load('bl_otpechatak', {}) || {}; н[к] = н[к] || {}; if (стар) н[к][с] = стар; else delete н[к][с]; save('bl_otpechatak', н); рисувай(); });
      }, () => { бел.textContent = '😕 Тази снимка не се отваря — опитай друга.'; });
    });
    function отмени(т, назад) {
      бел.textContent = т + ' '; const о = el('button', 'jr-chip', '↺ Отмени'); о.type = 'button'; о.style.minHeight = '44px';
      о.addEventListener('click', () => { назад(); бел.textContent = ''; }); бел.appendChild(о);
      clearTimeout(бел._т); бел._т = setTimeout(() => { if (о.isConnected) бел.textContent = ''; }, 10000);
    }
    function рисувай() {
      const о = load('bl_otpechatak', {}) || {};
      тяло.innerHTML = '';
      ЧАСТ.forEach(([к, наз]) => {
        const ред = el('div', 'v32d-otp-r'); ред.appendChild(el('h5', '', наз));
        const слотове = el('div', 'v32d-otp-s');
        СЛОТ.forEach(([с, сн]) => {
          const з = (о[к] || {})[с] || {};
          const сл = el('div', 'v32d-otp-c');
          const сним = el('button', 'v32d-otp-img'); сним.type = 'button'; сним.setAttribute('aria-label', (з.img ? 'Смени снимката: ' : 'Снимка на отпечатъка: ') + наз.replace(/^\S+\s/, '') + ', ' + сн);
          сним.innerHTML = з.img ? '<img src="' + esc(з.img) + '" alt="">' : '<span>📸</span>';
          сним.addEventListener('click', () => { цел = [к, с]; file.click(); });
          const см = el('input', 'jr-word v32d-otp-cm'); см.type = 'number'; см.inputMode = 'decimal'; см.step = '0.1'; см.min = '2'; см.max = '30'; см.placeholder = 'см'; см.value = (з.см || '').replace(',', '.'); см.setAttribute('aria-label', 'Дължина в см: ' + наз.replace(/^\S+\s/, '') + ', ' + сн);
          см.addEventListener('change', () => {
            const v = см.value.trim().replace(',', '.'); const н = parseFloat(v);
            if (v && (!(н >= 2) || н > 30)) { бел.textContent = 'Дължината е между 2 и 30 см — провери числото 💛'; см.value = (з.см || '').replace(',', '.'); return; }
            const ох = load('bl_otpechatak', {}) || {}; ох[к] = ох[к] || {}; const стар = ох[к][с] ? Object.assign({}, ох[к][с]) : null;
            ох[к][с] = Object.assign({}, ох[к][с] || {}, { см: v ? String(Math.round(н * 10) / 10).replace('.', ',') : '' });
            if (!save('bl_otpechatak', ох)) return; рисувай(); отмени('✔ Записах ' + (v ? ох[к][с].см + ' см.' : 'празно.'), () => { const н2 = load('bl_otpechatak', {}) || {}; н2[к] = н2[к] || {}; if (стар) н2[к][с] = стар; else delete н2[к][с]; save('bl_otpechatak', н2); рисувай(); });
          });
          сл.appendChild(сним); сл.appendChild(el('small', '', сн)); сл.appendChild(см); слотове.appendChild(сл);
        });
        ред.appendChild(слотове); тяло.appendChild(ред);
      });
    }
    c.appendChild(тяло); c.appendChild(file); c.appendChild(бел);
    c.appendChild(el('p', 'jr-privacy', '🖍️ Боя за отпечатъци или мастило, лист, отпечатък — снимаш го тук. Влиза в годишника. 🔒 Само на телефона.'));
    рисувай();
    return c;
  }

  // ── картата в „Моето бебе“ ──
  function картаРод() {
    const c = el('section', 'jr-card v32d-rod');
    const бебе = (load('bl_baby', {}) || {}).name || '';
    c.appendChild(el('h4', 'jr-title', 'Родът 👵 <span class="jr-sub">хората около ' + esc(бебе || 'бебето') + ' — ще ти напомням рождените и имените им дни</span>'));
    const сп = el('div', 'v32d-rod-sp');
    const бел = el('p', 'jr-hint v32d-rod-b'); бел.setAttribute('role', 'status');
    function рисувай() {
      const х = всички();
      сп.innerHTML = х.length ? '' : '<p class="jr-privacy">Още няма никого. Добави баба, дядо, кръстницата — ще ти кажа 3 дни по-рано за празника им.</p>';
      х.forEach(ч => {
        const р = РД(ч), и = ДМ(ч);
        const ред = el('div', 'v32d-rod-r');
        ред.innerHTML = '<span class="v32d-rod-e" aria-hidden="true">' + емоджи(ч.роля) + '</span><span class="v32d-rod-t"><strong>' + esc(етикет(ч)) + '</strong><small>' +
          [р ? '🎂 ' + р.dd + ' ' + МЕС[р.mm - 1] : '', и ? '🎉 ' + и.dd + ' ' + МЕС[и.mm - 1] : ''].filter(Boolean).join(' · ') + '</small></span>';
        const мх = el('button', 'jr-chip', '🗑'); мх.type = 'button'; мх.setAttribute('aria-label', 'Махни ' + етикет(ч));
        мх.addEventListener('click', () => {
          const всич = load('bl_rod', []) || []; const i = всич.findIndex(x => x && x.id === ч.id); if (i < 0) return;
          const махнат = всич.splice(i, 1)[0]; if (!save('bl_rod', всич)) return; рисувай();
          бел.textContent = 'Махнах ' + етикет(махнат) + '. ';
          const в = el('button', 'jr-chip', '↺ Върни'); в.type = 'button'; в.style.minHeight = '44px';
          в.addEventListener('click', () => { const с = load('bl_rod', []) || []; с.splice(Math.min(i, с.length), 0, махнат); if (save('bl_rod', с)) { бел.textContent = '✔ Върнах.'; рисувай(); } });
          бел.appendChild(в); clearTimeout(бел._т); бел._т = setTimeout(() => { if (в.isConnected) бел.textContent = ''; }, 10000);
        });
        ред.appendChild(мх); сп.appendChild(ред);
      });
    }
    // формата
    const ф = el('div', 'v32d-rod-f');
    let роля = 'баба';
    const роли = el('div', 'jr-quick v32d-rod-roli'); роли.setAttribute('role', 'group'); роли.setAttribute('aria-label', 'Кой е');
    РОЛИ.forEach(([р, е]) => { const b = el('button', 'jr-chip' + (р === роля ? ' on' : ''), е + ' ' + р); b.type = 'button'; b.setAttribute('aria-pressed', String(р === роля)); b.addEventListener('click', () => { роля = р; роли.querySelectorAll('.jr-chip').forEach(x => { const да = x === b; x.classList.toggle('on', да); x.setAttribute('aria-pressed', String(да)); }); }); роли.appendChild(b); });
    const име = el('input', 'jr-word'); име.placeholder = 'Име (напр. Мария)'; име.maxLength = 30; име.setAttribute('aria-label', 'Име');
    const рЛ = el('label', 'v32d-rod-l', 'Рожден ден'); const рд = el('input', 'jr-word'); рд.type = 'date'; рд.setAttribute('aria-label', 'Рожден ден'); рЛ.appendChild(рд);
    const иЛ = el('div', 'v32d-rod-l', 'Имен ден <span class="jr-sub">по избор</span>');
    const иД = el('input', 'jr-word'); иД.type = 'number'; иД.min = 1; иД.max = 31; иД.placeholder = 'ден'; иД.inputMode = 'numeric'; иД.setAttribute('aria-label', 'Имен ден — ден');
    const иМ = el('select', 'jr-word'); иМ.setAttribute('aria-label', 'Имен ден — месец'); ['месец'].concat(МЕС).forEach((н, i) => { const о = el('option'); о.value = i ? String(i) : ''; о.textContent = н; иМ.appendChild(о); });
    const иР = el('div', 'v32d-imen'); иР.appendChild(иД); иР.appendChild(иМ); иЛ.appendChild(иР);
    // имен ден от списъка с имена, ако го има (същият списък като на бебето)
    име.addEventListener('change', () => {
      if (иД.value || иМ.value || !window.BL_IMEN_DEN) return;
      const д = BL_IMEN_DEN.ден({ name: име.value.trim() }); if (д) { иД.value = д.dd; иМ.value = String(д.mm); бел.textContent = 'Имения ден го взех от списъка — смени го, ако празнувате друг.'; }
    });
    const доб = el('button', 'jr-btn', '+ Добави'); доб.type = 'button';
    доб.addEventListener('click', () => {
      const и = име.value.trim(); if (!и) { бел.textContent = 'Напиши името 💛'; име.focus(); return; }
      const dd = +иД.value, mm = +иМ.value;
      const нов = { id: Date.now().toString(36), роля, име: и, р: /^\d{4}-\d{2}-\d{2}$/.test(рд.value) ? рд.value : '', и: dd >= 1 && dd <= 31 && mm >= 1 ? dd + '-' + mm : '' };
      const всич = load('bl_rod', []) || []; всич.push(нов); if (!save('bl_rod', всич)) return;
      име.value = ''; рд.value = ''; иД.value = ''; иМ.value = ''; рисувай();
      бел.textContent = '✔ ' + етикет(нов) + ' е в Рода. ';
      const о = el('button', 'jr-chip', '↺ Отмени'); о.type = 'button'; о.style.minHeight = '44px';
      о.addEventListener('click', () => { const с = (load('bl_rod', []) || []).filter(x => x && x.id !== нов.id); if (save('bl_rod', с)) { бел.textContent = ''; рисувай(); } });
      бел.appendChild(о); clearTimeout(бел._т); бел._т = setTimeout(() => { if (о.isConnected) бел.textContent = ''; }, 10000);
    });
    ф.appendChild(роли); ф.appendChild(име); ф.appendChild(рЛ); ф.appendChild(иЛ); ф.appendChild(доб);
    c.appendChild(сп); c.appendChild(ф); c.appendChild(бел);
    c.appendChild(el('p', 'jr-privacy', '🔒 Имената и датите стоят само на телефона ти.'));
    рисувай();
    return c;
  }
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES['Моето бебе'];
  if (база) window.ROOM_FEATURES['Моето бебе'] = root => { база(root); root.appendChild(картаРод()); root.appendChild(картаОтпечатък()); };
})();
