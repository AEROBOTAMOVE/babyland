// ═══════════════════════════════════════════════════════════
// 📔 ГОДИШНИКЪТ (Споменникът) — мега план 12, Н9
// Авто-събрана, печатаема книга: снимки, лексикон, рекорди,
// първи пъти, статистика, любими редове. Гвоздеят на премиума.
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
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const getBaby = () => load('bl_baby', { name: '', birth: '' });
  const dstr = ts => new Date(ts).toLocaleDateString('bg-BG');

  // 32 · 2.П7: корицата пише годините на бебето (родено 2026, отпечатано 2027 → „2026–2027“), не само днешната.
  //    Без рождена дата (книгата на чакането) — днешната година, както досега.
  function годиниНаБебето() {
    const б = getBaby(); const г = new Date().getFullYear();
    const р = б && б.birth ? new Date(б.birth + 'T12:00:00') : null;
    if (!р || isNaN(р) || р.getFullYear() >= г) return String(г);
    return р.getFullYear() + '–' + г;
  }
  function buildYearbook() {
    const baby = getBaby();
    const nm = esc(baby.name) || 'Нашето бебе';
    const a = baby.birth && window.BL_AGE ? BL_AGE(baby.birth) : null;

    // снимки: фото-лентата + последните снимки на деня
    const monthPhotos = Object.entries(load('bl_photos', {})).sort((x, y) => +x[0] - +y[0]);
    // 32 · 2.П9: беше .slice(-6) — от 300 снимки на деня влизаха последните шест. Сега: по една на месец —
    //    любимата ❤️ от Албумите (bl_alb_meta през BL_ALBUMI), иначе първата в месеца; до 12 месеца, най-новите.
    //    ПЪТ НАЗАД: върни реда с .slice(-6).
    const любимиДни = new Set();
    // 32 · 2.Н13: ❤️ и надписът на мама от Албумите (bl_alb_meta) — по ключа на снимката („bl_photos:3“, „bl_dayphoto:2026-01-20“)
    const мета = {};
    try { if (window.BL_ALBUMI) BL_ALBUMI.всички().forEach(x => { if (!x) return; const к = String(x.ид).split('#')[0]; const над = x.надпис && x.надпис !== x.авто ? x.надпис : ''; мета[к] = { f: !!x.f, над }; if (x.f && x.вид === 'на деня') любимиДни.add(к.slice('bl_dayphoto:'.length)); }); } catch (e) {}
    const сърце = к => (мета[к] && мета[к].f ? ' ❤️' : '');
    const надМама = к => (мета[к] && мета[к].над ? '<span class="yb-cap-m">„' + esc(мета[к].над) + '“</span>' : '');
    const dayPhotos = (() => {
      const поМ = {};
      Object.entries(load('bl_dayphoto', {}) || {}).filter(([д, img]) => /^\d{4}-\d{2}-\d{2}$/.test(д) && img).sort().forEach(([д, img]) => {
        const м = д.slice(0, 7);
        if (!поМ[м] || (любимиДни.has(д) && !любимиДни.has(поМ[м][0]))) поМ[м] = [д, img];
      });
      return Object.keys(поМ).sort().slice(-12).map(м => поМ[м]);
    })();
    const МЕСЕЦ_ИМЕ = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
    const възрНа = д => {
      if (!baby.birth) return '';
      const р = new Date(baby.birth + 'T12:00:00'), к = new Date(д + 'T12:00:00'); if (isNaN(р) || isNaN(к) || к < р) return '';
      let м = (к.getFullYear() - р.getFullYear()) * 12 + к.getMonth() - р.getMonth(); if (к.getDate() < р.getDate()) м--;
      if (м < 1) return 'първият месец';
      if (м < 12) return м + (м === 1 ? ' месец' : ' месеца');
      const г = Math.floor(м / 12), ом = м % 12; return г + (г === 1 ? ' година' : ' години') + (ом ? ' и ' + ом + ' м.' : '');
    };
    const подписДен = д => { const к = new Date(д + 'T12:00:00'); const в = възрНа(д); return к.getDate() + ' ' + МЕСЕЦ_ИМЕ[к.getMonth()] + (в ? ' · ' + в : ''); };
    // 🤍 18.08 (одит на логиката): снимките на коремчето влизаха в книгата
    //   БЕЗУСЛОВНО — включително при включена „пауза на очакването" след
    //   загуба. Жена, която е спряла всичко, за да не вижда бременността си,
    //   отваря годишника и я намира там, подредена за печат.
    //   Снимките НЕ СЕ ТРИЯТ — те са нейни и я чакат, ако някой ден вдигне
    //   паузата. Просто не влизат в книгата, докато паузата е включена.
    //   ПЪТ НАЗАД: махни `наПауза ? [] :` от следващия ред.
    const наПауза = !!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused());
    const bump = наПауза ? [] :
      Object.entries(load('bl_bump', {})).sort((x, y) => +x[0] - +y[0]).slice(-4);

    // лексиконът
    const lex = Object.entries(load('bl_baby_lexicon', {}));

    // първите пъти
    const firsts = Object.entries(load('bl_firsts', {})).filter(([, d]) => d).sort((x, y) => x[1] < y[1] ? -1 : 1);

    // статистика — числата на любовта
    const stats = [];
    const dip = load('bl_diapers', {});
    const totDip = Object.values(dip).reduce((s, d) => s + (d.wet || 0) + (d.dirty || 0), 0);
    if (totDip) stats.push(['💧', totDip, 'сменени пелени']);
    const cks = Object.keys(load('bl_checkins', {})).length;
    if (cks) stats.push(['💜', cks, 'минутки за мама']);
    const nur = load('bl_nursing', []).length;
    if (nur) stats.push(['🤱', nur, 'записани хранения']);
    const teeth = load('bl_teeth', []).length;
    if (teeth) stats.push(['🦷', teeth, 'зъбчета']);
    // 24.12 (v1050 · част Б): храните се пазят отделно за всяко дете. При две деца — сборът
    //   и разбивка по имена („опитани храни (Алекс 12 · Мия 30)“). Ключовете са литерали (не BL_DK):
    //   книгата не следва избраното дете. Имената минават през esc — lbl се вмъква в html сурово.
    //   Без второ дете (има2() = false) — точно както преди, остатъчен bl_tried@2 не се брои.
    //   ПЪТ НАЗАД: върни двата реда `const tried = …` / `if (tried) stats.push(…)` от yearbook_predi_B.js.
    const tried = Object.keys(load('bl_tried', {})).length;
    const Чг = window.BL_CHAS;
    if (Чг && Чг.има2 && Чг.има2()) {
      const tried2 = Object.keys(load('bl_tried@2', {})).length;
      const имеГ = д => esc(Чг.имеЗаЕкран ? Чг.имеЗаЕкран(д) : Чг.имеДете(д));
      const неясноГ = !!(window.BL_ALERGII && BL_ALERGII.неясни && BL_ALERGII.неясни());   // докато мама не е казала чии са старите — без разбивка
      if (tried + tried2) stats.push(['🥄', tried + tried2, неясноГ ? 'опитани храни' : 'опитани храни (' + имеГ(1) + ' ' + tried + ' · ' + имеГ(2) + ' ' + tried2 + ')']);
    } else if (tried) stats.push(['🥄', tried, 'опитани храни']);
    const ms = Object.values(load('bl_ms_done', {})).filter(Boolean).length;
    if (ms) stats.push(['🧸', ms, 'умения']);
    const river = window.BL_RIVER ? BL_RIVER.collect().length : 0;
    if (river) stats.push(['🌊', river, 'мига в реката']);

    // редове от дневника
    // г12 №354: „Писмо за месеца“ (bl_month_letters) се запечатваше и оставаше
    // без читател — най-обмислените редове на мама не влизаха в книгата. Сега влизат.
    const писма = Object.entries(load('bl_month_letters', {}))
      .sort((a, b) => (a[0] > b[0] ? 1 : -1)).slice(-6)
      .map(([m, x]) => ({ t: x && x.t, d: (x && x.ts) || (m + '-01') }))
      .filter(x => x.t);
    // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): при крив bl_prompt_log (внесено
    //    копие) в годишника влизаше ред „„undefined“ — undefined". Годишникът
    //    се ПЕЧАТА — сгрешеният ред остава на хартия завинаги. Затова се взимат
    //    само записите, които наистина имат въпрос и дата.
    //    ПЪТ НАЗАД: махаш `.filter(x => x && x.d && x.q)`.
    // 🔒 15.09 (E2E „родила“, RODILA-7): при ключалка на Дневника „Свободната страница“ влизаше
    //   в книгата ЗА ПЕЧАТ „и за баба“ по подразбиране — с тайния ред („днес плаках в банята“).
    //   Заключеното не отива на хартия: при ПИН редовете от свободната страница остават вътре.
    const заключено = !!(window.BL_PIN && BL_PIN.has && BL_PIN.has());
    // 32 · 2.Н14: има ли ⭐ „за книгата“ — книгата взима звездните (до 40, по дата); без звезди — както досега. Заключеното с ПИН не влиза.
    //    ПЪТ НАЗАД: върни само реда „const lines = … .concat(писма)“ (yearbook_predi_N14.js).
    const звСвоб = заключено ? [] : load('bl_freepage', []).filter(x => x && x.d && x.кн && x.t != null);
    // 33 · ПИН: отговорите на подканата се пишат в заключения Дневник — при ПИН и те остават вътре, както свободната страница.
    //   ПЪТ НАЗАД: махни „заключено ? [] :“ от двата реда с bl_prompt_log (yearbook_predi_pin.js).
    const звПодк = заключено ? [] : load('bl_prompt_log', []).filter(x => x && x.d && x.q && x.кн).map(x => ({ t: '„' + x.q + '“ — ' + x.t, d: x.d }));
    const lines = (звСвоб.length || звПодк.length)
      ? звСвоб.concat(звПодк).sort((a, b) => +new Date(a.d) - +new Date(b.d)).slice(-40).concat(писма)
      : (заключено ? [] : load('bl_freepage', []).slice(-5)).concat((заключено ? [] : load('bl_prompt_log', [])).filter(x => x && x.d && x.q).slice(-3).map(x => ({ t: '„' + x.q + '“ — ' + x.t, d: x.d }))).concat(писма);

    // растеж
    const growth = load('bl_growth', []);
    const gLast = growth.slice(-1)[0];

    let html = '';
    // корица — със снимката на бебето, ако има
    const coverImg = (monthPhotos[0] && monthPhotos[0][1]) || (dayPhotos[0] && dayPhotos[0][1]) || null;
    html += `<div class="yb-cover">${coverImg ? `<img class="yb-coverimg" src="${esc(coverImg)}" alt="">` : '<div class="yb-balloon">🎈</div>'}<h1>${nm}</h1>
      <p class="yb-sub">${a ? 'Книгата на първите ' + esc(a.text) : 'Нашата книга на чакането'}</p>
      <p class="yb-year">${годиниНаБебето()}</p></div>`;

    // снимки
    if (monthPhotos.length || dayPhotos.length || bump.length) {
      html += `<div class="yb-page"><h2>📸 Как порасна</h2><div class="yb-photogrid">`;
      // 🟡 12.08: корицата два реда по-горе минава през esc(), а тези три реда
      //    лепяха адреса на снимката сурово в атрибута. Един и същ адрес, едно
      //    и също правило — иначе утре някой ще смени източника на снимките и
      //    ще намери дупката тъкмо тук, в книгата за печат.
      bump.forEach(([w, img]) => { html += `<figure><img src="${esc(img)}"><figcaption>коремчето, ${esc(String(w))} с.</figcaption></figure>`; });
      // 32 · 2.Н13: любимите ❤️ първи, под всяка снимка — надписът на мама от Албумите. ПЪТ НАЗАД: върни двата forEach без „любимиПърви“.
      const любимиПърви = (сп, кл) => сп.map((x, i) => [x, i]).sort((a, b) => ((мета[кл(b[0])] || {}).f ? 1 : 0) - ((мета[кл(a[0])] || {}).f ? 1 : 0) || a[1] - b[1]).map(x => x[0]);
      любимиПърви(monthPhotos, ([m]) => 'bl_photos:' + m).forEach(([m, img]) => { const к = 'bl_photos:' + m; html += `<figure${сърце(к) ? ' class="yb-fav"' : ''}><img src="${esc(img)}"><figcaption>${m === '0' ? 'раждането 🐣' : esc(String(m)) + ' мес.'}${сърце(к)}${надМама(к)}</figcaption></figure>`; });
      // 32 · 2.П8: пълна дата в data-d (годишникът на първата година реже по нея) и подпис „4 декември · 8 месеца“
      любимиПърви(dayPhotos, ([d]) => 'bl_dayphoto:' + d).forEach(([d, img]) => { const к = 'bl_dayphoto:' + d; html += `<figure data-d="${esc(d)}"${сърце(к) ? ' class="yb-fav"' : ''}><img src="${esc(img)}"><figcaption>${esc(подписДен(d))}${сърце(к)}${надМама(к)}</figcaption></figure>`; });
      html += `</div></div>`;
    }

    // първите пъти
    if (firsts.length) {
      html += `<div class="yb-page"><h2>🌟 Първите пъти</h2><ul class="pr-list">` +
        // 32 · 2.Н15: „Първо зъбче — 1 октомври 2026 · на 6 месеца“ (+ снимката от „Първите пъти“, ако има — bl_firsts_img)
        firsts.map(([f, d]) => { const к = new Date(d + 'T12:00:00'); const в = възрНа(d); const сн = (load('bl_firsts_img', {}) || {})[f]; return `<li>${сн ? `<img class="yb-first-img" src="${esc(сн)}" alt="">` : ''}<strong>${esc(f)}</strong> — ${к.getDate()} ${МЕСЕЦ_ИМЕ[к.getMonth()]} ${к.getFullYear()}${в ? ' · ' + (в === 'първият месец' ? 'в първия месец' : 'на ' + esc(в)) : ''}</li>`; }).join('') + `</ul></div>`;
    }

    // лексиконът
    if (lex.length) {
      html += `<div class="yb-page"><h2>🌟 Лексиконът на ${esc(nm)}</h2>` +
        lex.map(([q, ans]) => `<p class="yb-lex"><span class="yb-q">${esc(q)}</span><br>${esc(ans)}</p>`).join('') + `</div>`;
    }

    // числата
    if (stats.length) {
      html += `<div class="yb-page"><h2>🔢 Числата на любовта</h2><div class="yb-stats">` +
        stats.map(([e, n, lbl]) => `<div class="yb-stat"><span class="yb-se">${e}</span><strong>${n}</strong><span>${lbl}</span></div>`).join('') + `</div>` +
        (gLast ? `<p class="pr-note">Последно мерене: ${gLast.w} кг на ${gLast.m} м. (${gLast.p}-и перцентил, ${gLast.d})</p>` : '') + `</div>`;
    }

    // редовете на мама
    if (lines.length) {
      html += `<div class="yb-page"><h2>✍️ Редовете на мама</h2>` +
        lines.map(x => `<p class="yb-line">${esc(String(x.t).slice(0, 220))}<span class="yb-ld">${dstr(x.d)}</span></p>`).join('') + `</div>`;
    }

    // 5.2: „Годината на ЖЕНАТА“ — цялата книга досега е за бебето;
    // тази страница е ЗА НЕЯ, не за майчинството ѝ.
    const жСтат = [];
    const огледала = load('bl_wm_mirror', []).length;
    if (огледала) жСтат.push(['🪞', огледала, огледала === 1 ? 'ден се харесах' : 'дни се харесах']);
    const комплименти = load('bl_wm_compl', []).length;
    if (комплименти) жСтат.push(['💌', комплименти, 'пазени комплимента']);
    const места = load('bl_wm_places', []).filter(x => x && x.k === 'was').length;
    if (места) жСтат.push(['📍', места, места === 1 ? 'ново място' : 'нови места']);
    const карти = (load('bl_cards', { seen: [] }).seen || []).length;
    if (карти) жСтат.push(['🃏', карти, карти === 1 ? 'изтеглена карта' : 'изтеглени карти']);
    const мечти = load('bl_wm_bucket', []).filter(x => x && x.done).length;
    if (мечти) жСтат.push(['🔥', мечти, мечти === 1 ? 'отметната мечта' : 'отметнати мечти']);
    const ритуалСерия = (load('bl_wm_ritual_streak', { n: 0 }).n) || 0;
    if (ритуалСерия) жСтат.push(['🕯️', ритуалСерия, ритуалСерия === 1 ? 'ден ритуал' : 'дни ритуал подред']);
    const тайни = !!String(load('bl_wm_secret', '') || '').trim();
    // 33 · ПИН: „Жената в мен“ зад ключалката → в книгата само броят, без самия комплимент и кой го е казал
    const wmЗакл = заключено && !((load('bl_pin_h', null) || {}).wm === false);
    const жКомплимент = wmЗакл ? null : load('bl_wm_compl', []).slice(-1)[0];
    if (жСтат.length || тайни || жКомплимент) {
      html += `<div class="yb-page"><h2>🌸 Годината на жената</h2>
        <p class="pr-note">Не мама. Не съпруга. Просто ти — годината, в която не се изгуби напълно.</p>` +
        (жСтат.length ? `<div class="yb-stats">${жСтат.map(([e, n, lbl]) => `<div class="yb-stat"><span class="yb-se">${e}</span><strong>${n}</strong><span>${esc(lbl)}</span></div>`).join('')}</div>` : '') +
        (жКомплимент ? `<p class="yb-line">„${esc(жКомплимент.t)}“<span class="yb-ld">— ${esc(жКомплимент.w || 'някой, който те гледаше')}</span></p>` : '') +
        (тайни ? `<p class="pr-note">🔒 Има и тайна страница — тя си остава само твоя. Тази книга не я издава.</p>` : '') +
        `</div>`;
    }

    // 5.2: „Какво открих за теб“ — истинските опити от Лабораторията,
    // с ПРИСЪДАТА, не с гадаене. Само 6-те най-нови, за да не удавя книгата.
    const открития = (load('bl_lab', { done: [] }).done || []).slice(-6).reverse();
    if (открития.length) {
      html += `<div class="yb-page"><h2>🔬 Какво открих за теб</h2>
        <p class="pr-note">Не съвети от интернет. Твоите собствени вечери, преброени.</p>
        <ul class="pr-list">` +
        открития.map(x => `<li>${esc(x.e || '🔬')} <strong>${esc(x.q || '')}</strong> → ${esc(x.t || '')} <small>(${esc(x.d || '')})</small></li>`).join('') +
        `</ul></div>`;
    }

    if (window.BL_ROD) html += BL_ROD.годишникHTML() + (BL_ROD.отпечатъциHTML ? BL_ROD.отпечатъциHTML() : '');   // 32 · 2 Ново 7: страница „Родът“ (rod.js)
    html += `<div class="yb-page yb-end"><p>Направено с безкрайна обич.<br>🎈 Бейби Ленд · ${new Date().toLocaleDateString('bg-BG')}</p></div>`;
    return html;
  }

  function yearbookCard() {
    const c = el('section', 'jr-card yb-card');
    c.innerHTML = `<h4 class="jr-title">Годишникът 📔 <span class="jr-sub">книгата ви — събира се сама от всичко тук</span></h4>
      <p class="cs-note">Снимките, лексиконът, първите пъти, числата, редовете на мама — една книга, готова за печат (и за баба).</p>`;
    const btn = el('button', 'jr-btn', '📔 Направи книгата'); btn.type = 'button';
    btn.addEventListener('click', () => {
      if (window.BL_EXPR) BL_EXPR.printOverlay('', buildYearbook(), { cls: 'yb-book' });
      if (window.BL_FX) BL_FX.chime();
      разтвори();   // 32 · 2 Анимация 4
    });
    // 32 · 2 Анимация 4: над листа стои затворена плюшена корица (снимката + името) и се разтваря наляво (rotateY 3D, 500 ms).
    //    Reduced-motion — направо листът. ПЪТ НАЗАД: махни „разтвори()“.
    function разтвори() {
      const л = document.getElementById('printHolder'); const лист = л && л.querySelector('.pr-sheet.yb-book'); const кор = лист && лист.querySelector('.yb-cover');
      if (!кор || !document.body.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      if (getComputedStyle(лист).position === 'static') лист.style.position = 'relative';
      const сн = кор.querySelector('.yb-coverimg'); const им = (кор.querySelector('h1') || {}).textContent || '';
      const к = el('div', 'v32d-yb-kn'); к.setAttribute('aria-hidden', 'true');
      к.innerHTML = (сн ? '<img src="' + сн.src + '" alt="">' : '<span class="v32d-yb-kn-e">🎈</span>') + '<b>' + esc(им) + '</b><small>📔 Годишник</small>';
      к.style.cssText = 'top:' + кор.offsetTop + 'px;left:' + кор.offsetLeft + 'px;width:' + кор.offsetWidth + 'px;height:' + кор.offsetHeight + 'px';
      лист.appendChild(к);
      к.animate([{ transform: 'perspective(1400px) rotateY(0deg)', opacity: 1 }, { transform: 'perspective(1400px) rotateY(-100deg)', opacity: 1, offset: .7 }, { transform: 'perspective(1400px) rotateY(-150deg)', opacity: 0 }], { duration: 500, delay: 180, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
      setTimeout(() => к.remove(), 800);
    }
    c.appendChild(btn);
    return c;
  }

  const baseJournal = window.ROOM_FEATURES && window.ROOM_FEATURES['Дневник на мама'];
  if (baseJournal) {
    window.ROOM_FEATURES['Дневник на мама'] = root => { baseJournal(root); root.appendChild(yearbookCard()); };
  }

  window.BL_YEARBOOK = { build: buildYearbook };
})();
