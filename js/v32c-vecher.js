// ═══════════════════════════════════════════════════════════
// 🌙 32 · ВЕЧЕРТА И ИГРИТЕ БЕЗ НИЩО (план 32, глава 3 · bl-ekrani, 22.12)
//
//  Ново 1 + А3  „Вечерният ритуал“ — карта с плюшени стъпки; на цял екран стъпка по стъпка,
//               екранът угасва с всяка ✔ (само opacity), накрая — звездичка и „нашата песен“
//  Ново 2       „🖨️ Печатай ритуала“ — лента за хладилника (BL_EXPR.printOverlay)
//  Ново 3       „Гатанки“ 30 м.–6 г. — народните от KB zn6-gatanki, подсказки по метода
//               „звук → къде го виждаме → първата буква“, „Твой ред“ с гласа на детето
//  Ново 4       „Път и чакане“ — игри без нищо (KB ig-chakane) + „🚗 Режим път“ на цял екран
//  Ново 5       „Вали — дай план“ — 60 минути по енергия (KB ig-dyzhd): раздвижване → строене → тихо
//  Ново 8       „Тихи игри преди сън“ (KB zn4b-tihi-igri-vecher)
//  Подредба 7   18:30–21:30 под банера излиза лентата „🌙 Вечерта“
//
//  Ключове: bl_ritual (стъпките на ритуала). Всичко друго пише в съществуващи ключове:
//  гласът — bl_lull_rec през записвачката на games2.js; „Оцеляхме“ — дневника на игрите (BL_PLAY_LOG).
//  Прозорците на цял екран: SOS, „Назад“ (BL_НАЗАД), тъмна и нощна тема, намалено движение.
//  Зарежда се СЛЕД games2.js и pl-igri.js. ПЪТ НАЗАД: махни <script> реда и css/v32c-vecher.css.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const СТАЯ = 'Развитие и игри';
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const fx = () => window.BL_FX || { buzz() {}, cheer() {}, confetti() {} };
  const card = (т, под) => { const c = el('section', 'jr-card v32v'); c.appendChild(el('h4', 'jr-title', т + (под ? ' <span class="jr-sub">' + под + '</span>' : ''))); return c; };
  const тихо = () => document.documentElement.getAttribute('data-motion') === 'reduce' ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function бебе() {
    const б = load('bl_baby', {});
    const а = б && б.birth && window.BL_AGE ? window.BL_AGE(б.birth) : null;
    return { име: (б && б.name) || '', м: а && а.devMonths != null ? Math.floor(а.devMonths) : null };   // devMonths е дробно
  }
  const вПрозорец = (м, от, до) => м == null || (м >= от && м <= до);

  // ═══════════ слой на цял екран: SOS, „Назад“, меко влизане ═══════════
  function слой(клас, име) {
    const ов = el('div', 'v32v-ov ' + клас);
    ов.setAttribute('role', 'dialog'); ов.setAttribute('aria-modal', 'true');
    const лента = el('div', 'v32v-bar');
    const х = el('button', 'v32v-x', '✕'); х.type = 'button'; х.setAttribute('aria-label', 'Затвори');
    const сос = el('button', 'v32v-sos', 'SOS'); сос.type = 'button'; сос.setAttribute('aria-label', 'Затвори и отвори „Здраве и SOS“');
    лента.appendChild(х); лента.appendChild(сос); ов.appendChild(лента);
    let отворен = true;
    function затвори() {
      if (!отворен) return; отворен = false;
      if (ов._спри && !(ов._оставиЗвука && ов._оставиЗвука())) try { ов._спри(); } catch (e) {}
      if (window.BL_НАЗАД) BL_НАЗАД.затворен(име);
      if (тихо()) { ов.remove(); return; }
      ов.classList.add('v32v-vliza'); setTimeout(() => ов.remove(), 200);
    }
    х.addEventListener('click', затвори);
    сос.addEventListener('click', () => { затвори(); if (window.MamaHelper) setTimeout(() => MamaHelper.open('Здраве и SOS'), 60); });
    ов._затвори = затвори;
    if (!тихо()) ов.classList.add('v32v-vliza');
    document.body.appendChild(ов);
    if (!тихо()) requestAnimationFrame(() => requestAnimationFrame(() => ов.classList.remove('v32v-vliza')));
    if (window.BL_НАЗАД) BL_НАЗАД.отвори(име, () => { отворен = false; if (ов._спри && !(ов._оставиЗвука && ов._оставиЗвука())) try { ов._спри(); } catch (e) {} ов.remove(); });
    setTimeout(() => х.focus(), 50);
    return ов;
  }

  // ═══════════ 🌙 НОВО 1 · ВЕЧЕРНИЯТ РИТУАЛ ═══════════
  // KB x1-voyna-za-lyagane (18–60 м.): „карта с картинки на четирите стъпки — детето я сочи и това е краят“;
  // zn4b-tihi-igri-vecher: тиха рутина, последната чаша вода — „Лека нощ, чашке“.
  const СТЪПКИ = {
    баня: ['🛁', 'Баня'], пижама: ['👕', 'Пижама'], зъбки: ['🪥', 'Зъбки'], вода: ['💧', 'Чашка вода'],
    книжка: ['📖', 'Книжка'], песен: ['🎵', 'Песничка'], тихо: ['🧸', 'Тиха игра'], гушка: ['🤗', 'Гушка'], лампа: ['🌙', 'Лампата угасва']
  };
  const ПО_ПОДРАЗБИРАНЕ = ['баня', 'пижама', 'зъбки', 'книжка', 'песен', 'лампа'];
  const ритуал = () => { const р = load('bl_ritual', {}); const с = Array.isArray(р.s) ? р.s.filter(к => СТЪПКИ[к]) : []; return с.length >= 3 ? с : ПО_ПОДРАЗБИРАНЕ.slice(); };

  // 32 · 3.Ново1 + 3.А3 МЕЧЕТО (bl-ekrani, 24.12): до всяка стъпка на цял екран седи плюшеното мече (ico-d 0/3 — същото
  //   като 🧸 навсякъде в стаите) и „прави същото“ — до ваната, до пижамата, до книжката. С всяко ✔ то се накланя малко
  //   повече и слиза (--d = стъпка/общо), а при натискането веднъж се протяга-прозява (.v32v-zev, 1,3 s, само при ✔ — нищо
  //   не тръгва само). „Спокоен екран“ / reduced motion: без протягане и без преход — само наклонът като неподвижен кадър.
  //   Прозяващ се кадър като рисунка НЯМА (в листовете и в нета със свободен лиценз не намерихме в този плюшен вид).
  //   Стъпката и звездата също стават плюшени (BL_PL_PLYUSH.К — същите клетки като в стаите); емоджито остава в текста.
  //   ПЪТ НАЗАД: scratchpad v32_backup/impl/v32c-vecher.js.mece.bak (или махни плюш()/мечето и върни двата <span class="v32v-big">).
  const ПЛ_ТОН = { p: '#fde6ef', s: '#dfeafb', m: '#dff2e7', l: '#ece4f8', b: '#fff0d4', c: '#fde5d8' };
  function плюш(е, кл) {
    const П = window.BL_PL_PLYUSH;
    const р = П && П.К && (П.К[е] || П.К[е.replace(/\uFE0F/g, '')] || П.К[е + '\uFE0F']);
    if (!р || !П.ЛИСТ || !П.ЛИСТ[р[0]]) return '<span class="' + кл + '" aria-hidden="true">' + е + '</span>';
    const [л, ред, кол, т] = р, две = П.ДВЕРЕДНИ && П.ДВЕРЕДНИ[л];
    return '<span class="' + кл + ' pl-pl v32v-pl" aria-hidden="true" style="background-image:url(img/art/' + П.ЛИСТ[л] + '.webp);' +
      'background-position:' + (кол * 100 / 3).toFixed(3) + '% ' + (две ? ред * 100 : ред * 100 / 3).toFixed(3) + '%;' +
      'background-size:' + (две ? '400% 200%' : '400% 400%') + ';--pl-plt:' + (ПЛ_ТОН[т] || ПЛ_ТОН.p) + '">' + е + '</span>';
  }

  function картаРитуал() {
    const б = бебе();
    const c = card('Вечерният ритуал 🌙', 'карта с картинки за ' + (б.име ? esc(б.име) : 'детето') + ' · то натиска ✔');
    c.appendChild(el('p', 'cs-note', 'Една и съща подредба всяка вечер. Детето сочи картата — и последната стъпка е краят, а не твоята дума.'));
    const ред = el('div', 'v32v-steps');
    const избор = el('div', 'jr-quick v32v-pick');
    function рисувай() {
      const с = ритуал();
      ред.innerHTML = с.map((к, i) => '<span class="v32v-st"><span class="v32v-ste">' + СТЪПКИ[к][0] + '</span><small>' + (i + 1) + ' · ' + esc(СТЪПКИ[к][1]) + '</small></span>').join('');
      избор.innerHTML = '';
      Object.keys(СТЪПКИ).forEach(к => {
        const вкл = с.includes(к);
        const ч = el('button', 'jr-chip' + (вкл ? ' on' : ''), СТЪПКИ[к][0] + ' ' + esc(СТЪПКИ[к][1])); ч.type = 'button';
        ч.setAttribute('aria-pressed', вкл ? 'true' : 'false');
        ч.addEventListener('click', () => {
          let н = ритуал();
          if (н.includes(к)) { if (н.length <= 3) { fx().cheer('Поне 3 стъпки — иначе не е ритуал. 💜'); return; } н = н.filter(x => x !== к); }
          else { if (н.length >= 6) { fx().cheer('До 6 стъпки — повече се забравят. 💜'); return; } н.push(к); }
          н = Object.keys(СТЪПКИ).filter(x => н.includes(x));       // редът е винаги този на вечерта
          if (save('bl_ritual', { s: н })) { рисувай(); fx().buzz(6); }
        });
        избор.appendChild(ч);
      });
    }
    const пусни = el('button', 'jr-btn v32v-go', '▶ Ритуалът'); пусни.type = 'button';
    пусни.addEventListener('click', () => ритуалНаЦялЕкран());
    const печат = el('button', 'jr-chip', '🖨️ Печатай ритуала'); печат.type = 'button';
    печат.addEventListener('click', печатайРитуала);
    const нагласи = el('details', 'v32v-edit');
    нагласи.appendChild(el('summary', '', '✏️ Подреди стъпките'));
    нагласи.appendChild(избор);
    рисувай();
    c.appendChild(ред); c.appendChild(пусни); c.appendChild(печат); c.appendChild(нагласи);
    return c;
  }

  // ── А3 · ритуалът угасва заедно с детето (само opacity на тъмния слой; намалено движение — само затъмняване) ──
  function ритуалНаЦялЕкран() {
    const с = ритуал(), б = бебе();
    const ов = слой('v32v-rit', 'ритуал');
    const нощ = el('div', 'v32v-nosht'); ов.insertBefore(нощ, ов.firstChild);
    const сцена = el('div', 'v32v-scena'); ов.appendChild(сцена);
    let i = 0, аудио = null;
    // 32 · 3.Ново1 + 3.А3 мечето (bl-ekrani, 24.12) — виж плюш() горе
    const мечеHTML = плюш('🧸', 'v32v-mece');
    let мече = null, зев = false;
    function сложиМечето(къде) {
      if (!къде) return;
      if (!мече) { const т = document.createElement('div'); т.innerHTML = мечеHTML; мече = т.firstChild; мече.style.setProperty('--d', '0'); }
      къде.insertBefore(мече, къде.firstChild);
      void мече.offsetWidth;   // наклонът тръгва от предишната стойност, не отначало
      мече.style.setProperty('--d', Math.min(1, i / с.length).toFixed(3));
      мече.classList.remove('v32v-zev');
      if (зев && !тихо()) { void мече.offsetWidth; мече.classList.add('v32v-zev'); }
      зев = false;
    }
    ов._оставиЗвука = () => !!(аудио && window.BL_SVIRI && BL_SVIRI.вън && BL_SVIRI.вън());   // 23.12 (ББ ЛЕНД): песента за сън продължава след затварянето; лентата „🌙 Свири“ я показва
    ов._спри = () => { if (аудио) { const ау = аудио; аудио = null; if (window.BL_SVIRI) BL_SVIRI.спри(ау); else try { ау.pause(); ау.currentTime = 0; } catch (e) {} } };
    function покажи() {
      // 32 · ПР37 rit-nosht (bl-ekrani, 23.12): равното затъмняване минаваше през средно сиво, където нито тъмният, нито кремавият текст
      //   стига 4,5:1 („Стъпка 5 от 6“ — 3,9:1 по пиксели). Сега до половината е светло (≤ .30), от половината — веднага тъмно (.65 → .85);
      //   пак само opacity, при „Спокоен екран“ — без преход. ПЪТ НАЗАД: върни „нощ.style.opacity = Math.min(.85, i / с.length * .85).toFixed(2);“.
      { const д = i / с.length; нощ.style.opacity = (д < .5 ? д * .6 : Math.min(.85, .65 + (д - .5) * .4)).toFixed(2); }
      ов.classList.toggle('v32v-tamno', i / с.length >= .5);
      if (i >= с.length) { край(); return; }
      const к = с[i];
      // 32 · ПР38б 8.13 ритуал (bl-ekrani, 23.12): „Стъпка N от M“ беше aria-live, но се раждаше наново с innerHTML на всяка
      //   стъпка — регионът идваше ЗАЕДНО с текста и четецът го пропускаше (pr38b_js_rit_steps.js, ПРЕДИ: 3 от 3 „вмъкнат“).
      //   Сега редът е само видим текст, а думите (със стъпката) отиват в BL_FX.say — жив регион в горния aria-modal, сложен
      //   преди текста; едно обявяване на стъпка. Без say — старото aria-live. ПЪТ НАЗАД: върни aria-live="polite" в <p> и махни
      //   реда с BL_FX.say долу (scratchpad v32_backup/impl/v32c-vecher.js.pr38b.bak).
      сцена.innerHTML = '<p class="v32v-br">Стъпка ' + (i + 1) + ' от ' + с.length + '</p>' +
        '<div class="v32v-duo">' + плюш(СТЪПКИ[к][0], 'v32v-big') + '</div>' +   // 32 · 3.Ново1 мечето
        '<h2 class="v32v-t">' + esc(СТЪПКИ[к][1]) + '</h2>' +
        '<div class="v32v-dots">' + с.map((x, j) => '<i class="' + (j < i ? 'on' : j === i ? 'tuk' : '') + '"></i>').join('') + '</div>' +
        '<button type="button" class="v32v-ok">✔ Готово</button>';
      if (window.BL_FX && BL_FX.say) BL_FX.say('Стъпка ' + (i + 1) + ' от ' + с.length + ': ' + СТЪПКИ[к][1]);   // 32 · ПР38б 8.13
      else сцена.querySelector('.v32v-br').setAttribute('aria-live', 'polite');
      if (к !== 'тихо') сложиМечето(сцена.querySelector('.v32v-duo'));   // 32 · 3.Ново1: на „Тиха игра“ рисунката И Е мечето
      const ok = сцена.querySelector('.v32v-ok');
      ok.addEventListener('click', () => { i++; зев = true; fx().buzz(8); покажи(); });
      setTimeout(() => ok.focus(), 30);
    }
    function край() {
      const записи = load('bl_lull_rec', {});
      const люб = String(load('bl_lullaby_fav', '')).replace(/\s*🎤\s*$/u, '');   // games2 чисти старите „ 🎤“ чак при отваряне на стаята
      const имеП = записи[люб] ? люб : Object.keys(записи).find(к => !/^👵|^🧩/.test(к));
      сцена.innerHTML = '<div class="v32v-duo">' + плюш('⭐', 'v32v-big v32v-zvezda') + '</div>' +   // 32 · 3.Ново1 мечето
        '<h2 class="v32v-t">Лека нощ' + (б.име ? ', ' + esc(б.име) : '') + '</h2>' +
        (имеП ? '<button type="button" class="v32v-ok v32v-pesen">▶ Нашата песен</button>' : '<p class="v32v-br">Тихо. Лампата угасва.</p>');
      сложиМечето(сцена.querySelector('.v32v-duo'));   // 32 · 3.А3: --d = 1, мечето е заспало до звездата
      const п = сцена.querySelector('.v32v-pesen');
      {   // преглед 23.12: песента още свири (ритуалът е отворен пак) → бутонът я поема: ⏹, лентата се крие
        const жив = п && window.BL_SVIRI && BL_SVIRI.сън ? BL_SVIRI.сън('ритуал') : null;
        if (жив) { аудио = жив.a; п.textContent = '⏹ Спри песента'; BL_SVIRI.котва(жив.a, п, () => { if (аудио === жив.a) { аудио = null; п.textContent = '▶ Нашата песен'; } }); }
      }
      if (п) п.addEventListener('click', () => {
        if (аудио) { ов._спри(); п.textContent = '▶ Нашата песен'; return; }
        аудио = new Audio(записи[имеП]); аудио.loop = true;
        const край20 = Date.now() + 20 * 60000;
        {   // 23.12 звук строго: тихо начало, за сън в кръг до 20 мин. (продължава при заключен екран), контроли на заключения екран
          const ау = аудио, св = window.BL_SVIRI, свърши = () => { if (аудио === ау) { ов._спри(); п.textContent = '▶ Нашата песен'; } };
          if (св) { св.пусни(ау, { заСън: true, ключ: 'ритуал', котва: п, име: 'Нашата песен', медия: { title: 'Нашата песен', artist: 'Помощникът на мама', album: 'Вечерният ритуал' }, наСпиране: свърши }).catch(свърши); св.до(ау, край20, свърши); }
          else ау.play().catch(() => {});
        }
        п.textContent = '⏹ Спри песента';              // като 3.Н7: до 20 мин., последната минута утихва
        if (window.BL_SVIRI) return;                    // таймерът и утихването ги държи BL_SVIRI.до (по-горе); долното е резервен път
        const т = setInterval(() => {
          if (!аудио) { clearInterval(т); return; }
          const о = край20 - Date.now();
          if (о <= 0) { ов._спри(); п.textContent = '▶ Нашата песен'; clearInterval(т); return; }   // преглед 23.12: надписът се връща и тук
          if (о < 60000) { if (window.BL_SVIRI) BL_SVIRI.сила(аудио, о / 60000); else try { аудио.volume = Math.max(0, о / 60000); } catch (e) {} }
        }, 1000);
      });
    }
    покажи();
  }

  // ── Ново 2 · ритуалът за хладилника ──
  function печатайРитуала() {
    const с = ритуал(), б = бебе();
    const html = '<ol class="v32v-print">' + с.map(к => '<li><span class="v32v-pbox"></span><span class="v32v-pe">' + СТЪПКИ[к][0] + '</span> ' + esc(СТЪПКИ[к][1]) + '</li>').join('') + '</ol>' +
      '<p class="pr-note">Една и съща подредба всяка вечер — и при баба, и при детегледачката.</p>';
    if (window.BL_EXPR && BL_EXPR.printOverlay) BL_EXPR.printOverlay('Вечерният ритуал' + (б.име ? ' на ' + esc(б.име) : ''), html);
    else fx().cheer('Печатът не е зареден — пробвай след малко.');
  }
  window.BL_VECHER = { печатайРитуала, платноКаза };   // печатайРитуала — и за „Печатаемата кутия“ (printbox.js) · платноКаза — 3.Ново 10 (картичката)

  // ═══════════ 🌙 НОВО 8 · ТИХИ ИГРИ ПРЕДИ СЪН (12–72 м.) ═══════════
  // KB zn4b-tihi-igri-vecher: тиха рутина; оживената игра преди сън възбужда.
  // 32 · UX2г S4 (bl-ekrani, 23.12): колона „от–до“ в месеци, както ПЪТ. Първите четири са от KB zn4b-tihi-igri-vecher (12–72 м.).
  //   „буква … то познава“ — чак от 48 м.: KB rz-cvetove-broene „Буквите не са задача на тази възраст“ (под 3 г.);
  //   преди това е само рисунка с пръст, без познаване. „Три хубави неща“ — от 36 м.: KB zn8b-2-3-godini
  //   „Към 3 години идват разговорът с поне две реплики“. При 24 м. остават 5 реда.
  //   ПЪТ НАЗАД: scratchpad/v32_backup/impl/v32c-vecher.js.ux.bak (върни масива без числата и map без филтъра).
  const ТИХИ = [
    [12, 72, '🤲', 'Масаж на ръчичките', 'След банята — бавно, пръстче по пръстче, с име на всяко.'],
    [12, 72, '🔦', 'Светлинката заспива', 'Фенерче на тавана: светлинката бавно обикаля и „заспива“ в ъгъла.'],
    [12, 72, '🎈', 'Дишаме като балон', 'Ръка на коремчето: вдишваме — балонът се надува, издишваме — спада.'],
    [12, 72, '🧺', 'Кутията със спокойни неща', 'Кутия с меки неща — детето избира едно и го гушка до сън.'],
    [12, 47, '✉️', 'Пиша ти писмо', 'С пръст по гърба му бавно рисуваш кръгче, после сърце — като погалване.'],
    [48, 72, '✉️', 'Пиша ти писмо', 'С пръст по гърба му „пишеш“ кръгче, сърце, буква — то познава.'],
    [36, 72, '⭐', 'Три хубави неща', 'Всеки казва три хубави неща от деня. Ти започваш.'],
    // 32 · 3.Ново8 (bl-ekrani, 24.12): „Сенки на стената“ — KB z2-kukolen-teatar (12–72 м.): „фенерче, ръка и бяла стена стигат
    //   за зайче, куче и птица … покажи една фигура, после остави детето да измисли следващата“; тъмното с игра престава да е страшно.
    //   „Мечето на корема“ — KB zn4b-tihi-igri-vecher „дишане като балон с ръка на коремчето“, с мечето вместо ръката (от 24 м.:
    //   детето лежи само и гледа мечето). Рисунките в листа: ТИХИ_ФИГ долу. ПЪТ НАЗАД: махни двата реда и ТИХИ_ФИГ.
    [12, 47, '🐰', 'Сенки на стената', 'Светни с фенерче към стената и направи с ръка зайче. После птичка лети бавно към ъгъла. Накрая сенките заспиват.'],
    [24, 47, '🧸', 'Мечето на корема', 'Детето лежи по гръб с мечето на коремчето. Вдишва — мечето се качва, издишва — слиза. Бавно, пет пъти.']
  ];
  // рисунките на трите стъпки в листа на играта (pl-igri избира по думите и не познава зайче/птичка): [лист, ред, колона]
  const ТИХИ_ФИГ = {
    'Сенки на стената': [['ico-g', 2, 2], ['ico-q', 3, 2], ['ico-a', 1, 1]],   // 🐰 зайче · 🐦 птичка · 🌙 сенките заспиват
    'Мечето на корема': [['ico-d', 0, 3], ['ico-c', 1, 3], ['ico-a', 1, 1]]    // 🧸 мечето · 🎈 качва се (балонът) · 🌙
  };
  function картаТихи() {
    const c = card('Тихи игри преди сън 🌙', 'десет минути, без да се разбуждаме');
    c.appendChild(el('p', 'cs-note', 'Вечерта не е време за нова игра, а за спокоен ред. Оживената игра преди сън разбужда — тихата приспива.'));
    const сп = el('ul', 'v32v-list');
    const м = бебе().м;   // 32 · UX2г S4 (bl-ekrani, 23.12): само редовете за възрастта (вПрозорец). ПЪТ НАЗАД: ТИХИ.map(([, , е, т, к]) без filter.
    сп.innerHTML = ТИХИ.filter(([от, до]) => вПрозорец(м, от, до)).map(([от, до, е, т, к], i) => '<li><span class="v32v-le">' + е + '</span><span><b>' + esc(т) + '</b><small>' + esc(к) + '</small></span>' +
      (window.BL_PL_IGRI && BL_PL_IGRI.отвориЛист ? '<button type="button" class="v32v-tiho-go" data-i="' + ТИХИ.indexOf(ТИХИ.filter(([а, б]) => вПрозорец(м, а, б))[i]) + '" aria-label="' + esc(т) + ': 10 минути с таймер">▶ 10 мин</button>' : '') + '</li>').join('');
    // 32 · 3.Ново8 (bl-ekrani, 23.12): всяка тиха игра отваря листа на играта с таймер 10 мин (минути() в pl-igri.js чете „10 мин“).
    //   Листът не свири; „Направихме я“ я пише в дневника на игрите. ПЪТ НАЗАД: махни бутона в map и този слушател.
    сп.addEventListener('click', e => {
      const б = e.target.closest('.v32v-tiho-go'); if (!б || !window.BL_PL_IGRI) return;
      const р = ТИХИ[+б.dataset.i]; if (!р) return;
      BL_PL_IGRI.отвориЛист({ t: р[3], x: р[4] + ' Играйте 10 мин, без бързане — после лека нощ.', need: /фенерч/i.test(р[4]) ? 'фенерче' : /кутия|мечет/i.test(р[4]) ? '' : 'нищо', a0: р[0], a1: р[1] }, б);   // 32 · УЛТРА-53 OBH-6: не „Нищо не ви трябва“ над фенерчето/мечето
      const п = document.querySelector('.pl-ig-sheet .pl-ig-hero-t p'); if (п) п.innerHTML = 'Тиха игра преди сън <i aria-hidden="true">🌙</i>';
      const фиг = ТИХИ_ФИГ[р[3]];   // 32 · 3.Ново8 (24.12)
      if (фиг) document.querySelectorAll('.pl-ig-sheet .pl-ig-steps .pl-ig-sfig > .pl-ig-i').forEach((е, j) => { const ф = фиг[j]; if (ф) { е.style.backgroundImage = 'url(img/art/' + ф[0] + '.webp)'; е.style.backgroundPosition = (ф[2] * 100 / 3) + '% ' + (ф[1] * 100 / 3) + '%'; } });
    });
    c.appendChild(сп);
    return c;
  }

  // ═══════════ 🧩 НОВО 3 · ГАТАНКИ (30 м.–6 г.) ═══════════
  // Народните са от KB zn6-gatanki (сборниците). Простите — „с един признак“, както съветва същата карта.
  // Подсказките: звук → къде го виждаме → първата буква („подсказвай, не издавай“).
  const ГАТАНКИ = [
    ['Казва „мяу“ и пие мляко.', 'котето', ['„Мяу-мяу!“', 'Мърка на дивана', 'Започва с „К“'], ''],
    ['Казва „бау“ и пази къщата.', 'кучето', ['„Бау-бау!“', 'В двора, до къщичката си', 'Започва с „К“'], ''],
    ['Жълто е, топло е и свети денем на небето.', 'слънцето', ['Няма звук — само топли', 'Горе, на небето', 'Започва със „С“'], '☀️'],
    ['Бяло е, студено е и пада зиме от небето.', 'снегът', ['Скърца под краката: „скръц-скръц“', 'Навън, през зимата', 'Започва със „С“'], '❄️'],
    ['Шарена тояга през полето бяга.', 'змията', ['„Ссссс“', 'В тревата, между камъните', 'Започва със „З“'], ''],
    ['Четири крака има и пак не може да ходи.', 'столът', ['Скръц, когато го местиш', 'До масата', 'Започва със „С“'], '🪑'],
    ['Малко момченце със сиво палтенце.', 'врабчето', ['„Чик-чирик!“', 'По клоните и на двора', 'Започва с „В“'], '🐦'],
    ['Лети, а крила няма.', 'времето', ['„Тик-так“', 'На часовника', 'Започва с „В“'], '⏰']
  ];
  function картаГатанки() {
    const б = бебе();
    const c = card('Гатанки 🧩', 'подсказвай, не издавай');
    const кутия = el('div', 'v32v-gat');
    let i = Math.floor(Math.random() * ГАТАНКИ.length), подск = 0;
    function рисувай() {
      const [г, отг, п] = ГАТАНКИ[i];
      кутия.innerHTML = '<p class="v32v-gq">„' + esc(г) + '“</p>' +
        '<ol class="v32v-hints">' + п.slice(0, подск).map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' +
        '<div class="jr-quick">' +
        (подск < 3 ? '<button type="button" class="jr-chip" data-g="h">💡 Подсказка ' + (подск + 1) + '</button>' : '') +
        '<button type="button" class="jr-chip" data-g="a">Покажи отговора</button>' +
        '<button type="button" class="jr-chip" data-g="n">🎲 Друга</button></div>' +
        '<p class="v32v-ga" hidden></p>';
    }
    кутия.addEventListener('click', e => {
      const б2 = e.target.closest('[data-g]'); if (!б2) return;
      const д = б2.dataset.g;
      // 32 · ПР38 aria (bl-ekrani, 23.12): подсказката и отговорът се появяваха без жив регион — четецът не казваше нищо
      //   (pr38_js_aria_steps.js t8). Сега и двете минават през BL_FX.say. ПЪТ НАЗАД: махни двата „BL_FX.say“ израза.
      if (д === 'h') { подск++; рисувай(); if (window.BL_FX && BL_FX.say) BL_FX.say('Подсказка ' + подск + ': ' + ГАТАНКИ[i][2][подск - 1]); }
      else if (д === 'a') { const о = кутия.querySelector('.v32v-ga'); о.innerHTML = (ГАТАНКИ[i][3] ? '<span class="v32v-gae">' + ГАТАНКИ[i][3] + '</span> ' : '') + esc(ГАТАНКИ[i][1]); о.hidden = false; fx().buzz(8); if (window.BL_FX && BL_FX.say) BL_FX.say('Отговорът: ' + ГАТАНКИ[i][1]); }
      else { i = (i + 1 + Math.floor(Math.random() * (ГАТАНКИ.length - 1))) % ГАТАНКИ.length; подск = 0; рисувай(); }
    });
    рисувай();
    c.appendChild(кутия);
    // „Твой ред“: детето измисля, мама записва гласа му
    const твой = el('details', 'v32v-edit');
    твой.appendChild(el('summary', '', '🎤 Твой ред — ' + (б.име ? esc(б.име) : 'детето') + ' измисля гатанка'));
    твой.appendChild(el('p', 'cs-note', 'То измисля, а ти уж не можеш да познаеш. Запиши гласа му — измислената гатанка е спомен.'));
    твой.addEventListener('toggle', () => {
      if (!твой.open || твой.querySelector('.lr-box') || !window.BL_GAMES2 || !BL_GAMES2.записвачка) return;
      const д = new Date();
      твой.appendChild(BL_GAMES2.записвачка('🧩 Гатанката на ' + (б.име || 'детето') + ' · ' + д.getDate() + '.' + (д.getMonth() + 1) + '.' + д.getFullYear(), null,
        { запиши: '🎤 Запиши гатанката', наново: '🎤 Запиши наново', бележка: 'Записът е тук, на телефона ти. Никъде другаде.' }));
    });
    c.appendChild(твой);
    c.appendChild(el('p', 'jr-privacy', 'Целта е смях, не чист изговор. Ако след петата година детето заменя или пропуска звуци — мястото е при логопед, не в играта.'));
    return c;
  }

  // ═══════════ 🚗 НОВО 4 · ПЪТ И ЧАКАНЕ (9 м.–6 г.) ═══════════
  // KB ig-chakane: започваш играта ПРЕДИ да се е отегчило; хапки в движеща се кола са рискови.
  const ПЪТ = [
    [9, '🖐️', 'Броим пръстчетата', 'Едно, две, три… и пак отначало — по-бавно, после по-бързо.'],
    [9, '🤫', 'Шепот на ухото', 'Тихият глас улавя вниманието по-добре от силния. Шепни му какво виждаш.'],
    [12, '👏', 'Ритъм за повтаряне', 'Пляскаш ритъм — то го повтаря. После то пляска, ти повтаряш.'],
    [24, '👀', 'Виждам нещо…', '„Виждам нещо… червено!“ — то търси наоколо. После сменяте.'],
    [30, '🚗', 'Колите по цвят', 'Всеки си избира цвят и брои колите в своя цвят до следващия завой.'],
    [36, '🎵', 'Песен-верига', 'Ти пееш ред, то пее следващия. Сбъркаш ли — смях и отначало.'],
    [36, '🧩', 'Гатанка за път', '„Има колела, вози ни и бибипка.“ Подсказка: звук, после къде го виждаме.']
  ];
  function картаПът() {
    const б = бебе();
    const сп = ПЪТ.filter(([от]) => б.м == null || б.м >= от);
    const c = card('Път и чакане 🚗', 'игри без нищо в ръцете');
    c.appendChild(el('p', 'cs-note', 'Отегчението не е капризност: вързано е и гледа облегалката. Започни играта, преди да се е отегчило.'));
    const сп2 = el('ul', 'v32v-list');
    сп2.innerHTML = сп.map(([, е, т, к]) => '<li><span class="v32v-le">' + е + '</span><span><b>' + esc(т) + '</b><small>' + esc(к) + '</small></span></li>').join('');
    c.appendChild(сп2);
    const режим = el('button', 'jr-btn v32v-go', '🚗 Режим път'); режим.type = 'button';
    режим.addEventListener('click', () => {
      const ов = слой('v32v-put', 'режим-път');
      const сц = el('div', 'v32v-scena'); ов.appendChild(сц);
      let i = 0;
      const рисувай = () => {
        const [, е, т, к] = сп[i % сп.length];
        сц.innerHTML = '<p class="v32v-br">За този, който НЕ шофира</p><span class="v32v-big">' + е + '</span><h2 class="v32v-t">' + esc(т) + '</h2><p class="v32v-k">' + esc(к) + '</p><button type="button" class="v32v-ok">Следваща ›</button>';
        сц.querySelector('.v32v-ok').addEventListener('click', () => { i++; рисувай(); fx().buzz(6); });
      };
      рисувай();
    });
    c.appendChild(режим);
    c.appendChild(el('p', 'jr-privacy', '⚠️ Хапки в движеща се кола са рискови — при рязко спиране детето се задавя, а ти не можеш да го достигнеш. Яде се на спирките.'));
    return c;
  }

  // ═══════════ 🌧 НОВО 5 · ВАЛИ — ДАЙ ПЛАН (9 м.–6 г.) ═══════════
  // KB ig-dyzhd: денят се проваля заради натрупаната енергия → първо препятствия, после палатка, накрая тихо.
  function картаВали() {
    const б = бебе(), голям = б.м == null || б.м >= 24;
    const БЛОКОВЕ = [
      ['🤸', 'Раздвижване', голям ? 'Препятствия от възглавници и кашони: пълзи отдолу, прескача, катери се.' : 'Възглавници на пода — пълзи през тях към теб.', 'възглавници, кашони'],
      ['📦', 'Строене', голям ? 'Палатка от чаршаф върху два стола — вътре фенерче и мечето.' : 'Чаршаф върху два стола — „къде е бебето?“ отдолу.', 'чаршаф, два стола'],
      ['🧸', 'Тихо', голям ? 'В палатката: книжка, пъзел или рисуване.' : 'Книжка в палатката, гушнати.', 'книжка']
    ];
    const c = card('Вали — дай план ☁️', '60 минути, подредени по енергия');
    c.appendChild(el('p', 'cs-note', 'Дъждовният ден вкъщи не се проваля заради дъжда, а заради натрупаната енергия. Затова първо движение, накрая тихо.'));
    c.appendChild(el('p', 'v32v-need', 'Трябват ви: ' + БЛОКОВЕ.map(x => x[3]).join(' · ')));
    const сп = el('ol', 'v32v-plan');
    сп.innerHTML = БЛОКОВЕ.map(([е, т, к], i) => '<li data-i="' + i + '"><span class="v32v-le">' + е + '</span><span><b>' + (i + 1) + ' · ' + esc(т) + ' · 20 мин.</b><small>' + esc(к) + '</small><em class="v32v-tm"></em></span></li>').join('');
    c.appendChild(сп);
    const пусни = el('button', 'jr-btn v32v-go', '▶ Започни плана'); пусни.type = 'button';
    const оцеляхме = el('button', 'jr-chip', '✔ Оцеляхме'); оцеляхме.type = 'button';
    let ид = null, край = 0, блок = 0;
    const спри = () => { if (ид) { clearInterval(ид); ид = null; } };
    function тик() {
      const о = край - Date.now();
      const ли = сп.querySelectorAll('li');
      ли.forEach((л, j) => { л.classList.toggle('on', j === блок); л.classList.toggle('done', j < блок); });
      const тм = ли[блок] && ли[блок].querySelector('.v32v-tm');
      if (о <= 0) {
        if (тм) тм.textContent = '';
        блок++;
        if (блок >= 3) { спри(); пусни.textContent = '▶ Отначало'; ли.forEach(л => л.classList.add('done')); fx().cheer('Час мина. Браво на вас! 💜'); return; }
        fx().buzz(10); край = Date.now() + 20 * 60000; return;
      }
      if (тм) тм.textContent = 'остават ' + Math.ceil(о / 60000) + ' мин.';
    }
    пусни.addEventListener('click', () => {
      if (ид) { спри(); пусни.textContent = '▶ Продължи'; return; }
      if (блок >= 3) блок = 0;
      if (!край || край < Date.now()) край = Date.now() + 20 * 60000;
      пусни.textContent = '⏸ Пауза'; ид = setInterval(тик, 1000); тик();
    });
    оцеляхме.addEventListener('click', () => {
      if (window.BL_PLAY_LOG) BL_PLAY_LOG.запиши('Дъждовен ден — оцеляхме');
      fx().confetti(оцеляхме, 12); fx().cheer('Записах го — дъждовният ден е ваш. 💜');
      // 32 · ПР37 vali-undo (bl-ekrani, 23.12): „✔ Оцеляхме“ пишеше в дневника на игрите (bl_play_done) без „↩ Отмени“ — грешно докосване оставаше завинаги.
      //   Сега същият ред „Отмени“ за 10 сек. като в „Сам мога“; връща се през BL_PLAY_LOG.отмени (брояч + _log). ПЪТ НАЗАД: махни този ред и коментара.
      if (window.BL_PLAY_LOG && BL_PLAY_LOG.отмени) отмени(c, 'Записах „Оцеляхме“.', () => { BL_PLAY_LOG.отмени('Дъждовен ден — оцеляхме'); });
    });
    new MutationObserver((_, н) => { if (!document.body.contains(c)) { спри(); н.disconnect(); } }).observe(document.body, { childList: true, subtree: true });
    c.appendChild(пусни); c.appendChild(оцеляхме);
    return c;
  }

  // ═══════════ 🌙 ПОДРЕДБА 7 · ЛЕНТАТА „ВЕЧЕРТА“ (18:30–21:30) ═══════════
  function вечер() { const д = new Date(), м = д.getHours() * 60 + д.getMinutes(); return м >= 18 * 60 + 30 && м < 21 * 60 + 30; }
  function лентаВечер(root) {
    if (!вечер()) return;
    const цели = [['🌙', 'Ритуалът', /Вечерният ритуал/], ['📖', 'Приказка', /Приказка за лека нощ/], ['🎵', 'Песничка', /Песнички(?![а-яА-Я])|Приспивни песнички|Още песнички/], ['🏡', 'Гласовете', /Гласовете вкъщи/], ['🧸', 'Тихи игри', /Тихи игри преди сън/]];
    const л = el('nav', 'v32v-vecher');
    л.setAttribute('aria-label', 'Вечерта');
    л.innerHTML = '<p>🌙 Вечерта</p><div>' + цели.map(([е, т], i) => '<button type="button" class="jr-chip" data-v="' + i + '">' + е + ' ' + т + '</button>').join('') + '</div>';
    л.addEventListener('click', e => {
      const б = e.target.closest('[data-v]'); if (!б) return;
      const re = цели[+б.dataset.v][2];
      const к = [...document.querySelectorAll('#roRoom .jr-card')].find(c => re.test((c.querySelector('h4') || {}).textContent || ''));
      if (!к) return;
      const сек = к.closest('[hidden]'); if (сек) сек.hidden = false;
      // скрито кътче се отваря; картите с content-visibility сменят височината си при доближаване → гоним мястото няколко пъти
      const ск = к.closest('.ro-room') || document.scrollingElement;
      let н = 0; (function гони() { const д = к.getBoundingClientRect().top - 150; if (Math.abs(д) > 4) ск.scrollTop += д; if (++н < 6) setTimeout(гони, 120); })();
      fx().buzz(6);
    });
    // под банера, щом стаята е подредена (банерът и картата „Игра за днес“ се слагат асинхронно)
    let опити = 0;
    (function сложи() {
      const стая = document.getElementById('roRoom');
      const банер = стая && стая.querySelector(':scope > .pl-rhero');
      if (банер && !стая.querySelector(':scope > .v32v-vecher')) { банер.after(л); return; }
      if (++опити < 20) setTimeout(сложи, 150);
    })();
  }

  // ═══════════ общо: запис с „Отмени“ за 10 секунди ═══════════
  function отмени(къде, текст, връщане) {
    const стар = къде.querySelector('.v32v-undo'); if (стар) стар.remove();
    const р = el('p', 'v32v-undo', esc(текст) + ' ');
    const б = el('button', 'jr-chip', '↩ Отмени'); б.type = 'button';
    б.addEventListener('click', () => { връщане(); р.remove(); });
    // 32 · ПР38 aria (bl-ekrani, 23.12): редът се вмъкваше с role=status И текста наведнъж — четците често го пропускат (pr38_js_aria_steps.js).
    //   Сега думите отиват в BL_FX.say (жив регион, сложен предварително в горния прозорец); без say — пак role=status.
    //   ПЪТ НАЗАД: върни „р.setAttribute('role', 'status')“ преди appendChild (scratchpad v32_backup/impl/v32c-vecher.js.pr38.bak).
    р.appendChild(б); къде.appendChild(р);
    if (window.BL_FX && BL_FX.say) BL_FX.say(текст); else р.setAttribute('role', 'status');
    setTimeout(() => р.remove(), 10000);
  }
  const днес = () => { const д = new Date(); return д.getFullYear() + '-' + String(д.getMonth() + 1).padStart(2, '0') + '-' + String(д.getDate()).padStart(2, '0'); };
  const МЕС = ['ян', 'фев', 'март', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
  const кратко = д => { const [г, м, дн] = String(д).split('-'); return +дн + ' ' + МЕС[+м - 1] + ' ' + г; };
  function възрастТекст(м) { if (м == null) return ''; if (м < 24) return м + ' м.'; const г = Math.floor(м / 12), о = м % 12; return г + ' г.' + (о ? ' ' + о + ' м.' : ''); }

  // ═══════════ 🎤 3.Ново 9 (довършено 23.12) · ДУМАТА С ГЛАСА НА ДЕТЕТО (до 20 сек.) ═══════════
  // Записът е медия (dataURL) → показва се САМО ако store.js пази КЛ_ДГ в IndexedDB (BL_STORE.MEDIA_KEYS) —
  // същата порта като rooms10.js гласВБазата(). Дотогава бутоните ги няма и нищо не се пише.
  // Ключ: bl_words_glas = { 'мляко': { w: 'мляко', a: dataURL, d: 'ГГГГ-ММ-ДД', s: секунди } } (ключът е думата с малки букви).
  // ПЪТ НАЗАД: махни този блок до „/3.Ново 9 глас“ и редовете с „гл“/„панел“/„отв“ в картаДуми.
  const КЛ_ДГ = 'bl_words_glas', ДГ_МАКС = 20;
  const гласДуми = () => !!(window.BL_STORE && Array.isArray(BL_STORE.MEDIA_KEYS) && BL_STORE.MEDIA_KEYS.indexOf(КЛ_ДГ) > -1);
  const можеЗапис = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const мсс = с => Math.floor(с / 60) + ':' + String(с % 60).padStart(2, '0');
  const ключДума = w => String(w).toLowerCase();
  let текущГлас = null;                                         // само един жив панел: звук или микрофон
  document.addEventListener('visibilitychange', () => { if (document.hidden && текущГлас) текущГлас.спри(); });
  function панелДума(c, панел, дума, наново, затвори) {
    const к = ключДума(дума);
    let аудио = null, мр = null, записва = false, наб = null;
    const сприЗвук = () => { if (аудио) { const ау = аудио; аудио = null; if (window.BL_SVIRI) BL_SVIRI.спри(ау); else try { ау.pause(); ау.currentTime = 0; } catch (e) {} } };
    const бут = (т, клас, етикет) => { const б = el('button', 'jr-chip' + (клас ? ' ' + клас : ''), т); б.type = 'button'; if (етикет) б.setAttribute('aria-label', етикет); return б; };
    const бел = el('p', 'v32v-wnote', '');
    function рисувай() {
      if (записва || текущГлас !== ж) return;                  // стар панел (друга дума) не пише в общия панел
      сприЗвук();
      const з = load(КЛ_ДГ, {})[к];
      const има = !!(з && typeof з.a === 'string' && з.a);
      панел.innerHTML = '';
      панел.appendChild(el('p', 'v32v-wt', '„' + esc(дума) + '“' + (има ? ' <small>· ' + мсс(з.s || 0) + ' · ' + кратко(з.d) + '</small>' : '')));
      const ред = el('div', 'jr-quick');
      if (има) {
        const п = бут('▶️ Пусни', 'v32v-wplay', 'Пусни как казва „' + дума + '“');
        п.addEventListener('click', () => {
          if (аудио) { сприЗвук(); п.textContent = '▶️ Пусни'; return; }
          аудио = new Audio(з.a); const ау = аудио;   // 23.12 звук строго: кратък запис — тихо начало, спира при скрит таб/изчезнал бутон
          аудио.addEventListener('ended', () => { if (аудио === ау) аудио = null; п.textContent = '▶️ Пусни'; });
          if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(ау, п);
          const неПусна = () => { if (аудио === ау) аудио = null; п.textContent = '▶️ Пусни'; бел.textContent = 'Телефонът не пусна звука. Натисни пак.'; };
          if (window.BL_SVIRI) BL_SVIRI.пусни(ау, { наСпиране: () => { if (аудио === ау) аудио = null; п.textContent = '▶️ Пусни'; } }).catch(неПусна); else ау.play().catch(неПусна);
          п.textContent = '⏯️ Спри';
        });
        ред.appendChild(п);
        if (можеЗапис()) { const н = бут('🎤 Наново', '', 'Запиши „' + дума + '“ наново'); н.addEventListener('click', () => запиши(з)); ред.appendChild(н); }
        const тр = бут('🗑️', '', 'Изтрий гласа на „' + дума + '“');
        тр.addEventListener('click', () => {
          const в = load(КЛ_ДГ, {}); const старо = в[к]; delete в[к];
          if (!save(КЛ_ДГ, в)) return;
          fx().buzz(6); наново();
          отмени(c, 'Изтрих гласа на „' + дума + '“.', () => { const в2 = load(КЛ_ДГ, {}); в2[к] = старо; save(КЛ_ДГ, в2); наново(); });
        });
        ред.appendChild(тр);
      } else if (можеЗапис()) {
        const з2 = бут('🎤 Запиши как го казва', 'v32v-wrec', 'Запиши как детето казва „' + дума + '“ — до 20 секунди');
        з2.addEventListener('click', () => запиши(null));
        ред.appendChild(з2);
        if (!бел.textContent) бел.textContent = 'До 20 секунди. Записът стои само на този телефон.';
      } else бел.textContent = 'Този телефон не позволява запис оттук.';
      const х = бут('✕', 'v32v-wx', 'Затвори'); х.addEventListener('click', () => затвори());
      ред.appendChild(х);
      панел.appendChild(ред); панел.appendChild(бел);
    }
    async function запиши(старо) {
      сприЗвук();
      let поток;
      try { поток = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { бел.textContent = 'Микрофонът не е позволен. Ако размислиш — от настройките на браузъра.'; return; }
      let р;
      try { р = new MediaRecorder(поток, { audioBitsPerSecond: 32000 }); } catch (e) { try { р = new MediaRecorder(поток); } catch (e2) { поток.getTracks().forEach(t => t.stop()); бел.textContent = 'Този телефон не позволява запис оттук.'; return; } }
      мр = р;
      const парчета = []; let сек = 0, отказ = false, тик = null;
      записва = true;
      панел.innerHTML = '';
      панел.appendChild(el('p', 'v32v-wt', '„' + esc(дума) + '“'));
      const ред = el('div', 'jr-quick');
      const гот = бут('', 'v32v-wstop', 'Спри и запази записа');
      const отк = бут('Откажи', '', 'Откажи записа, без да го пазиш');
      const надпис = () => { гот.textContent = 'Готово · ' + мсс(сек) + ' от ' + мсс(ДГ_МАКС); };
      надпис();
      ред.appendChild(el('span', 'v32v-wdot', '')); ред.appendChild(гот); ред.appendChild(отк);
      панел.appendChild(ред);
      бел.textContent = 'Слушам… Записът спира сам след 20 секунди.';
      панел.appendChild(бел);
      const край = () => { if (р.state !== 'inactive') try { р.stop(); } catch (e) {} };
      гот.addEventListener('click', край);
      отк.addEventListener('click', () => { отказ = true; край(); });
      р.ondataavailable = e => { if (e.data && e.data.size) парчета.push(e.data); };
      р.onstop = () => {
        clearInterval(тик); поток.getTracks().forEach(t => t.stop()); записва = false; if (мр === р) мр = null;
        if (отказ) { бел.textContent = ''; рисувай(); return; }
        const блоб = new Blob(парчета, { type: р.mimeType || 'audio/webm' });
        if (сек < 1 || !блоб.size) { бел.textContent = 'Записът е твърде кратък — пробвай пак.'; рисувай(); return; }
        const чт = new FileReader();
        чт.onload = () => {
          const в = load(КЛ_ДГ, {});
          в[к] = { w: дума, a: чт.result, d: днес(), s: сек };
          if (!save(КЛ_ДГ, в)) { бел.textContent = 'Паметта е пълна — записът не се запази.'; рисувай(); return; }
          fx().buzz(10); бел.textContent = ''; наново();
          отмени(c, 'Записах как казва „' + дума + '“. Стои само на този телефон.', () => { const в2 = load(КЛ_ДГ, {}); if (старо) в2[к] = старо; else delete в2[к]; save(КЛ_ДГ, в2); наново(); });
        };
        чт.onerror = () => { бел.textContent = 'Записът не можа да се прочете. Пробвай пак.'; рисувай(); };
        чт.readAsDataURL(блоб);
      };
      try { р.start(500); } catch (e) { поток.getTracks().forEach(t => t.stop()); записва = false; мр = null; бел.textContent = 'Микрофонът не тръгна. Пробвай пак след малко.'; рисувай(); return; }
      тик = setInterval(() => { сек++; надпис(); if (сек >= ДГ_МАКС) край(); }, 1000);
    }
    // спри = звукът спира, микрофонът се затваря, а казаното се пази (както книжките в rooms10.js)
    function спри() { сприЗвук(); if (мр && мр.state !== 'inactive') try { мр.stop(); } catch (e) {} }
    function махни() { спри(); if (наб) { наб.disconnect(); наб = null; } if (текущГлас === ж) текущГлас = null; }
    // излизане от стаята (overlay-ът само се крие) или махната карта → затваря микрофона
    наб = new MutationObserver(() => { const ов = document.getElementById('roomOverlay'); if (!c.isConnected || (ов && ов.hidden && ов.contains(c))) спри(); });
    наб.observe(document.body, { childList: true, subtree: true });
    { const ов = document.getElementById('roomOverlay'); if (ов) наб.observe(ов, { attributes: true, attributeFilter: ['hidden'] }); }
    const ж = { спри, рисувай, махни };
    if (текущГлас && текущГлас !== ж) текущГлас.махни();
    текущГлас = ж;
    рисувай();
    return ж;
  }
  // /3.Ново 9 глас

  // ═══════════ 📤 3.Ново 10 (довършено 23.12) · „СПОДЕЛИ КАТО КАРТИЧКА“ ═══════════
  // Картичката носи САМО написаното от мама + датата и възрастта от същия запис — без име, без снимка, без рождена дата.
  // Рисува се на <canvas> 1080×1080 → navigator.share с файл; не може ли — сваля се PNG (като BL_SHARE.shareCard, extras.js).
  // ПЪТ НАЗАД: махни този блок до „/3.Ново 10 картичка“ и бутона „📤 Картичка“ в картаКаза.
  function редовеЗа(x, текст, макс) {
    const редове = []; let ред = '';
    String(текст).split(/\s+/).filter(Boolean).forEach(дума => {
      let w = дума;
      while (x.measureText(w).width > макс) {                   // дълга дума без интервали се реже насила
        if (ред) { редове.push(ред); ред = ''; }
        let i = 1; while (i < w.length && x.measureText(w.slice(0, i + 1)).width <= макс) i++;
        редове.push(w.slice(0, i)); w = w.slice(i);
      }
      if (!w) return;
      const т = ред ? ред + ' ' + w : w;
      if (x.measureText(т).width > макс && ред) { редове.push(ред); ред = w; } else ред = т;
    });
    if (ред) редове.push(ред);
    return редове;
  }
  function платноКаза(з) {
    const W = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = W;
    const x = cv.getContext('2d');
    const г = x.createLinearGradient(0, 0, 0, W); г.addColorStop(0, '#fff6fb'); г.addColorStop(1, '#eef0ff');
    x.fillStyle = г; x.fillRect(0, 0, W, W);
    x.fillStyle = 'rgba(229, 123, 163, .12)'; x.beginPath(); x.arc(150, 150, 230, 0, 7); x.fill();
    x.fillStyle = 'rgba(122, 140, 220, .12)'; x.beginPath(); x.arc(W - 130, W - 230, 270, 0, 7); x.fill();
    x.strokeStyle = 'rgba(201, 79, 130, .35)'; x.lineWidth = 5;
    x.beginPath(); if (x.roundRect) x.roundRect(48, 48, W - 96, W - 96, 48); else x.rect(48, 48, W - 96, W - 96); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#7a5b8f'; x.font = '800 42px Nunito, "Segoe UI", sans-serif';
    x.fillText('Какво каза днес', W / 2, 170);
    x.fillStyle = 'rgba(229, 123, 163, .55)'; x.font = '700 190px Georgia, serif';
    x.fillText('“', W / 2, 330);
    // цитатът: шрифтът се свива, докато влезе в 8 реда между 330 и 820
    const текст = '„' + String(з.t || '').trim() + '“';
    let s = 72, редове;
    for (;;) { x.font = 'italic 600 ' + s + 'px Georgia, "Times New Roman", serif'; редове = редовеЗа(x, текст, 860); if ((редове.length * s * 1.3 <= 480 && редове.length <= 8) || s <= 30) break; s -= 3; }
    if (редове.length > 8) { редове = редове.slice(0, 8); редове[7] = редове[7].replace(/.$/, '…'); }
    const лх = Math.round(s * 1.3), y0 = 590 - (редове.length - 1) * лх / 2 + s * .35;
    x.fillStyle = '#1d2a5c';
    редове.forEach((л, i) => x.fillText(л, W / 2, y0 + i * лх));
    const под = (з.d ? кратко(з.d) : '') + (з.m != null ? ' · на ' + възрастТекст(з.m) : '');
    if (под) { x.fillStyle = '#8b84a3'; x.font = '700 36px Nunito, "Segoe UI", sans-serif'; x.fillText(под, W / 2, 890); }
    x.font = '700 46px Comfortaa, Nunito, sans-serif'; x.textAlign = 'left';
    const wB = x.measureText('Baby ').width, wL = x.measureText('Land').width, x0 = (W - wB - wL) / 2;
    x.fillStyle = '#e5559a'; x.fillText('Baby ', x0, 985);
    x.fillStyle = '#4f8fc4'; x.fillText('Land', x0 + wB, 985);
    return cv;
  }
  async function споделиКаза(з, бутон) {
    if (бутон.disabled) return '';
    const стар = бутон.innerHTML; бутон.disabled = true; бутон.textContent = 'Правя картичката…';
    let какво = '';
    try {
      if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 800))]);
      const блоб = await new Promise(r => платноКаза(з).toBlob(r, 'image/png'));
      if (!блоб) throw new Error('няма картинка');
      const файл = new File([блоб], 'kakvo-kaza-dnes.png', { type: 'image/png' });
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [файл] })) {
        try { await navigator.share({ files: [файл], title: 'Какво каза днес' }); какво = 'споделена'; }
        catch (e) { if (e && e.name === 'AbortError') какво = 'отказана'; }
      }
      if (!какво) {
        const a = document.createElement('a'); a.href = URL.createObjectURL(блоб); a.download = 'какво-каза-днес.png';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        какво = 'свалена';
      }
    } catch (e) { какво = 'грешка'; }
    бутон.disabled = false; бутон.innerHTML = стар;
    if (какво === 'свалена') fx().cheer('Картичката е свалена при файловете ти 💜');
    else if (какво === 'грешка') fx().cheer('Картичката не се получи. Пробвай пак 💜');
    return какво;
  }
  // /3.Ново 10 картичка

  // ═══════════ 🗣️ НОВО 9 · ПЪРВИТЕ 50 ДУМИ (9–36 м.) ═══════════
  // KB w3-parvo-izrechenie: първите двойки идват, когато детето е събрало достатъчно думи; работата е върху думите.
  function картаДуми() {
    const б = бебе();
    const c = card('Първите 50 думи 🗣️', 'речникът на ' + (б.име ? esc(б.име) : 'детето'));
    const брой = el('p', 'v32v-broy'); const спис = el('div', 'v32v-words');
    const форма = el('form', 'v32v-form');
    форма.innerHTML = '<label class="v32v-lbl">Нова дума<input type="text" maxlength="30" autocomplete="off" placeholder="напр. „мляко“, „кола“"></label><button type="submit" class="jr-chip">➕ Запиши</button>';
    const поле = форма.querySelector('input');
    function рисувай() {
      const д = load('bl_words', []);
      брой.innerHTML = '<strong>' + д.length + '</strong> ' + (д.length === 1 ? 'дума' : 'думи') + (д.length >= 50 ? ' · 50 и нагоре — речникът расте сам 💜' : '');
      const по = {};
      д.forEach(x => { const к = String(x.d).slice(0, 7); (по[к] = по[к] || []).push(x.w); });
      // 3.Ново 9 глас: с портата всяка дума е бутон (▶️ = има запис); без нея — старият списък със запетаи
      const з = гл ? load(КЛ_ДГ, {}) : null;
      const дума = w => { if (!гл) return esc(w); const има = !!(з[ключДума(w)] && з[ключДума(w)].a);
        return '<button type="button" class="v32v-wd' + (има ? ' ima' : '') + '" data-w="' + esc(w) + '" aria-expanded="false" aria-label="„' + esc(w) + '“ — ' + (има ? 'пусни гласа' : 'запиши как го казва') + '">' + esc(w) + (има ? ' <span class="v32v-wi" aria-hidden="true">▶️</span>' : '') + '</button>'; };
      спис.innerHTML = Object.keys(по).sort().reverse().map(к => '<p><b>' + МЕС[+к.slice(5) - 1] + ' ' + к.slice(0, 4) + ' · ' + по[к].length + '</b> ' + по[к].map(дума).join(гл ? ' ' : ', ') + '</p>').join('');
      if (гл) подск.hidden = !д.length || (!можеЗапис() && !Object.keys(з).length);
      if (гл && отв) сложиПанел();                              // нова дума или „Отмени“ не губят отворения панел
    }
    // 3.Ново 9 глас: панелът стои под реда на месеца; прерисуването на списъка го връща на мястото му
    const гл = гласДуми(); if (гл) спис.classList.add('v32v-wg');
    const подск = el('p', 'cs-note v32v-whint', 'Докосни дума — и запиши как я казва ' + (б.име ? esc(б.име) : 'детето') + ' (до 20 сек.).'); подск.hidden = true;
    const панел = el('div', 'v32v-wpan'); панел.setAttribute('role', 'group'); панел.setAttribute('aria-label', 'Гласът на думата');
    let отв = null, ж = null;
    function затвориПанел() { if (ж) ж.махни(); ж = null; отв = null; панел.remove(); спис.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-expanded', 'false')); }
    function сложиПанел() {
      if (!отв) return;
      const б2 = [...спис.querySelectorAll('[data-w]')].find(x => ключДума(x.dataset.w) === ключДума(отв));
      if (!б2) { затвориПанел(); return; }
      б2.closest('p').after(панел);
      спис.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-expanded', x === б2 ? 'true' : 'false'));
    }
    const наново = () => { рисувай(); if (ж) ж.рисувай(); };
    спис.addEventListener('click', e => {
      const б2 = e.target.closest('[data-w]'); if (!б2 || !гл) return;
      const w = б2.dataset.w;
      if (отв && ключДума(отв) === ключДума(w)) { затвориПанел(); return; }
      if (ж) ж.махни();
      отв = w; сложиПанел(); ж = панелДума(c, панел, w, наново, затвориПанел);
      fx().buzz(6);
    });
    форма.addEventListener('submit', e => {
      e.preventDefault();
      const w = поле.value.trim().slice(0, 30); if (!w) return;
      const д = load('bl_words', []);
      if (д.some(x => x.w.toLowerCase() === w.toLowerCase())) { fx().cheer('„' + w + '“ вече е в речника. 💜'); return; }
      д.push({ w, d: днес(), m: б.м }); if (!save('bl_words', д)) return;
      поле.value = ''; рисувай(); fx().buzz(8);
      отмени(c, 'Записах „' + w + '“.', () => { save('bl_words', load('bl_words', []).filter(x => x.w !== w)); рисувай(); });
    });
    const лекар = el('button', 'jr-chip', '📝 За лекаря: колко думи казва'); лекар.type = 'button';
    лекар.addEventListener('click', () => {
      const д = load('bl_words', []);
      const т = (б.име || 'Детето') + ' казва ' + д.length + ' ' + (д.length === 1 ? 'дума' : 'думи') + ' (към ' + кратко(днес()) + (б.м != null ? ', на ' + възрастТекст(б.м) : '') + ').';
      // същото място като „📝 Запиши го като въпрос за лекаря“ (dev.js) — старото число се сменя с новото
      const q = load('bl_doc_questions', []).filter(x => !/ казва \d+ (дума|думи) \(към /.test(x));
      q.push(т); if (!save('bl_doc_questions', q.slice(-30))) return;
      fx().cheer('Чака те при въпросите за педиатъра, в „Моето бебе“ 💜');
    });
    рисувай();
    c.appendChild(брой); c.appendChild(форма); c.appendChild(лекар); c.appendChild(подск); c.appendChild(спис);
    c.appendChild(el('p', 'jr-privacy', 'Разбирането изпреварва говоренето — детето знае повече, отколкото казва. Думите остават само на този телефон.'));
    return c;
  }

  // ═══════════ 💬 НОВО 10 · КАКВО КАЗА ДНЕС (24–72 м.) ═══════════
  function картаКаза() {
    const б = бебе();
    const c = card('Какво каза днес 💬', 'смешните думи, преди да ги забравиш');
    const форма = el('form', 'v32v-form');
    форма.innerHTML = '<label class="v32v-lbl">Каза днес…<textarea rows="2" maxlength="240" placeholder="както го каза — с грешките"></textarea></label><button type="submit" class="jr-chip">💾 Запази</button>';
    const поле = форма.querySelector('textarea');
    const рафт = el('div', 'v32v-say');
    function рисувай() {
      const д = load('bl_sayings', []);
      if (!д.length) { рафт.innerHTML = '<p class="cs-note">Още празно. Първото „Каза днес…“ ще стои тук с датата и възрастта.</p>'; return; }
      const по = {};
      д.forEach((x, i) => { x._i = i; const г = x.m == null ? '—' : Math.floor(x.m / 12); (по[г] = по[г] || []).push(x); });
      // 3.Ново 10 картичка: „📤 Картичка“ на всеки ред (data-i = мястото в bl_sayings; рафтът се прерисува при всеки запис и „Отмени“)
      рафт.innerHTML = Object.keys(по).sort((a, b) => (+b || -1) - (+a || -1)).map(г => '<h5>' + (г === '—' ? 'Без възраст' : 'На ' + г + (г === '1' ? ' година' : ' години')) + '</h5>' +
        по[г].slice().reverse().map(x => '<blockquote>„' + esc(x.t) + '“<small>' + кратко(x.d) + (x.m != null ? ' · ' + възрастТекст(x.m) : '') + '</small>' +
          '<button type="button" class="jr-chip v32v-kart" data-i="' + x._i + '" aria-label="Сподели „' + esc(String(x.t).slice(0, 40)) + '“ като картичка">📤 Картичка</button></blockquote>').join('')).join('');
    }
    рафт.addEventListener('click', e => {
      const б2 = e.target.closest('.v32v-kart'); if (!б2) return;
      const д = load('bl_sayings', []), з = д[+б2.dataset.i];
      if (!з || typeof з.t !== 'string') { рисувай(); return; }
      fx().buzz(8); споделиКаза(з, б2);
    });
    форма.addEventListener('submit', e => {
      e.preventDefault();
      const т = поле.value.trim().slice(0, 240); if (!т) return;
      const д = load('bl_sayings', []); const з = { t: т, d: днес(), m: б.м };
      д.push(з); if (д.length > 300) д.shift(); if (!save('bl_sayings', д)) return;
      поле.value = ''; рисувай(); fx().buzz(8);
      отмени(c, 'Запазих го.', () => { save('bl_sayings', load('bl_sayings', []).filter(x => !(x.t === з.t && x.d === з.d))); рисувай(); });
    });
    рисувай();
    c.appendChild(форма); c.appendChild(рафт);
    return c;
  }

  // ═══════════ 🙌 НОВО 12 · САМ МОГА (36–84 м.) ═══════════
  // KB zn4b-sam-i-zadalzheniya (AAP за 3 г., 4–5 г.; CDC за 5 г.). Ориентирите са широки.
  const САМ = [
    [36, 'razk', 'Разкопчава'], [36, 'kop', 'Закопчава големи копчета'], [36, 'nal', 'Налива вода от кана с две ръце'], [36, 'vil', 'Яде с вилица'],
    [48, 'obl', 'Почти се облича само'], [48, 'kop2', 'Закопчава средни копчета'], [48, 'toal', 'Ходи само до тоалетна'], [48, 'zab', 'Мие зъбите с твоя помощ'],
    [60, 'chor', 'Подрежда чорапите по двойки'], [60, 'masa', 'Раздига масата']
  ];
  function картаСам() {
    const б = бебе();
    const c = card('Сам мога 🙌', 'ориентирите са широки');
    const сп = el('ul', 'v32v-sam');
    function рисувай() {
      const о = load('bl_sam', {});
      let гр = null;
      сп.innerHTML = САМ.map(([от, к, т]) => {
        const гл = гр !== от ? '<li class="v32v-samh">Около ' + (от / 12) + ' години</li>' : ''; гр = от;
        return гл + '<li><button type="button" class="v32v-samb' + (о[к] ? ' on' : '') + '" data-k="' + к + '" aria-pressed="' + (о[к] ? 'true' : 'false') + '"><span class="v32v-pech" aria-hidden="true">' + (о[к] ? '⭐' : '') + '</span>' + esc(т) + (о[к] ? '<small>' + кратко(о[к]) + '</small>' : '') + '</button></li>';
      }).join('');
    }
    сп.addEventListener('click', e => {
      const б2 = e.target.closest('[data-k]'); if (!б2) return;
      const о = load('bl_sam', {}); const к = б2.dataset.k; const беше = о[к];
      if (беше) delete о[к]; else о[к] = днес();
      if (!save('bl_sam', о)) return; рисувай(); fx().buzz(8);
      if (!беше) отмени(c, 'Отбелязах го.', () => { const о2 = load('bl_sam', {}); delete о2[к]; save('bl_sam', о2); рисувай(); });
    });
    рисувай();
    c.appendChild(el('p', 'cs-note', 'Помощта сега е бавна и с бъркотия — и точно така се учи. Дай му една постоянна задача, само негова, и хвали работата с думи.'));
    c.appendChild(сп);
    c.appendChild(el('p', 'jr-privacy', 'Това не е изпит. Ако нещо още не става — просто още не е дошло времето му.'));
    return c;
  }

  // ═══════════ 🎏 НОВО 13 · СЕЗОН И ПРАЗНИК ═══════════
  // Великден по Юлианския календар (алгоритъм на Мееус) + 13 дни → православната дата (1900–2099).
  function великден(г) {
    const a = г % 4, b = г % 7, c = г % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const м = Math.floor((d + e + 114) / 31), д = ((d + e + 114) % 31) + 1;
    return new Date(г, м - 1, д + 13);
  }
  const ПРАЗНИЦИ = [
    ['Баба Марта', (г) => new Date(г, 2, 1), 0, '🧶', 'Мартеничка от прежда: червен и бял конец, усукани заедно. Нека детето ги подава на баба, дядо и съседката.',
      'Червеното е за здраве, бялото — за дълголетие. Даваме я на хората, които обичаме.'],
    ['Великден', великден, 12, '🥚', 'Ти вариш, то украсява: листо, стегнато с чорап преди варенето, оставя бял отпечатък. Горещата вода и горещото яйце са само за твоите ръце.',
      'Боядисваме яйцата и се чукаме с тях. Чие остане здраво — то е борак.'],
    ['Коледа', (г) => new Date(г, 11, 25), 0, '🎄', 'Договори тиха стая още на влизане и кажи докога ще останете. Подаръците — по един, с време за игра между тях.',
      'Събираме се всички на една маса. Подаръците се отварят един по един.']
  ];
  function следващПразник() {
    const сега = new Date(); сега.setHours(0, 0, 0, 0);
    let най = null;
    ПРАЗНИЦИ.forEach(п => { for (const г of [сега.getFullYear(), сега.getFullYear() + 1]) { const д = п[1](г); const дни = Math.round((д - сега) / 864e5); if (дни >= 0 && (!най || дни < най.дни)) { най = { п, дни }; break; } } });
    return най;
  }
  function картаПразник() {
    const б = бебе(); const н = следващПразник();
    const c = card('Сезон и празник 🎏', 'обичаите — навреме, не в последния ден');
    if (н && н.дни <= 14 && (б.м == null || б.м >= н.п[2])) {
      const [име, , , е, изработка, обяснение] = н.п;
      c.appendChild(el('p', 'v32v-praz', '<span class="v32v-le">' + е + '</span> ' + (н.дни === 0 ? 'Днес е ' + име + '!' : 'До ' + име + ' ' + (н.дни === 1 ? '1 ден' : н.дни + ' дни'))));
      c.appendChild(el('p', 'cs-note', '<b>Заедно:</b> ' + esc(изработка)));
      // 32 · ПР38 koleda (bl-ekrani, 23.12): „Как да му го кажеш“ е реплика към дете, което разбира думи — на майка на 1-месечно
      //   показваше „Събираме се всички на една маса…“. Сега само при неизвестна възраст или ≥ 24 м.
      //   ПЪТ НАЗАД: махни условието „if (б.м == null || б.м >= 24)“ (scratchpad v32_backup/impl/v32c-vecher.js.pr38.bak).
      if (б.м == null || б.м >= 24) c.appendChild(el('p', 'cs-note', '<b>Как да му го кажеш:</b> „' + esc(обяснение) + '“'));
    } else {
      const м = new Date().getMonth();
      const [е, т] = м === 11 || м <= 1 ? ['❄️', 'Зимата навън: следи в снега — кой е минал оттук? После топъл чай вкъщи.']
        : м <= 4 ? ['🌷', 'Пролетта навън: ботуши и локви. Двайсет минути в локвите изразходват повече енергия от три часа вкъщи.']
        : м <= 7 ? ['☀️', 'Лятото навън: вода в кофичка, лъжица и камъчета — на сянка и с шапка.']
        : ['🍂', 'Есента навън: събирайте листа по цвят и ги наредете от най-светлото до най-тъмното.'];
      c.appendChild(el('p', 'v32v-praz', '<span class="v32v-le">' + е + '</span> ' + esc(т)));
      if (н) c.appendChild(el('p', 'jr-privacy', 'Следващият празник: ' + н.п[0] + ' — след ' + н.дни + ' дни. Картата ще ти напомни 14 дни по-рано.'));
    }
    return c;
  }

  // ═══════════ 🩺 32 · 3.Подредба 4 (23.12): „Кога „обикновено““ води към сигналите ═══════════
  // Сигналите живеят само в „Какво умее сега“ (dev.js + data.js milestoneFlags). Бележката в „Кога „обикновено““
  // (rooms17.js, файл извън нашия списък) казваше „спомени го … при следващия преглед“, а KB rz-smyah и rz-gukane
  // казват, че сигналите „не се чакат до следващия профилактичен преглед“. Подменяме само тази бележка, по DOM,
  // след веригата. ПЪТ НАЗАД: махни тази функция и реда „обикновеноКъмУменията(root)“ долу.
  function обикновеноКъмУменията(root) {
    const c = [...root.querySelectorAll('.jr-card')].find(к => { const h = к.querySelector('h4'); return h && /Кога „обикновено“/.test(h.textContent); });   // без ^: плюшът слага иконка пред заглавието
    if (!c) return;
    const бел = [...c.querySelectorAll('.lb-kind')].find(p => /при следващия преглед/.test(p.textContent));
    if (!бел) return;
    бел.textContent = '💚 Лентите са ориентир, не изпит. Кога си струва да питаш лекаря за неговата възраст — виж „Какво умее сега“.';
    const б = el('button', 'jr-chip v32v-kum', '📈 Към „Какво умее сега“'); б.type = 'button';
    б.addEventListener('click', () => { if (window.BL_КЪМ_УМЕНИЯТА) window.BL_КЪМ_УМЕНИЯТА(c); });
    бел.after(б);
  }

  // ═══════════ свързване ═══════════
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES[СТАЯ];
  // polish.js обвива стаите с organize() още при парсване (root.innerHTML = '' и разпределя по кътчета).
  // Карта, лепната СЛЕД база(root), остава извън кътчетата. Затова: слагаме ги ПРЕДИ веригата
  // (organize ги вижда, дава им кътче, 📌 и сгъване), а след нея всяка се мести в края на своето кътче.
  if (база) window.ROOM_FEATURES[СТАЯ] = root => {
    const м = бебе().м, мои = [];
    // 32 · 3.Подредба 6: от 30 м. игрите за голямото дете (Ритуал, Тихи, Гатанки, Път, Вали) остават ГОРЕ в „🎲 Играем заедно“
    //   (organize пази реда, а те са първи в root). Под 30 м. — в края, както досега. Думи, Каза, Сам и Празник — винаги в края.
    //   ПЪТ НАЗАД: махни третия аргумент true и проверката c.dataset.v32gore долу.
    const горе = м != null && м >= 30;
    const сложи = (да, f, нагоре) => { if (да) try { const к = f(); if (горе && нагоре) к.dataset.v32gore = '1'; мои.push(к); } catch (e) {} };
    сложи(вПрозорец(м, 18, 72), картаРитуал, true);
    сложи(вПрозорец(м, 12, 72), картаТихи, true);
    сложи(вПрозорец(м, 30, 96), картаГатанки, true);
    сложи(вПрозорец(м, 9, 96), картаПът, true);
    сложи(вПрозорец(м, 9, 96), картаВали, true);
    сложи(вПрозорец(м, 9, 36), картаДуми);
    сложи(вПрозорец(м, 24, 72), картаКаза);
    сложи(вПрозорец(м, 36, 84), картаСам);
    сложи(true, картаПразник);
    мои.forEach(c => root.appendChild(c));
    база(root);
    мои.forEach(c => {
      if (!c.parentElement || c.dataset.v32gore) return;   // 32 · 3.Подредба 6
      let е = c.nextElementSibling, посл = c;
      while (е && !е.classList.contains('sec-head')) { посл = е; е = е.nextElementSibling; }
      if (посл !== c) посл.after(c);
    });
    try { обикновеноКъмУменията(root); } catch (e) {}   // 32 · 3.Подредба 4
    try { лентаВечер(root); } catch (e) {}
  };
})();
