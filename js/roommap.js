// ═══════════════════════════════════════════════════════════
// 🧭 КАРТАТА НА СТАЯТА (план 20, В1.8 + В1.1) — за ВСИЧКИ стаи
//
// Думите на собственика: „опциите са много, всяка е яка и клиентът
// НИЩО не бива да пропусне“. Затова:
//   🧭 при табовете → панел-карта с ВСЯКА карта на стаята, групирана
//      по кътчета, с ✔ на разгледаните (bl_seen_cards) и търсене.
//      Докосваш име → скачаш там, картата се разгъва и светва.
//
// Лентата с кътчетата (sec-nav) вече НЕ лепне при скрол (В1.1) — тя
// остава като посрещане на върха, а картата е достъпна отвсякъде.
// Пътеката (Бременност) е за ВРЕМЕТО; картата — за ПЪЛНОТАТА.
//
// ЗАРЕЖДА СЕ СЛЕД helper.js, СЛЕД polish.js, СЛЕД iface.js.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (!window.MamaHelper) return;

  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function иметоНа(карта) {
    const т = карта.querySelector('.jr-title');
    if (!т) return '';
    return [...т.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
  }
  // 20.12 (обиколка G1.27): карта без медал („Тази седмица“, „Прегледът“…) показваше празен кръг с „•“ — като заместител.
  //   Сега взима иконата на раздела си (⭐ Стаята, 📅 …). ПЪТ НАЗАД: махни „резерва“.
  function емоджитоНа(карта, резерва) {
    const м = карта.querySelector('.jr-title .jr-medal');
    return м ? м.textContent.trim() : (резерва || '•');
  }
  const емоджиНаРаздел = име => (String(име).match(/^[^\p{L}\p{N}\s]+/u) || [''])[0];

  // ═══════════ панелът-карта ═══════════
  function отвориКарта(стая) {
    if (document.getElementById('roomMap')) return;
    const кутия = document.getElementById('roRoom');
    if (!кутия) return;
    const видени = (load('bl_seen_cards', {})[стая]) || {};

    // групите се четат от ЖИВИЯ DOM — каквото има, това показваме,
    // нищо не се пропуска и нищо не се измисля
    const групи = [];
    let текуща = { име: '✨ Стаята', карти: [] };
    [...кутия.children].forEach(дете => {
      if (дете.classList.contains('sec-head')) {
        if (текуща.карти.length) групи.push(текуща);
        текуща = { име: дете.textContent.replace(/\d+$/, '').trim(), карти: [] };
      } else if (дете.classList.contains('jr-card')) {
        const име = иметоНа(дете);
        if (име) текуща.карти.push({ име, е: емоджитоНа(дете, емоджиНаРаздел(текуща.име)), ключ: дете.dataset.blkey, ел: дете });
      }
    });
    if (текуща.карти.length) групи.push(текуща);
    const общо = групи.reduce((s, g) => s + g.карти.length, 0);
    const разгледани = групи.reduce((s, g) => s + g.карти.filter(k => k.ключ && видени[k.ключ]).length, 0);

    const слой = el('div', 'rm-veil'); слой.id = 'roomMap';
    слой.innerHTML = `<div class="rm-box" role="dialog" aria-label="Картата на стаята">
        <div class="rm-head"><p class="rm-h">🧭 Картата на стаята</p>
          <span class="rm-count">${разгледани} от ${общо} разгледани</span>
          <button class="rm-sos" type="button" aria-label="Затвори картата и отвори „Здраве и SOS“" style="min-width:44px;min-height:44px;padding:0 12px;border-radius:999px;border:1.5px solid #c8324f;background:#c8324f;color:#fff;font-weight:800;font-size:14px;cursor:pointer;">SOS</button>
          <button class="rm-x" type="button" aria-label="Затвори">✕</button></div>
        <input class="jr-word rm-find" type="search" placeholder="🔍 Търси в стаята…">
        <div class="rm-scroll">${групи.map(g => `
          <p class="rm-g">${esc(g.име)}</p>
          <div class="rm-list">${g.карти.map(k => `
            <button class="rm-item${k.ключ && видени[k.ключ] ? ' seen' : ''}" type="button" data-k="${esc(k.ключ || '')}">
              <span class="rm-e">${k.е}</span><span class="rm-n">${esc(k.име)}</span>
              <span class="rm-check">${k.ключ && видени[k.ключ] ? '✔' : ''}</span>
            </button>`).join('')}</div>`).join('')}
        </div></div>`;
    document.body.appendChild(слой);
    requestAnimationFrame(() => слой.classList.add('on'));
    // 📱 16.11: телефонното „Назад“ затваря картата, не стаята под нея (store.js, BL_НАЗАД). ПЪТ НАЗАД: махни двата израза с BL_НАЗАД.
    const махни = () => { слой.classList.remove('on'); setTimeout(() => слой.remove(), 220); if (window.BL_НАЗАД) BL_НАЗАД.затворен('картата на стаята'); };
    if (window.BL_НАЗАД) BL_НАЗАД.отвори('картата на стаята', махни);
    слой.querySelector('.rm-x').addEventListener('click', махни);
    // 23.12 (UX преглед bl-ekrani, P5): воалът покриваше SOS на стаята, а вътре имаше само ✕. SOS винаги подръка — като в игрите (games2 sosБутон).
    //   ПЪТ НАЗАД: махни този ред и бутона .rm-sos горе.
    слой.querySelector('.rm-sos').addEventListener('click', () => { махни(); if (window.MamaHelper) setTimeout(() => MamaHelper.open('Здраве и SOS'), 60); });
    слой.addEventListener('click', e => { if (e.target === слой) махни(); });
    document.addEventListener('keydown', function изх(e) { if (e.key === 'Escape') { махни(); document.removeEventListener('keydown', изх); } });

    // скокът: затваря картата, разгъва целта, скролва и я светва
    const всички = групи.flatMap(g => g.карти);
    слой.querySelectorAll('.rm-item').forEach((б, i) => б.addEventListener('click', () => {
      const цел = всички[i] && всички[i].ел;
      махни();
      if (!цел) return;
      цел.classList.remove('folded');
      setTimeout(() => {
        цел.scrollIntoView({ behavior: 'smooth', block: 'start' });
        цел.classList.remove('toc-flash'); void цел.offsetWidth; цел.classList.add('toc-flash');
      }, 240);
    }));

    // 🔍 търсенето: по име И по съдържание (както дълбокото на стаята)
    const търси = слой.querySelector('.rm-find');
    търси.addEventListener('input', () => {
      const q = търси.value.toLowerCase().trim();
      слой.querySelectorAll('.rm-item').forEach((б, i) => {
        const к = всички[i];
        const име = (к.име || '').toLowerCase();
        const дълбоко = q.length >= 3 ? (к.ел.textContent || '').toLowerCase() : име;
        б.style.display = !q || име.includes(q) || дълбоко.includes(q) ? '' : 'none';
      });
      // празните групи се скриват със скритите си деца
      слой.querySelectorAll('.rm-g').forEach(g => {
        const списък = g.nextElementSibling;
        g.style.display = списък && [...списък.children].some(x => x.style.display !== 'none') ? '' : 'none';
      });
      // 🔴 12.08 (обиколка на телефона, ИЗМЕРЕНО): написах дума, която я няма —
      //    0 видими карти, 0 видими групи и НИТО ЕДНА дума на екрана. Панелът
      //    се изпразваше до бяло. Мама не знае дали не е намерено, или картата
      //    е счупена — а тя е дошла тук точно за да „не пропусне нищо“.
      //    ПЪТ НАЗАД: махни блока `няма` и променливата `видими`.
      const видими = [...слой.querySelectorAll('.rm-item')].filter(x => x.style.display !== 'none').length;
      let няма = слой.querySelector('.rm-empty');
      if (!няма) {
        няма = el('p', 'rm-empty jr-privacy');
        няма.setAttribute('role', 'status');
        няма.style.padding = '14px 4px'; няма.style.textAlign = 'center';
        слой.querySelector('.rm-scroll').appendChild(няма);
      }
      няма.hidden = !!видими || !q;
      if (!видими && q) няма.textContent = '🔍 В тази стая няма нищо за „' + q + '“. Изтрий думата, за да се върне цялата карта — или потърси в друга стая.';
    });
    setTimeout(() => търси.focus({ preventScroll: true }), 260);
  }

  // ═══════════ бутоните при табовете ═══════════
  function монтирай(стая) {
    const табове = document.getElementById('roTabs');
    if (!табове || табове.querySelector('.rm-btn')) return;
    const б = el('button', 'ro-tab rm-btn', '🧭');
    б.type = 'button';
    б.setAttribute('aria-label', 'Картата на стаята — всичко вътре');
    б.title = 'Картата на стаята';
    б.addEventListener('click', () => отвориКарта(стая));
    // компасът застава ПЪРВИ — на тесен екран табовете се режат отдясно,
    // а картата е точно за да не се пропуска нищо. Тя не бива да се губи.
    табове.insertBefore(б, табове.firstChild);
    табове.hidden = false;                 // и при една секция картата присъства
  }

  // ═══════════ 🎈 балончето-индикатор под активния таб ═══════════
  // Барът беше „три студени копчета“. Сега едно мъничко балонче живее
  // под активния таб и ПРЕЛИТА до новия при всяка смяна.
  function балонче() {
    const табове = document.getElementById('roTabs');
    if (!табове) return;
    let б = табове.querySelector('.ro-tabfly');
    if (!б) { б = el('span', 'ro-tabfly', '🎈'); табове.appendChild(б); }
    const активен = табове.querySelector('.ro-tab.on');
    if (!активен) { б.style.opacity = '0'; return; }
    б.style.opacity = '1';
    const цел = активен.offsetLeft + активен.offsetWidth / 2 - 7;
    б.style.transform = 'translateX(' + цел + 'px)';
    // активният таб влиза в кадър, ако барът е превъртян
    активен.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }
  if (MamaHelper.showTab) {
    const оригТаб = MamaHelper.showTab;
    MamaHelper.showTab = function (t) {
      оригТаб.call(MamaHelper, t);
      if (!window.BL_TABS) requestAnimationFrame(балонче);
    };
  }
  document.addEventListener('click', e => {
    if (!window.BL_TABS && e.target.closest && e.target.closest('#roTabs .ro-tab')) requestAnimationFrame(балонче);
  });

  // 24.12 (v1057): старият компас и балончето живееха 20 ms (800 → 820), докато tabs.js ги презапише — местеха лентата.
  //   Истинският „Карта“ бутон е в tabs.js. Само без tabs.js се слага оттук. ПЪТ НАЗАД: git show 0bcc6a1:js/roommap.js.
  document.addEventListener('bl:staya', e => { if (!window.BL_TABS) { монтирай(e.detail.room); балонче(); } });

  window.BL_ROOMMAP = { отвориКарта, балонче };
})();
