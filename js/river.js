// ═══════════════════════════════════════════════════════════
// 🌊 РЕКАТА НА ВРЕМЕТО — „Историята ни“ (мега план 12, Н1)
// Агрегатор: събира миговете от ЦЯЛОТО приложение в една река.
// Никой не пише в нея — тя сама чете всичко. Ретроактивно!
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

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
  // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): проверката за форма пазеше САМО
  //    масив-срещу-обект. Ключ с ЧИСЛО по подразбиране (bl_metime_start = 0)
  //    приемаше {} спокойно — после „сега минус {}" даваше NaN и на екрана
  //    на мама светеше часовник „NaN:NaN". простФормат пази и трите прости
  //    вида. Числов низ („15") се ПРЕВРЪЩА, не се хвърля — стари версии са
  //    пазили числа като низове и изхвърлянето би загубило истински данни.
  //    Връща undefined, когато няма мнение — не null, защото null е законна
  //    стойност по подразбиране на много места тук.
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
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; const прим = простФормат(v, d); if (прим !== undefined) return прим; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return безДупки(v); } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => localDate(new Date());
  const getBaby = () => load('bl_baby', { name: '', birth: '' });
  const MOODS = ['😩', '😔', '😐', '🙂', '🥰'];
  const trim = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

  // ── Събирачът: всеки източник пуска лодки [{ts, e, txt, img?}] ──
  // 32 · 2.П15: на „Днес“ collect() се вика до 6 пъти подред (hero, mountMemory, изплувайСпомен) и всеки път
  //    чете всички ключове и медията. Резултатът се пази 1 секунда; реката и добавянето на миг четат наново.
  //    ПЪТ НАЗАД: махни обвивката collect() и преименувай collectСвеж обратно на collect.
  let кешR = null, кешДо = 0;
  function collect() {
    if (кешR && Date.now() < кешДо) return кешR.slice();
    кешR = collectСвеж(); кешДо = Date.now() + 1000;
    return кешR.slice();
  }
  function collectСвеж() {
    const R = [];
    const baby = getBaby();
    const nm = baby.name || 'Бебето';

    // дневникът
    // 32 · 8.12 (одит): при заключен ПИН написаното в Дневника и в „Жената в мен“ не се чете в Историята —
    //   остава само, че го има, с 🔒. ПЪТ НАЗАД: тайно = false.
    const тайно = !!(window.BL_PIN && BL_PIN.тайно && BL_PIN.тайно());
    const тайноWm = тайно && !!(BL_PIN.стая && BL_PIN.стая('Жената в мен'));
    load('bl_freepage', []).forEach(x => x && x.d && R.push({ ts: x.d, e: '✍️', txt: тайно ? 'Страница в дневника 🔒' : trim(x.t, 100) }));
    // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): единственият ред тук БЕЗ `x && x.d`.
    //    При крив запис (напр. масив от числа, внесено копие) в Реката влизаше
    //    лодка „„undefined“ undefined · Invalid Date" — карта, която се строи,
    //    но показва глупост. Съседните редове вече се пазят точно така.
    //    ПЪТ НАЗАД: махаш `x && x.d &&` от началото.
    load('bl_prompt_log', []).forEach(x => x && x.d && R.push({ ts: x.d, e: '💭', txt: '„' + trim(x.q, 46) + '“ — ' + (тайно ? 'отговорих 🔒' : trim(x.t, 70)) }));
    // (преглед): при пауза (загуба) и „Въпроси за лекаря“ от Бременност не изплуват — стаята ги крие, Реката също
    const пауза90 = !!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused());
    [['bl_notes_baby', '📝'], ['bl_notes_food', '🥄'], ['bl_notes_health', '🩺'], ['bl_notes_dev', '🧸'], ['bl_notes_preg', '🤰'], ['bl_notes_tools', '🛠️']]
      .filter(([k]) => !(k === 'bl_notes_preg' && пауза90))
      .forEach(([k, e]) => load(k, []).forEach(x => x && x.d && R.push({ ts: x.d, e, txt: trim(x.t, 90) })));
    // проход 4: смехът на деня влиза в Реката — „Всичките са в Реката" вече е истина
    // (bl_laughs форма {t,d}, d е низ-дата → през T12:00 за коректно число-ts).
    load('bl_laughs', []).forEach(x => x && x.d && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '😄', txt: trim(x.t, 90) }));
    Object.entries(load('bl_checkins', {})).forEach(([d, r]) => {
      if (r && r.w) R.push({ ts: new Date(d + 'T12:00').getTime(), e: MOODS[r.m] || '💜', txt: 'Думата на деня: „' + trim(r.w, 30) + '“' });
    });
    // г12 №354: „Три хубави неща“ се пишеше всяка вечер, а картата показва САМО
    // днешния запис — вчерашният беше недостъпен завинаги. Вече тече в Реката.
    Object.entries(load('bl_gratitude', {})).forEach(([d, arr]) => {
      const хубави = (Array.isArray(arr) ? arr : []).filter(Boolean);
      if (хубави.length) R.push({ ts: new Date(d + 'T12:00').getTime(), e: '🙏', txt: 'Три хубави неща: ' + trim(хубави.join(' · '), 90) });
    });
    load('bl_letters', []).forEach(x => x && R.push({ ts: x.ts, e: '💌', txt: (x.who === 'мама' ? '🌸 мама' : '🧢 тати') + ' остави писмо' + (тайно ? ' 🔒' : ': ' + trim(x.t, 60)) }));
    const lb = load('bl_letter_baby', null);
    if (lb) R.push({ ts: lb.ts, e: '💌', txt: 'Мама запечата писмо до ' + nm + ' 💜' });
    // (преглед): гласовите от „Дневник на мама“ са зад ПИН-а — със заключено: без звук и без надпис
    load('bl_voice', []).forEach(x => x && R.push(тайно ? { ts: x.ts, e: '🎙️', txt: 'Гласова бележка 🔒' } : { ts: x.ts, au: x.a, e: '🎙️', txt: 'Гласова бележка на мама' }));
    // гласовите складове от rooms15 — иначе записите ѝ не се появяват в лентата
    load('bl_voice_diary', []).forEach(x => x && R.push(тайно ? { ts: x.ts, e: '🎙️', txt: 'Гласов дневник 🔒' } : { ts: x.ts, au: x.a, e: '🎙️', txt: 'Гласов дневник на мама' + (x.label ? ' · ' + x.label : '') }));
    // 32 · 8.19 (одит): при пауза (загуба) бременните мигове не изплуват — нито в Историята, нито в „На този ден“ (BL_SPOMEN)
    if (!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused())) load('bl_voice_womb', []).forEach(x => x && R.push({ ts: x.ts, au: x.a, e: '🤰', txt: 'Гласово писмо в корема' + (x.label ? ' · ' + x.label : '') }));
    load('bl_voice_songs', []).forEach(x => x && R.push({ ts: x.ts, au: x.a, e: '🎵', txt: 'Песничка с гласа на мама' + (x.label ? ' · ' + x.label : '') }));
    load('bl_voice_rod', []).forEach(x => x && R.push({ ts: x.ts, au: x.a, e: '👵', txt: 'Гласът на рода' + (x.label ? ' · ' + x.label : '') }));   // 32 · 2 Ново 8

    // 💃 стая 8 — жената, не майката. Тези мигове са нейни, не на бебето.
    load('bl_wm_firsts', []).forEach(x => x && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '🌟', txt: 'Първо за МЕН' + (тайноWm ? ' 🔒' : ': ' + trim(x.t, 60)), big: true }));
    load('bl_wm_bucket', []).forEach(x => { if (x.done && x.d) R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '🔥', txt: 'Отметнах от списъка' + (тайноWm ? ' 🔒' : ': ' + trim(x.t, 55)), big: true }); });
    load('bl_wm_letters', []).forEach(x => x && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '💌', txt: 'Запечата писмо до себе си след година' }));
    load('bl_wm_moonwish', []).concat(load('bl_moonwish', [])).forEach(x => x && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '🌑', txt: тайноWm ? 'Новолуние: желание 🔒' : 'Новолуние: „' + trim(x.t, 50) + '“' }));
    load('bl_wm_compl', []).forEach(x => x && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '💌', txt: тайноWm ? 'Комплимент 🔒' : 'Комплимент от ' + trim(x.w || 'някого', 16) + ': „' + trim(x.t, 44) + '“' }));
    Object.entries(load('bl_wm_last', {})).forEach(([k, d]) => d && R.push({ ts: new Date(d + 'T12:00').getTime(), e: '💋', txt: 'Отделих си време за: ' + k }));
    // 5.7: по-новите кътчета на стая 8 — реката още не ги знаеше
    load('bl_wm_mirror', []).forEach(x => x && x.d && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '🪞', txt: 'Днес се харесах' }));
    load('bl_wm_places', []).forEach(x => x && x.d && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: x.k === 'was' ? '📍' : '✨', txt: (x.k === 'was' ? 'Била съм' : 'Искам да ида') + (тайноWm ? ' 🔒' : ': ' + trim(x.t, 40)), big: x.k === 'was' }));

    // 🔬 стая 9 — какво открих за бебето си сама
    (load('bl_lab', {}).done || []).forEach(x => x && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '🔬', txt: 'Открих: ' + trim(x.t, 60), big: true }));
    load('bl_lab_timeline', []).forEach(x => x && x.d && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '🕵️', txt: 'Отбелязах промяна: ' + trim(x.t, 55) }));
    load('bl_lab_flipped', []).forEach(x => { if (x && x.back) R.push({ ts: new Date(x.back + 'T12:00').getTime(), e: '🔄', txt: '„' + trim(x.t, 40) + '“ се върна', big: true }); });

    // 👩 профилът + седмичните награди + второто съкровище
    const мама = load('bl_mama', null);
    if (мама && мама.d) R.push({ ts: new Date(мама.d + 'T12:00').getTime(), e: мама.emoji || '🌸', txt: 'Създаде профила си', big: true });
    const б2 = load('bl_baby2', null);
    if (б2 && б2.d) R.push({ ts: new Date(б2.d + 'T12:00').getTime(), e: '🍼', txt: 'Добави ' + (б2.name || 'второ съкровище') + ' в семейството', big: true });
    load('bl_goal_stickers', []).forEach(x => x && x.d && R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: x.e || '🏆', txt: 'Цел постигната: ' + trim(x.n, 45) }));

    // растежът и грижите
    // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): трите реда отдолу бяха БЕЗ пазача
    //    `x && x.…`, който съседните им редове имат. При крив запис в Реката
    //    влизаха лодки „: undefined кг (undefined-и персентил)" с Invalid Date.
    //    Пазачът е същият като на съседите — нищо ново, само последователно.
    //    ПЪТ НАЗАД: махаш `x && x.d &&` / `x && x.ts &&` от началото на реда.
    // 🔴🔴 26.08 (ИЗМЕРЕНО): запис с ВАЛИДНА дата, но празни числа минаваше
    //    и през двете нива защита — `load` чисти само дупки в масива, а
    //    отсяването на ред 203 гледа само датата. На реката на мама
    //    излизаше лодка „Мия: null кг (null-и персентил)".
    //    Пазачът `x && x.d` НЕ помага тук: датата е наред, липсва ТЕГЛОТО.
    //    Затова се проверява самата стойност, която влиза в текста, а
    //    персентилът просто отпада, ако го няма — вместо да пише „null-и".
    //    ПЪТ НАЗАД: върни едноредовата версия от git.
    load('bl_growth', []).forEach(x => {
      if (!x || !x.d || x.w == null || x.w === '') return;
      const прц = (x.p == null || x.p === '') ? '' : ' (' + x.p + '-и перцентил)';
      R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '📏', txt: nm + ': ' + x.w + ' кг' + прц });
    });
    Object.entries(load('bl_firsts', {})).forEach(([f, d]) => { if (d) R.push({ ts: new Date(d + 'T12:00').getTime(), e: '🌟', txt: 'ПЪРВО: ' + trim(f, 60), big: true }); });
    Object.entries(load('bl_teeth_d', {})).forEach(([i, ts]) => ts && R.push({ ts, e: '🦷', txt: 'Ново зъбче проби! (' + (load('bl_teeth', []).length) + ' общо)', big: true }));
    Object.entries(load('bl_ms_d', {})).forEach(([id, ts]) => {
      const lbl = { motor: 'едро моторно', fine: 'фино моторно', speech: 'говор', social: 'социално' }[id.split('_')[1]] || 'умение';
      R.push({ ts, e: '🧸', txt: 'Ново умение разцъфна (' + lbl + ', ~' + id.split('_')[0] + ' м.)' });
    });
    // v1054 (MS4): звукът на второто дете носи dete: 2 — под неговото име
    load('bl_baby_sounds', []).forEach(x => x && x.ts && R.push({ ts: x.ts, au: x.a, e: '🎙️', txt: 'Звуков миг: ' + (x.label || 'запис') + ' на ' + (x.dete === 2 && window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2() ? (BL_CHAS.имеЗаЕкран ? BL_CHAS.имеЗаЕкран(2) : BL_CHAS.имеДете(2)) : nm) }));

    // храната
    // 24.12 (v1050 · част Б): храните се пазят отделно за всяко дете (bl_tried_d / bl_tried_d@2).
    //   При две деца Реката събира и второто, а мигът носи името на детето И за двете
    //   („Опитахме яйце 😋 · Мия“), за да не се чете като на първото. Ключовете са литерали
    //   (не BL_DK): Реката е обща, не следва избраното дете. Реакцията се чете от bl_tried на
    //   СЪЩОТО дете и вече веднъж за дете, не за всяка храна. Едно дете → текстът е точно както преди.
    //   ПЪТ НАЗАД: върни едноредовия forEach от river_predi_B.js (ред 170) на мястото на блока.
    {
      const Чх = window.BL_CHAS, двеХ = !!(Чх && Чх.има2 && Чх.има2());
      // неясните стари храни (мама още не е казала чии са — BL_ALERGII.неясни) остават БЕЗ име: може да са на другото дете
      const снХ = (двеХ && window.BL_ALERGII && BL_ALERGII.неясни && BL_ALERGII.неясни()) ? ((((BL_ALERGII.отговор() || {}).снимка) || {}).bl_tried_d || {}) : {};
      (двеХ ? [1, 2] : [1]).forEach(дх => {
        const сф = дх === 2 ? '@2' : '', реак = load('bl_tried' + сф, {});
        const чие = двеХ ? ' · ' + (Чх.имеЗаЕкран ? Чх.имеЗаЕкран(дх) : Чх.имеДете(дх)) : '';
        Object.entries(load('bl_tried_d' + сф, {})).forEach(([f, ts]) => {
          if (!ts) return;
          const т = 'Опитахме ' + trim(f, 30) + ' ' + (реак[f] || '');
          R.push({ ts, e: '🥄', txt: (двеХ && !(дх === 1 && f in снХ)) ? т.trim() + чие : т, дете: дх });
        });
      });
    }
    load('bl_food_faces', []).forEach(x => x && x.ts && R.push({ ts: x.ts, e: '😋', txt: 'Гримасата при „' + trim(x.note, 24) + '“', img: x.img }));

    // лексиконът (със задна дата само ако имаме кога)
    const lex = load('bl_baby_lexicon', {});
    Object.entries(load('bl_lex_d', {})).forEach(([q, ts]) => { if (lex[q]) R.push({ ts, e: '🌟', txt: 'Лексиконът: „' + trim(q, 40) + '“ → ' + trim(lex[q], 50) }); });

    // снимките
    const dph = load('bl_dayphoto', {});
    Object.entries(dph).forEach(([d, img]) => img && R.push({ ts: new Date(d + 'T12:00').getTime(), e: '📸', txt: 'Снимката на деня', img }));
    if (baby.birth) {
      Object.entries(load('bl_photos', {})).forEach(([m, img]) => {
        const dd = BL_DATE.addMonths(baby.birth, +m);
        R.push({ ts: dd.getTime(), e: '📸', txt: m === '0' ? nm + ' се роди! 🎉' : 'Фото-лентата: ' + m + ' м.', img, big: m === '0' });
      });
    }
    const lmp = window.BL_EXPECT ? BL_EXPECT.lmp() : load('bl_lmp', '');
    if (lmp) Object.entries(load('bl_bump', {})).forEach(([w, img]) => {
      const dd = new Date(lmp); dd.setDate(dd.getDate() + w * 7);
      R.push({ ts: dd.getTime(), e: '🤰', txt: 'Коремчето на ' + (window.BL_BROI ? BL_BROI(w, 'седмица', 'седмици') : w + ' ' + (w === 1 ? 'седмица' : 'седмици')), img });
    });
    // Б10.4 (план 20): ехо-снимките и наддаването също са част от Историята
    // 32 · 8.19: и ехото е зад паузата, като кантара по-долу
    const наПауза = !!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused());
    if (!наПауза) load('bl_echo', []).forEach(x => {
      if (!x) return;
      const ts = x.ts || (lmp && x.w ? new Date(lmp).getTime() + x.w * 604800000 : 0);
      // г07/32: писачът (Ехо-албумът) слага думите на мама в поле `t`, а тук се
      //   четеше `note` — винаги undefined, значи бележката ѝ изчезваше.
      //   `|| x.note` е за стари записи, ако някъде има такива.
      const бележка = x.t || x.note;
      if (ts) R.push({ ts, e: '🩻', txt: 'Ехо' + (x.w ? ' на ' + x.w + '-та седмица' : '') + (бележка ? ': „' + trim(бележка, 40) + '“' : ''), img: x.img, big: true });
    });
    // г07/341: коремчето се крие при пауза (гейтът `if (lmp)` отгоре), а кантарът
    //   продължаваше да пише седмицата. Един и същи списък, едно и също правило.
    if (!наПауза) load('bl_pregw', []).forEach(x => {
      // 🔴 26.08: `x && x.d` пази ДАТАТА, но не и килограмите — запис с
      //    валидна дата и празно тегло даваше „Кантарът: undefined кг".
      //    Проверява се стойността, която ВЛИЗА в текста.
      if (x && x.d && x.kg != null && x.kg !== '') R.push({ ts: new Date(x.d + 'T12:00').getTime(), e: '📈', txt: 'Кантарът: ' + x.kg + ' кг' + (x.w ? ' (' + x.w + '-та с.)' : '') });
    });
    // 🔴 05.08 (СКЕПТИКЪТ към №181): rooms3.js вече ПРЕЛИВА bl_art в
    //    bl_art_months (еднократно, флаг bl_art_merged). Двата реда четяха без
    //    дедуп → всяка стара драскулка изплуваше ДВА пъти в Реката, веднъж като
    //    „Творба“ и веднъж като „Рисунка“, с една и съща снимка и един и същи ts.
    //    Авторът на №181 го записа като известна цена; тя се плаща тук.
    const _артTs = new Set();
    load('bl_art', []).forEach(x => { if (!x) return; _артTs.add(x.ts); R.push({ ts: x.ts, e: '🎨', txt: 'Творба: „' + trim(x.note || 'без име', 30) + '“', img: x.img }); });
    load('bl_art_months', []).forEach(x => { if (!x || _артTs.has(x.ts)) return; R.push({ ts: x.ts, e: '🎨', txt: 'Рисунка: „' + trim(x.note || 'без име', 30) + '“', img: x.img }); });

    // развитието и книжките
    load('bl_books', []).forEach(x => x && R.push({ ts: x.ts, e: '📚', txt: 'Нова книжка: ' + trim(x.t, 46) + (x.fav ? ' 💜' : '') }));

    // месечнините — синтетични, от рождената дата
    if (baby.birth) {
      for (let m = 1; m <= 36; m++) {
        const dd = BL_DATE.addMonths(baby.birth, m);   // v1054 (MS5): самият низ — местна дата
        if (dd > new Date()) break;
        // 32 · 2.Съкр4: месечнината вече е значка в заглавието на месеца („Декември 2026 · 9 месеца“) и не пълни
        //    реката — броячът брои само истински мигове. Рождените дни остават. ПЪТ НАЗАД: махни реда с continue.
        if (m % 12 !== 0) continue;
        const lbl = (m / 12) + (m / 12 === 1 ? ' годинка' : ' годинки') + '! 🎂🎉';
        R.push({ ts: dd.getTime(), e: '🎂', txt: nm + ': ' + lbl, big: true });
      }
    }

    // 12.9.7: миговете, които мама добавя РЪЧНО — не всичко се улавя само
    load('bl_river_manual', []).forEach(x => x && x.ts && R.push({ ts: x.ts, e: x.e || '💜', txt: trim(x.t, 90), big: true, manual: true }));

    R.sort((a, b) => b.ts - a.ts);
    return R.filter(x => x.ts && !isNaN(x.ts) && x.ts <= Date.now() + 86400000);
  }

  // ── Оверлеят „Историята ни“ ──
  function openRiver() {
    let ov = document.getElementById('riverOverlay');
    if (!ov) { ov = el('div', 'rv-overlay'); ov.id = 'riverOverlay'; document.body.appendChild(ov); }
    const R = collectСвеж(); кешR = R.slice(); кешДо = Date.now() + 1000;
    const baby = getBaby();
    let html = `<div class="rv-panel" role="dialog" aria-modal="true" aria-label="Историята ни"><div class="rv-head"><h3>🌊 Историята ни</h3>
      <span class="rv-count">${window.BL_BROI ? BL_BROI(R.length, 'миг', 'мига') : R.length + ' ' + (R.length === 1 ? 'миг' : 'мига')}</span><button class="rv-close" type="button" aria-label="Затвори реката">✕</button></div>
      <div class="rv-add">
        <div class="rv-addrow">
          <div class="rv-emo" id="rvEmo">${[['💜','обич'],['🌟','гордост'],['😂','смях'],['🥹','разчувствах се'],['🎉','празник'],['📸','снимка']].map(([e, име], i) => `<button type="button" class="rv-emob${i === 0 ? ' on' : ''}" data-e="${e}" aria-label="${име}" aria-pressed="${i === 0 ? 'true' : 'false'}">${e}</button>`).join('')}</div>
          <input class="rv-addinp" id="rvAddInp" type="text" maxlength="90" placeholder="Добави миг ръчно… (напр. „първи път каза дядо“)">
          <button class="rv-addbtn" id="rvAddBtn" type="button" aria-label="Добави мига в реката">+</button>
        </div>
      </div>`;
    // 12.9.1 + 12.9.2: търсене и рафтове — реката при 200+ мига иначе е
    // само за скролване, не за намиране
    html += `<div class="rv-tools">
        <input class="rv-search" id="rvSearch" type="search" placeholder="🔍 Търси в реката… (дядо, зъбче, ягода)">
        <div class="rv-filters">
          <button class="rv-f on" data-f="all" type="button">Всички</button>
          <button class="rv-f" data-f="big" type="button">🌟 Големите</button>
          <button class="rv-f" data-f="img" type="button">📸 Снимки</button>
          <button class="rv-f" data-f="au" type="button">🎙️ Гласове</button>
        </div>
      </div>`;
    // 12.9.5: лентата със снимки — реката като фотолента, най-новите напред
    const снимки = R.filter(x => x.img);
    if (снимки.length > 2) {
      html += `<div class="rv-strip" id="rvStrip">${снимки.slice(0, 30).map(x =>
        // 🟡 12.08: съседният ред (rv-img, по-долу) минава през esc() и пуска
        //    само data:/blob: — тук същата снимка влизаше сурова в атрибута.
        //    Едно правило за един и същи адрес.
        `<img src="${esc(x.img)}" alt="" loading="lazy" data-ts="${esc(String(x.ts))}">`).join('')}</div>`;
    }
    html += `<div class="rv-scroll">`;
    let последенМесец = '';
    if (!R.length) {
      html += `<p class="rv-empty">Реката е още изворче. 🌱 Всяка снимка, дума, зъбче и мерене се влива тук — само̀.
        Върни се след първите мигове и ще видиш как тече историята ви.</p>`;
    } else {
      // 32 · 2.П15: първо се рисуват последните 3 месеца (поне 40 мига); останалите — на порции при скрол
      //    (IntersectionObserver), или наведнъж при търсене/рафт/разказ/лента. ПЪТ НАЗАД: върни R.forEach.
      const праг = Date.now() - 92 * 86400000;
      let първи = R.findIndex(x => x.ts < праг); if (първи < 0) първи = R.length;
      първи = Math.min(R.length, Math.max(40, първи));
      html += редовеHtml(0, първи);
      if (първи < R.length) html += `<div class="v32d-rv-more" data-from="${първи}" aria-hidden="true"></div>`;
      html += `<p class="rv-source">Реката се пълни сама — от дневника, снимките, зъбките, храните, уменията… 🌊</p>`;
    }
    function редовеHtml(от, до) {
      let h = '';
      R.slice(от, до).forEach((x, j) => {
        const i = от + j;
        const d = new Date(x.ts);
        // 32 · 2.П3: „декември 2026 г.“ + capitalize в mega.css даваше „Декември 2026 Г.“ → месецът с главна от тук, без „г.“
        const мсц = d.toLocaleDateString('bg-BG', { month: 'long' });
        const mKey = мсц.charAt(0).toUpperCase() + мсц.slice(1) + ' ' + d.getFullYear();
        const ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        if (mKey !== последенМесец) {
          // 12.9.4: месецът може да се разкаже — ✨ до заглавието
          h += `<div class="rv-month" data-mk="${mKey}" data-ym="${ym}">${mKey}${месечнинаЗначка(ym)}
            <button class="rv-story-b" type="button" data-mk="${mKey}" data-ym="${ym}" aria-label="Месецът на ${esc(baby.name || 'бебето')}">✨</button></div>`;
          последенМесец = mKey;
        }
        // 32 · 2 Анимация 1: първите 12 реда влизат един след друг по 30 ms (--i), останалите — без анимация (css/v32d-den.css)
        h += `<div class="rv-row${x.big ? ' rv-big' : ''}${j < 12 ? '' : ' v32d-rv-tiho'}"${j < 12 ? ` style="--i:${j}"` : ''} data-i="${i}" data-mk="${mKey}"
            data-q="${esc(x.txt.toLowerCase())}"${x.big ? ' data-big="1"' : ''}${x.img ? ' data-img="1"' : ''}${гласЛи(x) ? ' data-au="1"' : ''}${x.manual ? ' data-man="1"' : ''} data-ts="${x.ts}">
          <span class="rv-e">${esc(x.e)}</span>
          <div class="rv-body"><span class="rv-txt">${esc(x.txt)}</span>
          ${x.img && /^(data:image\/|blob:)/.test(x.img) ? `<img class="rv-img" src="${esc(x.img)}" alt="" loading="lazy">` : ''}
          <span class="rv-d">${d.toLocaleDateString('bg-BG')}
          ${гласЛи(x) ? `<button class="v32d-rv-play" type="button" data-i="${i}" aria-label="Пусни записа">▶</button>` : ''}${x.manual ? `<button class="v32d-rv-ed" type="button" data-i="${i}" aria-label="Поправи или махни мига">✏️</button>` : ''}${x.big ? `<button class="rv-share" type="button" data-i="${i}" aria-label="Сподели мига">📤</button>` : ''}</span></div></div>`;
      });
      return h;
    }
    html += `</div></div>`;
    ov.innerHTML = html;
    // 32 · 2.Н23: един глас наведнъж; затварянето на реката го спира
    let звук = null, звукБ = null;
    function сприГлас() { if (звук) { try { звук.pause(); } catch (e) {} } if (звукБ) { звукБ.textContent = '▶'; звукБ.setAttribute('aria-label', 'Пусни записа'); } звук = null; звукБ = null; }
    function пусниГлас(b, x) {
      if (!x || !x.au) return;
      if (звукБ === b) { сприГлас(); return; }
      сприГлас();
      try { звук = new Audio(x.au); if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(звук, b); звукБ = b; b.textContent = '⏸'; b.setAttribute('aria-label', 'Спри записа'); звук.onended = сприГлас; const п = звук.play(); if (п && п.catch) п.catch(сприГлас); } catch (e) { сприГлас(); }
    }
    ov._v32спри = сприГлас;
    // 32 · 2.Н22: ръчният миг — поправи текста или „🗑 Махни“ с 10 s връщане
    function поправиМиг(b, x) {
      const ред = b.closest('.rv-row'); if (!ред || !x || ред.querySelector('.v32d-rv-edf')) return;
      const ф = el('div', 'v32d-rv-edf');
      ф.innerHTML = '<input type="text" maxlength="90" aria-label="Текстът на мига"><button type="button" class="jr-chip v32d-ok">✔ Запази</button><button type="button" class="jr-chip v32d-del">🗑 Махни</button>';
      const вх = ф.querySelector('input'); вх.value = x.txt;
      ред.querySelector('.rv-body').appendChild(ф); вх.focus();
      const запази = () => {
        const т = вх.value.trim(); if (!т) { вх.focus(); return; }
        const сп = load('bl_river_manual', []); const з = сп.find(y => y && y.ts === x.ts); if (!з) return;
        з.t = т.slice(0, 90); save('bl_river_manual', сп);
        x.txt = з.t; ред.querySelector('.rv-txt').textContent = з.t; ред.dataset.q = з.t.toLowerCase(); ф.remove();
      };
      ф.querySelector('.v32d-ok').addEventListener('click', запази);
      вх.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); запази(); } if (e.key === 'Escape') { e.stopPropagation(); ф.remove(); } });
      ф.querySelector('.v32d-del').addEventListener('click', () => {
        const сп = load('bl_river_manual', []); const и = сп.findIndex(y => y && y.ts === x.ts); if (и < 0) return;
        const махнат = сп.splice(и, 1)[0]; save('bl_river_manual', сп);
        ф.remove(); ред.hidden = true;
        const н = el('p', 'v32d-rv-undo'); н.setAttribute('role', 'status');
        н.innerHTML = 'Махнах мига. <button type="button" class="jr-chip">↺ Върни</button>';
        ред.insertAdjacentElement('afterend', н);
        const т = setTimeout(() => н.remove(), 10000);
        н.querySelector('button').addEventListener('click', () => { clearTimeout(т); const с2 = load('bl_river_manual', []); с2.push(махнат); save('bl_river_manual', с2); ред.hidden = false; н.remove(); });
      });
    }
    // 32 · 2.П15: дорисуването
    let наблюдател = null;
    function дорисувай(колко) {
      const м = ov.querySelector('.v32d-rv-more'); if (!м) return false;
      const от = +м.dataset.from, до = Math.min(R.length, от + (колко || 80));
      м.insertAdjacentHTML('beforebegin', редовеHtml(от, до));
      if (до >= R.length) { м.remove(); if (наблюдател) наблюдател.disconnect(); } else м.dataset.from = до;
      try { вържи(); } catch (e) {}
      return true;
    }
    function дорисувайВсичко() { while (ov.querySelector('.v32d-rv-more')) дорисувай(400); }
    ov._v32всичко = дорисувайВсичко;   // 32 · 2.С3: отвориМесец стига и до стар месец
    if (ov.querySelector('.v32d-rv-more') && 'IntersectionObserver' in window) {
      наблюдател = new IntersectionObserver(з => { if (з.some(x => x.isIntersecting)) дорисувай(80); }, { root: ov.querySelector('.rv-scroll'), rootMargin: '600px 0px' });
      наблюдател.observe(ov.querySelector('.v32d-rv-more'));
    } else if (ov.querySelector('.v32d-rv-more')) дорисувайВсичко();
    let вържи = () => {};
    ov.hidden = false;
    document.body.style.overflow = 'hidden';
    // 32 · 2.П1: телефонното „Назад“ и Esc затварят само реката — стаята под нея остава (BL_НАЗАД, store.js).
    // v1054 (RD-11): фокусът влиза в реката (✕), Tab обикаля само в нея (мекият капан на profile.js наКлавиш),
    //    при затваряне се връща там, откъдето е отворена. ПЪТ НАЗАД: махни редовете с _v53 и края на close след затворен('река').
    if (!ov._v53отворена) { ov._v53отворена = true; ov._v53преди = document.activeElement; }
    const close = () => { if (ov._v32спри) ov._v32спри(); ov.hidden = true; document.body.style.overflow = ''; if (window.BL_НАЗАД) BL_НАЗАД.затворен('река'); ov._v53отворена = false; const п = ov._v53преди; ov._v53преди = null; try { if (п && п.focus && document.contains(п)) п.focus(); } catch (e) {} };
    if (window.BL_НАЗАД) BL_НАЗАД.отвори('река', close);
    ov.querySelector('.rv-close').onclick = close;
    if (!ov._v53капан) {
      ov._v53капан = true;
      document.addEventListener('keydown', e => {
        if (e.key !== 'Tab' || ov.hidden) return;
        const ф = [...ov.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && x.getClientRects().length);
        if (!ф.length) return;
        const първи = ф[0], последен = ф[ф.length - 1];
        if (!ov.contains(document.activeElement)) { e.preventDefault(); първи.focus(); return; }
        if (e.shiftKey && document.activeElement === първи) { e.preventDefault(); последен.focus(); }
        else if (!e.shiftKey && document.activeElement === последен) { e.preventDefault(); първи.focus(); }
      });
    }
    try { ov.querySelector('.rv-close').focus({ preventScroll: true }); } catch (e) {}
    ov.onclick = e => { if (e.target === ov) close(); };

    // 👆 12.08 (обиколка на телефона, ИЗМЕРЕНО с getBoundingClientRect):
    //    реката живее в СВОЙ оверлей на <body>, затова глобалният пас на
    //    touch.css не я е стигнал целия. Измерено преди тази поправка:
    //      ✨ „разкажи месеца“ 17×16 · „+“ 33×33 · ✕ 38×38 · емоджи 29×42 ·
    //      полето за нов миг 124×37 · търсачката 325×39.
    //    17×16 е нокът, не пръст — а ✨ е единственият вход към разказа на
    //    месеца. Стилът е инлайн, защото CSS файловете не са мои.
    //    Редовете се ПРЕНАСЯТ, за да не изтласкат нищо извън панела (проверено:
    //    панелът остава 367 px без хоризонтален скрол).
    //    ПЪТ НАЗАД: махни целия блок „пипаемост“ — видът се връща както беше.
    (function пипаемост() {
      const мин = (сел, w, h) => ov.querySelectorAll(сел).forEach(e => {
        if (w) { e.style.minWidth = w + 'px'; }
        if (h) { e.style.minHeight = h + 'px'; }
        e.style.boxSizing = 'border-box';
        if (e.tagName === 'BUTTON') { e.style.display = 'inline-flex'; e.style.alignItems = 'center'; e.style.justifyContent = 'center'; }
      });
      мин('.rv-close', 44, 44);
      мин('.rv-emob', 44, 44);
      мин('.rv-addbtn', 44, 44);
      мин('.rv-addinp', 0, 44);
      мин('.rv-search', 0, 44);
      мин('.rv-f', 0, 44);
      мин('.rv-story-b', 44, 44);
      мин('.rv-share', 44, 44);
      const wrap = сел => ov.querySelectorAll(сел).forEach(e => { e.style.flexWrap = 'wrap'; });
      wrap('#rvEmo'); wrap('.rv-addrow'); wrap('.rv-filters');
      ov.querySelectorAll('.rv-addinp').forEach(e => { e.style.flex = '1 1 140px'; e.style.minWidth = '0'; });
      // ✨ е вътре в реда на месеца — вертикално подравнено, за да не „плува“
      ov.querySelectorAll('.rv-story-b').forEach(e => { e.style.verticalAlign = 'middle'; });
    })();

    // 12.9.7: ръчното добавяне — просто, без дата-избор (винаги днес; за
    // минало си има дневника). Презарежда цялата река, за да си застане на място.
    let избранЕмо = '💜';
    const емоРед = ov.querySelector('#rvEmo');
    емоРед.querySelectorAll('.rv-emob').forEach(b => b.addEventListener('click', () => {
      избранЕмо = b.dataset.e;
      емоРед.querySelectorAll('.rv-emob').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
    }));
    const инп = ov.querySelector('#rvAddInp');
    const добави = () => {
      const v = инп.value.trim(); if (!v) { инп.focus(); return; }
      const списък = load('bl_river_manual', []);
      списък.push({ ts: Date.now(), e: избранЕмо, t: v.slice(0, 90) });
      save('bl_river_manual', списък);
      if (window.BL_FX) { BL_FX.buzz(10); BL_FX.confetti && BL_FX.confetti(); }
      openRiver();                                   // презареди с новия миг
    };
    ov.querySelector('#rvAddBtn').addEventListener('click', добави);
    инп.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добави(); } });

    // ── 12.9.1 + 12.9.2: търсенето и рафтовете действат ЗАЕДНО ──
    let филтър = 'all', дума = '';
    function приложи() {
      if (филтър !== 'all' || дума) дорисувайВсичко();   // 32 · 2.П15: търсенето вижда цялата река
      const редове = ov.querySelectorAll('.rv-row');
      const видимиПоМесец = {};
      редове.forEach(r => {
        const видим = (филтър === 'all' || r.dataset[филтър === 'big' ? 'big' : филтър === 'au' ? 'au' : 'img']) &&   // 32 · 2.Н23: + гласовете
                      (!дума || (r.dataset.q || '').includes(дума));
        r.style.display = видим ? '' : 'none';
        if (видим) видимиПоМесец[r.dataset.mk] = true;
      });
      // месец без нито един видим ред си тръгва с редовете
      ov.querySelectorAll('.rv-month').forEach(m => {
        m.style.display = видимиПоМесец[m.dataset.mk] ? '' : 'none';
      });
      // 🔴 12.08 (обиколка на телефона, ИЗМЕРЕНО): натиснах „📸 Снимки“ при 15
      //    мига без нито една снимка — 0 видими реда, 0 видими месеца и НИЩО
      //    написано. Мама вижда бяло поле и не знае дали филтърът работи, или
      //    реката ѝ се е изтрила. Същото и при търсене без съвпадение.
      //    Празно ≠ няма: казваме кое сме търсили и как се връща обратно.
      //    ПЪТ НАЗАД: махни блока `празно` и реда, който го вика.
      const колко = [...редове].filter(r => r.style.display !== 'none').length;
      let празно = ov.querySelector('.rv-nores');
      if (!колко && редове.length) {
        if (!празно) {
          празно = el('p', 'rv-empty rv-nores');
          празно.setAttribute('role', 'status');
          const скрол = ov.querySelector('.rv-scroll');
          if (скрол) скрол.insertBefore(празно, скрол.firstChild);
        }
        празно.textContent = дума
          ? '🔍 Нищо не намерих за „' + дума + '“' + (филтър !== 'all' ? ' в този рафт' : '') + '. Реката я има — просто тази дума я няма в нея. Изтрий търсенето, за да се върне всичко.'
          : филтър === 'au' ? '🎙️ В реката още няма гласови записи. Гласовата бележка, песничката или звукът на бебето се появяват тук сами.'
          : (филтър === 'img'
            ? '📸 В реката още няма мигове със снимка. Щом добавиш снимка на деня или фото-лентата, те ще се появят тук. Натисни „Всички“, за да видиш останалото.'
            : '🌟 Още няма „големи“ мигове. Първите пъти, зъбките и месечнините влизат тук сами. Натисни „Всички“, за да видиш останалото.');
        празно.hidden = false;
      } else if (празно) празно.hidden = true;
    }
    const търси = ov.querySelector('#rvSearch');
    if (търси) търси.addEventListener('input', () => { дума = търси.value.trim().toLowerCase(); приложи(); });
    ov.querySelectorAll('.rv-f').forEach(b => b.addEventListener('click', () => {
      филтър = b.dataset.f;
      ov.querySelectorAll('.rv-f').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      приложи();
    }));

    // 12.9.5: докосната снимка от лентата → скролва до своя миг
    // 32 · 2.Н24: … а ако е в Албумите — отваря се там, на цял екран (лентата и редът)
    const лента = ov.querySelector('#rvStrip');
    if (лента) лента.querySelectorAll('img').forEach(им => им.addEventListener('click', () => {
      if (window.BL_ALBUMI && BL_ALBUMI.отвориСнимка && BL_ALBUMI.отвориСнимка(им.src)) return;
      дорисувайВсичко();   // 32 · 2.П15
      const ред = ov.querySelector('.rv-row[data-ts="' + им.dataset.ts + '"]');
      if (ред) { ред.scrollIntoView({ behavior: 'smooth', block: 'center' }); ред.classList.add('rv-flash'); setTimeout(() => ред.classList.remove('rv-flash'), 1400); }
    }));

    // ── 12.9.4: месецът става РАЗКАЗ — от неговите собствени мигове ──
    const наРазказ = b => () => {
      дорисувайВсичко();   // 32 · 2.П15: месецът се разказва цял
      const мк = b.dataset.mk;
      const стар = ov.querySelector('.rv-story[data-mk="' + мк + '"]');
      if (стар) { стар.remove(); return; }                     // второ докосване го сгъва
      // 32 · 2.Н25: ✨ отваря картата „Месецът на …“ (тегло, храни, зъбче, първи пъти, снимка, писмо).
      //    ПЪТ НАЗАД: махни този if — остава старият разказ „Общо N мига“ отдолу.
      if (b.dataset.ym) {
        const div = месецКарта(b.dataset.ym, мк);
        div.dataset.mk = мк;
        b.closest('.rv-month').insertAdjacentElement('afterend', div);
        return;
      }
      const мигове = R.filter((x, i) => {
        const р = ov.querySelector('.rv-row[data-i="' + i + '"]');
        return р && р.dataset.mk === мк;
      });
      const големи = мигове.filter(x => x.big);
      const снимкиМ = мигове.filter(x => x.img).length;
      const изр = [];
      if (големи.length) изр.push('Големите мигове: ' + големи.slice(0, 3).map(x => '„' + trim(x.txt, 42) + '“').join(' · ') + (големи.length > 3 ? ' и още ' + (големи.length - 3) : '') + '.');
      if (снимкиМ) изр.push(снимкиМ === 1 ? 'Една снимка го пази.' : снимкиМ + ' снимки го пазят.');
      изр.push('Общо ' + мигове.length + ' ' + (мигове.length === 1 ? 'миг' : 'мига') + ' — всичките ваши.');
      const div = el('div', 'rv-story');
      div.dataset.mk = мк;
      div.innerHTML = '✨ ' + изр.map(esc).join(' ');
      b.closest('.rv-month').insertAdjacentElement('afterend', div);
    };

    // ── 12.9.6: сподели миг — само големите, с 📤 до датата ──
    const наСподели = b => async e => {
      e.stopPropagation();
      const x = R[+b.dataset.i]; if (!x) return;
      const текст = x.e + ' ' + x.txt + '\n' + new Date(x.ts).toLocaleDateString('bg-BG');   // 32 · 2.П6: без старото име
      if (navigator.share) { try { await navigator.share({ text: текст }); return; } catch (err) { if (err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(текст); b.textContent = '✔'; setTimeout(() => b.textContent = '📤', 1500); } catch (err) {}
    };
    // 32 · 2.П15: бутоните на дорисуваните редове се връзват при всяка порция (всеки бутон — веднъж)
    вържи = () => {
      // 32 · 2.Н24 снимката в реда · 2.Н23 ▶ гласът · 2.Н22 ✏️ ръчният миг
      ov.querySelectorAll('.rv-img:not([data-v32b])').forEach(им => { им.dataset.v32b = '1'; им.style.cursor = 'zoom-in'; им.addEventListener('click', () => { if (window.BL_ALBUMI && BL_ALBUMI.отвориСнимка) BL_ALBUMI.отвориСнимка(им.getAttribute('src')); }); });
      ov.querySelectorAll('.v32d-rv-play:not([data-v32b])').forEach(b => { b.dataset.v32b = '1'; b.addEventListener('click', e => { e.stopPropagation(); пусниГлас(b, R[+b.dataset.i]); }); });
      ov.querySelectorAll('.v32d-rv-ed:not([data-v32b])').forEach(b => { b.dataset.v32b = '1'; b.addEventListener('click', e => { e.stopPropagation(); поправиМиг(b, R[+b.dataset.i]); }); });
      ov.querySelectorAll('.rv-story-b:not([data-v32b])').forEach(b => { b.dataset.v32b = '1'; b.addEventListener('click', наРазказ(b)); });
      ov.querySelectorAll('.rv-share:not([data-v32b])').forEach(b => { b.dataset.v32b = '1'; b.addEventListener('click', наСподели(b)); });
    };
    вържи();
  }

  // ── 12.9.3: „Днес преди…“ като ИЗВЕСТИЕ, не само чип в „Днес“ ──
  // Мека лента долу, най-много веднъж на ден, само за ГОЛЕМИТЕ спомени
  // (година/3 месеца) — и никога върху друга лента.
  function изплувайСпомен() {
    if (load('bl_river_note', '') === (new Date()).toISOString().slice(0, 10)) return;
    if (document.getElementById('bubOffer') || document.getElementById('rvNote')) return;
    const мем = memoryFor(365) || memoryFor(180) || memoryFor(90);
    if (!мем || (!мем.big && !мем.img)) return;
    save('bl_river_note', (new Date()).toISOString().slice(0, 10));
    const дни = Math.round((Date.now() - мем.ts) / 86400000);
    const кога = дни >= 350 ? 'преди година' : дни >= 160 ? 'преди половин година' : 'преди 3 месеца';
    const л = el('div', 'bo-bar rvn'); л.id = 'rvNote';
    л.innerHTML = `<span class="bo-t">🔮 Днес ${кога}: ${esc(trim(мем.txt, 52))}</span>
      <button class="jr-chip" type="button" id="rvnGo">🌊 Виж</button>
      <button class="bo-no" type="button" aria-label="Затвори">✕</button>`;
    document.body.appendChild(л);
    requestAnimationFrame(() => л.classList.add('on'));
    const махни = () => { л.classList.remove('on'); setTimeout(() => л.remove(), 240); };
    л.querySelector('.bo-no').addEventListener('click', махни);
    л.querySelector('#rvnGo').addEventListener('click', () => { махни(); openRiver(); });
    setTimeout(() => { if (document.getElementById('rvNote')) махни(); }, 18000);
  }
  // 32 · 2 Подредба 5: лентата отпада — същият спомен е вече картата на „Днес“ (mountMemory) и героят.
  //    ПЪТ НАЗАД: върни `document.addEventListener('DOMContentLoaded', () => setTimeout(изплувайСпомен, 3500));`

  // ── Картата в Дневника ──
  function riverCard() {
    const c = el('section', 'jr-card rv-card');
    const n = collect().length;
    c.innerHTML = `<h4 class="jr-title">Историята ни 🌊 <span class="jr-sub">реката на всичките ви мигове</span></h4>
      <div class="rv-teaser"><span class="rv-wave">〰️〰️〰️</span>
      <p class="cs-note">${n ? `<strong>${window.BL_BROI ? BL_BROI(n, 'миг', 'мига') : n + ' ' + (n === 1 ? 'миг' : 'мига')}</strong> ${n === 1 ? 'вече тече' : 'вече текат'} в реката ви.` : 'Реката чака първите мигове — те идват отвсякъде, сами.'}</p></div>`;
    const btn = el('button', 'jr-btn', '🌊 Отвори Историята ни'); btn.type = 'button';
    btn.addEventListener('click', openRiver);
    c.appendChild(btn);
    return c;
  }

  // ── „Днес преди…“ — миналото чука на вратата ──
  function memoryFor(daysAgo, tol) {
    const R = collect();
    const target = Date.now() - daysAgo * 86400000;
    const t = (tol || 1.6) * 86400000;
    return R.find(x => Math.abs(x.ts - target) < t && x.e !== '🎂') || null;
  }
  // 🔮 32 · 2 Подредба 5: „На този ден“ — едно правило, едно място. Избира се веднъж на ден: същата дата преди година →
  //    преди половин година → преди месец (в същото стъпало — първо мигът със снимка). Картата на „Днес“, героят (hero.js)
  //    и Албумите (photos.js) питат само BL_SPOMEN.днес(), затова един спомен не излиза три пъти на едно отваряне.
  //    ПЪТ НАЗАД: mountMemory → `memoryFor(365) || memoryFor(90) || memoryFor(30) || memoryFor(7, 0.6)`, hero.js и photos.js
  //    — копията *_predi_spomen.js в scratchpad p32.
  let спомКеш = null;
  function споменДнес() {
    const сега = new Date(), д = сега.getFullYear() + '-' + (сега.getMonth() + 1) + '-' + сега.getDate();
    const R = collect();
    if (спомКеш && спомКеш.д === д && спомКеш.n === R.length) return спомКеш.р;
    let р = null;
    for (const [дни, кога] of [[365, 'преди година'], [182, 'преди половин година'], [30, 'преди месец']]) {
      const цел = Date.now() - дни * 86400000, доп = 1.6 * 86400000;
      const к = R.filter(x => x && Math.abs(x.ts - цел) < доп && x.e !== '🎂');
      if (!к.length) continue;
      const мем = к.find(x => x.img && /^(data:image\/|blob:)/.test(x.img)) || к[0];
      р = { мем, кога, ден: new Date(мем.ts) };
      break;
    }
    спомКеш = { д, n: R.length, р };
    return р;
  }
  window.BL_SPOMEN = { днес: споменДнес };
  function mountMemory(container) {
    const inner = container.querySelector('.td-inner');
    if (!inner || inner.classList.contains('td-welcome')) return;
    const сп = споменДнес();
    if (!сп) return;
    const mem = сп.мем, when = сп.кога;
    const w = el('button', 'tm-card'); w.type = 'button';
    w.innerHTML = `<span class="tm-tag">🔮 Днес ${when}</span>
      ${mem.img && /^(data:image\/|blob:)/.test(mem.img) ? `<img class="tm-img" src="${esc(mem.img)}" alt="">` : `<span class="tm-e">${esc(mem.e)}</span>`}
      <span class="tm-txt">${esc(trim(mem.txt, 70))}</span>`;
    w.addEventListener('click', openRiver);
    inner.appendChild(w);
  }

  // ── Свързване ──
  const baseJournal = window.ROOM_FEATURES && window.ROOM_FEATURES['Дневник на мама'];
  if (baseJournal) {
    window.ROOM_FEATURES['Дневник на мама'] = root => {
      baseJournal(root);
      root.insertBefore(riverCard(), root.children[1] || null); // веднага след чекина
    };
  }
  const prevBind = window.BL_TODAY_BIND;
  window.BL_TODAY_BIND = function (container, baby, a) {
    if (prevBind) prevBind(container, baby, a);
    mountMemory(container);
  };

  // 32 · 2.Н23: истински запис, не празен низ
  function гласЛи(x) { return !!(x && typeof x.au === 'string' && /^(data:audio|blob:)/.test(x.au)); }

  // ── 32 · 2.Н25 + 2.С3: „Месецът на …“ — една карта за ✨ в реката и за реда на 1-во число ──
  function месечнинаЗначка(ym) {
    const b = getBaby(); if (!b.birth) return '';
    const [y, m] = ym.split('-').map(Number), рд = new Date(b.birth);
    const н = (y * 12 + m - 1) - (рд.getFullYear() * 12 + рд.getMonth());
    if (н < 1) return '';
    const т = н % 12 === 0 ? (н / 12) + (н === 12 ? ' годинка' : ' годинки') : н + (н === 1 ? ' месец' : ' месеца');
    return '<span class="v32d-rv-mes"> · ' + т + '</span>';
  }
  function месецДанни(ym) {
    const [y, m] = ym.split('-').map(Number);
    const от = new Date(y, m - 1, 1).getTime(), до = new Date(y, m, 1).getTime();
    const в = ts => +ts >= от && +ts < до;
    const вД = d => !!d && String(d).slice(0, 7) === ym;
    const тегла = (load('bl_growth', []) || []).filter(x => x && вД(x.d) && x.w != null && x.w !== '').sort((a, b) => (a.d < b.d ? -1 : 1));
    const храни = Object.entries(load('bl_tried_d', {}) || {}).filter(([, ts]) => ts && в(ts)).map(([f]) => f);
    const зъби = Object.values(load('bl_teeth_d', {}) || {}).filter(ts => ts && в(ts)).length;
    const първи = Object.entries(load('bl_firsts', {}) || {}).filter(([, d]) => вД(d)).map(([f]) => f);
    const писмо = ((load('bl_month_letters', {}) || {})[ym] || {}).t || '';
    let снимка = null;
    try {
      const тук = ((window.BL_ALBUMI && BL_ALBUMI.всички()) || []).filter(x => x.д && в(+x.д));
      снимка = тук.find(x => x.f) || тук.find(x => x.вид === 'месечни') || тук[0] || null;
    } catch (e) {}
    const мигове = collect().filter(x => в(x.ts) && x.дете !== 2).length;   // v1050: „Месецът на <първото>“ не брои храните на второто
    return { тегла, храни, зъби, първи, писмо, снимка, мигове };
  }
  function месецКарта(ym, мк) {
    const д = месецДанни(ym), nm = getBaby().name || 'бебето';
    const кг = w => String(w).replace('.', ',') + ' кг';
    const ред = [];
    if (д.тегла.length) ред.push('⚖️ Тегло: ' + (д.тегла.length > 1 && д.тегла[0].w !== д.тегла[д.тегла.length - 1].w ? кг(д.тегла[0].w) + ' → ' + кг(д.тегла[д.тегла.length - 1].w) : кг(д.тегла[д.тегла.length - 1].w)));
    if (д.храни.length) ред.push('🥄 Нови храни: ' + д.храни.slice(0, 6).join(', ') + (д.храни.length > 6 ? ' и още ' + (д.храни.length - 6) : ''));
    if (д.зъби) ред.push('🦷 ' + (д.зъби === 1 ? 'Ново зъбче' : д.зъби + ' нови зъбчета'));
    д.първи.slice(0, 4).forEach(f => ред.push('🌟 Първи път: ' + f));
    if (д.писмо) ред.push('💌 „' + trim(д.писмо, 90) + '“');
    ред.push('✨ ' + д.мигове + ' ' + (д.мигове === 1 ? 'миг' : 'мига') + ' в реката');
    const div = el('div', 'rv-story v32d-mes');
    div.innerHTML = '<strong class="v32d-mes-h">Месецът на ' + esc(nm) + ' · ' + esc(мк) + '</strong>' +
      (д.снимка ? '<img class="v32d-mes-img" src="' + esc(д.снимка.img) + '" alt="">' : '') +
      '<ul class="v32d-mes-l">' + ред.map(р => '<li>' + esc(р) + '</li>').join('') + '</ul>' +
      '<div class="v32d-mes-b"><button type="button" class="jr-chip v32d-mes-k">🖼️ Прати на баба</button>' +
      (window.BL_YEARBOOK ? '<button type="button" class="jr-chip v32d-mes-kn">📖 Книгата</button>' : '') + '</div>' +
      '<p class="v32d-mes-st" role="status"></p>';
    const ст = div.querySelector('.v32d-mes-st');
    div.querySelector('.v32d-mes-k').addEventListener('click', async ev => {
      const б = ev.currentTarget; б.disabled = true; ст.textContent = 'Правя картата… ⏳';
      const текст = 'Месецът на ' + nm + ' · ' + мк + '\n' + ред.join('\n');
      try {
        if (д.снимка && window.BL_FIZ) {
          const blob = await BL_FIZ.картичка(д.снимка.img, { заглавие: 'Месецът на ' + nm, подзаглавие: мк + месечнинаЗначка(ym).replace(/<[^>]+>/g, ''), име: ред.slice(0, 2).join(' · ') });
          const к = await BL_FIZ.запази(blob, 'Месецът на ' + nm + ' ' + мк, { дата: new Date(ym + '-01T12:00') });   // 2.Н5
          ст.textContent = к === 'abort' ? '' : '✔ Картата е готова.';
        } else if (navigator.share) { await navigator.share({ text: текст }); ст.textContent = ''; }
        else { await navigator.clipboard.writeText(текст); ст.textContent = '✔ Копирах го — постави го в съобщение до баба.'; }
      } catch (e) { ст.textContent = (e && e.name === 'AbortError') ? '' : 'Не се получи. Опитай пак.'; }
      б.disabled = false;
    });
    const кн = div.querySelector('.v32d-mes-kn');
    if (кн) кн.addEventListener('click', () => { try { if (window.BL_EXPR) BL_EXPR.printOverlay('', BL_YEARBOOK.build(), { cls: 'yb-book' }); } catch (e) {} });   // build() само връща листа
    return div;
  }
  function отвориМесец(ym) {
    openRiver();
    const ov = document.getElementById('riverOverlay'); if (!ov) return false;
    let б = ov.querySelector('.rv-story-b[data-ym="' + ym + '"]');
    if (!б && ov._v32всичко) { ov._v32всичко(); б = ov.querySelector('.rv-story-b[data-ym="' + ym + '"]'); }
    if (!б) return false;
    б.click();
    const з = б.closest('.rv-month'); if (з) з.scrollIntoView({ block: 'start' });   // заглавието е лепкаво — картата застава точно под него
    return true;
  }
  document.addEventListener('click', e => {
    const б = e.target.closest && e.target.closest('[data-v32d-mesec]');
    if (б) { e.preventDefault(); отвориМесец(б.dataset.v32dMesec); }
  });

  // ── 32 · 2.С2: отговор от СОБСТВЕНИТЕ записи („кога проходи?“, „колко тежеше на 3 месеца?“, „колко месечни снимки имам?“).
  //    Връща { html, room } или null. Вика го helper.js (един ред, у ББ ЛЕНД). Само числа от телефона — нищо измислено.
  const ПЪРВИ = [
    [/изречени/, '💬 Първо изречение'], [/гатанк/, '❓ Първа своя гатанка'], [/ясла|градин/, '🎒 Първи ден в ясла или градина'], [/колел/, '💪 Първо колело'], [/суха нощ|сух нощ|без памперс нощ/, '🌙 Първа суха нощ'], [/човече/, '🖍️ Първа рисунка на човече'], [/букв/, '✏️ Първа буква от името'],   // 32 гл.3 Надгр.3: новите първи (find взима първото)
    [/усмив|усмихн/, '😊 Първа усмивка'], [/обърн|обръщ|обърна/, '🙃 Първо обръщане'], [/зъб/, '🦷 Първо зъбче'],
    [/седн|сяда|седеш/, '🪑 Първо сядане'], [/пълз|пропълз/, '🚼 Първо пълзене'], [/дума|проговор|каза/, '🗣️ Първа дума'],
    [/прох|стъпк|тръгна|проход/, '👣 Първа стъпка']
  ];
  function възрастНа(д) {
    const b = getBaby(); if (!b.birth || !window.BL_DATE) return '';
    const рд = new Date(b.birth + 'T12:00'), дд = new Date(д + 'T12:00'); if (дд < рд) return '';
    let м = 0; while (BL_DATE.addMonths(рд, м + 1) <= дд) м++;
    const дни = Math.round((дд - BL_DATE.addMonths(рд, м)) / 86400000);
    const мТ = м === 1 ? '1 месец' : м + ' месеца', дТ = дни === 1 ? '1 ден' : дни + ' дни';
    return м && дни ? 'на ' + мТ + ' и ' + дТ : м ? 'на ' + мТ : 'на ' + дТ;
  }
  const дата = д => new Date(д + 'T12:00').toLocaleDateString('bg-BG', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '');
  function отговориОтЗаписите(въпрос) {
    const q = String(въпрос || '').toLowerCase();
    const b = getBaby(), nm = esc(b.name || 'бебето');
    if (/(кога|първ)/.test(q) && !/(трябва|нормално|обикновено|на колко месеца)/.test(q)) {
      const п = ПЪРВИ.find(([re]) => re.test(q));
      if (п) {
        const д = (load('bl_firsts', {}) || {})[п[1]];
        if (д) return { html: '<strong>' + esc(п[1]) + ':</strong> ' + дата(д) + (възрастНа(д) ? ' — ' + възрастНа(д) + '.' : '.'), room: 'Развитие и игри' };
        return { html: 'Още нямам дата за „' + esc(п[1]) + '“. Отбележи я в „Първите пъти 🌟“ и после ще ти казвам датата за секунда.', room: 'Развитие и игри' };
      }
    }
    const тж = /колко (е )?теж(еше|ал|ала)?.*?(\d{1,2}) ?(м|мес)/.exec(q);
    if (тж && b.birth && window.BL_DATE) {
      const н = +тж[3], цел = BL_DATE.addMonths(new Date(b.birth + 'T12:00'), н).getTime();
      const м = (load('bl_growth', []) || []).filter(x => x && x.d && x.w != null && x.w !== '')
        .map(x => ({ x, р: Math.abs(new Date(x.d + 'T12:00').getTime() - цел) })).sort((a, c) => a.р - c.р)[0];
      if (м && м.р <= 21 * 86400000) return { html: 'На ' + н + ' ' + (н === 1 ? 'месец' : 'месеца') + ' ' + nm + ' тежеше <strong>' + String(м.x.w).replace('.', ',') + ' кг</strong> (мерено на ' + дата(м.x.d) + ').', room: 'Моето бебе' };
      return { html: 'Нямам мерене около ' + н + '-ия месец. Меренията се пишат в „Моето бебе“ → растежа.', room: 'Моето бебе' };
    }
    if (/колко.*месечни снимки|месечни(те)? снимки.*(колко|липсва)/.test(q) && b.birth && window.BL_DATE) {
      const рд = new Date(b.birth + 'T12:00'); let до = 0; while (до < 24 && BL_DATE.addMonths(рд, до + 1) <= new Date()) до++;
      const ф = load('bl_photos', {}) || {}; const има = [], няма = [];
      for (let i = 1; i <= до; i++) (ф[i] ? има : няма).push(i);
      return { html: 'Имаш <strong>' + има.length + '</strong> от ' + до + ' месечни снимки' + (няма.length ? '; липсват ' + няма.slice(0, 6).join(', ') + (няма.length > 6 ? '…' : '') + (няма.length === 1 ? ' месец.' : ' месеца.') : ' — всичките са там. 💜'), room: 'Моето бебе' };
    }
    return null;
  }
  window.BL_ZAPISI = { отговори: отговориОтЗаписите };

  window.BL_RIVER = { collect, open: openRiver, memoryFor, месецДанни, отвориМесец };
})();
