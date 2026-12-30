// ═══════════════════════════════════════════════════════════
// СТАИТЕ — истинските функции (Етап 1а)
// Дневник на мама MVP + SOS страница. Всичко живее в телефона
// на мама (localStorage) — никакви сървъри, никакво следене.
// ═══════════════════════════════════════════════════════════

(function () {
  'use strict';

  // 🔒 22.07 (армия, RED): този файл нямаше НИТО ЕДИН escape, а рисува с
  //   innerHTML победите, които мама сама си е написала („Добави своя
  //   победа…“ → bl_wins_custom). Собствен текст + „Възстанови от файл“
  //   (чуждо копие в localStorage) = изпълним HTML при отваряне на Дневника.
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // ── съхранение ──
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
  // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): проверката за форма пазеше САМО
  //    масив-срещу-обект. Ключ с ЧИСЛО по подразбиране — точно bl_metime_start = 0
  //    — приемаше {} спокойно; после „сега минус {}" даваше NaN и на екрана на
  //    мама светеше часовник „NaN:NaN" в „Моето време". простФормат пази и
  //    трите прости вида. Числов низ („15") се ПРЕВРЪЩА, не се хвърля — стари
  //    версии са пазили числа като низове и изхвърлянето би загубило истински
  //    данни. Връща undefined, когато няма мнение — не null, защото null е
  //    законна стойност по подразбиране на много места тук.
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
  const load = (k, d) => {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      if (v === null || v === undefined) return d;
      // Ако паметта не пасва на ФОРМАТА на подразбиращото се (запис от стара
      // версия или от внесено чуждо копие), връщаме подразбиращото се. Иначе
      // после `.slice()` върху низ или `.forEach` върху обект събаря стаята.
      const прим = простФормат(v, d);
      if (прим !== undefined) return прим;
      if (Array.isArray(d) !== Array.isArray(v)) return d;
      if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d;
      return безДупки(v);
    }
    catch (e) { return d; }
  };
  // 🔴🔴 25.08 (ИЗМЕРЕНО, dev/interaktivno_stai.js — 44 натискания при пълна памет):
  //   `catch (e) {}` е ПРАЗНА уловка. Записът пада (пълна памет, частен режим),
  //   а мама вижда „✔ Записано“, „Капсулата е запечатана 💌“, отметка до победата.
  //   Тоест приложението ѝ казва, че помни неща, които не помни.
  //   ⚠️ Съобщението НЕ минава през BL_FX.cheer: fx.js:93-94 мълчи при тежък ден
  //   (`тъженДен()` → m<=1) и при reduce-motion. Точно в деня, в който тя е
  //   отбелязала 😩, известието за загубен запис нямаше да се появи изобщо.
  //   BL_UI.note е модал — вижда се винаги.
  //   ПЪТ НАЗАД: махаш извикването на BL_ZAPIS_PADNA от save — старото поведение.
  window.BL_ZAPIS_PADNA = window.BL_ZAPIS_PADNA || function () {
    const сега = Date.now();
    if (сега - (window._blПровалКазан || 0) < 5000) return;   // не крещи по десет пъти
    window._blПровалКазан = сега;
    const т = 'Паметта на телефона е пълна — това НЕ се записа. 😕\n\n'
      + 'Освободи място (изтрий стари снимки или гласови бележки от приложението) и опитай пак. '
      + 'Написаното си остава в полето, докато си тук.';
    try { if (window.BL_UI && BL_UI.note) { BL_UI.note(т, { emoji: '💾', title: 'Не можах да го запазя' }); return; } } catch (e) {}
    try { alert(т); } catch (e) {}
  };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { window.BL_ZAPIS_PADNA(); return false; } return true; };
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => localDate(new Date());
  const monday = () => {
    const d = new Date(); const day = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - day);
    return localDate(d);
  };
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };

  const MOODS = ['😩', '😔', '😐', '🙂', '🥰'];
  const MOOD_WORDS = ['Тежък ден. Случва се. 🤗', 'По-мек ден ти желая. 💙', '„Горе-долу“ се брои. ☁️', 'Мъничко слънце! 🌤️', 'ГРЕЕШ! ✨'];
  // 🟠 25.08 (ИЗМЕРЕНО с повреден профил, dev/interaktivno_stai.js): запис без
  //    настроение (внесено чуждо копие, стара версия) даваше MOODS[undefined] и
  //    на екрана на мама излизаше буквално „undefined“ — в „Месечното огледало“
  //    и в лентата на седмицата. rooms4.js вече е поправен по същия начин на
  //    11.08 („ИЗМЕРЕНО с чекин без личице“); тук беше останало.
  //    ПЪТ НАЗАД: заменяш `лице(r)` пак с `MOODS[r.m]`.
  const имаЛице = r => !!(r && typeof r.m === 'number' && MOODS[r.m]);
  const лице = r => имаЛице(r) ? MOODS[r.m] : '·';

  // ── П5 CK2: живият отговор — чете вчера, серията и енергията ѝ.
  // Не етикет към емоджито, а изречение от някой, който я помни от вчера.
  function живДума(m, checkins) {
    try {
      const в = new Date(); в.setDate(в.getDate() - 1);
      const вчера = checkins[localDate(в)];
      // 🔴🔴 04.08 (петте майки): това броеше поредни дни С ЧЕКИН, независимо
      //    от настроението — а после долу се ползваше, все едно са дни ТЕЖЪК.
      //    Резултат в двете посоки: жена с две седмици спокойни чекини, която
      //    веднъж отбележи 😩, получаваше „от 15 дни ти е тежко — покажи се на
      //    лекар“; а жена с две черни седмици, пропуснала вчера, не го чуваше
      //    никога (серия = 0). Приложението твърдеше за миналото ѝ нещо, което
      //    не беше вярно, и на нея ѝ звучеше като „то знае по-добре от мен“.
      //    Сега се броят само дните с ЗАПИСАНО тежко настроение (m <= 1).
      //    Пропуснат ден не нулира — празното не е доказателство за добър ден —
      //    но и не се брои за тежък; просто се прескача.
      let серия = 0;
      const c = new Date(); c.setDate(c.getDate() - 1);
      let празни = 0;
      for (let i = 0; i < 40; i++) {
        const зап = checkins[localDate(c)];
        if (зап && typeof зап.m === 'number') {
          if (зап.m <= 1) { серия++; празни = 0; }
          else break;                                 // истински по-добър ден спира броя
        } else if (++празни > 3) break;               // дълга дупка — не гадаем
        c.setDate(c.getDate() - 1);
      }
      // 23.12 (план 32 · гл.6 Поправка 3, кръпка на bl-info): депресията има и по-светли дни — броим тежките сред
      //   последните 14 чекина (днешният m влиза), не само поредните. Стои ПРЕДИ „вчера“, за да не го скрие
      //   „Вчера слънце, днес облак“. ПЪТ НАЗАД: махни блока (rooms_predi_v19.js).
      if (m <= 1) {
        // (сверка 23.12): по плана — последните 14 ЧЕКИНА, не 14 календарни дни; пропуснатите дни не крият тежките
        let тежки = 1, записи = 1; const д14 = new Date();
        for (let i = 1; i < 120 && записи < 14; i++) { д14.setDate(д14.getDate() - 1); const з = checkins[localDate(д14)]; if (!з || typeof з.m !== 'number') continue; записи++; if (з.m <= 1) тежки++; }
        if (тежки >= 10) return 'Виждам, че в ' + тежки + ' от последните ' + записи + ' записа ти е тежко. Това вече не е „лош период“ — ' +
          'толкова дълга тежест се показва на лекар. Не защото си слаба, а защото има помощ. 🤍';
      }
      if (вчера && typeof вчера.m === 'number') {
        if (m >= 3 && вчера.m <= 1) return 'След вчерашния тежък ден — днес грееш. Толкова се радвам. 🌈';
        if (m <= 1 && вчера.m >= 3) return 'Вчера слънце, днес облак — и това е майчинството. Тук съм. 🤍';
        if (m > вчера.m) return 'По-светло от вчера — виждам те. 🌤️';
      }
      // 📉 22.07 (мега одит): при дълга серия тежки дни приложението
      // ПООЩРЯВАШЕ броя („Това е сила 💜“), а на 3 места в базата обещава
      // „ако е с теб повече от две седмици — на лекар“. Обещание, което кодът
      // никога не изпълняваше. Две седмици е границата, на която спираме да
      // ръкопляскаме и казваме честното.
      if (m <= 1 && серия + 1 >= 14) {
        return 'Виждам, че от ' + (серия + 1) + ' дни ти е тежко. Това вече не е „лош период“ — ' +
               'толкова дълга тежест се показва на лекар. Не защото си слаба, а защото има помощ. 🤍';
      }
      if (m <= 1 && серия >= 2) return (серия + 1) + ' поредни дни идваш при себе си — дори когато е тежко. Това е сила. 💜';
      if (m >= 3 && серия >= 5) return MOOD_WORDS[m] + ' Ден ' + (серия + 1) + ' поред за теб.';
    } catch (e) {}
    // 🟠 25.08: при непознато настроение връщаше undefined и в „Как си днес“
    //    се изписваше буквално „undefined“ на мястото на топлия отговор.
    return MOOD_WORDS[m] || 'Добре че си тук. 💜';
  }

  // ═══════════════ 📖 ДНЕВНИКЪТ НА МАМА ═══════════════

  function renderJournal(root) {

    /* ── 1. Днешният чекин ── */
    // 🔴 11.08 капанът на снимката: прочетено при РИСУВАНЕ, записвано при клик.
    //    Ако стаята е нарисувана два пъти, втората карта записва старата си
    //    снимка отгоре. Затова се чете ПРЯСНО точно преди записа.
    let checkins = load('bl_checkins', {});
    const t = today();
    const c1 = el('section', 'jr-card ck-card');
    c1.appendChild(el('h4', 'jr-title', 'Как си днес? 💜 <span class="jr-sub">30 секунди, само за теб</span>'));

    /* ── П5 CK1: дъгата на настроенията — емоцията се ИЗБИРА с плъзгане ── */
    const ARC_Y = [26, 10, 0, 10, 26];   // краищата на дъгата са по-ниско — полукръг
    const ИМЕНА = ['много тежко', 'тъжно', 'горе-долу', 'добре', 'чудесно'];
    const arc = el('div', 'ck-arc');
    arc.setAttribute('aria-label', 'Как си днес — докосни или плъзни до личицето');
    const orb = el('span', 'ck-orb');
    orb.setAttribute('aria-hidden', 'true');
    arc.appendChild(orb);
    const btns = MOODS.map((m, i) => {
      const b = el('button', 'ck-st', '<span class="ck-e">' + m + '</span>');
      b.type = 'button';
      b.style.left = (10 + i * 20) + '%';                    // статично място — НЕ се анимира
      b.style.setProperty('--cky', ARC_Y[i] + 'px');
      b.querySelector('.ck-e').style.setProperty('--ckd', (i * 0.6) + 's');
      b.setAttribute('aria-label', ИМЕНА[i]);
      b.addEventListener('click', () => избери(i));
      arc.appendChild(b);
      return b;
    });
    c1.appendChild(arc);
    const reply = el('p', 'jr-reply', checkins[t] ? живДума(checkins[t].m, checkins) : '');   // 30.12 (v1103): беше '&nbsp;' — празният ред държеше ~70 px дупка под заглавието (правилото :empty в pl-dnevnik.css не го хващаше)
    c1.appendChild(reply);
    // 23.12 (гл.6 Поправка 3): когато отговорът казва „показва на лекар“ — един бутон към статията за знаците
    const лекарБ = el('button', 'jr-chip v32d-lekar', '💜 Следродилна депресия: знаците ›'); лекарБ.type = 'button'; лекарБ.style.minHeight = '44px';
    лекарБ.addEventListener('click', () => { if (window.BL_ARTICLES && BL_ARTICLES.open) BL_ARTICLES.open('lib-3ad31147'); });
    const лекарЧип = () => { лекарБ.hidden = !/показва на лекар/.test(reply.textContent); };
    c1.appendChild(лекарБ); лекарЧип();

    let текущ = checkins[t] ? checkins[t].m : -1;
    function светниОрб(i, следвай) {
      const b = btns[i]; if (!b || !arc.offsetWidth) return;   // скрита стая → мълчи
      orb.classList.toggle('ck-orb-snap', !следвай);
      orb.style.transform = 'translate(' + (b.offsetLeft + b.offsetWidth / 2) + 'px,' + ARC_Y[i] + 'px)';
      orb.style.opacity = 1;
    }
    function избери(i) {
      текущ = i;
      btns.forEach((x, j) => x.classList.toggle('picked', j === i));
      светниОрб(i, false);
      c1._mood = i;                                            // записът чете същото поле
      reply.classList.remove('bl-rp-in'); void reply.offsetWidth;
      reply.textContent = живДума(i, checkins);                // CK2: отговор от някой, който помни
      лекарЧип();
      reply.classList.add('bl-rp-in');
      if (window.BL_FX) BL_FX.buzz(6);
    }
    // пръстът тегли по дъгата — орбът тече отдолу; пускаш → избра
    const къмИндекс = px => {
      const r = arc.getBoundingClientRect();
      return Math.round(Math.min(1, Math.max(0, (px - r.left - r.width * 0.1) / (r.width * 0.8))) * (MOODS.length - 1));
    };
    let влачи = false;
    arc.addEventListener('pointerdown', e => { влачи = true; светниОрб(къмИндекс(e.clientX), true); });
    arc.addEventListener('pointermove', e => { if (влачи) светниОрб(къмИндекс(e.clientX), true); });
    arc.addEventListener('pointerup', e => { if (влачи) { влачи = false; избери(къмИндекс(e.clientX)); } });
    arc.addEventListener('pointercancel', () => { влачи = false; });
    if (текущ >= 0) setTimeout(() => { btns[текущ].classList.add('picked'); светниОрб(текущ, true); }, 60);

    const enRow = el('div', 'jr-energy');
    enRow.appendChild(el('span', 'jr-elabel', '🔋 Енергия'));
    const range = el('input', 'jr-range');
    range.type = 'range'; range.min = 0; range.max = 100;
    range.value = checkins[t] ? checkins[t].e : 50;
    // ♿ 11.08 (клавиатура-четец): плъзгачът се четеше като голо число от 0 до 100
    //    — надписът „🔋 Енергия" стои до него, но не сочи към него.
    range.setAttribute('aria-label', 'Енергия днес, в проценти');
    range.setAttribute('aria-valuetext', range.value + '%');
    const eVal = el('span', 'jr-eval', range.value + '%');
    range.addEventListener('input', () => { eVal.textContent = range.value + '%'; range.setAttribute('aria-valuetext', range.value + '%'); });
    enRow.appendChild(range); enRow.appendChild(eVal);
    c1.appendChild(enRow);

    const word = el('input', 'jr-word');
    word.type = 'text'; word.maxLength = 40;
    word.placeholder = 'Една дума за деня… (по желание)';
    if (checkins[t] && checkins[t].w) word.value = checkins[t].w;
    c1.appendChild(word);

    const saveBtn = el('button', 'jr-btn', checkins[t] ? 'Обнови ✔' : 'Запиши 💜');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', () => {
      const m = c1._mood !== undefined ? c1._mood : (checkins[t] ? checkins[t].m : undefined);
      if (m === undefined) {
        reply.textContent = 'Първо си избери личице 😊';
        // 💜 15.11 (чат „екрани“): под тефтера „Днес за теб“ (pl-dnevnik.js) дъгата тук е скрита
        //   (css/pl-start.css „ЕДИН РЕД ЛИЧИЦА“) — личицата са горе в тефтера → водим дотам.
        //   Видима ли е дъгата (няма тефтер / правилото е махнато) — нищо не мърда, както преди.
        //   ПЪТ НАЗАД: махни редовете от „💜 15.11“ до `if (тефтер) …` включително.
        const тефтер = !arc.offsetWidth && c1.parentElement && c1.parentElement.querySelector(':scope > .pl-dn .pl-dn-moods');
        if (тефтер) тефтер.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      checkins = load('bl_checkins', {});   // пресен прочит ПРЕДИ записа
      checkins[t] = { m, e: +range.value, w: word.value.trim() };
      // 🔴🔴 25.08 (ИЗМЕРЕНО с пълна памет): това е ЯДРОТО на приложението —
      //    минутката за мама. Бутонът казваше „Записано! 💜“, пускаше конфети и
      //    рисуваше звездата в седмицата ДОРИ когато записът е паднал. Мама с
      //    натрупани 40 дни серия щеше да види как денят ѝ „се записва“ и
      //    изчезва. Празникът и седмицата идват СЛЕД записа.
      //    ПЪТ НАЗАД: махаш `if (!…) { … return; }` и връщаш голото save.
      if (!save('bl_checkins', checkins)) {
        delete checkins[t];
        reply.textContent = 'Не можах да го запазя — виж съобщението горе. Личицето ти още е избрано, опитай пак. 💜';
        return;
      }
      // П5 CK4: празнуваме слънцето, ПРЕГРЪЩАМЕ тъгата (без конфети върху тежък ден)
      const тихо = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!тихо && window.BL_FX) {
        if (m >= 3) { BL_FX.confetti(c1, 12); BL_FX.buzz(8); }
        else if (m <= 1) {
          BL_FX.buzz(12);
          const х = el('span', 'ck-hug');
          c1.appendChild(х);
          х.addEventListener('animationend', () => х.remove());
        }
      }
      saveBtn.textContent = 'Записано! 💜';
      // г12 №186: тежкият ден първо отваря ВРАТА, чак после игра.
      // 🔍 скептик 05.08: беше `if (m <= 1) … = false` — врата, която се отваря,
      //    но никога не се затваря. Мама записва 😩, после се коригира на 🥰 и
      //    поканата „разкажи ми“ виси над хубавия ѝ ден. Присвояваме и в двете
      //    посоки, точно както при отварянето на стаята (редът долу).
      къмЛуна.hidden = !(m <= 1);
      // 12.5.1: тежко личице или изтощена батерия → балончето ПОКАНВА
      // (не изскача). Веднъж на ден, и само ако игрите не са изключени.
      if ((m <= 1 || +range.value <= 25) && window.BL_GAMES2) {
        setTimeout(() => BL_GAMES2.покани('Тежичко е днес. Искаш ли 30 секунди на нищо?'), 1400);
      }
      drawWeek();
      setTimeout(() => { saveBtn.textContent = 'Обнови ✔'; }, 1600);
    });
    c1.appendChild(saveBtn);

    // г12 №186: досега тежкото личице водеше САМО до покана за игра. Сега под
    // картата стои тиха, незадължителна врата към Луна — без предварително
    // написан текст и без никой да брои дали мама я е натиснала.
    const къмЛуна = el('button', 'jr-chip', '🌙 Искаш ли да ми разкажеш?');
    къмЛуна.type = 'button';
    къмЛуна.hidden = !(checkins[t] && checkins[t].m <= 1);
    къмЛуна.addEventListener('click', () => {
      if (window.MamaHelper && MamaHelper.showTab) MamaHelper.showTab('chat');
    });
    c1.appendChild(къмЛуна);

    // П5 CK5: седмицата ПОМНИ — клетките се оцветяват в тона на деня,
    // а докосването връща собствените ѝ думи (най-евтиният „уау").
    const week = el('div', 'jr-week');
    c1.appendChild(el('p', 'jr-weekcap', 'Твоята седмица: <span class="jr-sub">докосни ден — той помни</span>'));
    c1.appendChild(week);
    const ехо = el('p', 'ck-echo', '');       // денят се връща: думата ѝ, енергията ѝ
    c1.appendChild(ехо);
    function drawWeek() {
      week.innerHTML = '';
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const key = localDate(d);
        const rec = checkins[key];
        // 🟠 25.08: при запис без настроение класът ставаше „ck-dundefined“, а
        //    съдържанието — undefined (el() пропуска html===undefined → празна
        //    кутийка). Денят се показва като неотбелязан, което той и е.
        const cell = el('button', 'jr-day' + (key === t ? ' today' : '') + (имаЛице(rec) ? ' ck-d' + rec.m : ''), лице(rec));
        cell.type = 'button';
        // 20.12 (обиколка G3.15): седем еднакви „·“ без опора — под всяка кутийка денят от седмицата
        cell.insertAdjacentHTML('beforeend', '<small class="jr-dow" style="display:block;font-size:10px;line-height:1;opacity:.75;margin-top:2px">' + d.toLocaleDateString('bg-BG', { weekday: 'short' }).slice(0, 2) + '</small>');
        // ♿ 11.08 (клавиатура-четец): подсказката беше суровата дата „2026-08-11",
        //    а навсякъде другаде в стаята датите са по нашенски. Седемте кутийки
        //    се четяха като „точка, точка, точка".
        const пони = key.slice(8, 10) + '.' + key.slice(5, 7);
        cell.title = пони;
        cell.setAttribute('aria-label', пони + (rec ? ' — има записано' : ''));
        cell.addEventListener('click', () => {
          if (rec) {
            // w е текст на мама → само textContent, никога innerHTML
            ехо.textContent = (rec.w ? '„' + rec.w + '“ · ' : '') + '🔋 ' + (rec.e != null ? rec.e : '–') + '% · ' + key.slice(8, 10) + '.' + key.slice(5, 7);
          } else {
            // 22.07 (жива обиколка): лентата обещава „докосни ден — той помни“,
            // а празните дни бяха мъртви бутони — мама чука и нищо. Сега денят
            // отговаря честно. И БЕЗ упрек: неотбелязан ден не е провал.
            const ден = key.slice(8, 10) + '.' + key.slice(5, 7);
            ехо.textContent = key === t
              ? 'Днес още не си се отбелязала. Когато имаш 30 секунди — горе е. 💜'
              : ден + ' е останал неотбелязан. Няма страшно — не всеки ден се записва.';
          }
          ехо.classList.remove('bl-rp-in'); void ехо.offsetWidth;
          ехо.classList.add('bl-rp-in');
          if (window.BL_FX) BL_FX.buzz(4);
        });
        week.appendChild(cell);
      }
    }
    drawWeek();
    root.appendChild(c1);

    /* ── 2. Време за мен ── */
    const c2 = el('section', 'jr-card');
    c2.appendChild(el('h4', 'jr-title', 'Време за мен ⏰ <span class="jr-sub">открадни си минутки — заслужаваш ги</span>'));

    const clock = el('div', 'jr-clock', '00:00');
    c2.appendChild(clock);
    const timerBtn = el('button', 'jr-btn jr-timerbtn', '▶ Започни моето време');
    timerBtn.type = 'button';
    c2.appendChild(timerBtn);

    const quick = el('div', 'jr-quick');
    [5, 15, 30].forEach(min => {
      const q = el('button', 'jr-chip', `+${min} мин`);
      q.type = 'button';
      q.addEventListener('click', () => { addMinutes(min); pot.classList.add('pop'); setTimeout(() => pot.classList.remove('pop'), 500); });
      quick.appendChild(q);
    });
    c2.appendChild(quick);

    const pot = el('p', 'jr-pot', '');
    c2.appendChild(pot);

    function weekData() {
      let w = load('bl_metime', { week: monday(), minutes: 0 });
      if (w.week !== monday()) w = { week: monday(), minutes: 0 };
      return w;
    }
    function addMinutes(n) {
      const w = weekData();
      w.minutes += n;
      save('bl_metime', w);
      drawPot();
    }
    // г12 №81: похвалата беше стъпаловидна — нива, до които много майки не
    // стигат, и всеки понеделник броячът пада на нула. Касичката вече само
    // ОПИСВА, без присъда: при 0 мълчи, при >0 казва числото без оценка.
    function praise(min) {
      if (!min) return '';
      return `Тази седмица: ${min} мин, които бяха твои.`;
    }
    function drawPot() { pot.textContent = praise(weekData().minutes); }
    drawPot();

    let tick = null;
    function fmt(s) {
      const m = Math.floor(s / 60), ss = s % 60;
      return String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    }
    function refreshClock() {
      const start = load('bl_metime_start', 0);
      if (!start) return;
      clock.textContent = fmt(Math.floor((Date.now() - start) / 1000));
    }
    function setTimerUI(running) {
      timerBtn.textContent = running ? '⏸ Спри и запиши' : '▶ Започни моето време';
      timerBtn.classList.toggle('running', running);
      if (running) {
        refreshClock();
        tick = setInterval(() => {
          if (document.getElementById('roomOverlay').hidden) { clearInterval(tick); return; }
          refreshClock();
        }, 1000);
      } else if (tick) clearInterval(tick);
    }
    timerBtn.addEventListener('click', () => {
      const start = load('bl_metime_start', 0);
      if (!start) {
        save('bl_metime_start', Date.now());
        setTimerUI(true);
      } else {
        // г12 №82: без таван един забравен часовник вписваше дни като „мое време“
        const mins = Math.min(180, Math.max(1, Math.round((Date.now() - start) / 60000)));
        save('bl_metime_start', 0);
        addMinutes(mins);
        clock.textContent = '00:00';
        setTimerUI(false);
        pot.classList.add('pop'); setTimeout(() => pot.classList.remove('pop'), 500);
      }
    });
    // г12 №82: часовник, останал да върви над 4 часа, е забравен телефон,
    // не почивка. Изхвърля се тихо — без нито дума на упрек към мама.
    const започнатоОт = load('bl_metime_start', 0);
    if (започнатоОт && Date.now() - започнатоОт > 4 * 3600000) save('bl_metime_start', 0);
    setTimerUI(!!load('bl_metime_start', 0));
    root.appendChild(c2);

    /* ── 3. Малки победи ── */
    const c3 = el('section', 'jr-card');
    c3.appendChild(el('h4', 'jr-title', 'Днес успях да… <span class="jr-sub">малките победи са истинските</span>'));
    const DEFAULT_WINS = [
      '☕ Изпих си кафето топло', '🚿 Взех си душ на спокойствие', '🌳 Излязох навън',
      '🙋‍♀️ Поисках помощ', '🙅‍♀️ Казах „не“ без вина', '😂 Посмях се истински',
      '🍲 Хапнах седнала', '🌷 Стегнах тазовото дъно'   // 32 · bl-info (гл.6) · 30.12 (v1103): беше „Тазово дъно“ — единственото без действие в „Днес успях да…“
    ];
    // 🔴 11.08 капанът на снимката (виж чекина горе) — и двата ключа се четат
    //    ПРЯСНО преди записа, за да не се трие чужд запис от същия ден.
    let winsByDay = load('bl_wins', {});
    const doneToday = new Set(winsByDay[t] || []);
    let customWins = load('bl_wins_custom', []);
    const list = el('div', 'jr-wins');

    // г12 №353: своята победа мама можеше само да ДОБАВИ — печатната грешка
    // оставаше в личния ѝ списък завинаги. 🗑 само на своите редове, по
    // образеца на extras2.js:58-60 (затова и CSS вече съществува).
    function winRow(label, custom) {
      const row = el('button', 'jr-win' + (doneToday.has(label) ? ' done' : ''));
      row.type = 'button';
      row.innerHTML = `<span class="jr-check">${doneToday.has(label) ? '✔' : ''}</span> ${esc(label)}`
        + (custom ? '<span class="nt-del" role="button" aria-label="Махни тази победа" title="Махни тази победа">🗑</span>' : '');
      row.addEventListener('click', e => {
        if (custom && e.target && e.target.classList.contains('nt-del')) {
          const махни = () => {
            customWins = load('bl_wins_custom', []);   // пресен прочит ПРЕДИ записа
            const i = customWins.indexOf(label);
            if (i > -1) { customWins.splice(i, 1); save('bl_wins_custom', customWins); }
            if (doneToday.delete(label)) { winsByDay = load('bl_wins', {}); winsByDay[t] = [...doneToday]; save('bl_wins', winsByDay); }
            row.remove();
          };
          if (window.BL_UI) {
            BL_UI.confirm('Да махна ли „' + label + '“ от твоя списък?', { okText: 'Махни', cancelText: 'Остави', danger: true })
              .then(ок => { if (ок) махни(); });
          } else махни();
          return;
        }
        const бешеОтметнато = doneToday.has(label);
        if (бешеОтметнато) doneToday.delete(label); else doneToday.add(label);
        winsByDay = load('bl_wins', {});   // пресен прочит ПРЕДИ записа
        winsByDay[t] = [...doneToday];
        // 🔴 25.08 (ИЗМЕРЕНО с пълна памет): отметката ✔ се рисуваше и при паднал
        //    запис. „Месечното огледало“ отдолу брои същия ключ — мама виждаше
        //    шест отметнати победи горе и „Малки победи: 0“ долу, на един екран.
        //    При провал връщаме и паметта в главата, и вида на реда.
        if (!save('bl_wins', winsByDay)) {
          if (бешеОтметнато) doneToday.add(label); else doneToday.delete(label);
          return;
        }
        row.classList.toggle('done');
        row.querySelector('.jr-check').textContent = doneToday.has(label) ? '✔' : '';
        if (doneToday.has(label)) { row.classList.add('pop'); setTimeout(() => row.classList.remove('pop'), 500); }
      });
      return row;
    }
    DEFAULT_WINS.forEach(w => list.appendChild(winRow(w, false)));
    customWins.forEach(w => list.appendChild(winRow(w, true)));
    c3.appendChild(list);
    // 32 · гл.6 Надгр.4: до „🍲 Хапнах седнала“ — чип към статията „Цял ден не си яла нищо“ (lib-mama-hranene).
    //   Само след 13 ч и само докато не е отметнато — по-малко шум. ПЪТ НАЗАД: махни блока.
    { const ХР = '🍲 Хапнах седнала';
      const хЧ = el('button', 'jr-chip v32d-hrana-ch', '🍽️ Цял ден не си яла? Прочети ›'); хЧ.type = 'button';
      const виж = () => { хЧ.hidden = doneToday.has(ХР) || new Date().getHours() < 13 || !(window.BL_ARTICLES && BL_ARTICLES.open); };
      хЧ.addEventListener('click', () => { try { BL_ARTICLES.open('lib-mama-hranene'); } catch (e) {} });
      list.addEventListener('click', () => setTimeout(виж, 0));
      виж(); c3.appendChild(хЧ); }

    const addRow = el('div', 'jr-addrow');
    const addInp = el('input', 'jr-word');
    addInp.type = 'text'; addInp.maxLength = 60; addInp.placeholder = 'Добави своя победа…';
    const addBtn = el('button', 'jr-chip', '+ Добави');
    addBtn.type = 'button';
    // 🔇 25.08 (ИЗМЕРЕНО с натискане, dev/interaktivno_stai.js): при празно поле
    //    `if (!v) return;` правеше НУЛА промяна в екрана и НУЛА в паметта —
    //    мълчалив бутон. Точно този клас беше изчистен в rooms3.js на 12.08
    //    (единайсет бутона, вж. nudge() там), но тук беше останал. И „Enter“ от
    //    телефонната клавиатура не работеше — само тапът по „+ Добави“.
    //    ПЪТ НАЗАД: връщаш `if (!v) return;` и махаш реда с keydown.
    const хинтПобеда = el('p', 'jr-hint', '');
    const добавиПобеда = () => {
      const v = addInp.value.trim();
      if (!v) {
        хинтПобеда.textContent = 'Напиши своята победа — колкото и малка да ти се струва. 💜';
        try { addInp.focus({ preventScroll: true }); } catch (e) { try { addInp.focus(); } catch (e2) {} }
        if (window.BL_FX) BL_FX.buzz(6);
        return;
      }
      customWins = load('bl_wins_custom', []);   // пресен прочит ПРЕДИ записа
      if (customWins.some(x => String(x).toLowerCase() === v.toLowerCase())) {
        хинтПобеда.textContent = 'Тази вече е в списъка ти. 💜';
        try { addInp.focus({ preventScroll: true }); } catch (e) {}
        return;
      }
      customWins.push(v);
      // 🔴 25.08: при паднал запис редът се появяваше на екрана и полето се
      //    изчистваше — победата изглеждаше добавена, а я нямаше в паметта.
      if (!save('bl_wins_custom', customWins)) return;
      хинтПобеда.textContent = '';
      list.appendChild(winRow(v, true));
      addInp.value = '';
    };
    addBtn.addEventListener('click', добавиПобеда);
    addInp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добавиПобеда(); } });
    addRow.appendChild(addInp); addRow.appendChild(addBtn);
    c3.appendChild(addRow);
    c3.appendChild(хинтПобеда);   // причината стои ПОД реда, до който се отнася
    root.appendChild(c3);

    /* ── 4. Скъсай листа 💥 ── */
    const c4 = el('section', 'jr-card jr-tearcard');
    c4.appendChild(el('h4', 'jr-title', 'Скъсай листа 💥 <span class="jr-sub">изсипи го тук — никой никога няма да го прочете</span>'));
    const stage = el('div', 'jr-tearstage');
    const ta = el('textarea', 'jr-paper');
    ta.placeholder = 'Ядът, страхът, умората… напиши ги. После ги скъсваме заедно.';
    ta.rows = 5;
    // 🔒 ЕДИНСТВЕНОТО поле в стаите БЕЗ чернова — и то НАРОЧНО. Заглавието
    //    обещава „никой никога няма да го прочете“; чернова в localStorage би
    //    направила точно обратното. Отбелязано изрично, за да не го „поправи“
    //    следващият одит по навик (dev/interaktivno_stai.js чете този флаг).
    ta.dataset.bezChernova = '1';
    stage.appendChild(ta);
    c4.appendChild(stage);
    const tearBtn = el('button', 'jr-btn jr-tearbtn', 'Скъсай го 💥');
    tearBtn.type = 'button';
    // 🟢 26.08 — dev/pylna_pamet.js обявява този бутон за „ЧИСТИ ПОЛЕТО при
    //    ПЪЛНА ПАМЕТ". ИЗМЕРЕНО е, че НЕ Е дефект, и затова НЕ се пипа:
    //      · натиснат с текст в полето → мърдат ТОЧНО ДВА ключа, и двата чужди
    //        счетоводни: bl_carduse (брояч на ползване) и bl_bub_offer
    //        (js/games2.js:384 — „веднъж на ден" за балончето).
    //      · текстът на мама не се озовава НИКЪДЕ в паметта — проверено с
    //        обхождане на целия склад след натискането.
    //    Тоест `писа: true` в уреда идва от ЧУЖД запис, не от този текст.
    //    Тук изчистването на полето Е ПРОДУКТЪТ: листът се къса и си отива.
    //    „Поправка" по желязното правило би оставила яда на мама на екрана и
    //    би намекнала, че някъде е запазен — точно обратното на обещанието
    //    в заглавието („никой никога няма да го прочете“).
    //    ПЪТ НАЗАД: няма какво да се връща — нищо не е сменяно.
    const after = el('p', 'jr-after', '');
    tearBtn.addEventListener('click', () => {
      const txt = ta.value.trim();
      if (!txt) { after.textContent = 'Първо го изсипи на листа. 😉'; return; }
      // строшаваме листа на ленти, които падат — текстът НЕ се записва никъде
      const rect = ta.getBoundingClientRect();
      const strips = 5;
      for (let i = 0; i < strips; i++) {
        const s = el('div', 'jr-strip');
        s.style.left = (i * (100 / strips)) + '%';
        s.style.width = (100 / strips) + '%';
        s.style.setProperty('--dx', ((i - 2) * 24) + 'px');
        s.style.setProperty('--dr', ((i % 2 ? 1 : -1) * (14 + i * 6)) + 'deg');
        s.style.animationDelay = (i * 0.05) + 's';
        const inner = el('div', 'jr-stripin', '');
        inner.textContent = txt;
        inner.style.width = rect.width + 'px';
        inner.style.marginLeft = (-i * (rect.width / strips)) + 'px';
        s.appendChild(inner);
        stage.appendChild(s);
        setTimeout(() => s.remove(), 1400);
      }
      ta.value = '';
      ta.classList.add('torn');
      setTimeout(() => ta.classList.remove('torn'), 1200);
      after.textContent = 'Скъсано. Отиде си завинаги. Издишай… 💜';
      setTimeout(() => { after.textContent = ''; }, 6000);
      // 12.5.1: точно СЛЕД скъсването — ръцете още треперят. Балончето
      // предлага 30 секунди на нищо. Ако не иска, махва го с един ✕.
      if (window.BL_GAMES2) setTimeout(() => BL_GAMES2.покани('Изсипа го. Искаш ли и 30 секунди на нищо?'), 2600);
    });
    c4.appendChild(tearBtn);
    c4.appendChild(after);
    root.appendChild(c4);

    /* ── 5. Три хубави неща (благодарствен дневник) ── */
    const c5 = el('section', 'jr-card');
    c5.appendChild(el('h4', 'jr-title', 'Три хубави неща 🙏 <span class="jr-sub">най-простата практика срещу сивите дни</span>'));
    // 🔴 11.08 капанът на снимката (виж чекина горе)
    let grat = load('bl_gratitude', {});
    const gToday = grat[t] || ['', '', ''];
    const gInputs = [];
    for (let i = 0; i < 3; i++) {
      const gi = el('input', 'jr-word');
      gi.type = 'text'; gi.maxLength = 80; gi.placeholder = ['1. Днес се зарадвах на…', '2. Благодарна съм за…', '3. Малка хубост беше…'][i];
      gi.value = gToday[i] || '';
      gi.addEventListener('input', () => {
        grat = load('bl_gratitude', {});   // пресен прочит ПРЕДИ записа
        grat[t] = gInputs.map(x => x.value.trim());
        const пълни = grat[t].every(v => v);
        if (grat[t].every(v => !v)) delete grat[t];
        save('bl_gratitude', grat);
        // проход 4: ритуал с естествен край (3 реда) заслужава момент на затваряне,
        // както „Малката разходка" празнува 3/3. Веднъж на ден + мъничка серия.
        if (пълни && c5.dataset.done !== t) {
          c5.dataset.done = t;
          const дни = Object.keys(grat).filter(d => (grat[d] || []).every(v => v)).sort();
          let серия = 0; const днес0 = new Date(t);
          for (let k = 0; k < дни.length; k++) { const ок = new Date(new Date(t) - k * 86400000).toISOString().slice(0, 10); if (дни.includes(ок)) серия++; else break; }
          if (window.BL_FX) { BL_FX.confetti(c5); BL_FX.cheer(серия > 1 ? 'Трите за днес — готови! 🎉 ' + серия + ' вечери подред' : 'Трите за днес — готови! 🎉'); }
        }
      });
      gInputs.push(gi); c5.appendChild(gi);
    }
    root.appendChild(c5);

    /* ── 6. Банка с идеи за разпускане ── */
    const RELAX = {
      5:  ['Дишане 4-7-8: вдишай 4, задръж 7, издишай 8 — три пъти.', 'Пусни любима песен и я изслушай със затворени очи.', 'Чаша чай на терасата, без телефон.', 'Разтегни врата и раменете бавно.', 'Напиши едно нещо, за което си благодарна.'],
      15: ['Маска за лице + топла вода.', 'Обади се на приятелка само за да си побъбрите.', 'Кратка разходка около блока, само ти.', 'Прочети няколко страници от книга.', 'Направи си любимото кафе и го изпий топло, седнала.'],
      30: ['Дълга топла вана.', 'Гледай епизод от нещо леко и любимо.', 'Следобеден сън без чувство за вина.', 'Йога или лека тренировка от видео.', 'Излез сама — кафене, магазин, каквото те зарежда.']
    };
    const c6 = el('section', 'jr-card');
    c6.appendChild(el('h4', 'jr-title', 'Банка с идеи за разпускане 🌸 <span class="jr-sub">когато мозъкът е твърде уморен да измисли</span>'));
    const relaxRow = el('div', 'jr-quick');
    const relaxOut = el('div', 'jr-relaxout', '');
    [5, 15, 30].forEach(mins => {
      const b = el('button', 'jr-chip', `Имам ${mins} мин`); b.type = 'button';
      b.addEventListener('click', () => {
        const pool = RELAX[mins];
        relaxOut.innerHTML = `<div class="jr-relaxcard">💛 ${pool[Math.floor(Math.random() * pool.length)]}</div>`;
        relaxOut.firstChild.classList.add('pop');
      });
      relaxRow.appendChild(b);
    });
    c6.appendChild(relaxRow); c6.appendChild(relaxOut);
    root.appendChild(c6);

    /* ── 7. Капсули на времето ── */
    const c7 = el('section', 'jr-card');
    c7.appendChild(el('h4', 'jr-title', 'Капсули на времето 💌 <span class="jr-sub">писма, запечатани с днешната дата</span>'));
    // 🔴 11.08 капанът на снимката (виж чекина горе)
    let capsules = load('bl_capsules', []);
    const capType = el('div', 'jr-quick');
    let toWhom = 'baby';
    // 32 · 2 Съкращаване 1: писмото „до себе си след година“ живее в „Жената в мен“ (women2.js „Писмо до мен след година“);
    //    тук чипът води дотам и пренася написаното, ако там е празно. Старите капсули до себе си си стоят и се отварят.
    //    ПЪТ НАЗАД: върни ['self', '💜 До себе си след 1 г.'] в масива и махни „към себе си“.
    [['baby', '👶 До бебето'], ['self', '💜 До себе си → „Писмо до мен“']].forEach(([v, lbl]) => {
      const b = el('button', 'jr-chip' + (v === 'baby' ? ' on' : '') + (v === 'self' ? ' v32d-cap-sebe' : ''), lbl); b.type = 'button';
      if (v === 'self') { b.addEventListener('click', къмСебеСи); capType.appendChild(b); return; }
      b.addEventListener('click', () => { capType.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); toWhom = v; кога.hidden = v !== 'baby'; });
      capType.appendChild(b);
    });
    function къмСебеСи() { отвориКартаВ('Жената в мен', /Писмо до мен след година/, (capText && capText.value || '').trim()); }
    // 2 Съкращаване 1 + Подредба 2: отваря стая и стига до картата ѝ (разгъва, по желание попълва празното поле, мига)
    function отвориКартаВ(стая, рег, текст) {
      if (!window.MamaHelper) return;
      const тук = c7.isConnected && ((document.getElementById('roTitle') || {}).textContent || '').trim() === стая;
      if (!тук) MamaHelper.open(стая);   // същата стая → без презареждане, само до картата
      let опит = 0;
      const намери = () => {
        const к = [...document.querySelectorAll('#roRoom section.jr-card')].find(x => рег.test((x.querySelector('.jr-title') || x).textContent.slice(0, 60)));
        if (!к) { if (++опит < 20) setTimeout(намери, 150); return; }
        if (к.classList.contains('folded')) { const ф = к.querySelector('.fold-btn'); if (ф) ф.click(); }
        const та = к.querySelector('textarea'); if (та && текст && !та.value.trim()) { та.value = текст; та.dispatchEvent(new Event('input', { bubbles: true })); }
        // картите отгоре са с content-visibility и сменят височината си при приближаване → довършвам, докато горният ръб застане
        let н = 0, пипна = false; const спри = () => { пипна = true; }; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(с => document.addEventListener(с, спри, { once: true, capture: true, passive: true }));
        const дотам = () => { if (!к.isConnected || пипна) return; const т = к.getBoundingClientRect().top; if (т < 0 || т > 160) к.scrollIntoView({ block: 'start' }); if (++н < 14) setTimeout(дотам, 200); };
        дотам();
        к.classList.add('v32d-flash'); setTimeout(() => к.classList.remove('v32d-flash'), 1700);
      };
      setTimeout(намери, 300);
    }
    c7.appendChild(capType);
    // 💌 32 · 2.П11: писмото до бебето вече е ЗАПЕЧАТАНО до дата, която мама избира (по подразбиране — 18-ият
    //    рожден ден). Досега unlock = днес → в същата секунда пишеше „· виж“. ПЪТ НАЗАД: махни блока до „// /2.П11“
    //    и върни `: t` в реда за unlock.
    const рожд = (() => { try { const б = load('bl_baby', {}) || {}; const д = б.birth ? new Date(б.birth + 'T12:00:00') : null; return д && !isNaN(д) ? д : null; } catch (e) { return null; } })();
    const слГод = n => { const б = рожд || new Date(); const д = new Date(б); д.setFullYear(б.getFullYear() + n); if (!рожд) д.setTime(Date.now() + n * 365.25 * 86400000); return localDate(д); };
    const кога = el('div', 'jr-quick v32d-cap-koga'); кога.setAttribute('role', 'group'); кога.setAttribute('aria-label', 'Кога да се отвори писмото');
    кога.appendChild(el('span', 'jr-elabel', 'Отваря се:'));
    let отключи = слГод(18);
    const кДата = el('input', 'jr-word v32d-cap-d'); кДата.type = 'date'; кДата.min = localDate(new Date(Date.now() + 86400000)); кДата.value = отключи; кДата.setAttribute('aria-label', 'Друга дата за отваряне');
    // 32 · 2.Н8: + „първия учебен ден“ — 15 септември на годината, в която детето навършва 7 (без рождена дата — след 7 г.)
    [[18, рожд ? 'на 18-ия рожден ден' : 'след 18 години'], [7, рожд ? 'на първия учебен ден' : 'след 7 години'], [1, рожд ? 'на първия рожден ден' : 'след 1 година']].forEach(([n, л], i) => {
      const д = n === 7 && рожд ? (рожд.getFullYear() + 7) + '-09-15' : слГод(n); if (д <= t) return;
      const б = el('button', 'jr-chip' + (i === 0 ? ' on' : ''), л); б.type = 'button'; б.style.minHeight = '44px';
      б.addEventListener('click', () => { кога.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); б.classList.add('on'); отключи = д; кДата.value = д; });
      кога.appendChild(б);
    });
    кДата.addEventListener('change', () => { if (кДата.value && кДата.value > t) { отключи = кДата.value; кога.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); } });
    кога.appendChild(кДата);
    c7.appendChild(кога);
    // /2.П11
    const capText = el('textarea', 'jr-paper'); capText.rows = 4; capText.placeholder = 'Скъпо мое… (напиши каквото сърцето ти диктува)';
    // 🔴 25.08: най-дългият текст в тази стая нямаше НИКАКВА чернова. Мама пише
    //    писмо до бебето си, някой я вика, тя затваря стаята — и текстът го няма.
    //    Съседните полета (писмата в rooms3.js:284, бележката за прегледа) отдавна
    //    пазят чернова през `data-draft` (daily.js:513 записва на всяко писане).
    //    ПЪТ НАЗАД: махаш двата реда по-долу и реда `save('bl_draft_capsule','')`.
    capText.dataset.draft = 'bl_draft_capsule';
    capText.value = load('bl_draft_capsule', '');
    c7.appendChild(capText);
    // ── 32 · 2.Н9: „+ 📸 снимка“ и „+ 🎙️ глас до 2 мин“ — пазят се в bl_capsule_media {at: {img, a}} (медия, не в bl_capsules).
    //    ПЪТ НАЗАД: махни блока до „/2.Н9“, „медия“ при запечатването и в drawCaps/отварянето (rooms_predi_N9.js).
    const медия = { img: null, a: null };
    const капМед = el('div', 'v32d-cap-add');
    const мФайл = document.createElement('input'); мФайл.type = 'file'; мФайл.accept = 'image/*'; мФайл.hidden = true;
    const мСн = el('button', 'jr-chip', '+ 📸 снимка'); мСн.type = 'button';
    const мГл = el('button', 'jr-chip', '+ 🎙️ глас до 2 мин'); мГл.type = 'button';
    const мСт = el('div', 'v32d-cap-med');
    [мСн, мГл].forEach(б => { б.style.minHeight = '44px'; });
    let мЗап = null, мЗвук = null;
    const мПиши = () => {
      мСн.textContent = медия.img ? '📸 смени снимката' : '+ 📸 снимка';
      if (!мЗап) мГл.textContent = медия.a ? '🎙️ запиши наново' : '+ 🎙️ глас до 2 мин';
      мСт.innerHTML = (медия.img ? '<span class="v32d-cap-th"><img src="' + медия.img + '" alt="Снимката към писмото"><button type="button" class="jr-chip" data-m="img" aria-label="Махни снимката">✕</button></span>' : '')
        + (медия.a ? '<span class="v32d-cap-gl"><button type="button" class="jr-chip" data-m="play">▶ гласът</button><button type="button" class="jr-chip" data-m="a" aria-label="Махни гласа">✕</button></span>' : '');
      мСт.querySelectorAll('[data-m]').forEach(б => б.addEventListener('click', () => {
        if (б.dataset.m === 'play') { if (мЗвук) { мЗвук.pause(); мЗвук = null; б.textContent = '▶ гласът'; return; } try { мЗвук = new Audio(медия.a); if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(мЗвук, б); б.textContent = '⏸'; мЗвук.onended = () => { мЗвук = null; б.textContent = '▶ гласът'; }; const п = мЗвук.play(); if (п && п.catch) п.catch(() => {}); } catch (e) {} return; }
        медия[б.dataset.m] = null; мПиши();
      }));
    };
    мСн.addEventListener('click', () => мФайл.click());
    мФайл.addEventListener('change', () => {
      const f = мФайл.files && мФайл.files[0]; мФайл.value = ''; if (!f || !window.BL_EXPR || !BL_EXPR.shrinkImage) return;
      BL_EXPR.shrinkImage(f, 720, url => { медия.img = url; мПиши(); }, () => { capHint.textContent = 'Снимката не се отвори — пробвай друга.'; });
    });
    мГл.addEventListener('click', async () => {
      if (мЗап) { мЗап.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { capHint.textContent = 'Този телефон не дава запис оттук.'; return; }
      let поток; try { поток = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { capHint.textContent = 'Нямам достъп до микрофона — разреши го в настройките на браузъра.'; return; }
      const части = [], от = Date.now(); let оп = {}; try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) оп = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 32000 }; } catch (e) {}
      try { мЗап = new MediaRecorder(поток, оп); } catch (e) { мЗап = new MediaRecorder(поток); }
      мЗап.ondataavailable = e => { if (e.data && e.data.size) части.push(e.data); };
      const тик = setInterval(() => { const s = Math.round((Date.now() - от) / 1000); мГл.textContent = '⏹ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' · спри'; if (s >= 120 && мЗап && мЗап.state === 'recording') мЗап.stop(); }, 250);
      мЗап.onstop = () => {
        clearInterval(тик); поток.getTracks().forEach(т => т.stop()); мЗап = null;
        if (Date.now() - от < 1000 || !части.length) { мПиши(); capHint.textContent = 'Прекалено кратко — пробвай пак.'; return; }
        const рд = new FileReader(); рд.onload = () => { медия.a = рд.result; мПиши(); }; рд.readAsDataURL(new Blob(части, { type: части[0].type || 'audio/webm' }));
      };
      мЗап.start(250); мГл.textContent = '⏹ 0:00 · спри';
    });
    // 32 · 2 Ново 8: „+ 👵 глас от рода“ — избира готов запис от bl_voice_rod (баба/дядо) и го слага като гласа на капсулата
    const мРод = el('button', 'jr-chip', '+ 👵 глас от рода'); мРод.type = 'button'; мРод.style.minHeight = '44px';
    const мРодСп = el('div', 'v32d-cap-rod'); мРодСп.hidden = true;
    мРод.addEventListener('click', () => {
      const сп = (load('bl_voice_rod', []) || []).filter(x => x && x.a);
      if (!сп.length) { capHint.textContent = 'Още няма запис от баба или дядо — „Гласови бележки“ → 👵 родът.'; return; }
      мРодСп.hidden = !мРодСп.hidden; мРодСп.innerHTML = '';
      сп.slice().sort((a, b) => (+b.ts || 0) - (+a.ts || 0)).slice(0, 8).forEach(x => { const б = el('button', 'jr-chip', '👵 ' + esc(String(x.label || 'запис').slice(0, 60))); б.type = 'button'; б.style.minHeight = '44px'; б.addEventListener('click', () => { медия.a = x.a; мРодСп.hidden = true; мПиши(); capHint.textContent = '✔ Гласът е към писмото.'; }); мРодСп.appendChild(б); });
    });
    капМед.appendChild(мСн); капМед.appendChild(мГл); капМед.appendChild(мРод); капМед.appendChild(мФайл);
    капМед.appendChild(мРодСп);
    c7.appendChild(капМед); c7.appendChild(мСт);
    // /2.Н9
    const sealBtn = el('button', 'jr-btn', 'Запечатай капсулата 💌'); sealBtn.type = 'button';
    const capHint = el('p', 'jr-hint', '');
    const capList = el('div', 'jr-caplist');
    sealBtn.addEventListener('click', () => {
      const txt = capText.value.trim();
      // 🔇 25.08 (ИЗМЕРЕНО): празно поле → бутонът правеше НИЩО и не казваше нищо.
      if (!txt) {
        capHint.textContent = 'Още е празно. Може да е само едно изречение — то ще му стигне. 💌';
        try { capText.focus({ preventScroll: true }); } catch (e) { try { capText.focus(); } catch (e2) {} }
        if (window.BL_FX) BL_FX.buzz(6);
        return;
      }
      capHint.textContent = '';
      const unlock = toWhom === 'self' ? localDate(new Date(Date.now() + 365 * 86400000)) : (отключи > t ? отключи : слГод(18));
      capsules = load('bl_capsules', []);   // пресен прочит ПРЕДИ записа
      const сегаАт = Date.now();
      // 2.Н9: снимката и гласът — в медийния ключ, капсулата носи само знак „м“
      if (медия.img || медия.a) { const м = load('bl_capsule_media', {}) || {}; м[сегаАт] = { img: медия.img || null, a: медия.a || null }; if (!save('bl_capsule_media', м)) { capHint.textContent = 'Няма място за снимката/гласа — махни ги или освободи място.'; return; } }
      capsules.push(Object.assign({ to: toWhom, text: txt, sealed: t, unlock, at: сегаАт }, (медия.img || медия.a) ? { м: 1 } : {}));
      // 🔴🔴 25.08: полето се изчистваше и се празнуваше „Капсулата е запечатана“
      //    ДОРИ когато записът е паднал — писмото изчезваше и от паметта, и от
      //    екрана. Празникът идва СЛЕД записа, не вместо него.
      if (!save('bl_capsules', capsules)) return;
      save('bl_draft_capsule', '');
      capText.value = '';
      медия.img = null; медия.a = null; мПиши();   // 2.Н9
      // 32 · 2 Анимация 3: вместо конфети — плюшен плик се затваря и отгоре пада восъчен печат с датата (600 ms);
      //    редът „🔒 отваря се на …“ влиза след това. Записът е вече направен. Reduced-motion — само редът.
      //    ПЪТ НАЗАД: върни „BL_FX.confetti(sealBtn)“ и махни „запечатай(…)“.
      if (window.BL_FX) BL_FX.cheer('Капсулата е запечатана 💌');
      drawCaps();
      запечатай(unlock);
    });
    function запечатай(отв) {
      const нов = capList.querySelector('.v32d-caprow');
      const безД = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (безД || !document.body.animate) return;
      if (нов) { нов.style.opacity = '0'; setTimeout(() => { нов.style.opacity = ''; if (нов.animate) нов.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); }, 900); }
      const д = new Date(отв); const дт = isNaN(д) ? '' : String(д.getDate()).padStart(2, '0') + '.' + String(д.getMonth() + 1).padStart(2, '0') + '.' + д.getFullYear();
      const ст = el('div', 'v32d-seal'); ст.setAttribute('aria-hidden', 'true');
      ст.innerHTML = '<div class="v32d-seal-plik"><div class="v32d-seal-dno"></div><div class="v32d-seal-kapak"></div><div class="v32d-seal-vosuk"><b>💌</b><small>' + дт + '</small></div></div>';
      document.body.appendChild(ст);
      const к = ст.querySelector('.v32d-seal-kapak'), в = ст.querySelector('.v32d-seal-vosuk'), п = ст.querySelector('.v32d-seal-plik');
      п.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out', fill: 'both' });
      к.animate([{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }], { duration: 320, delay: 120, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
      в.animate([{ opacity: 0, transform: 'translateY(-70px) scale(1.5)' }, { opacity: 1, transform: 'translateY(0) scale(.92)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 400, easing: 'ease-in', fill: 'both' });
      ст.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 1100, fill: 'forwards' });
      setTimeout(() => ст.remove(), 1450);
    }
    c7.appendChild(sealBtn); c7.appendChild(capHint); c7.appendChild(capList);
    // 📬 32 · 2 Подредба 2: всичките писма на един списък — кое, до кого, кога, 🔒/отворено; докосване → картата в нейната
    //    стая. Ключовете НЕ се местят; заключените не показват текст. ПЪТ НАЗАД: махни „поща“ и рисувайПоща().
    const поща = el('details', 'v32d-poshta');
    c7.appendChild(поща);
    function писмата() {
      const out = [], днес = t;
      const дт = x => { const д = typeof x === 'number' ? new Date(x) : new Date(String(x).slice(0, 10) + 'T12:00'); return isNaN(д) ? null : д; };
      const б = load('bl_baby', {}) || {}, име = (б.name || '').trim(), роден = !!б.birth && б.birth <= днес;
      (load('bl_capsules', []) || []).forEach((c, i) => c && out.push({ e: c.to === 'baby' ? '👶' : '💜', кое: 'Капсула', до: c.to === 'baby' ? (име ? 'до ' + име : 'до бебето') : 'до себе си', д: дт(c.at || c.sealed), заключ: c.unlock > днес, кога: c.unlock, стая: 'Дневник на мама', рег: /Капсули на времето/, кап: i }));
      (load('bl_letters', []) || []).forEach(x => x && out.push({ e: '💞', кое: 'Писмо между нас', до: x.who === 'мама' ? 'от мама до тати' : 'от тати до мама', д: дт(x.ts), стая: 'Дневник на мама', рег: /Писма между нас/ }));
      const лб = load('bl_letter_baby', null); if (лб && лб.t) out.push({ e: '🤰', кое: 'Писмо до бебето', до: 'от бременността', д: дт(лб.ts), заключ: !роден, кога: б.birth || '', стая: 'Бременност', рег: /Писмо до бебето/ });
      Object.entries(load('bl_month_letters', {}) || {}).forEach(([ym, x]) => { if (!x || !x.t) return; const [г, м] = ym.split('-').map(Number); const мес = new Date(г, (м || 1) - 1, 1).toLocaleDateString('bg-BG', { month: 'long' }); out.push({ e: '🗓️', кое: 'Писмо за месеца · ' + мес + ' ' + г, до: име ? 'до ' + име : 'до бебето', д: дт(x.ts) || new Date(г, (м || 1) - 1, 28), стая: 'Дневник на мама', рег: /Писмо за месеца/ }); });
      (load('bl_wm_letters', []) || []).forEach(x => { if (!x || typeof x.t !== 'string') return; const д = дт(x.d); const отв = д ? localDate(new Date(+д + 365 * 86400000)) : ''; out.push({ e: '💜', кое: 'Писмо до мен след година', до: 'до себе си', д, заключ: отв > днес, кога: отв, стая: 'Жената в мен', рег: /Писмо до мен след година/ }); });
      return out.sort((a, b) => (b.д ? +b.д : 0) - (a.д ? +a.д : 0));
    }
    function рисувайПоща() {
      const сп = писмата();
      поща.hidden = !сп.length;
      if (!сп.length) { поща.innerHTML = ''; return; }
      const отв = поща.open;
      const дата = д => д ? д.toLocaleDateString('bg-BG', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
      const кДата = s => s ? new Date(s + 'T12:00').toLocaleDateString('bg-BG', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
      поща.innerHTML = '<summary class="jr-chip v32d-poshta-s">📬 Всичките писма (' + сп.length + ')</summary><ul class="v32d-poshta-l">'
        + сп.map((п, i) => '<li><button type="button" class="v32d-poshta-r" data-p="' + i + '"><span class="v32d-poshta-e" aria-hidden="true">' + п.e + '</span><span class="v32d-poshta-t"><b>' + esc(п.кое) + '</b><small>' + esc(п.до) + (п.д ? ' · ' + esc(дата(п.д)) : '') + '</small></span><span class="v32d-poshta-st">' + (п.заключ ? '🔒' + (п.кога ? ' ' + esc(кДата(п.кога)) : '') : 'отворено') + '</span></button></li>').join('') + '</ul>';
      поща.open = отв;
      поща.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => {
        const п = сп[+b.dataset.p]; if (!п) return;
        if (п.кап != null) { поща.open = false; capList.scrollIntoView({ block: 'center' }); c7.classList.add('v32d-flash'); setTimeout(() => c7.classList.remove('v32d-flash'), 1700); return; }
        отвориКартаВ(п.стая, п.рег, '');
      }));
    }
    function drawCaps() {
      try { рисувайПоща(); } catch (e) {}
      capsules = load('bl_capsules', []);   // пресен прочит при всяко рисуване
      if (!capsules.length) { capList.innerHTML = '<p class="jr-privacy">Още няма капсули. Напиши първата — сълзи гарантирани след време. 🥹</p>'; return; }
      // 32 · 2.П16: всяка капсула има „🗑 Махни“ (заключената — с потвърждение, без да показва текста) и 10 s
      //    „↺ Върни“; „✏️ Поправи“ само в първите 10 минути след запечатване. ПЪТ НАЗАД: върни стария map.
      // 32 · 2.Н8: „🔒 До Алекс · отваря се след 17 г. 3 м. · дата“ — колко остава, не само датата
      const бИме = String((load('bl_baby', {}) || {}).name || '').trim().slice(0, 30);
      const остава = u => { const д = new Date(u + 'T12:00:00'), с = new Date(); let м = (д.getFullYear() - с.getFullYear()) * 12 + д.getMonth() - с.getMonth(); if (д.getDate() < с.getDate()) м--; if (м < 1) { const с12 = new Date(с); с12.setHours(12, 0, 0, 0); const дн = Math.max(1, Math.round((д - с12) / 86400000)); return 'след ' + дн + (дн === 1 ? ' ден' : ' дни'); } const г = Math.floor(м / 12), мм = м % 12; return 'след ' + (г ? г + ' г.' : '') + (г && мм ? ' ' : '') + (мм ? мм + ' м.' : ''); };
      capList.innerHTML = capsules.slice().reverse().map((c, ri) => {
        const idx = capsules.length - 1 - ri;
        const locked = c.unlock > t;
        const who = c.to === 'baby' ? '👶 До ' + (бИме ? esc(бИме) : 'бебето') : '💜 До себе си';
        const поправи = typeof c.at === 'number' && Date.now() - c.at < 600000 ? `<button class="jr-chip v32d-cap-fix" type="button" data-fix="${idx}">✏️ Поправи</button>` : '';
        const махни = `<button class="jr-chip v32d-cap-del" type="button" data-del="${idx}"${locked ? ' data-lock="1"' : ''} aria-label="Махни капсулата ${who}">🗑</button>`;
        if (locked) return `<div class="v32d-caprow"><div class="jr-caprow locked"><span>🔒 ${who}</span><span class="jr-capdate">отваря се ${остава(c.unlock)} · ${new Date(c.unlock + 'T12:00:00').toLocaleDateString('bg-BG')}</span></div>${поправи}<button class="jr-chip v32d-cap-plik" type="button" data-plik="${idx}" aria-label="Плик за печат">🖨️ Плик</button>${махни}</div>`;
        return `<div class="v32d-caprow"><button class="jr-caprow" data-cap="${idx}"><span>💌 ${who}</span><span class="jr-capdate">${new Date(c.sealed).toLocaleDateString('bg-BG')} · виж</span></button>${поправи}${махни}</div>`;
      }).join('');
      capList.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.lock && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '🗑 Наистина? Натисни пак'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '🗑'; } }, 4000); return; }
        const всички = load('bl_capsules', []); const i = +b.dataset.del; const махната = всички[i]; if (!махната) return;
        всички.splice(i, 1); if (!save('bl_capsules', всички)) return;
        // 2.Н9: медията си отива с капсулата, „↺ Върни“ я връща
        const мВс = load('bl_capsule_media', {}) || {}; const мМах = махната.м ? мВс[махната.at] : null; if (мМах) { delete мВс[махната.at]; save('bl_capsule_media', мВс); }
        drawCaps();
        capHint.textContent = 'Махнах капсулата. ';
        const в = el('button', 'jr-chip', '↺ Върни'); в.type = 'button'; в.style.minHeight = '44px';
        в.addEventListener('click', () => { const сега = load('bl_capsules', []); сега.splice(Math.min(i, сега.length), 0, махната); if (мМах) { const м2 = load('bl_capsule_media', {}) || {}; м2[махната.at] = мМах; save('bl_capsule_media', м2); } if (save('bl_capsules', сега)) { capHint.textContent = '✔ Върнах я.'; drawCaps(); } });
        capHint.appendChild(в);
        clearTimeout(capHint._v32); capHint._v32 = setTimeout(() => { if (в.isConnected) capHint.textContent = ''; }, 10000);
      }));
      // 32 · 2 Ново 1: „🖨️ Плик“ — лист А4 на три части за сгъване: отвън „До Алекс · да се отвори на …“, отвътре писмото,
      //    датата на писане и една снимка (тази от капсулата, иначе най-близката до деня на писане). ПЪТ НАЗАД: махни бутона и този блок.
      capList.querySelectorAll('[data-plik]').forEach(b => b.addEventListener('click', () => {
        const к = load('bl_capsules', [])[+b.dataset.plik]; if (!к || !window.BL_EXPR || !BL_EXPR.печатЛист) return;
        const име = ((load('bl_baby', {}) || {}).name || '').trim();
        const до = к.to === 'baby' ? (име ? 'До ' + име : 'До моето бебе') : 'До мен';
        const мм = к.м ? (load('bl_capsule_media', {}) || {})[к.at] : null;
        let снимка = мм && мм.img;
        if (!снимка && window.BL_ALBUMI) { try { const пис = new Date(к.sealed + 'T12:00'); const вс = BL_ALBUMI.всички().filter(x => x.д && x.вид !== 'чакането'); вс.sort((x, y) => Math.abs(x.д - пис) - Math.abs(y.д - пис)); снимка = вс[0] && вс[0].img; } catch (e) {} }
        const дата = д => new Date(д + 'T12:00').toLocaleDateString('bg-BG', { day: 'numeric', month: 'long', year: 'numeric' });
        const ес = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const h = '<p class="v32d-a6-tip no-print">Сгъни листа на три по пунктира — надписът остава отгоре. Сложи го в кутия до деня на отваряне.</p>'
          + '<div class="v32d-plik"><div class="v32d-plik-vun"><p class="v32d-plik-do">' + ес(до) + '</p><p class="v32d-plik-kog">да се отвори на ' + ес(дата(к.unlock)) + '</p><p class="v32d-plik-pech">💌</p></div>'
          + '<div class="v32d-plik-vut"><p class="v32d-plik-d">Писано на ' + ес(дата(к.sealed)) + '</p><p class="v32d-plik-t">' + ес(к.text) + '</p>' + (снимка ? '<img class="v32d-plik-img" src="' + ес(снимка) + '" alt="">' : '') + '<p class="v32d-plik-p">С обич, мама</p></div></div>';
        BL_EXPR.печатЛист('Плик за капсулата', h, { cls: 'v32d-plikl', margin: '0' });
      }));
      capList.querySelectorAll('[data-fix]').forEach(b => b.addEventListener('click', () => {
        const всички = load('bl_capsules', []); const i = +b.dataset.fix; const к = всички[i]; if (!к) return;
        всички.splice(i, 1); if (!save('bl_capsules', всички)) return;
        capText.value = к.text; save('bl_draft_capsule', к.text);
        if (к.м) { const мВс = load('bl_capsule_media', {}) || {}; const мм = мВс[к.at]; if (мм) { медия.img = мм.img || null; медия.a = мм.a || null; delete мВс[к.at]; save('bl_capsule_media', мВс); мПиши(); } }   // 2.Н9
        toWhom = к.to === 'self' ? 'self' : 'baby';
        capType.querySelectorAll('.jr-chip').forEach((x, j) => x.classList.toggle('on', (j === 0) === (toWhom === 'baby')));
        кога.hidden = toWhom !== 'baby'; if (toWhom === 'baby' && к.unlock > t) { отключи = к.unlock; кДата.value = к.unlock; кога.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); }
        capHint.textContent = '✏️ Поправи и запечатай пак 💌';
        drawCaps();
        try { capText.focus({ preventScroll: false }); } catch (e) {}
      }));
      capList.querySelectorAll('[data-cap]').forEach(b => b.addEventListener('click', () => {
        const c = capsules[+b.dataset.cap];
        // капсула-писмото е емоционален момент — топъл оверлей, не студен alert
        const заглавие = (c.to === 'baby' ? '👶 До бебето' : '💜 До себе си') + ' · ' + new Date(c.sealed).toLocaleDateString('bg-BG');
        // 2.Н9: със снимка/глас — писмото, снимката от деня на писане и ▶ гласът ѝ; без тях — както досега
        const мм = c.м ? (load('bl_capsule_media', {}) || {})[c.at] : null;
        if (мм && (мм.img || мм.a)) { отвориКапсула(c, заглавие, мм); return; }
        if (window.BL_UI) BL_UI.note(c.text, { title: заглавие, okText: 'Затвори 💜' });
        else alert(заглавие + '\n\n' + c.text);
      }));
    }
    // 2.Н9: отворената капсула със снимка и глас — собствен лист; „Назад“ го затваря (BL_НАЗАД)
    function отвориКапсула(c, заглавие, мм) {
      let ов = document.getElementById('v32dCapOv');
      if (!ов) { ов = el('div', 'v32d-cap-ov'); ов.id = 'v32dCapOv'; ов.setAttribute('role', 'dialog'); ов.setAttribute('aria-modal', 'true'); document.body.appendChild(ов); }
      ов.innerHTML = '<div class="v32d-cap-in"><h3></h3>' + (мм.img ? '<img class="v32d-cap-img" alt="Снимката от деня на писмото">' : '') + '<p class="v32d-cap-t"></p>' + (мм.a ? '<button type="button" class="jr-btn v32d-cap-pl">▶ Гласът на мама</button>' : '') + '<button type="button" class="jr-chip v32d-cap-x">Затвори 💜</button></div>';
      ов.querySelector('h3').textContent = заглавие; ов.querySelector('.v32d-cap-t').textContent = c.text;
      if (мм.img) ов.querySelector('.v32d-cap-img').src = мм.img;
      let зв = null;
      const спри = () => { if (зв) { зв.pause(); зв = null; } };
      const пл = ов.querySelector('.v32d-cap-pl');
      if (пл) пл.addEventListener('click', () => { if (зв) { спри(); пл.textContent = '▶ Гласът на мама'; return; } try { зв = new Audio(мм.a); if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(зв); пл.textContent = '⏸ спри'; зв.onended = () => { зв = null; пл.textContent = '▶ Гласът на мама'; }; const п = зв.play(); if (п && п.catch) п.catch(() => {}); } catch (e) {} });
      const затвори = отИст => { спри(); ов.hidden = true; if (!отИст && window.BL_НАЗАД) BL_НАЗАД.затворен('капсула'); };
      ов.querySelector('.v32d-cap-x').addEventListener('click', () => затвори(false));
      ов.hidden = false;
      if (window.BL_НАЗАД) BL_НАЗАД.отвори('капсула', () => затвори(true));
      try { ов.querySelector('.v32d-cap-x').focus({ preventScroll: true }); } catch (e) {}
    }
    drawCaps();
    root.appendChild(c7);

    /* ── 8. Месечно огледало ── */
    const c8 = el('section', 'jr-card');
    c8.appendChild(el('h4', 'jr-title', 'Месечното огледало 📊 <span class="jr-sub">твоят месец с един поглед</span>'));
    const mirror = el('div', 'jr-mirror');
    (function () {
      const now = new Date(), ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
      const cks = load('bl_checkins', {});
      const days = Object.keys(cks).filter(k => k.startsWith(ym));
      // 🟠 25.08 (ИЗМЕРЕНО): един запис без настроение правеше средното NaN и
      //    редът пишеше „Средно настроение undefined“, а вълната — „undefined 🙂“.
      //    Броим само истинските лица; денят пак се брои за „минутка за теб“.
      const moods = days.filter(k => имаЛице(cks[k])).map(k => cks[k].m);
      const avg = moods.length ? (moods.reduce((a, b) => a + b, 0) / moods.length) : null;
      const wave = days.slice(-14).map(k => лице(cks[k])).join(' ');
      const me = load('bl_metime', { minutes: 0 });
      const winsAll = load('bl_wins', {});
      const winCount = Object.keys(winsAll).filter(k => k.startsWith(ym)).reduce((a, k) => a + winsAll[k].length, 0);
      mirror.innerHTML =
        `<div class="jr-mrow"><span>Минутки за теб този месец</span><strong>${days.length}</strong></div>` +
        (avg !== null ? `<div class="jr-mrow"><span>Средно настроение</span><strong>${MOODS[Math.round(avg)] || '·'}</strong></div>` : '') +
        (wave ? `<div class="jr-wave">${wave}</div>` : '') +
        `<div class="jr-mrow"><span>„Мое време“ (седмица)</span><strong>${me.minutes} мин</strong></div>` +
        `<div class="jr-mrow"><span>Малки победи</span><strong>${winCount}</strong></div>` +
        (days.length ? `<p class="jr-mnote">Виждаш ли? Лошите дни минават, добрите остават. 💜</p>` : `<p class="jr-privacy">Отделяй си минутка всеки ден — тук ще се рисува твоят месец.</p>`);
    })();
    c8.appendChild(mirror);
    root.appendChild(c8);

    // г12 №282: този ред беше гол <p> — не .jr-card. polish.js събира само
    // `:scope > .jr-card`, после изчиства root, значи най-силното обещание
    // на стаята не стигаше до мама НИКОГА. Сега е карта и оцелява.
    const c9 = el('section', 'jr-card');
    // 🔍 скептик 05.08: подзаглавието беше ДУМА ПО ДУМА същото като изречението
    //    отдолу („никой друг не го вижда — дори ние“) — обещанието се казваше
    //    два пъти в една карта. Казва се веднъж, с пълния глас.
    c9.appendChild(el('h4', 'jr-title', 'Само твое 🔒 <span class="jr-sub">тук пишеш свободно</span>'));
    c9.appendChild(el('p', 'jr-privacy', '🔒 Всичко тук живее само на твоя телефон. Никой друг не го вижда — дори ние.'));
    // 25.11 (одит G-12 бележниците): със знамето същото изречение стои в „Свободна страница ✍️“
    //   (rooms2.js notesCard) — отделната карта се крие. ПЪТ НАЗАД: window.BL_BELEZHNIK_EDNO = false.
    if (!window.BL_BELEZHNIK_EDNO) root.appendChild(c9);
  }

  // 🗑️ renderSos (45 реда) МАХНАТ — беше присвоен тук, но rooms2.js веднага
  // го презаписваше с renderHealth (Object.assign, rooms2:1243). Мъртъв код
  // от самото начало (одит-флот П23, проход 1 тема 9). Здраве се рисува от
  // renderHealth + пакетите; „Здраве и SOS" се добавя от rooms2, не оттук.
  window.ROOM_FEATURES = {
    'Дневник на мама': renderJournal
  };
})();
