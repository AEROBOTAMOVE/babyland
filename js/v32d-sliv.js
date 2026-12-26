// ═══════════════════════════════════════════════════════════════════════════
// 🗂️ 32 · гл. 5 „Съкращаване и махане“ — N карти за едно и също → ЕДНА карта с табове.
//   Сливачът МЕСТИ самите карти (<section>, с живите им слушатели и replaceWith) в табовете на нова
//   карта; файловете им не се пипат. Заглавията им се скриват (вижда се табът), данните и ключовете —
//   същите. Под 2 намерени карти — нищо не се слива. Търсачката на стаята (polish.js) продължава да
//   крие/показва вътрешните карти. BL_SLIV.покажи(карта) превключва таба, в който е картата —
//   ползват го pl-bebe.js (иди) и photos.js („💾 Направи копие“).
//   Съкращения: 3 „Денят“, 4 „Растеж“, 5 дрешките (ред-препратка), 6 „Готови ли сме“ под „Още ▾“,
//   7 „Седмичното меню“, 8 „Опитаното“, 10 термометърът в ориентира, 11 „Парите“, 12 „Списъци“,
//   13 „Моите данни“ (в Инструменти, до преместването в Профил — то е на ББ ЛЕНД).
//   ПЪТ НАЗАД: махни <script src="js/v32d-sliv.js"> от index.html — картите се връщат по местата си.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (window.BL_SLIV) return;
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const заглавиеНа = к => (((к.querySelector(':scope > .jr-title') || к.querySelector('.jr-title') || к).textContent) || '').replace(/\s+/g, ' ').slice(0, 70);
  const карта = (root, рег) => [...root.querySelectorAll('section.jr-card')].find(к => !к.classList.contains('v32d-sliv') && !к.closest('.v32d-sliv-pan, .v32d-sliv-oshte') && рег.test(заглавиеНа(к)));
  let брояч = 0;
  // всяка преместена карта сама отваря таба/„Още ▾“ си, щом някой я превърта (търсачката, BL_DO_KARTA, pl-bebe, …)
  const СКРОЛ = HTMLElement.prototype.scrollIntoView;
  function пази(к) { к.scrollIntoView = function () { try { покажи(this); } catch (e) {} return СКРОЛ.apply(this, arguments); }; }

  function слей(root, о) {
    if (root.querySelector('.v32d-sliv[data-sliv="' + о.ид + '"]')) return null;
    const табове = о.табове.map(т => ({ т, к: (!т.ако || т.ако()) ? карта(root, т.рег) : null })).filter(x => x.к);
    if (табове.length < 2) return null;
    const ид = 'v32dSl' + (++брояч);
    const нова = el('section', 'jr-card v32d-sliv'); нова.dataset.sliv = о.ид;
    нова.appendChild(el('h4', 'jr-title', о.заглавие + (о.под ? ' <span class="jr-sub">' + о.под + '</span>' : '')));
    const лента = el('div', 'v32d-sliv-tabs'); лента.setAttribute('role', 'tablist'); лента.setAttribute('aria-label', о.заглавие.replace(/<[^>]+>/g, ''));
    нова.appendChild(лента);
    табове[0].к.parentNode.insertBefore(нова, табове[0].к);
    табове.forEach((x, i) => {
      const б = el('button', 'v32d-sliv-tab', x.т.име); б.type = 'button'; б.id = ид + 't' + i;
      б.setAttribute('role', 'tab'); б.setAttribute('aria-controls', ид + 'p' + i);
      const пан = el('div', 'v32d-sliv-pan'); пан.id = ид + 'p' + i; пан.setAttribute('role', 'tabpanel'); пан.setAttribute('aria-labelledby', б.id);
      x.к.classList.remove('folded'); x.к.classList.add('v32d-sliv-vatr'); пази(x.к);
      пан.appendChild(x.к);
      нова.appendChild(пан);
      б.addEventListener('click', () => избери(нова, i));
      лента.appendChild(б);
    });
    if (о.още && о.още.length) {
      const ощеК = о.още.map(р => карта(root, р)).filter(Boolean);
      if (ощеК.length) {
        const д = el('details', 'v32d-sliv-oshte'); д.appendChild(el('summary', '', 'Още ▾ · ' + ощеК.map(к => заглавиеНа(к).replace(/^[^\p{L}]+/u, '').split(' ').slice(0, 3).join(' ')).join(' · ')));
        ощеК.forEach(к => { к.classList.remove('folded'); пази(к); д.appendChild(к); });
        нова.appendChild(д);
      }
    }
    избери(нова, 0);
    return нова;
  }
  function избери(нова, i) {
    нова.querySelectorAll(':scope > .v32d-sliv-tabs > .v32d-sliv-tab').forEach((б, j) => { б.setAttribute('aria-selected', String(i === j)); б.tabIndex = i === j ? 0 : -1; });
    нова.querySelectorAll(':scope > .v32d-sliv-pan').forEach((п, j) => { п.hidden = i !== j; });
  }
  // показва картата: превключва таба ѝ / отваря „Още ▾“
  function покажи(к) {
    if (!к) return false;
    // 24.12 (преглед): roomfx.js сгъва и слятата карта → скокът до вложена („Направи копие“, „Менюто днес“) спираше на затворена обвивка
    const об = к.closest('.v32d-sliv'); if (об && об !== к && об.classList.contains('folded')) { const ф = об.querySelector(':scope > .jr-title .fold-btn'); if (ф) ф.click(); else об.classList.remove('folded', 'v32x-bz'); }
    const пан = к.closest('.v32d-sliv-pan');
    if (пан) { const нова = пан.parentNode; const i = [...нова.querySelectorAll(':scope > .v32d-sliv-pan')].indexOf(пан); if (i >= 0) избери(нова, i); }
    const д = к.closest('.v32d-sliv-oshte'); if (д) д.open = true;
    const сг = к.closest('.v32d-sec-sgun'); if (сг) сг.open = true;
    return !!(пан || д || сг);
  }
  // 33 · 5.Съкр.13: „Резервно копие“, „Какво пази приложението“ и „Изтрий всичко“ живеят в Профил → „Данните ми“.
  //   Тук — един ред-препратка. Самите карти остават скрити под него: всеки скок до тях (търсачката, BL_DO_KARTA,
  //   „💾 Направи копие“ в photos.js) ги превърта → отваря Профил. ПЪТ НАЗАД: върни „слей(root, {…danni…})“ без условието.
  function вПрофил(root) {
    if (!(window.BL_DANNI && BL_DANNI.има && BL_DANNI.има())) return false;
    if (root.querySelector('.v32d-danni-link')) return true;
    const к = [/Резервно копие/, /Какво пази приложението/, /Изтрий всичко/].map(р => карта(root, р)).filter(Boolean);
    if (!к.length) return false;
    const р = el('section', 'jr-card v32d-sliv-link v32d-danni-link');
    const б = el('button', 'v32d-sliv-linkb', '💾 Копие и данните ми — в Профил ›'); б.type = 'button';
    б.addEventListener('click', () => BL_DANNI.отвори());
    р.appendChild(б);
    const скр = el('div', 'v32d-danni-skrito'); скр.hidden = true;   // до реда, не в него: търсачката хваща .jr-title и във вложените
    к[0].parentNode.insertBefore(р, к[0]); р.after(скр);
    let посл = 0;
    к.forEach(x => {
      x.classList.remove('folded'); скр.appendChild(x);
      x.scrollIntoView = function () {   // търсачката превърта по няколко пъти — Профил се отваря веднъж и само от отворената стая
        const ов = document.getElementById('roomOverlay');
        if (Date.now() - посл < 4000 || (ов && ов.hidden)) return;
        посл = Date.now(); BL_DANNI.отвори();
      };
    });
    return true;
  }
  // карта, която отива под „Още ▾“ на същото място (без табове)
  function подОще(root, рег, надпис) {
    const к = карта(root, рег); if (!к || к.closest('.v32d-sliv-oshte')) return;
    const д = el('details', 'v32d-sliv-oshte v32d-sliv-sam'); д.appendChild(el('summary', '', 'Още ▾ · ' + надпис));
    к.parentNode.insertBefore(д, к); к.classList.remove('folded'); пази(к); д.appendChild(к);
  }
  // карта, вградена като сгъваем ред в друга
  function вгради(root, рег, вРег, надпис) {
    const к = карта(root, рег), в = карта(root, вРег); if (!к || !в || к === в) return;
    const д = el('details', 'v32d-sliv-oshte v32d-sliv-vgr'); д.appendChild(el('summary', '', надпис));
    к.classList.remove('folded'); к.classList.add('v32d-sliv-vatr'); пази(к); д.appendChild(к); в.appendChild(д);
  }
  // ред-препратка вместо карта (картата живее в друга стая)
  function препратка(root, рег, текст, стая, целРег) {
    const к = карта(root, рег); if (!к) return;
    const р = el('section', 'jr-card v32d-sliv-link');
    const б = el('button', 'v32d-sliv-linkb', текст); б.type = 'button';
    б.addEventListener('click', () => {
      if (!window.MamaHelper) return;
      MamaHelper.open(стая);
      let н = 0; const търси = () => { const ц = document.getElementById('roRoom') && карта(document.getElementById('roRoom'), целРег) || [...document.querySelectorAll('#roRoom section.jr-card')].find(x => целРег.test(заглавиеНа(x))); if (!ц) { if (++н < 20) setTimeout(търси, 150); return; } покажи(ц); ц.classList.remove('folded'); ц.scrollIntoView({ block: 'start' }); ц.classList.add('v32d-flash'); setTimeout(() => ц.classList.remove('v32d-flash'), 1700); };
      setTimeout(търси, 300);
    });
    р.appendChild(б);
    к.replaceWith(р);
  }

  const месеци = () => { const б = load('bl_baby', {}) || {}; if (!б.birth) return null; const р = new Date(б.birth + 'T12:00'); return isNaN(р) ? null : (Date.now() - р) / (30.4375 * 864e5); };
  // Подредба: картите отиват най-горе в стаята (след търсачката/навигацията), в дадения ред
  function горе(root, регове) {
    const котва = root.querySelector(':scope > .sec-nav'); let след = котва || null;
    регове.forEach(р => { const к = карта(root, р) || [...root.querySelectorAll(':scope > section.v32d-sliv')].find(x => р.test(заглавиеНа(x))); if (!к) return; const ц = к.closest('.v32d-sliv-oshte.v32d-sliv-sam') || к; if (след) след.insertAdjacentElement('afterend', ц); else root.insertBefore(ц, root.firstChild); след = ц; ц.classList.add('v32d-gore'); });
  }
  // Подредба 3: кътчето „💎 Съкровища“ — сгънато в един ред с броя
  function сгъниКътче(root, ид, надпис) {
    const г = root.querySelector('#sec-' + ид); if (!г || г.closest('.v32d-sec-sgun')) return;
    const карти = []; for (let е = г.nextElementSibling; е && !е.classList.contains('sec-head'); е = е.nextElementSibling) карти.push(е);
    if (!карти.length) return;
    const д = el('details', 'v32d-sec-sgun'); д.appendChild(el('summary', 'sec-head', надпис + ' <span class="sec-n">' + карти.filter(к => getComputedStyle(к).display !== 'none').length + '</span> ▾'));
    г.parentNode.insertBefore(д, г); д.appendChild(г); г.hidden = true; карти.forEach(к => { if (к.matches && к.matches('section.jr-card')) пази(к); д.appendChild(к); });
    // чипът на кътчето горе скача до заглавието — сега първо отваря
    root.querySelectorAll('.sec-nav .sec-chip').forEach(ч => { if ((ч.textContent || '').includes(надпис.replace(/^\S+\s/, ''))) ч.addEventListener('click', () => { д.open = true; д.scrollIntoView({ block: 'start' }); }, true); });
  }
  const дниДанни = () => { const fl = load('bl_feedlog', []); const д = new Set(); (Array.isArray(fl) ? fl : []).forEach(t => { if (typeof t === 'number') { const x = new Date(t); д.add(x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate()); } }); return д.size; };
  // 24.12 (v1050 · част Б): опитаните храни и възрастта са на АКТИВНОТО дете (BL_DK, BL_BEBE) — иначе „Готови ли сме за захранване?“
  //   се свиваше за новото второ бебе заради храните на първото. ПЪТ НАЗАД: върни load('bl_tried', {}) и load('bl_baby', {}).
  const захранени = () => { const т = load(window.BL_DK ? BL_DK('bl_tried') : 'bl_tried', {}); const n = Array.isArray(т) ? т.length : (т && typeof т === 'object' ? Object.keys(т).length : 0); if (n) return true; const б = (window.BL_BEBE ? BL_BEBE() : load('bl_baby', {})) || {}; if (!б.birth) return false; return (Date.now() - new Date(б.birth + 'T12:00')) / (30.4375 * 864e5) > 8; };

  const ПЛАН = {
    'Моето бебе': root => {
      // 3 · „Денят“: Днес · Спрямо вчера · 7 дни (+ Типичният ден от 7 дни данни; дотогава картата чака скрита)
      const тип = дниДанни() >= 7;
      слей(root, { ид: 'den', заглавие: 'Денят 📊', под: 'храненията, сънят и пелените — днес, спрямо вчера, за седмицата', табове: [
        { име: '🕛 Днес', рег: /Денят на един кръг/ }, { име: 'Спрямо вчера', рег: /Спрямо вчера/ }, { име: '7 дни', рег: /Седмицата в картинка/ }, { име: 'Типичният ден', рег: /Типичният ви ден/, ако: () => тип }] });
      if (!тип) { const т = карта(root, /Типичният ви ден/); if (т) т.classList.add('v32d-sliv-chaka'); }
      // 4 · „Растеж“: теглото и ръст/главичка в табове; „Ръстът на стената“ под „Още ▾“
      слей(root, { ид: 'rastezh', заглавие: 'Растеж 📈', под: 'кривите на СЗО — тегло, ръст, главичка', табове: [
        { име: '⚖️ Тегло', рег: /Калкулатор на растежа/ }, { име: '📏 Ръст и главичка', рег: /Ръст и главичка/ }], още: [/Ръстът на стената/] });
      // 5 · дрешките живеят в Инструменти — тук ред-препратка
      препратка(root, /Какво му става сега/, '👕 Дрешките по ръст — в Инструменти\u00a0›', 'Инструменти', /Размер на дрешки/);
      // Подредба 3 · „Още едно съкровище?“ (близнак/второ дете) — само в Профил → Семейството (profile.js:919)
      { const к = карта(root, /Още едно съкровище/); if (к) к.classList.add('v32d-sliv-chaka'); }
      сгъниКътче(root, 'bt', '💎 Съкровища');
    },
    'Захранване': root => {
      // 6 · „Готови ли сме“ — щом има опитана храна или бебето е над 8 м.
      if (захранени()) подОще(root, /Готови ли сме за захранване/, 'Готови ли сме за захранване?');
      // 7 · „Седмичното меню“
      слей(root, { ид: 'menu', заглавие: 'Седмичното меню 📅', под: '7-те дни, идеи, рецепти, списък и цветовете', табове: [
        { име: '📅 Меню', рег: /Меню за седмицата/ }, { име: '🎲 Предложи', рег: /Какво за обяд/ }, { име: '🃏 Рецепти', рег: /Рецепти-карти/ }, { име: '🛒 Списък', рег: /Списък за пазар/ }, { име: '🌈 Цветовете', рег: /Дъгата на седмицата/ }] });
      // Подредба 4 · по месеца: 4–6 м. готовност и безопасност; 6–12 м. календар и алергени; 12+ м. менюто и капризите
      const м = месеци();
      if (м != null && м >= 4 && м < 6) горе(root, [/Готови ли сме за захранване/, /Напъване или задавяне/, /Календар на храните/, /Алергените/]);
      else if (м != null && м >= 6 && м < 12) горе(root, [/Календар на храните/, /Алергените/, /Седмичното меню/]);
      else if (м != null && м >= 12) горе(root, [/Седмичното меню/, /Не иска да яде/, /Хранене навън/]);
      // 8 · „Опитаното“
      слей(root, { ид: 'opitano', заглавие: 'Опитаното 😋', под: 'как прие всяка храна — харесвания, гримаси, бележки', табове: [
        { име: '📓 Дневник', рег: /Дневник на опитаното/ }, { име: '😋 Какво обича', рег: /Какво обича/ }, { име: '😝 Гримасите', рег: /Първата реакция/ }, { име: '📝 Бележки', рег: /Хранителни бележки/ }] });
    },
    'Здраве и SOS': root => {
      // 10 · „Термометърът“ → сгъваем ред в ориентира
      вгради(root, /Термометърът/, /Температурен ориентир/, '🌡️ Как се мери правилно ▾');
    },
    'Дневник на мама': root => {
      // гл.6 Съкр.2 · „Твоите картини“: 4 изгледа в една карта (Същият ден и Медальончета са в Съкровищницата — journal.js RULES)
      слей(root, { ид: 'kartini', заглавие: 'Картините ми 🌌', под: 'твоите минутки — като небе, месец, година и думи', табове: [
        { име: '🌌 Съзвездие', рег: /Съзвездието ти/ }, { име: '📊 Месецът', рег: /Месецът ти в числа/ }, { име: '📅 Годината', рег: /Годината ти в един екран/ }, { име: '☁️ Думите', рег: /Годината ти в думи/ }] });
    },
    'Инструменти': root => {
      // 11 · „Парите за бебето“
      слей(root, { ид: 'pari', заглавие: 'Парите за бебето 💰', под: 'месецът, целта и историята', табове: [
        { име: 'Месец', рег: /Бебешки бюджет/ }, { име: '🐷 Цел', рег: /Касичка-цел/ }, { име: '📊 История', рег: /Разходите по месеци/ }] });
      // 12 · „Списъци“
      // Подредба 5 · „Първи месец вкъщи“ отива последен след 3 м.; „Обезопасяване“ е първа от 5 м. до 3 г.
      const м = месеци();
      const пм = { име: '🏠 Първи месец', рег: /Първи месец вкъщи/ };
      слей(root, { ид: 'spisaci', заглавие: 'Списъци ✍️', под: 'твоите и готовите', табове: [
        { име: 'Моите', рег: /Моите списъци/ }, { име: '👜 Чанта', рег: /Чанта за разходка/ }].concat(м != null && м > 3 ? [] : [пм], [{ име: '🎁 Подаръци', рег: /Списък за подаръци/ }, { име: '📝 Бележник', рег: /Домашен бележник/ }], м != null && м > 3 ? [пм] : []) });
      if (м != null && м >= 5 && м < 36) горе(root, [/Обезопасяване/]);
      // 13 · „Моите данни“ — 33: на едно място в Профил, тук един ред. Без профил (гост) — старата карта с табове.
      if (!вПрофил(root)) слей(root, { ид: 'danni', заглавие: 'Моите данни 💾', под: 'копие, какво се пази, изтриване', табове: [
        { име: '💾 Копие', рег: /Резервно копие/ }, { име: '🔎 Какво се пази', рег: /Какво пази приложението/ }, { име: '🗑️ Изтрий', рег: /Изтрий всичко/ }] });
    },
  };

  // след рисуването на стаята (и след кътчетата на polish.js) — затова setTimeout, по веднъж на корен
  const чакат = new Map();
  document.addEventListener('bl:staya-red', () => { [...чакат.values()].forEach(f => f()); });
  document.addEventListener('bl:staya-krai', e => { try { if (ПЛАН[e.detail.room]) брой(e.detail.kutia); } catch (er) {} });   // брои видимите → чете стил, затова след всички писания
  Object.keys(ПЛАН).forEach(стая => {
    const база = window.ROOM_FEATURES && window.ROOM_FEATURES[стая];
    if (!база) return;
    window.ROOM_FEATURES[стая] = root => {
      база(root);
      // 24.12 (v1057): при отваряне — веднага, преди първия кадър (helper.js праща 'bl:staya-red'); прерисуване отвътре — с таймера, както досега
      let готово = false;
      const слива = () => { if (готово) return false; готово = true; чакат.delete(root); try { if (root.isConnected) { ПЛАН[стая](root); return true; } } catch (e) {} return false; };
      чакат.set(root, слива);
      setTimeout(() => { if (слива()) { try { брой(root); } catch (e) {} } }, 0);
    };
  });
  // броят до заглавието на кътчето (polish.js .sec-n) — след сливането картите са по-малко
  function брой(root) {
    // ⚡ 26.12 (v1066): първо се чете за всички заглавия, после се пише — смесено всяко заглавие караше страницата да се смята наново.
    const за = [];
    root.querySelectorAll(':scope > .sec-head, :scope > details > .sec-head').forEach(г => {
      const н = г.querySelector('.sec-n'); if (!н) return;
      if (г.hidden) return;   // скритото заглавие в сгънатото кътче — броят е в summary
      let к = 0; for (let е = г.nextElementSibling; е && !(е.classList.contains('sec-head') && !е.hidden); е = е.nextElementSibling) if (!е.hidden) if (е.matches('section.jr-card, details.v32d-sliv-sam') && getComputedStyle(е).display !== 'none') к++;
      за.push([г, н, к]);
    });
    за.forEach(([г, н, к]) => {
      if (н.textContent !== String(к)) н.textContent = к;
      // 26.12: при дете над 12 м. картите на „Днес на масата“ се местят най-горе и заглавието оставаше само, с брой 0 → скрива се
      //   с плочката си, докато пак има карта. ПЪТ НАЗАД: махни трите реда и правило 12 в pl-start.css.
      г.classList.toggle('bl-kat-prazno', !к);
      const име = [...г.childNodes].filter(x => x !== н).map(x => x.textContent).join('').replace(/^[^\p{L}]+/u, '').trim();
      root.querySelectorAll('.sec-nav .sec-chip').forEach(ч => { if ((ч.getAttribute('aria-label') || ч.textContent).replace(/^[^\p{L}]+/u, '').trim() === име) ч.classList.toggle('bl-kat-prazno', !к); });
    });
  }
  window.BL_SLIV = { покажи, слей, ПЛАН, брой };
})();
