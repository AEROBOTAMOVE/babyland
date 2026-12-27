// ═══════════════════════════════════════════════════════════
// ROOMS 16 — ПРАКТИЧНИТЕ ВРЪЗКИ (план 19, част 4)
//
// 🛒 4.3.6  Менюто → списък за пазар (двете ги има, не са свързани)
// 👕 4.2.5  Какво му става сега — от размерите
// 📊 4.7.3  Разходите: графика по месеци
// ♻️ 4.7.4  Втора употреба: кое да / кое не  ⚠️ столчето — НИКОГА
// 🍽️ 4.3.11 Първият път с чаша / лъжица / вилица
// 😄 4.5.5  Смехът на деня
//
// ЖЕЛЯЗНО: 4.7.4 съдържа реално правило за безопасност (столче за кола
// след удар е за смет). Това е единственото място тук с „никога“.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  // 🔴🔴 25.08 (ИЗМЕРЕНО, dev/interaktivno_stai2.js — 46 натискания при пълна памет):
  //    `return false` беше НЯМ: почти никой не го четеше, а мама виждаше „✔ Записах“.
  //    Сега падналият запис минава през ЧЕСТНИЯ канал на rooms.js (модал — вижда се
  //    ВИНАГИ). Нарочно НЕ през BL_FX.cheer: fx.js:93 мълчи при тежък ден и при
  //    намалено движение, тоест точно когато най-трябва.
  //    ПЪТ НАЗАД: махаш `провалът();` от catch — връща се старото мълчание.
  const провалът = () => {
    try { if (window.BL_ZAPIS_PADNA) { window.BL_ZAPIS_PADNA(); return; } } catch (e) {}
    try { alert('Паметта на телефона е пълна — това НЕ се записа. 😕 Написаното си остава в полето.'); } catch (e) {}
  };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { провалът(); return false; } };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => localDate(new Date());
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const sub = s => '<span class="jr-sub">' + s + '</span>';
  const fx = () => window.BL_FX || { confetti() {}, cheer() {}, buzz() {} };

  // ═══════════ 🛒 4.3.6 СПИСЪКЪТ ЗА ПАЗАР — НАДГРАЖДАНЕ ═══════════
  // Картата ВЕЧЕ съществува (rooms5.js) — но само СПОДЕЛЯ текст и брои и
  // миналите дни. Пред щанда мама има нужда да ОТМЯТА. Не правя втора карта
  // (дублирането е по-лошо от липсата) — надграждам съществуващата.
  function надградиПазар(root) {
    const карта = [...root.querySelectorAll('.jr-card:not(.toc-card)')].find(c => {
      const t = c.querySelector('.jr-title'); return t && /Списък за пазар/.test(t.textContent);
    });
    if (!карта || карта.querySelector('.sl-row')) return;
    const menu = load('bl_menu', {});
    const бъдещи = Object.keys(menu).filter(d => d >= today()).sort();
    const продукти = [...new Set(бъдещи.map(d => menu[d]).filter(Boolean))];
    if (!продукти.length) return;                       // празно меню → картата си остава както е

    // 🔴 11.08 капанът на снимката: прочетено при РИСУВАНЕ, записвано при клик.
    //    Пресен прочит при рисуване и точно преди всеки запис.
    let взети = load('bl_shoplist_done', {});
    // 22.07 (армия): отметките се пазеха по ИМЕ и никога не се чистеха —
    //   следващата седмица мама виждаше „✔ банан“ и подминаваше щанда.
    //   Същият шаблон като чантата за навън (rooms18): изричен бутон.
    const list = el('div', 'jr-wins');
    const рисувай = () => {
      взети = load('bl_shoplist_done', {});   // пресен прочит при всяко рисуване
      list.innerHTML = '';
      продукти.forEach(п => {
        const row = el('button', 'sl-row' + (взети[п] ? ' done' : '')); row.type = 'button';
        row.innerHTML = `<span class="jr-check">${взети[п] ? '✔' : ''}</span><span class="sl-n">${esc(п)}</span>`;
        row.addEventListener('click', () => {
          const беше = !!взети[п];
          взети = load('bl_shoplist_done', {});   // пресен прочит ПРЕДИ записа
          взети[п] = !беше;
          // 🔴 25.08 (ИЗМЕРЕНО при пълна памет): „🛒 Всичко е в количката!“ се
          //    честваше по обекта в ПАМЕТТА. При паднал запис тя чува празника
          //    пред щанда, а на касата отметките ги няма.
          if (!save('bl_shoplist_done', взети)) return;
          рисувай(); fx().buzz(6);
          if (продукти.every(x => взети[x])) { fx().confetti(); fx().cheer('🛒 Всичко е в количката!'); }
        });
        list.appendChild(row);
      });
    };
    рисувай();
    карта.appendChild(list);
    карта.appendChild(el('p', 'jr-privacy',
      `👆 ${продукти.length} ${продукти.length === 1 ? 'продукт' : 'продукта'} за следващите ${бъдещи.length} ${бъдещи.length === 1 ? 'ден' : 'дни'} — докосвай ги пред щанда. Отметнатото се помни.`));
    const ред = el('div', 'jr-quick');
    const пр = el('button', 'jr-chip', '🖨️ За чантата'); пр.type = 'button';
    пр.addEventListener('click', () => {
      if (!window.BL_EXPR || !BL_EXPR.printOverlay) return;
      BL_EXPR.printOverlay('Списък за пазар',
        `<ul class="pr-list">${продукти.map(п => `<li>☐ ${esc(п)}</li>`).join('')}</ul>
         <p class="pr-note">За ${window.BL_BROI ? BL_BROI(бъдещи.length, 'ден', 'дни') : бъдещи.length + ' ' + (бъдещи.length === 1 ? 'ден' : 'дни')} напред — от менюто.</p>`);
    });
    // 22.07 (армия): без този бутон отметките оставаха завинаги и следващата
    //   седмица мама виждаше всичко „взето“. Същият шаблон като чантата за
    //   навън (rooms18) — изрично нулиране, нищо не се чисти само.
    const нула = el('button', 'jr-chip', '↺ Изчисти отметките'); нула.type = 'button';
    нула.addEventListener('click', () => {
      взети = load('bl_shoplist_done', {});   // пресен прочит ПРЕДИ записа
      продукти.forEach(п => { delete взети[п]; });
      if (!save('bl_shoplist_done', взети)) { рисувай(); return; }   // 🔴 25.08
      рисувай(); fx().buzz(8);
    });
    ред.appendChild(пр); ред.appendChild(нула);
    карта.appendChild(ред);
  }

  // ═══════════ 👕 4.2.5 КАКВО МУ СТАВА СЕГА ═══════════
  // EU размерите са по РЪСТ, не по възраст — затова четем от ръста, ако го
  // има; иначе казваме честно, че е по възраст и е приблизително.
  // 27.12 (v1071): „възр“ е това, което пише на етикета; „под“ е до кой месец средното дете още е до този ръст (СЗО, js/data.js whoLen).
  //   Преди на 9 месеца редът горе даваше 74, а полето отдолу 80. ПЪТ НАЗАД: git show 118fe39:js/rooms16.js
  const РАЗМЕРИ = [
    { см: 56, eu: '56', възр: '0-1 м.', под: 2 }, { см: 62, eu: '62', възр: '1-3 м.', под: 4 },
    { см: 68, eu: '68', възр: '3-6 м.', под: 7 }, { см: 74, eu: '74', възр: '6-9 м.', под: 12 },
    { см: 80, eu: '80', възр: '9-12 м.', под: 17 }, { см: 86, eu: '86', възр: '12-18 м.', под: 23 },
    { см: 92, eu: '92', възр: '18-24 м.', под: 31 }, { см: 98, eu: '98', възр: '2-3 г.', под: 999 }
  ];
  const размерНаВъзраст = мес => РАЗМЕРИ.find(r => мес < r.под) || РАЗМЕРИ[РАЗМЕРИ.length - 1];
  function sizeNowCard() {
    const c = card('Какво му става сега 👕 ' + sub('размерите са по ръст, не по възраст'));
    const ръст = load('bl_growth_len', []);
    const посл = ръст.slice(-1)[0];
    const baby = load('bl_baby', {});
    const a = baby.birth && window.BL_AGE ? BL_AGE(baby.birth) : null;

    if (посл && посл.v) {
      // намери размера, който покрива този ръст (+запас нагоре)
      const текущ = РАЗМЕРИ.find(r => посл.v <= r.см) || РАЗМЕРИ[РАЗМЕРИ.length - 1];
      const следващ = РАЗМЕРИ[РАЗМЕРИ.indexOf(текущ) + 1];
      const box = el('div', 'sn-box');
      box.innerHTML = `<span class="sn-big">${текущ.eu}</span>
        <div><p class="sn-t">При ръст <strong>${String(посл.v).replace('.', ',')} см</strong></p>
        <p class="sn-d">Етикетът пише „${текущ.възр}“ — но той е ориентир. Числото на етикета е сантиметри.</p></div>`;
      c.appendChild(box);
      if (следващ) {
        const остават = Math.max(0, Math.round((текущ.см - посл.v) * 10) / 10);   // 27.12: до края на СЕГАШНИЯ размер (беше до края на следващия: при 73 см „80 идва след 7 см“)
        c.appendChild(el('p', 'sn-next',
          остават <= 2
            ? `👕 ${остават ? 'Още ' + String(остават).replace('.', ',') + ' см' : 'Точно на границата'} и минава на размер <strong>${следващ.eu}</strong>. Купуваш ли сега, вземи направо него.`
            : `Следващият размер (${следващ.eu}) идва след около ${String(остават).replace('.', ',')} см.`));
      }
      // 🟡 12.08 (обиколка на телефона): тук се показваше суровата дата от
      //    записа — „От последното ти мерене на 2026-08-01“. Никъде другаде в
      //    приложението мама не среща година-месец-ден; навсякъде е 1.08.2026 г.
      //    ПЪТ НАЗАД: върни `esc(посл.d || '')`.
      const кога = (() => {
        const t = посл.d ? new Date(посл.d + 'T12:00') : null;
        return t && !isNaN(t) ? t.toLocaleDateString('bg-BG') : esc(посл.d || '');
      })();
      c.appendChild(el('p', 'jr-privacy', 'От последното ти мерене на ' + esc(кога).replace(/\.$/, '') + '. Марките се различават — това е ориентир, не гаранция.'));
    } else if (a) {
      // 🚨 22.07 (армия): последният ред от таблицата е „2-3 г.“ — числата се
      //   четяха като МЕСЕЦИ, така че дете над 24 месеца не намираше нищо и
      //   падаше на РАЗМЕРИ[0] = размер 56. На двегодишно мама четеше размер
      //   за новородено. Над таблицата вземаме последния ред, не първия.
      //   И мерим по коригираната възраст, както навсякъде другаде.
      const мес = (a.devMonths != null ? a.devMonths : a.months);
      const по_възраст = размерНаВъзраст(мес);
      c.appendChild(el('p', 'jr-privacy',
        `Още нямам мерене на ръста, затова гадая по възраст: вероятно размер <strong>${по_възраст.eu}</strong>. Измери го веднъж в „Ръст и главичка“ и това ще стане точно — размерите се водят по сантиметри, не по месеци.`));
    } else {
      c.appendChild(el('p', 'jr-privacy', 'Като запишеш ръста в „Ръст и главичка“, тук ще ти казвам кой размер му е сега — и кога ще му омалее.'));
    }
    return c;
  }
  // 📏 25.11 (одит G-14 · една карта за размерите): „Размер на дрешки“ (rooms2) взима оттук логиката
  //    по ръст и таблицата ръст→размер — една истина за „кой размер му е сега“. Само износ, тук нищо
  //    не се сменя: „Моето бебе“ рисува картата както преди. ПЪТ НАЗАД: махни двата реда.
  window.BL_RAZMER_SEGA = sizeNowCard;
  window.BL_RAZMERI_RAST = РАЗМЕРИ;
  window.BL_RAZMER_VAZRAST = мес => размерНаВъзраст(мес).eu;

  // ═══════════ 📊 4.7.3 РАЗХОДИТЕ ПО МЕСЕЦИ ═══════════
  // Планът искаше „графика по месеци“. Но „Бебешки бюджет“ пази само една
  // МЕСЕЧНА ОЦЕНКА (pel/milk/other), не история с дати — няма от какво да
  // се направи графика. Затова: истинска история, която мама пълни сама,
  // отделно от оценката. Първият запис взима оценката за начало.
  const КАТ = [
    { id: 'pel', e: '💧', н: 'Пелени' }, { id: 'milk', e: '🍼', н: 'Мляко' },
    { id: 'food', e: '🥄', н: 'Храна' }, { id: 'cloth', e: '👕', н: 'Дрешки' },
    { id: 'health', e: '🩺', н: 'Здраве' }, { id: 'other', e: '🎁', н: 'Друго' }
  ];
  function spendCard() {
    const c = card('Разходите по месеци 📊 ' + sub('какво реално харчите'));
    const h = load('bl_spend', []);
    // 🕛 25.08: „този месец“ се снимаше при СТРОЕЖА на картата. Стая, отворена
    //    на 31-ви в 23:50 и пипната на 1-ви в 00:10, показваше разбивката по
    //    категории за СТАРИЯ месец, докато стълбчетата отдолу вече броят новия —
    //    две числа за едно и също нещо на един екран. Пита се при всяко рисуване.
    const текущМесец = () => today().slice(0, 7);

    // бърз запис
    const ред = el('div', 'sp-add');
    let катИзбор = 'pel';
    const кг = el('div', 'sp-cats');
    // ♿ 11.08 (клавиатура-четец): категориите са голи емоджи. title= е само
    //    подсказка с мишка — името на бутона е съдържанието му, тоест четецът
    //    казваше „капка", „биберон", „лъжица". Кое е избраното също не личеше.
    кг.setAttribute('role', 'group'); кг.setAttribute('aria-label', 'Категория на разхода');
    КАТ.forEach(k => {
      const b = el('button', 'sp-cat' + (k.id === катИзбор ? ' on' : ''), k.e); b.type = 'button';
      b.title = k.н;
      b.setAttribute('aria-label', k.н);
      b.setAttribute('aria-pressed', k.id === катИзбор ? 'true' : 'false');
      b.addEventListener('click', () => {
        катИзбор = k.id;
        кг.querySelectorAll('.sp-cat').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
        пишиКат();
      });
      кг.appendChild(b);
    });
    // 20.12: G5.25 — шестте иконки са без думи → над тях стои името на избраната категория. ПЪТ НАЗАД: махни катИме/пишиКат.
    const катИме = el('p', 'sp-katname'); катИме.style.cssText = 'margin:0 0 6px;font-size:13px;opacity:.85';
    function пишиКат() { const к = КАТ.find(x => x.id === катИзбор); катИме.innerHTML = 'Категория: <strong>' + (к ? к.н : '') + '</strong>'; }
    пишиКат();
    const сума = el('input', 'jr-word'); сума.type = 'number'; сума.min = 0; сума.placeholder = '€…'; /* 22.10 · евро (беше 'лв…') */ сума.style.maxWidth = '90px';
    сума.setAttribute('aria-label', 'Колко евро');
    const доб = el('button', 'jr-chip', '+'); доб.type = 'button';
    доб.setAttribute('aria-label', 'Добави разхода');
    // 👆 12.08 (ИЗМЕРЕНО): „+“ излизаше 36×42 — .jr-chip носи височина, но не и
    //    ширина, а надписът е един знак. Единственият бутон за запис в картата.
    доб.style.minWidth = '44px'; доб.style.minHeight = '44px'; доб.style.boxSizing = 'border-box';
    ред.style.flexWrap = 'wrap';
    ред.appendChild(кг); ред.appendChild(сума); ред.appendChild(доб);
    c.appendChild(катИме);   // 20.12: G5.25
    c.appendChild(ред);
    // 🔴 12.08 (обиколка на телефона, ИЗМЕРЕНО): въведох 99999999 в полето и
    //    бутонът го прие мълчаливо. Стълбчето се сплеска, а редът отдолу вече
    //    четеше „Средно: 50000069 лв/месец“ — завинаги, защото единственият
    //    изход („↩ Махни последния“) иска потвърждение и мама не знае, че ѝ
    //    трябва. Един сгрешен нул в 7 сутринта убива цялата ѝ история.
    //    Тук живее и тихият знак, че записът е приет (досега само вибрация —
    //    а тя е изключена на много телефони).
    //    ПЪТ НАЗАД: махни `знак`, ТАВАН и трите реда в `пиши` — картата се
    //    връща точно каквато беше.
    const знак = el('p', 'jr-privacy sp-say'); знак.hidden = true;
    знак.setAttribute('role', 'status'); знак.setAttribute('aria-live', 'polite');
    c.appendChild(знак);
    let кажиТаймер = null;
    const кажи = (текст, лошо) => {
      знак.textContent = текст; знак.hidden = false;
      знак.style.color = лошо ? 'var(--pink-deep, #e56ba4)' : '';
      clearTimeout(кажиТаймер);
      кажиТаймер = setTimeout(() => { знак.hidden = true; }, 4000);
    };
    const ТАВАН = 100000;                       // сто хиляди лева за един запис

    const box = el('div');
    const рисувай = () => {
      box.innerHTML = '';
      const данни = load('bl_spend', []);
      if (!данни.length) {
        const оц = load('bl_budget', {});
        const s = (+оц.pel || 0) + (+оц.milk || 0) + (+оц.other || 0);
        box.appendChild(el('p', 'jr-privacy',
          s ? `Още нищо записано. Оценката ти в „Бебешки бюджет“ е ~${s} €/месец — тук се пише какво реално си похарчила. Първият запис е горе. 👆`
            : 'Записвай каквото похарчиш — по категория. След 2–3 месеца тук ще има истинска графика, не оценка.' /* 20.12: G5.24 средно тире */));
        return;
      }
      const поМесец = {};
      данни.forEach(x => { if (x && x.d) поМесец[String(x.d).slice(0, 7)] = (поМесец[String(x.d).slice(0, 7)] || 0) + (+x.v || 0); });
      const месеци = Object.keys(поМесец).sort().slice(-6);
      // 🔴 25.08 (ИЗМЕРЕНО с dev/interaktivno_stai2.js, профил „повредена памет“):
      //    записи БЕЗ дата (внесено чуждо копие или по-стар формат) минаваха
      //    празната проверка горе — има ги, значи не сме празни — но всеки от
      //    тях отпадаше на реда с `x.d`. Оставаха НУЛА месеца, а сборът се
      //    делеше на тях: „Средно: NaN лв/месец. За 0 месеца: 0 лв.“ на екрана
      //    на майка, която брои парите си. Числото не се дели на нула — казваме
      //    честно какво имаме и не хвърляме нейните записи.
      //    ПЪТ НАЗАД: махни този блок; NaN-ът се връща.
      if (!месеци.length) {
        box.appendChild(el('p', 'jr-privacy',
          'Имам ' + (window.BL_BROI ? BL_BROI(данни.length, 'запис', 'записа') : данни.length + ' записа') +
          ', но без дата — най-често идват от копие с по-стара подредба. Не мога да ги подредя по месеци и не искам да ти показвам сметка, която не е вярна. Новите записи оттук нататък си носят датата. 💜'));
        return;
      }
      const макс = Math.max(...месеци.map(k => поМесец[k]), 1);
      const МЕС = ['ян', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
      const bars = el('div', 'sp-bars');
      месеци.forEach(k => {
        const d = el('div', 'sp-bar');
        d.innerHTML = `<span class="sp-v">${Math.round(поМесец[k])}</span>
          <span class="sp-fill" style="height:${Math.round(поМесец[k] / макс * 100)}%"></span>
          <span class="sp-l">${МЕС[+k.slice(5, 7) - 1] || k.slice(5, 7)}</span>`;
        bars.appendChild(d);
      });
      box.appendChild(bars);
      // този месец, по категории
      const тоз = данни.filter(x => x && String(x.d).slice(0, 7) === текущМесец());
      if (тоз.length) {
        const поКат = {};
        тоз.forEach(x => { поКат[x.k] = (поКат[x.k] || 0) + (+x.v || 0); });
        const ред2 = el('p', 'sp-cats-sum');
        // 21.11 (instrumenti_funkc_proba): всяка категория се закръгляше поотделно —
        //    2,50 + 3,50 даваше „💧 3 · 🍼 4“ (= 7) под стълбче „6“. Най-големият остатък:
        //    цели части, после единиците до закръгления сбор отиват на най-големите дроби.
        const кл = КАТ.filter(k => поКат[k.id]);
        const цяло = Math.round(кл.reduce((s, k) => s + поКат[k.id], 0));
        const дол = кл.map(k => Math.floor(поКат[k.id]));
        let ост = цяло - дол.reduce((s, x) => s + x, 0);
        кл.map((k, i) => i).sort((a, b) => (поКат[кл[b].id] - дол[b]) - (поКат[кл[a].id] - дол[a]))
          .forEach(i => { if (ост > 0) { дол[i]++; ост--; } });
        ред2.innerHTML = кл.map((k, i) => `${k.e} ${дол[i]}`).join(' · ');
        box.appendChild(ред2);
      }
      const общо = месеци.reduce((s, k) => s + поМесец[k], 0);
      const ср = Math.round(общо / месеци.length);
      box.appendChild(el('p', 'sp-verd', `Средно: <strong>${ср} €</strong>/месец. За ${месеци.length} ${месеци.length === 1 ? 'месец' : 'месеца'}: <strong>${Math.round(общо)} €</strong>.`));
      // 🟠 11.08 (обиколка „документи и пари“): картата приемаше пари и НЯМАШЕ
      //    изход. Един сбъркан нул (420 вместо 42) кривеше и стълбчето, и
      //    средното, завинаги — а сметките са точно мястото, където числото
      //    трябва да може да се поправи. Махане на последния запис, с питане.
      const посл = данни[данни.length - 1];
      if (посл) {
        const назад = el('button', 'jr-chip', '↩ Махни последния (' + посл.v + ' €)'); назад.type = 'button';
        назад.addEventListener('click', () => {
          const питай = window.BL_UI && BL_UI.confirm
            ? BL_UI.confirm('Да махна ли последния записан разход — ' + посл.v + ' €?', { emoji: '📊', okText: 'Махни', cancelText: 'Остави', danger: true })
            : Promise.resolve(confirm('Да махна ли последния записан разход — ' + посл.v + ' €?'));
          // 🔴 25.08: при паднал запис редът си оставаше — рисувай() го връща
          //    на екрана, но без дума мама решава, че е махнала грешния разход.
          питай.then(да => { if (!да) return; const д2 = load('bl_spend', []); д2.pop(); if (!save('bl_spend', д2)) { рисувай(); return; } рисувай(); });
        });
        box.appendChild(назад);
      }
      box.appendChild(el('p', 'jr-privacy', 'Първите месеци са най-скъпи — количка, легло, столче. После пада. Това не е разхищение, а старт.'));
    };
    const пиши = () => {
      // 21.11: закръгляме ПРЕДИ проверката — „0,004“ минаваше „> 0“ и се пишеше „✔ Записах 0 €“
      const v = Math.round(parseFloat(сума.value) * 100) / 100;
      if (isNaN(v) || v <= 0) { кажи('Напиши колко евро — само число, по-голямо от нула.', true); сума.focus(); return; }
      if (v > ТАВАН) { кажи('Толкова голямо число не мога да запиша — провери дали не е влязла една нула в повече. (до ' + ТАВАН + ' € на запис)', true); сума.select(); сума.focus(); return; }
      const данни = load('bl_spend', []);
      const име = (КАТ.find(k => k.id === катИзбор) || {}).н || '';
      данни.push({ d: today(), k: катИзбор, v: Math.round(v * 100) / 100 });
      // 🔴🔴 25.08 (ИЗМЕРЕНО при пълна памет): полето се чистеше и отдолу
      //    пишеше „✔ Записах 42 лв“ — сумата не влизаше никъде, а числото ѝ
      //    изчезваше от екрана. Чистим САМО след потвърден запис.
      if (!save('bl_spend', данни.slice(-400))) { данни.pop(); return; }
      сума.value = ''; рисувай(); fx().buzz(8);
      кажи('✔ Записах ' + (Math.round(v * 100) / 100) + ' € за „' + име + '“ днес.');
    };
    доб.addEventListener('click', пиши);
    сума.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); пиши(); } });
    c.appendChild(box); рисувай();
    return c;
  }

  // ═══════════ ♻️ 4.7.4 ВТОРА УПОТРЕБА ═══════════
  const ВТОРА = [
    { e: '👕', н: 'Дрешки', ок: true, txt: 'Растат от тях за седмици. Изпери на 60° и готово.' },
    { e: '🧸', н: 'Играчки', ок: true, txt: 'Провери за счупени части и малки парчета. Изпери меките.' },
    { e: '📚', н: 'Книжки', ок: true, txt: 'Класика. Избърши корицата.' },
    { e: '🛁', н: 'Ваничка', ок: true, txt: 'Мие се. Няма износване.' },
    { e: '🚼', н: 'Количка', ок: true, txt: 'Провери спирачките и колелата. Виж за изтегляне от пазара по модела.' },
    { e: '🛏️', н: 'Кошара / легло', ок: 'внимание', txt: 'Леглото — да, ако е цяло и без липсващи летви. Матракът — НЕ, винаги нов: слегнатият или влажен матрак не пази безопасния сън.' },
    { e: '🍼', н: 'Шишета и биберони', ок: false, txt: 'НЕ за биберони, шишета и залъгалки — микродраскотините не се виждат, а в тях се крият бактерии.' },
    { e: '🚗', н: 'Столче за кола', ок: false, txt: 'НЕ, освен ако не знаеш ЦЯЛАТА му история. След удар — дори лек — пластмасата има невидими пукнатини. Столче от непознат е лотария с детето ти.' },
    { e: '⛑️', н: 'Каска', ок: false, txt: 'НЕ. Същото като столчето — един удар и защитата е изчерпана, без да личи.' },
    { e: '🤱', н: 'Помпа за кърма (лична част)', ок: false, txt: 'НЕ за частите, които докосват млякото. Самият мотор — само ако е болничен/затворен тип.' }
  ];
  function secondHandCard() {
    const c = card('Втора употреба ♻️ ' + sub('кое да · кое никога'));
    c.appendChild(el('p', 'jr-privacy', 'Втората ръка е разумна за почти всичко. Почти.'));
    const g = el('div', 'sh-list');
    ВТОРА.forEach(x => {
      const цвят = x.ок === true ? 'sh-yes' : x.ок === false ? 'sh-no' : 'sh-mid';
      const знак = x.ок === true ? '✅' : x.ок === false ? '⛔' : '⚠️';
      const r = el('div', 'sh-row ' + цвят);
      r.innerHTML = `<span class="sh-e">${x.e}</span>
        <div class="sh-mid"><p class="sh-n">${знак} ${esc(x.н)}</p><p class="sh-t">${esc(x.txt)}</p></div>`;
      g.appendChild(r);
    });
    c.appendChild(g);
    c.appendChild(el('p', 'lb-kind', '💚 Правилото: ако предметът пази живот при удар (столче, каска) — купувай ново. Всичко останало е просто вещ.'));
    return c;
  }

  // ═══════════ 🍽️ 4.3.11 ПЪРВИЯТ ПЪТ С ПРИБОР ═══════════
  const ПРИБОРИ = [
    { id: 'cup_open', e: '🥛', н: 'Отворена чашка', кога: 'от ~6 м., с помощ' },
    { id: 'cup_straw', e: '🥤', н: 'Чашка със сламка', кога: 'от ~6-9 м., щом посегне' },
    { id: 'spoon_self', e: '🥄', н: 'Държи лъжицата сам', кога: 'от ~10-12 м. (мърля се, това е ученето)' },
    { id: 'spoon_hit', e: '🎯', н: 'Уцелва устата с лъжицата', кога: 'от ~15-18 м.' },
    { id: 'fork', e: '🍴', н: 'Вилица', кога: 'от ~15 м., с тъпи зъбци' },
    { id: 'glass', e: '🥂', н: 'Истинска чаша, без капак', кога: 'от ~18-24 м. (и разлива — нормално)' }
  ];
  function utensilsCard() {
    const c = card('Първият път с прибор 🍽️ ' + sub('чашка · лъжица · вилица'));
    // 🔴 11.08 капанът на снимката (виж списъка за пазар горе)
    let st = load('bl_utensils', {});
    // 32 · УЛТРА-53 OBH-M3 (bl-ekrani, 24.12): на екрана „24.12.2026 г.“, не „2026-12-24“; записаното не се пипа. ПЪТ НАЗАД: esc(d) на двете места.
    const датаБг = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d)) ? new Date(d + 'T12:00').toLocaleDateString('bg-BG') : d;
    const list = el('div', 'jr-wins');
    const рисувай = () => {
      st = load('bl_utensils', {});   // пресен прочит при всяко рисуване
      list.innerHTML = '';
      ПРИБОРИ.forEach(п => {
        const d = st[п.id];
        const row = el('button', 'jr-win' + (d ? ' done' : '')); row.type = 'button';
        row.innerHTML = `<span class="jr-check">${d ? '✔' : ''}</span>
          <span class="ut-n">${п.e} ${esc(п.н)}<small>${d ? 'първи път: ' + esc(датаБг(d)) : esc(п.кога)}</small></span>`;
        row.addEventListener('click', () => {
          // проход 4: повторен тап по завършен „първи път" ТРИЕШЕ датата без питане.
          if (st[п.id]) {
            (window.BL_UI ? BL_UI.confirm('Да махна ли „първи път“ за „' + п.н + '“? Датата ' + esc(датаБг(d)) + ' ще се загуби.', { emoji: п.e, okText: 'Махни', cancelText: 'Остави', danger: true })
              : Promise.resolve(confirm('Да махна ли отметката?'))).then(да => {
              if (да) { st = load('bl_utensils', {}); delete st[п.id]; if (!save('bl_utensils', st)) { рисувай(); return; } рисувай(); fx().buzz(8); }
            });
            return;
          }
          st = load('bl_utensils', {});   // пресен прочит ПРЕДИ записа
          st[п.id] = today();
          // 🔴 25.08 (ИЗМЕРЕНО при пълна памет): конфетите и „🥄 Лъжица!“ бяха
          //    ПРЕДИ записа — първият път с прибора се празнуваше и после го
          //    нямаше в „първи път: …“. Празникът идва СЛЕД паметта.
          if (!save('bl_utensils', st)) return;
          fx().confetti(row); fx().cheer(п.e + ' ' + п.н + '!');
          рисувай(); fx().buzz(8);
        });
        list.appendChild(row);
      });
    };
    c.appendChild(list); рисувай();
    c.appendChild(el('p', 'jr-privacy', 'Месеците са ориентир, не изпит. Мърлянето НЕ е провал — то е самото учене. Възрастните също не са се родили с вилица.'));
    return c;
  }

  // ═══════════ 😄 4.5.5 СМЕХЪТ НА ДЕНЯ ═══════════
  function laughCard() {
    const c = card('Смехът на деня 😄 ' + sub('за да не остане само тежкото'));
    c.appendChild(el('p', 'jr-privacy',
      'Дневникът пази и тежкото — така трябва. Но ако не запишеш и смешното, след година ще помниш само умората. А е имало и смях.'));
    // 🔴 11.08 капанът на снимката (виж списъка за пазар горе)
    let st = load('bl_laughs', []);
    const ред = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'Какво те разсмя днес?'; inp.maxLength = 120;
    // 🟠 25.08: 120 знака се пишат бавно с бебе на ръка, а точно тази карта
    //    съществува, „за да не остане само тежкото“. Затвореше ли стаята по
    //    средата, смехът ѝ изчезваше. `data-draft` е конвенцията на проекта
    //    (js/daily.js:524). ПЪТ НАЗАД: махни двата реда и изчистването долу.
    inp.dataset.draft = 'bl_draft_laugh';
    inp.value = load('bl_draft_laugh', '');
    const add = el('button', 'jr-chip', '😄 Запиши'); add.type = 'button';
    const list = el('div', 'jr-wins');
    const рисувай = () => {
      st = load('bl_laughs', []);   // пресен прочит при всяко рисуване
      list.innerHTML = '';
      if (!st.length) { list.appendChild(el('p', 'jr-privacy', 'Още нищо. Първото ще дойде — понякога смехът е техен, понякога е твой.')); return; }
      st.slice().reverse().slice(0, 12).forEach((x, ri) => {
        const i = st.length - 1 - ri;
        if (!x || x.t == null) return;   // 🔴 26.08: `[null]` гърмеше на x.t и убиваше картата
        const row = el('div', 'lg-row');
        row.innerHTML = `<span class="lg-e">😄</span><span class="lg-t">${esc(x.t)}<small>${esc(x.d)}</small></span><button class="nt-del" type="button" aria-label="Махни „${esc(x.t)}“ от ${esc(x.d)}">🗑</button>`;
        // 🔴 12.08 (обиколка на телефона, ИЗМЕРЕНО в браузъра): едно изречение
        //    без интервали (мама пише слято, или лепи адрес) разпъваше реда:
        //    картата стана 1235 px широка при 347 px екран, а кошчето 🗑 отиде
        //    на x=1249 — тоест ИЗВЪН телефона. Записът, който счупи вида, е
        //    точно този, който мама вече не може да изтрие.
        //    Стилът е инлайн, защото CSS файловете не са мои — но лечението е
        //    същото: текстът се пренася където и да е, кошчето не се свива.
        //    ПЪТ НАЗАД: махни трите реда стил долу.
        const т = row.querySelector('.lg-t');
        т.style.minWidth = '0'; т.style.overflowWrap = 'anywhere'; т.style.wordBreak = 'break-word';
        const кошче = row.querySelector('.nt-del');
        кошче.style.flexShrink = '0'; кошче.style.minWidth = '44px'; кошче.style.minHeight = '44px';
        row.querySelector('.nt-del').addEventListener('click', () => {
          st = load('bl_laughs', []);
          const k = st.findIndex(y => y && y.t === x.t && y.d === x.d);
          if (k > -1) st.splice(k, 1);
          save('bl_laughs', st); рисувай();
          // ↩ евтина отмяна: изтритото се връща, докато мама е още на картата
          const назад = el('button', 'jr-chip lg-undo', '↩ Върни „' + esc(x.t.slice(0, 18)) + (x.t.length > 18 ? '…' : '') + '“');
          назад.type = 'button';
          назад.addEventListener('click', () => {
            const д = load('bl_laughs', []);
            if (!д.some(y => y && y.t === x.t && y.d === x.d)) { д.splice(Math.min(k, д.length), 0, x); save('bl_laughs', д); }
            рисувай(); fx().buzz(6);
          });
          list.insertBefore(назад, list.firstChild);
          setTimeout(() => назад.remove(), 8000);
        });
        list.appendChild(row);
      });
      if (st.length > 12) list.appendChild(el('p', 'jr-privacy', 'Показвам последните 12 от общо ' + st.length + '. Всичките са в Реката.'));
    };
    // 🔴🔴 25.08 (ИЗМЕРЕНО при пълна памет): полето се чистеше и конфетите
    //    падаха дори когато записът е паднал — смехът ѝ изчезваше без дума.
    const пиши = () => { const v = inp.value.trim(); if (!v) return; st = load('bl_laughs', []); st.push({ t: v.slice(0, 1000), d: today() }); if (!save('bl_laughs', st)) { st.pop(); return; } inp.value = ''; save('bl_draft_laugh', ''); рисувай(); fx().buzz(10); fx().confetti(); };
    add.addEventListener('click', пиши);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); пиши(); } });
    ред.appendChild(inp); ред.appendChild(add);
    c.appendChild(ред); c.appendChild(list); рисувай();
    return c;
  }

  // ── свързване ──
  const ПАКЕТИ = {
    'Захранване': root => { надградиПазар(root); root.appendChild(utensilsCard()); },
    'Моето бебе': root => { root.appendChild(sizeNowCard()); },
    'Инструменти': root => { root.appendChild(spendCard()); root.appendChild(secondHandCard()); },
    'Дневник на мама': root => { root.appendChild(laughCard()); }
  };
  Object.keys(ПАКЕТИ).forEach(стая => {
    const база = window.ROOM_FEATURES && window.ROOM_FEATURES[стая];
    if (!база) return;
    window.ROOM_FEATURES[стая] = root => { база(root); ПАКЕТИ[стая](root); };
  });
})();
