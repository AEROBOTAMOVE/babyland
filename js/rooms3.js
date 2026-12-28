// ═══════════════════════════════════════════════════════════
// ROOMS 3 — НАБЛЪСКВАНЕТО (мега план 12, сесии Н3–Н8)
// Дневник макс • Бременност • Моето бебе • Захранване •
// Здраве • Развитие • Инструменти — всичко локално, всичко свързано.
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
  // 🔴🔴 25.08: `save` ВРЪЩАШЕ false при провал, но от 25 места го четяха ДВЕ
  //   (снимката на деня и коремчето). Останалите обявяваха успех и продължаваха.
  //   Известието живее в rooms.js (BL_ZAPIS_PADNA) — тук само се вика; ако
  //   rooms.js по някаква причина липсва, пазим същото поведение като преди.
  //   ПЪТ НАЗАД: махаш извикването — save пак ще мълчи.
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => localDate(new Date());
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const fx = () => window.BL_FX || { confetti() {}, cheer() {}, buzz() {}, pop() {}, chime() {}, countUp() {} };
  // проход 4: тихите откази (стойност извън обхват/дубликат) объркват — уморена
  // майка мисли, че приложението е счупено. Топла едноредова причина + buzz.
  function hint(anchor, msg) { let h = anchor.__h; if (!h) { h = el('p', 'jr-hint'); anchor.after(h); anchor.__h = h; } h.textContent = msg; fx().buzz(6); }
  function clearHint(a) { if (a.__h) a.__h.textContent = ''; }
  // 🔇 12.08 (обиколка с телефон, мерено с натискане): ЕДИНАДЕСЕТ бутона в този
  //    файл правеха точно НИЩО при празно поле — `if (!v) return;`. Измерено:
  //    „Остави писмото 💌“, „Запечатай писмото 💌“, „+“ в плейлиста, плана за
  //    раждане, паспорта, аптечката, книжките, „+ Сега“ в лекарствата, „✔“ в
  //    менюто, „Започни касичката 🐷“ и „→“ в съзвездието — нула промяна в DOM,
  //    нула в паметта. Мама натиска втори и трети път и мисли, че е счупено.
  //    nudge = причина с думи + курсор в полето (клавиатурата се вдига = видимо).
  function nudge(anchor, msg, field) {
    hint(anchor, msg);
    if (field) { try { field.focus({ preventScroll: true }); } catch (e) { try { field.focus(); } catch (e2) {} } }
  }
  // тихият знак „прието“ — надписът на бутона за миг казва какво стана и се връща
  function tick(btn, msg, ms) {
    if (btn.__tk) { clearTimeout(btn.__tk); } else { btn.__orig = btn.innerHTML; }
    btn.innerHTML = msg;
    btn.__tk = setTimeout(() => { if (btn.isConnected) btn.innerHTML = btn.__orig; btn.__tk = null; }, ms || 1400);
  }
  // 🔄 12.08 (известният клас, находка 8): карта, чиито данни ги пише ДРУГА карта
  //    на същия екран, остава стара до излизане от стаята. Тук няма събитие, на
  //    което да се закачим (rooms.js не праща нищо при чекин), затова гледаме
  //    самия ключ: след всяко докосване някъде в приложението сравняваме подписа
  //    на паметта и пречертаваме САМО ако наистина се е сменил. Един getItem и
  //    едно сравнение на низ — по-евтино от прекрасния IntersectionObserver и,
  //    за разлика от него, се проверява с натискане.
  //    Слушателят се маха сам, щом картата вече не е в документа.
  function свежо(c, ключ, рисувай) {
    let подпис = localStorage.getItem(ключ) || '';
    let чака = false;
    const провери = () => {
      if (!c.isConnected) { document.removeEventListener('click', провери); document.removeEventListener('scroll', отложено, true); return; }
      const нов = localStorage.getItem(ключ) || '';
      if (нов === подпис) return;
      подпис = нов; рисувай();
    };
    // скролът идва на порой — гледаме най-много веднъж на 300 мс
    const отложено = () => { if (чака) return; чака = true; setTimeout(() => { чака = false; провери(); }, 300); };
    document.addEventListener('click', провери);            // след чуждия слушател
    document.addEventListener('scroll', отложено, true);    // стаята скролира вътре в себе си
    return провери;
  }
  // 👆 12.08: голият едно-знаков чип („+“, „✔“, „←“, „→“) мери 37.5×44 —
  //    touch.css дава min-height, но min-width НЯМА (същото е признато за .jr-x
  //    и в lab.css:189). Мерено с getBoundingClientRect в 375px телефон.
  const wide = b => { b.style.minWidth = '44px'; return b; };
  // 🗑/✕ вътре в ред, писан с innerHTML — touch.css им дава 40, но брифът иска 44
  const цели = root => { root.querySelectorAll('.nt-del, .jr-x').forEach(b => { b.style.minWidth = '44px'; b.style.minHeight = '44px'; }); return root; };
  const getBaby = () => load('bl_baby', { name: '', sex: '', birth: '' });
  const dstr = ts => new Date(ts).toLocaleDateString('bg-BG');
  const MOODS = ['😩', '😔', '😐', '🙂', '🥰'];
  const MOODCOL = ['#8fa3c7', '#9b8fc7', '#c7b58f', '#f0a8d0', '#f291bd'];
  // 🟠 25.08 (ИЗМЕРЕНО с повреден профил, dev/interaktivno_stai.js): чекин без
  //    настроение (внесено чуждо копие / стара версия) даваше MOODS[undefined] и
  //    на екрана излизаше „24: undefined“ в съзвездието и „undefined“ в реда 💜
  //    на седмичната картинка. Същият клас rooms4.js вече го е поправил на 11.08.
  //    ПЪТ НАЗАД: заменяш `лице(...)` пак с `MOODS[...]`.
  const имаЛице = r => !!(r && typeof r.m === 'number' && MOODS[r.m]);
  const лице = r => имаЛице(r) ? MOODS[r.m] : '·';

  // ═══════════════ 📖 ДНЕВНИКЪТ МАКС (Н3) ═══════════════

  // 🌌 Съзвездието на мама — всеки чекин е звезда
  function constellationCard() {
    const c = card('Съзвездието ти 🌌 <span class="jr-sub">всяка минутка за теб е звезда — месецът става небе</span>');
    let off = 0; // месеци назад
    const nav = el('div', 'cs-nav');
    const prev = wide(el('button', 'jr-chip', '←')); prev.type = 'button';
    const next = wide(el('button', 'jr-chip', '→')); next.type = 'button';
    // ♿ 11.08 (клавиатура-четец): двете стрелки бяха само знак — четецът казваше
    //    „бутон“ и толкова, а месецът стои в отделен <span> до тях.
    prev.setAttribute('aria-label', 'Предишният месец');
    next.setAttribute('aria-label', 'Следващият месец');
    const lbl = el('span', 'cs-lbl', ''); lbl.setAttribute('aria-live', 'polite');
    nav.appendChild(prev); nav.appendChild(lbl); nav.appendChild(next);
    const box = el('div', 'cs-box');
    c.appendChild(nav); c.appendChild(box);
    const seedY = d => { let h = 0; const s = 'zvezda' + d; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997; return 20 + (h % 120); };
    // 32 · 2 Анимация 6: щом днешната звезда се появи след „Как си днес“ (картата се пречертава през свежо()), тя пада отгоре
    //    и линията до вчерашната се дорисува (stroke-dashoffset, 700 ms). При първото рисуване — нищо. ПЪТ НАЗАД: махни „видяни“/„нова“.
    let видяни = null;
    function draw() {
      const now = BL_DATE.addMonths(new Date(), -off);
      const y = now.getFullYear(), m = now.getMonth();
      lbl.textContent = now.toLocaleDateString('bg-BG', { month: 'long', year: 'numeric' });
      const days = new Date(y, m + 1, 0).getDate();
      const cks = load('bl_checkins', {});
      const pts = [];
      for (let d = 1; d <= days; d++) {
        const key = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        if (cks[key]) pts.push({ d, m: cks[key].m, e: cks[key].e || 50, key, w: cks[key].w || '' });
      }
      // 20.12 (обиколка G3.12): празното небе беше 170 px тъмен правоъгълник без следващ ход — докато няма звезди, е ниско
      const Н = pts.length ? 170 : 90;
      let svg = `<svg viewBox="0 0 320 ${Н}" class="cs-svg" role="img" aria-label="Съзвездие на настроенията">`;
      svg += `<rect x="0" y="0" width="320" height="${Н}" rx="16" class="cs-sky"/>`;
      // фонови звездички
      for (let i = 0; i < 26; i++) svg += `<circle cx="${(i * 137) % 320}" cy="${(i * 61) % 170}" r="0.8" class="cs-dust"/>`;
      const P = pts.map(p => ({ x: 14 + (p.d - 1) / (days - 1) * 292, y: seedY(p.key), ...p }));
      const днесК = (д => д.getFullYear() + '-' + String(д.getMonth() + 1).padStart(2, '0') + '-' + String(д.getDate()).padStart(2, '0'))(new Date());
      const нова = off === 0 && видяни && !видяни.has(днесК) && pts.some(p => p.key === днесК) ? днесК : null;
      if (off === 0) видяни = new Set(pts.map(p => p.key));
      for (let i = 1; i < P.length; i++) svg += `<line x1="${P[i - 1].x}" y1="${P[i - 1].y}" x2="${P[i].x}" y2="${P[i].y}" class="cs-line${P[i].key === нова ? ' v32d-cs-nl' : ''}"${P[i].key === нова ? ' pathLength="1"' : ''}/>`;
      P.forEach((p, i) => {
        const r = 2.2 + p.e / 100 * 2.6;
        // 🟠 25.08: без пазач звездата излизаше с fill="undefined" (тоест черна)
        //    и подсказка „24: undefined“. Цветът пада към средния тон.
        svg += `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${MOODCOL[p.m] || MOODCOL[2]}" class="cs-star${p.key === нова ? ' v32d-cs-nova' : ''}" style="animation-delay:${p.key === нова ? 0 : (i % 7) * 0.4}s"><title>${p.d}: ${лице(p)}</title></circle>`;
      });
      svg += `</svg>`;
      box.innerHTML = svg +
        (pts.length
          // 🟡 11.08 (обиколка като майка): при първата минутка пишеше
          //    „1 звезди този месец“ — първото изречение, което мама вижда
          //    след като си е отделила време, беше сгрешено.
          ? `<p class="cs-note">${pts.length} ${pts.length === 1 ? 'звезда' : 'звезди'} този месец. ${pts.length >= days - 2 ? 'Цяло небе! ✨' : 'Всяка минутка пали нова. ✨'}</p>`
          : '<p class="jr-privacy">Всяко „Как си днес?“ пали звезда. Първата е на 30 секунди разстояние. ✨</p><button type="button" class="jr-chip cs-go">💜 Как си днес?</button>');
      { const бк = box.querySelector('.cs-go'); if (бк) бк.addEventListener('click', () => { const к = [...document.querySelectorAll('#roRoom .jr-card')].find(x => /Как си днес/.test((x.querySelector('.jr-title') || {}).textContent || '')); if (к) к.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }   // 20.12 (G3.12): ясният следващ ход
      // проход 4: звездите тап-достъпни на телефон (title е само desktop hover) —
      // тап отваря малко балонче с деня, личицето и думата, която е записала.
      // 👆 12.08 (мерено): прозрачните кръгчета .cs-hit излизаха 15.2×15.4 px.
      //    Петнайсет пиксела. Точно картата, чийто коментар обещава „тап-достъпни
      //    на телефон“, имаше най-малката цел в целия файл. И не се лекува с
      //    по-голям радиус: 31 дни на 292 единици = ~9.7 единици между звездите,
      //    тоест 44px кръгове биха се изяли един друг. Затова целта е ЦЯЛОТО небе
      //    (298×158 px) и се пали НАЙ-БЛИЗКАТА звезда — няма мъртва зона и
      //    неточният пръст хваща съседката, вместо нищо.
      const bubble = el('p', 'cs-bubble'); bubble.hidden = true; box.appendChild(bubble);
      const sky = box.querySelector('.cs-svg');
      if (sky) sky.addEventListener('click', ev => {
        const r = sky.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const vx = (ev.clientX - r.left) / r.width * 320, vy = (ev.clientY - r.top) / r.height * 170;
        if (!P.length) { bubble.textContent = 'Небето още е празно — първата звезда се пали в „Как си днес“. ✨'; bubble.hidden = false; return; }
        let best = P[0], bd = Infinity;
        P.forEach(p => { const d = (p.x - vx) * (p.x - vx) + (p.y - vy) * (p.y - vy); if (d < bd) { bd = d; best = p; } });
        bubble.innerHTML = `<strong>${best.d}-и</strong> ${лице(best)}${best.w ? ' · „' + esc(best.w) + '“' : ''}`;
        bubble.hidden = false; if (window.BL_FX) BL_FX.buzz(5);
      });
    }
    // 🔇 12.08 (мерено с натискане): „→“ на текущия месец не правеше НИЩО —
    //    нито надписът, нито небето се сменяха. А „←“ вървеше назад безкрайно:
    //    стигнах до юли 2025 г. — месеци отпреди приложението, отпреди бебето.
    //    Назад има дъно (първата ѝ записана звезда), напред има таван (днес).
    prev.addEventListener('click', () => {
      const cks = load('bl_checkins', {});
      const пръв = Object.keys(cks).sort()[0];
      let таван = 24;
      if (пръв) {
        const d = new Date(пръв + 'T12:00'), сега = new Date();
        таван = (сега.getFullYear() - d.getFullYear()) * 12 + (сега.getMonth() - d.getMonth());
      }
      if (off >= Math.max(1, таван)) { hint(nav, пръв ? 'Дотук стигат звездите ти — по-назад няма записани дни. 💜' : 'Още няма записани месеци назад. Първата звезда е на една минутка. ✨'); return; }
      clearHint(nav); off++; draw();
    });
    next.addEventListener('click', () => {
      if (off === 0) { hint(nav, 'Това е този месец — напред са дните, които тепърва идват. 💜'); return; }
      clearHint(nav); off--; draw();
    });
    draw();
    // 🔴 12.08 (известният клас, находка 6): картата чете bl_checkins ВЕДНЪЖ, при
    //    рисуване — а „💜 Как си днес?“ е ВТОРАТА карта в СЪЩАТА стая, двайсет и
    //    две карти по-горе. Мерено наживо: записах настроение и дума през
    //    истинската карта, после погледнах тук — „11 звезди“ (без новата) и
    //    облакът без новата дума. Мама записва горе, слиза долу и вижда, че я
    //    няма. Няма събитие bl:checkin (rooms.js не го праща), затова се
    //    пречертава, щом bl_checkins се смени (виж свежо() горе).
    свежо(c, 'bl_checkins', draw);
    return c;
  }

  // ☁️ Облакът от думи — думите на деня порастват
  function wordCloudCard() {
    const c = card('Годината ти в думи ☁️ <span class="jr-sub">думите от минутките ти растат тук</span>');
    const хол = el('div', 'wc-hold');
    c.appendChild(хол);
    // 🔴 12.08 (същият клас като съзвездието, мерено наживо): написах „най-новата
    //    дума“ в „Как си днес“ — картата е в СЪЩАТА стая — и облакът тук си
    //    остана със старите пет думи. Пречертава се, щом bl_checkins се смени.
    рисувай();
    свежо(c, 'bl_checkins', рисувай);
    return c;

    function рисувай() {
    хол.innerHTML = '';
    const cks = load('bl_checkins', {});
    const freq = {};
    Object.values(cks).forEach(r => { const w = String((r && r.w) || '').trim().toLowerCase(); if (w) freq[w] = (freq[w] || 0) + 1; });
    const words = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 40);
    if (!words.length) { хол.appendChild(el('p', 'jr-privacy', 'Пиши по една дума на ден в „Как си днес“ — тук ще порасне облакът на годината ти. ☁️')); return; }
    const cloud = el('div', 'wc-cloud');
    const max = words[0][1];
    words.forEach(([w, n], i) => {
      const s = el('span', 'wc-w', esc(w));
      s.style.fontSize = (13 + (n / max) * 15) + 'px';
      // 05.08 (одит г06, №89): тук стоеше MOODCOL — палитрата на ЗВЕЗДИТЕ, правена
      // за тъмното небе (.cs-sky). Върху бялата карта най-редките думи излизаха с
      // контраст ~1.7:1 при праг 4.5. И понеже цветът е inline, никоя тема не
      // можеше да го оправи. Никой ЕДИН твърд цвят не става и за двете теми
      // (сметката е взаимно изключваща се), затова ползваме темовите променливи —
      // те се сменят с режима. Честотата и без това се чете от font-size горе.
      s.style.color = (i % 2) ? 'var(--ink-soft)' : 'var(--ink)';
      // 📱 12.08: `title` е подсказка при посочване с мишка — на телефон НЕ се
      //    показва никога. Броят живееше само за настолен потребител. Голямата
      //    буква вече го казва на око; за четеца и за яснота го казваме и с думи.
      s.title = window.BL_BROI ? BL_BROI(n, 'път', 'пъти') : n + ' ' + (n === 1 ? 'път' : 'пъти');
      s.setAttribute('aria-label', esc(w) + ' — ' + n + (n === 1 ? ' път' : ' пъти'));
      cloud.appendChild(s);
    });
    хол.appendChild(cloud);
    // тихото обобщение вместо няма-къде-да-се-докосне: най-честата дума с число
    if (max > 1) хол.appendChild(el('p', 'cs-note', `Най-често: <strong>${esc(words[0][0])}</strong> — ${max} пъти. 💜`));
    }
  }

  // 📸 Снимка на деня — една, без филтри
  function dayPhotoCard() {
    const c = card('Снимка на деня 📸 <span class="jr-sub">една на ден — става лента на месеца</span>');
    // 🔴 11.08 капанът на снимката: прочетено при РИСУВАНЕ, записвано при клик.
    //    Ако стаята е нарисувана два пъти, втората карта записва старата си
    //    снимка отгоре. Затова: пресен прочит при рисуване и преди всеки запис.
    let photos = load('bl_dayphoto', {});
    const t = today();
    const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.style.display = 'none';
    const slot = el('button', 'dp-today'); slot.type = 'button';
    const strip = el('div', 'dp-strip');
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      BL_EXPR.shrinkImage(f, 340, url => {
        photos = load('bl_dayphoto', {});   // пресен прочит ПРЕДИ записа
        photos[t] = url;
        // 🔴 25.08 (прочетено в js/fx.js:93-94): `cheer` МЪЛЧИ при тежък ден
        //    (`тъженДен()` → настроение m<=1) и при reduce-motion. Тоест точно
        //    единственото място в този файл, което ЧЕСТНО признаваше провала,
        //    го казваше по канал, който в лош ден не издава звук. Съобщението
        //    вече минава през BL_ZAPIS_PADNA (модал, вижда се винаги).
        if (!save('bl_dayphoto', photos)) { delete photos[t]; }
        else { if (window.BL_PECHAT) BL_PECHAT.пази('bl_dayphoto:' + t, url, f);   /* 32 · 2.Н2 */ save('bl_photo_day', t); fx().buzz(12); fx().confetti(slot, 14); if (window.refreshToday) refreshToday(); }
        draw();
      });
      file.value = '';
    });
    function draw() {
      photos = load('bl_dayphoto', {});   // пресен прочит при всяко рисуване
      // 🔴🔴 05.09 — ДОКАЗАНО С ИЗСТРЕЛ, НЕ С ПРОЧИТ. Тук стойността от
      //    localStorage влизаше СУРОВА в src="". Шест реда по-долу СЪЩИЯТ
      //    ключ bl_dayphoto вече минаваше през списък-разрешение — тоест
      //    поправката е минала по лентата и е пропуснала слота „днес".
      //    А това е единственото място, което излиза от АТРИБУТ: на него не
      //    му трябва затварящ таг, за да проработи.
      //    Пътят навътре е вносът на резервно копие (js/rooms2.js, js/profile.js):
      //    той филтрира ИМЕНАТА на ключовете, но не поглежда стойността.
      const САМО_СНИМКА = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
      const ПРАЗЕН_ПИКСЕЛ = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
      slot.innerHTML = photos[t]
        ? `<img src="${САМО_СНИМКА.test(String(photos[t])) ? photos[t] : ПРАЗЕН_ПИКСЕЛ}" alt="днес"><span>днес ✓ (смени?)</span>`
        : '<span class="dp-plus">+</span><span>снимката на днешния ден</span>';
      strip.innerHTML = '';
      const keys = Object.keys(photos).sort().reverse().filter(k => k !== t).slice(0, 8);
      keys.forEach(k => {
        const b = el('button', 'dp-cell'); b.type = 'button';
        b.innerHTML = `<img src="${/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(String(photos[k])) ? photos[k] : 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}" alt=""><span>${k.slice(8)}.${k.slice(5, 7)}</span>`;
        b.addEventListener('click', () => {
          if (window.BL_ALBUMI && BL_ALBUMI.отвориСнимка && BL_ALBUMI.отвориСнимка(photos[k], 'bl_dayphoto:' + k)) return;   // 32 · 2 Подредба 1: общият прозорец (там е и „🗑 Махни“)
          (window.BL_UI ? BL_UI.confirm('Да изтрия ли снимката от ' + k + '?', { emoji: '📸', okText: 'Изтрий', cancelText: 'Остави', danger: true }) : Promise.resolve(confirm('Да изтрия ли снимката от ' + k + '?'))).then(да => { if (да) { photos = load('bl_dayphoto', {}); delete photos[k]; save('bl_dayphoto', photos); draw(); } });
        });
        strip.appendChild(b);
      });
      рисувайКал();   // 32 · 2.Н21
    }
    // ── 32 · 2.Н21: месецът като календар — ден със снимка = миниатюра (докосване → Албумите), празен = точка; ← → месеците.
    //    ПЪТ НАЗАД: махни блока до „/2.Н21“, „рисувайКал();“ горе и „c.appendChild(кал)“.
    const кал = el('div', 'v32d-kal');
    const СНИМКА_ЛИ = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
    let калМ = (() => { const д = new Date(); return new Date(д.getFullYear(), д.getMonth(), 1); })();
    function рисувайКал() {
      const y = калМ.getFullYear(), m = калМ.getMonth();
      const мсц = калМ.toLocaleDateString('bg-BG', { month: 'long' });
      const днес = new Date(), сегаМ = new Date(днес.getFullYear(), днес.getMonth(), 1);
      const ключове = Object.keys(photos || {}).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
      const първиМ = ключове.length ? new Date(+ключове[0].slice(0, 4), +ключове[0].slice(5, 7) - 1, 1) : сегаМ;
      const дни = new Date(y, m + 1, 0).getDate(), отм = (new Date(y, m, 1).getDay() + 6) % 7;
      let h = '<div class="v32d-kal-h"><button type="button" class="jr-chip v32d-kal-p" aria-label="Предишният месец"' + (калМ <= първиМ ? ' disabled' : '') + '>←</button>' +
        '<strong>' + мсц.charAt(0).toUpperCase() + мсц.slice(1) + ' ' + y + '</strong>' +
        '<button type="button" class="jr-chip v32d-kal-n" aria-label="Следващият месец"' + (калМ >= сегаМ ? ' disabled' : '') + '>→</button></div><div class="v32d-kal-g">';
      ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'].forEach(д => { h += '<span class="v32d-kal-wd">' + д + '</span>'; });
      for (let i = 0; i < отм; i++) h += '<span></span>';
      let бр = 0;
      for (let д = 1; д <= дни; д++) {
        const к = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(д).padStart(2, '0'), сн = photos && photos[к];
        if (сн && СНИМКА_ЛИ.test(String(сн))) { бр++; h += '<button type="button" class="v32d-kal-d v32d-kal-s" data-k="' + к + '" aria-label="Снимката от ' + д + ' ' + мсц + '"><img src="' + сн + '" alt=""></button>'; }
        else h += '<span class="v32d-kal-d" title="' + д + '"><i></i></span>';
      }
      h += '</div><p class="v32d-kal-c">' + (бр ? бр + (бр === 1 ? ' ден със снимка' : ' дни със снимка') : 'Още няма снимки този месец') + '</p>';
      кал.innerHTML = h;
      const п = кал.querySelector('.v32d-kal-p'), н = кал.querySelector('.v32d-kal-n');
      п.addEventListener('click', () => { калМ = new Date(y, m - 1, 1); рисувайКал(); });
      н.addEventListener('click', () => { калМ = new Date(y, m + 1, 1); рисувайКал(); });
      кал.querySelectorAll('.v32d-kal-s').forEach(b => b.addEventListener('click', () => { const сн = photos[b.dataset.k]; if (window.BL_ALBUMI && BL_ALBUMI.отвориСнимка) BL_ALBUMI.отвориСнимка(сн, 'bl_dayphoto:' + b.dataset.k); }));
    }
    // /2.Н21
    slot.addEventListener('click', () => file.click());
    c.appendChild(slot); c.appendChild(file); c.appendChild(strip); c.appendChild(кал);
    // 05.08 (одит г06, №94): текстът обещаваше „дълго докосване", а слушателят
    // горе е обикновен click → мама чукваше стара снимка, за да я види, и ѝ
    // изскачаше „Да изтрия ли…". Текстът казва каквото кодът наистина прави.
    // 32 · 2 Подредба 1: докосване = общият прозорец на снимките (там са ❤️, надпис, карта и „🗑 Махни“ с връщане)
    c.appendChild(el('p', 'jr-privacy', window.BL_ALBUMI ? '🔒 Снимките се смаляват и стоят само на телефона ти. Докосни стара снимка, за да я видиш голяма — там е и „🗑 Махни“.' : '🔒 Снимките се смаляват и стоят само на телефона ти. Докосни стара снимка, за да я изтриеш. Ще те питам преди това.'));
    draw();
    { const пр = () => { if (!c.isConnected) { window.removeEventListener('bl:snimki', пр); return; } draw(); }; window.addEventListener('bl:snimki', пр); }
    return c;
  }

  // 💌 Писма между нас — мама и тати си пишат
  function lettersCard() {
    // 🟠 11.08 (обиколка като майка, Дневник): картата е изцяло построена
    //    върху „тати“ — чип „🧢 тати“, „тайното място на мама и тати“.
    //    Приложението вече ПИТА веднъж има ли кой да помага (rooms9.js) и
    //    уважава отговора в Бременност; тук не го четеше. Жена, натиснала
    //    „🤍 Сама съм“, отваряше СВОЯ дневник и намираше карта за човек,
    //    когото го няма. Същият флаг, същото уважение.
    if (load('bl_partner', '') === 'не') return null;
    const c = card('Писма между нас 💌 <span class="jr-sub">тайното място на мама и тати</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let items = load('bl_letters', []);
    let who = 'мама';
    const whoRow = el('div', 'jr-quick');
    [['мама', '🌸 мама'], ['тати', '🧢 тати']].forEach(([v, lb], i) => {
      const b = el('button', 'jr-chip' + (i === 0 ? ' on' : ''), lb); b.type = 'button';
      b.addEventListener('click', () => { whoRow.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); who = v; });
      whoRow.appendChild(b);
    });
    const ta = el('textarea', 'jr-paper'); ta.rows = 2; ta.placeholder = 'Напиши нещо мило… (ще го намери тук)';
    ta.dataset.draft = 'bl_draft_letters';
    ta.value = load('bl_draft_letters', '');
    const send = el('button', 'jr-btn', 'Остави писмото 💌'); send.type = 'button';
    const thread = el('div', 'lt-thread');
    send.addEventListener('click', () => {
      const v = ta.value.trim();
      // 🔇 12.08 (мерено): празно/само интервали → бутонът правеше нула промяна.
      if (!v) { nudge(send, 'Още е празно — напиши едно изречение и го оставям тук. 💌', ta); return; }
      clearHint(send);
      items = load('bl_letters', []);   // пресен прочит ПРЕДИ записа
      items.push({ who, t: v, ts: Date.now() });
      items = items.slice(-60);
      // 🔴🔴 25.08 (ИЗМЕРЕНО с пълна памет, dev/interaktivno_stai.js): полето се
      //    изчистваше и бутонът казваше „Оставено ✔“ ДОРИ когато записът е паднал.
      //    Писмото на мама изчезваше и от паметта, и от екрана — наведнъж.
      //    Сега: падне ли записът, текстът си остава в полето (BL_ZAPIS_PADNA ѝ
      //    казва защо). ПЪТ НАЗАД: махаш `if (!…) return;` и връщаш голото save.
      if (!save('bl_letters', items)) return;
      save('bl_draft_letters', '');
      ta.value = ''; fx().buzz(12); draw();
      tick(send, 'Оставено ✔');
    });
    function draw() {
      items = load('bl_letters', []);   // пресен прочит при всяко рисуване
      thread.innerHTML = items.length ? '' : '<p class="jr-privacy">Първото писмо чака. Може да е само „обичам ни“. 💌</p>';
      items.slice(-12).forEach(m => {
        const row = el('div', 'lt-row ' + (m.who === 'мама' ? 'lt-mama' : 'lt-tati'));
        row.innerHTML = `<div class="lt-bub"><span class="lt-who">${m.who === 'мама' ? '🌸 мама' : '🧢 тати'}</span>${esc(m.t)}<span class="lt-d">${dstr(m.ts)}</span></div>`;
        thread.appendChild(row);
      });
    }
    c.appendChild(whoRow); c.appendChild(ta); c.appendChild(send); c.appendChild(thread);
    draw();
    return c;
  }

  // ═══════════════ 🤰 БРЕМЕННОСТ (Н4) ═══════════════

  function pregWeek() {
    const lmp = window.BL_EXPECT ? BL_EXPECT.lmp() : load('bl_lmp', '');
    if (!lmp) return null;
    const days = Math.floor((Date.now() - new Date(lmp)) / 86400000);
    const w = Math.floor(days / 7);
    return (w >= 1 && w <= 45) ? w : null;
  }

  // 📈 Наддаването — мека крива, без кантар-терор
  function pregWeightCard() {
    // 🤍 29.07 (обиколка): expect.js е писан ТОЧНО за да спре тези карти
    //    след загуба, но пазачът стоеше само на symptomCard. Жена, натиснала
    //    „Спри тихо броенето“, продължаваше да бъде посрещана с „чакаме него“.
    if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return null;
    const c = card('Дневник на наддаването 📈 <span class="jr-sub">меко, без натиск от кантара</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе). „↩ Върни последното“
    //    отдолу вече четеше пресно; сега и „+ Запиши“ прави същото.
    let items = load('bl_pregw', []);
    const row = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.type = 'number'; inp.step = '0.1'; inp.placeholder = 'кг днес…';
    const add = el('button', 'jr-chip', '+ Запиши'); add.type = 'button';
    row.appendChild(inp); row.appendChild(add);
    const box = el('div', 'pw-box');
    // ↩ 12.08: грешна цифра (86 вместо 68) нямаше как да се махне — никъде в
    //    картата нямаше изтриване. Кривата оставаше изкривена завинаги, а точно
    //    тази карта обещава „меко, без терор от кантара“. Връщането е евтино:
    //    последният запис, докато е още последният.
    const undo = el('button', 'jr-chip', '↩ Върни последното'); undo.type = 'button'; undo.hidden = true;
    undo.addEventListener('click', () => {
      const cur = load('bl_pregw', []);
      if (!cur.length) { hint(row, 'Няма какво да върна — списъкът е празен. 💜'); return; }
      const махнат = cur.pop();
      if (!save('bl_pregw', cur)) return;   // 🔴 25.08: иначе казваше „Върнах записа…“, без да е
      items.length = 0; cur.forEach(x => items.push(x));
      clearHint(row); fx().buzz(8); draw();
      hint(row, 'Върнах записа ' + махнат.kg + ' кг. 💜');
    });
    add.addEventListener('click', () => {
      const v = parseFloat(inp.value);
      if (isNaN(v) || v < 30 || v > 200) { nudge(row, inp.value.trim() ? 'Провери числото — това е в кг (напр. 68).' : 'Напиши колко показва кантарът в кг (напр. 68).', inp); return; }
      clearHint(row);
      items = load('bl_pregw', []);   // пресен прочит ПРЕДИ записа
      items.push({ d: today(), kg: v, w: pregWeek() });
      items = items.slice(-60);
      // 🔴 25.08: „✔ Записано“ + изчистено поле дори при паднал запис (виж save горе)
      if (!save('bl_pregw', items)) return;
      inp.value = ''; fx().buzz(10); draw();
      tick(add, '✔ Записано');
    });
    function draw() {
      // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): при крив bl_pregw кривата рисуваше
      //    точки с подсказка „undefined: undefined кг" и „Последно: undefined кг".
      //    Записът е {d, kg} — минават само тези. Карта, която обещава „меко,
      //    без терор от кантара", не бива да показва измислено тегло.
      //    ПЪТ НАЗАД: махаш .filter(...) — един израз.
      items = load('bl_pregw', [])
        .filter(x => x && typeof x.kg === 'number' && isFinite(x.kg));   // пресен прочит при всяко рисуване
      undo.hidden = !items.length;
      if (!items.length) { box.innerHTML = '<p class="jr-privacy">Записвай, когато ти се иска. Няма задължителен ден. 🤍</p>'; return; }
      const last = items.slice(-14);
      const min = Math.min(...last.map(x => x.kg)) - 1, max = Math.max(...last.map(x => x.kg)) + 1;
      const X = i => 16 + i / Math.max(1, last.length - 1) * 288, Y = v => 96 - (v - min) / (max - min) * 78;
      let svg = `<svg viewBox="0 0 320 110" class="pw-svg">`;
      svg += `<polyline points="${last.map((p, i) => X(i) + ',' + Y(p.kg)).join(' ')}" class="pw-line"/>`;
      last.forEach((p, i) => { svg += `<circle cx="${X(i)}" cy="${Y(p.kg)}" r="3" class="pw-dot"><title>${p.d}: ${p.kg} кг</title></circle>`; });
      svg += `</svg>`;
      const d = items.length > 1 ? (items[items.length - 1].kg - items[0].kg).toFixed(1) : null;
      box.innerHTML = svg + `<p class="cs-note">Последно: <strong>${items[items.length - 1].kg} кг</strong>${d !== null ? ' · общо ' + (d > 0 ? '+' : '') + d + ' кг' : ''}. Тялото ти строи човек — има право на килограми. 💜</p>`;
    }
    c.appendChild(row); c.appendChild(box); c.appendChild(undo); draw();
    return c;
  }

  // 🌸 Симптоми по седмици
  const SYMPTOMS = ['🤢 гадене', '🔥 парене', '🦴 болки в кръста', '💤 безсъние', '🦵 отоци', '🤕 главоболие', '😋 апетит-чудо', '⚡ енергия', '🥱 умора', '🤧 запушен нос'];
  function symptomCard() {
    // на пауза (загуба) НЕ приканваме за нови дати — това е точно повторното
    // нараняване, което паузата съществува да спре (одит-флот П23, находка 3)
    if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return null;
    const c = card('Как е тази седмица? 🌸 <span class="jr-sub">отбележи — Мила ще помни</span>');
    const w = pregWeek();
    // 05.08 (одит г06, №223): пращаше към „календара горе“ — а картата „Кога е
    // терминът?“ е точно при това условие изтрита от preg20.js:459, за да не
    // дублира поканата. Сочехме към празно място. Сега сочим към поканата.
    // 🔴 05.08 (СКЕПТИКЪТ към №223): поправката сочеше към поканата ВИНАГИ, а
    //    поканата се вмъква само когато няма дата (preg20.js:486-490). При
    //    записана, но нескопосана дата (w извън 1–45) pregWeek() пак връща null
    //    — и новият текст пращаше мама към карта, която я няма. Точно този
    //    случай rooms18.js:90 вече го казва вярно: поправя се в „Кога е
    //    терминът? 🗓️“, която при налична дата НЕ се маха (preg20.js:500).
    if (!w) {
      const имаДата = !!(window.BL_EXPECT ? BL_EXPECT.lmp() : load('bl_lmp', ''));
      // 🔴 11.08 (възрастови порти): третият случай — мама, която ВЕЧЕ Е РОДИЛА.
      //    Тогава preg20.js не вмъква поканата (пазачът ѝ е `!роди()`, ред 496)
      //    И маха „Кога е терминът? 🗓️“ (ред 508, пазач `!lmp()`), тоест и двете
      //    карти, към които сочим по-долу, ги няма на екрана. Майка на
      //    петдневно (и на двегодишно) четеше „кажи ми последната менструация
      //    в поканата най-горе“ и тръгваше да търси карта, която не съществува.
      const родила = (() => { try { return !!(JSON.parse(localStorage.getItem('bl_baby') || '{}').birth); } catch (e) { return false; } })();
      c.appendChild(el('p', 'jr-privacy', имаДата
        ? 'Записаната дата не се връзва — по нея излизаш извън първите 45 седмици. Поправи я в „Кога е терминът? 🗓️“ и седмиците тръгват. 🗓️'
        : родила
          ? 'Това е страница от чакането — оставям я тук за спомен. Дните му отсега нататък ги броим в „Моето бебе“. 🤍'
          : 'Кажи ми първия ден на последната менструация в поканата най-горе — и седмиците тръгват. 🗓️'));
      return c;
    }
    c.appendChild(el('p', 'cs-note', `Седмица <strong>${w}</strong>:`));
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let data = load('bl_pregsym', {});
    const cur = new Set(data[w] || []);
    const grid = el('div', 'jr-quick sy-grid');
    // 20.12 (обиколка G1.30): „апетит-чудо“ звучеше неясно → на екрана „силен апетит“. Записаната стойност
    //   (bl_pregsym) остава старата, за да не изчезнат вече отбелязаните седмици. ПЪТ НАЗАД: показ = s => s.
    const показ = s => String(s).replace('апетит-чудо', 'силен апетит');
    SYMPTOMS.forEach(s => {
      const b = el('button', 'jr-chip' + (cur.has(s) ? ' on' : ''), показ(s)); b.type = 'button';
      b.addEventListener('click', () => {
        // 🔴 25.08 (същият клас като плана за раждане): чипът светваше „on“ и
        //    при паднал запис. Мама отбелязва симптомите за прегледа, връща се
        //    след ден — чиповете са тъмни. Първо записът, после светването.
        const беше = cur.has(s);
        if (беше) cur.delete(s); else cur.add(s);
        data = load('bl_pregsym', {});   // пресен прочит ПРЕДИ записа
        data[w] = [...cur];
        if (!save('bl_pregsym', data)) { if (беше) cur.add(s); else cur.delete(s); return; }
        if (!беше) fx().buzz(8);
        b.classList.toggle('on');
      });
      grid.appendChild(b);
    });
    c.appendChild(grid);
    const hist = Object.keys(data).map(Number).sort((a, b) => b - a).filter(x => x !== w && data[x].length).slice(0, 3);
    if (hist.length) {
      const h = el('div', 'sy-hist');
      hist.forEach(hw => h.appendChild(el('p', 'sy-hrow', `<strong>седм. ${hw}:</strong> ${data[hw].map(показ).join(' · ')}`)));
      c.appendChild(h);
    }
    return c;
  }

  // 🤰 Bump-фото лента по седмици
  function bumpCard() {
    if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return null;
    const c = card('Коремчето по седмици 🤰 <span class="jr-sub">лентата на чакането</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let photos = load('bl_bump', {});
    const w = pregWeek() || 40;   // 26.12: беше 20 — след раждането лентата свършваше по средата на бременността
    const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.style.display = 'none';
    let target = w;
    const grid = el('div', 'pho-grid');
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      BL_EXPR.shrinkImage(f, 340, url => {
        photos = load('bl_bump', {});   // пресен прочит ПРЕДИ записа
        photos[target] = url;
        // виж бележката при „Снимка на деня“: cheer мълчи в тежък ден (fx.js:93)
        if (!save('bl_bump', photos)) { delete photos[target]; }
        else fx().buzz(12);
        draw();
      });
      file.value = '';
    });
    function draw() {
      photos = load('bl_bump', {});   // пресен прочит при всяко рисуване
      grid.innerHTML = '';
      for (let wk = 4; wk <= Math.min(42, w + 1); wk += 2) {
        const cell = el('button', 'pho-cell'); cell.type = 'button';
        if (photos[wk]) {
          cell.innerHTML = `<img src="${/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(String(photos[wk])) ? photos[wk] : 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}" alt=""><span class="pho-m">${wk} с.</span>`;
          cell.addEventListener('click', () => { if (window.BL_ALBUMI && BL_ALBUMI.отвориСнимка && BL_ALBUMI.отвориСнимка(photos[wk], 'bl_bump:' + wk)) return; /* 2 Подредба 1 */ (window.BL_UI ? BL_UI.confirm('Изтриване на седмица ' + wk + '?', { emoji: '🤰', okText: 'Изтрий', cancelText: 'Остави', danger: true }) : Promise.resolve(confirm('Изтриване на седмица ' + wk + '?'))).then(да => { if (да) { photos = load('bl_bump', {}); delete photos[wk]; save('bl_bump', photos); draw(); } }); });
        } else {
          cell.classList.add('empty');
          cell.innerHTML = `<span class="pho-plus">+</span><span class="pho-m">${wk} с.</span>`;
          cell.addEventListener('click', () => { target = wk; file.click(); });
        }
        grid.appendChild(cell);
      }
    }
    c.appendChild(file); c.appendChild(grid);
    c.appendChild(el('p', 'jr-privacy', '🔒 През седмица — точно колкото да се види чудото.'));
    draw();
    { const пр = () => { if (!c.isConnected) { window.removeEventListener('bl:snimki', пр); return; } draw(); }; window.addEventListener('bl:snimki', пр); }   // 2 Подредба 1
    return c;
  }

  // 📜 План за раждане — чеклист + печат
  const BIRTH_ITEMS = ['Партньорът да е с мен в залата', 'Кожа до кожа веднага след раждането', 'Тати да пререже пъпната връв', 'Без снимки от персонала', 'Кърмене в първия час', 'Тиха музика / собствен плейлист', 'Минимум шум и светлина', 'Обяснявайте ми какво правите'];
  // 🟠 11.08 (обиколка „приемането за дадено“): два от осемте реда назоваваха
  //    човек, когото може да го няма — „Партньорът“ и „Тати“. Жена, натиснала
  //    „🤍 Сама съм“ (или такава, чийто човек е партньорка, майка, сестра),
  //    намираше на ЛИСТА ЗА БОЛНИЦАТА две желания, адресирани до някой друг.
  //    Самото желание е нейно и остава — сменя се само на кого сочи.
  //    ⚠️ Текстът на реда е КЛЮЧ в `bl_birthplan` (`state[it]`), затова ключовете
  //    НЕ се пипат: сменя се единствено това, което мама чете и печата. Така
  //    вече отметнатите редове си остават отметнати.
  //    ПЪТ НАЗАД: махаш `ЕТИКЕТИ` и `етикет()` — редовете пак изписват старото.
  const ЕТИКЕТИ = {
    'Партньорът да е с мен в залата': 'Човекът, когото избера, да е с мен в залата',
    'Тати да пререже пъпната връв': 'Пъпната връв да пререже човекът, който е с мен'
  };
  const етикет = it => ЕТИКЕТИ[it] || it;
  function birthPlanCard() {
    if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return null;
    const c = card('План за раждане 📜 <span class="jr-sub">желанията ти — на лист за болницата</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let state = load('bl_birthplan', {});
    const wrap = el('div', 'jr-wins');
    const свои = load('bl_birthplan_custom', []);
    const items = BIRTH_ITEMS.concat(свои);
    items.forEach((it, i) => {
      const мое = i >= BIRTH_ITEMS.length;
      const r = el('div', 'jr-win' + (state[it] ? ' done' : ''));
      const t = el('button', 'jr-winbtn'); t.type = 'button';
      t.style.cssText = 'flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;background:none;border:0;font:inherit;color:inherit;padding:0;min-height:44px;cursor:pointer;';
      t.innerHTML = `<span class="jr-check">${state[it] ? '✔' : ''}</span> ${esc(етикет(it))}`;
      t.setAttribute('aria-pressed', state[it] ? 'true' : 'false');
      t.addEventListener('click', () => {
        const беше = !!state[it];
        state = load('bl_birthplan', {});   // пресен прочит ПРЕДИ записа
        state[it] = !беше;
        // 🔴 25.08 (ИЗМЕРЕНО с пълна памет): отметката ✔ се рисуваше и когато
        //    записът е паднал. Мама печата листа за болницата с осем желания —
        //    а в паметта няма нито едно. Отметката идва СЛЕД записа.
        if (!save('bl_birthplan', state)) { state[it] = беше; return; }
        r.classList.toggle('done'); t.querySelector('.jr-check').textContent = state[it] ? '✔' : '';
        t.setAttribute('aria-pressed', state[it] ? 'true' : 'false');
        fx().buzz(8);
      });
      r.appendChild(t);
      // 🔴 12.08 (мерено: 0 бутона за изтриване): своята точка се пишеше веднъж и
      //    оставаше ЗАВИНАГИ — и на листа за болницата. Печатна грешка в „Искам
      //    да ходя докато мога“ нямаше как да се поправи. Същият дефект вече беше
      //    намерен и оправен в „Алергия-паспорт“ (одит г06, №211); тук беше
      //    останал. ПЪТ НАЗАД: махаш този блок — точките пак стават вечни.
      if (мое) {
        const x = wide(el('button', 'jr-x', '✕')); x.type = 'button';
        x.style.minHeight = '44px';
        x.setAttribute('aria-label', 'Махни моята точка „' + it + '“ от плана');
        x.addEventListener('click', () => {
          (window.BL_UI ? BL_UI.confirm('Да махна ли „' + it + '“ от плана?', { emoji: '📜', okText: 'Махни', cancelText: 'Остави', danger: true }) : Promise.resolve(confirm('Да махна ли „' + it + '“?'))).then(да => {
            if (!да) return;
            const cur = load('bl_birthplan_custom', []);
            const k = cur.indexOf(it); if (k > -1) cur.splice(k, 1);
            if (!save('bl_birthplan_custom', cur)) {
              // 🪞 05.09: без тази проверка точката „изчезваше" от екрана,
              //   но оставаше в паметта — и се връщаше при следващо отваряне.
              if (window.BL_UI) BL_UI.note('Не можах да запазя промяната — паметта на телефона е пълна. Нищо не е загубено: освободи малко място (видеа, стари снимки) и опитай пак.', { emoji: '💾' });
              return;
            }
            state = load('bl_birthplan', {});   // пресен прочит ПРЕДИ записа
            delete state[it]; save('bl_birthplan', state);
            c.replaceWith(birthPlanCard());
          });
        });
        r.appendChild(x);
      }
      wrap.appendChild(r);
    });
    c.appendChild(wrap);
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'своя точка…'; inp.maxLength = 60;
    const add = wide(el('button', 'jr-chip', '+')); add.type = 'button';
    // ♿ 11.08 (клавиатура-четец): голият „+" не казваше в кой списък добавя.
    add.setAttribute('aria-label', 'Добави своята точка в плана за раждане');
    const добави = () => {
      const v = inp.value.trim();
      if (!v) { nudge(addRow, 'Напиши какво искаш ти — то влиза на листа за болницата. 📜', inp); return; }
      const cus = load('bl_birthplan_custom', []);
      // и по видимия етикет — иначе мама преписва реда, който ЧЕТЕ, и той влиза втори път
      if (items.some(x => x.toLowerCase() === v.toLowerCase() || етикет(x).toLowerCase() === v.toLowerCase())) { nudge(addRow, 'Тази точка вече е в списъка. 💜', inp); return; }
      // 🔴 25.08: картата се пресъздаваше и при паднал запис — точката на мама
      //    изчезваше от полето И от плана. Сега остава, докато не се запише.
      cus.push(v); if (!save('bl_birthplan_custom', cus)) return;
      inp.value = ''; fx().buzz(8); c.replaceWith(birthPlanCard());
    };
    add.addEventListener('click', добави);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добави(); } });
    addRow.appendChild(inp); addRow.appendChild(add); c.appendChild(addRow);
    const pr = el('button', 'jr-btn', '🖨️ Лист за болницата'); pr.type = 'button';
    pr.addEventListener('click', () => {
      const chosen = items.filter(it => state[it]);
      const mother = getBaby();
      BL_EXPR.printOverlay('План за раждане',
        `<p class="pr-big">Моите желания за раждането:</p>
         <ul class="pr-list">${(chosen.length ? chosen : items).map(x => `<li>${esc(етикет(x))}</li>`).join('')}</ul>
         <p class="pr-note">Благодаря ви, че се съобразявате, когато е възможно. 💜</p>`);
    });
    c.appendChild(pr);
    return c;
  }

  // 💌 Писмо до бебето — отключва се на рождения ден
  function letterToBabyCard() {
    if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return null;
    const c = card('Писмо до бебето 💌 <span class="jr-sub">пишеш сега — то го „получава“, когато дойде</span>');
    const letter = load('bl_letter_baby', null);
    const baby = getBaby();
    const born = !!baby.birth;
    if (letter && born) {
      c.appendChild(el('div', 'lb-open', `<p class="lb-txt">${esc(letter.t)}</p><p class="lb-d">— писано на ${dstr(letter.ts)}, преди да се родиш 💜</p>`));
      return c;
    }
    if (letter) {
      c.appendChild(el('p', 'pr-done pr-locked', `Писмото е запечатано 💌 (${dstr(letter.ts)}). Отваря се, когато бебето дойде и попълниш рождената дата.`));
      const re = el('button', 'jr-chip', '✍️ Пиши още'); re.type = 'button';
      // 🚨 22.07 (армия, RED): този бутон ТРИЕШЕ запечатаното писмо. Надписът
      //   обещава дописване, а `save('bl_letter_baby', null)` изтриваше текста
      //   безвъзвратно — черновата вече е изчистена при запечатването, никой
      //   друг не пази копие. Мама щеше да загуби писмото до бебето си с едно
      //   докосване. Сега старият текст се ВРЪЩА в полето, за да го продължи.
      re.addEventListener('click', () => {
        const старо = letter.t || '';
        save('bl_draft_letterbaby', старо);      // текстът я чака в полето
        save('bl_letter_baby', null);
        c.replaceWith(letterToBabyCard());
      });
      c.appendChild(re);
      return c;
    }
    const ta = el('textarea', 'jr-paper'); ta.rows = 4; ta.placeholder = 'Мило мое… (какво искаш да знае за времето, когато те чакахме?)';
    ta.dataset.draft = 'bl_draft_letterbaby'; ta.value = load('bl_draft_letterbaby', '');
    const btn = el('button', 'jr-btn', 'Запечатай писмото 💌'); btn.type = 'button';
    btn.addEventListener('click', () => {
      const v = ta.value.trim();
      // 🔇 12.08 (мерено): празно поле → бутонът не правеше нищо и не казваше нищо.
      if (!v) { nudge(btn, 'Още е празно. Може да е само едно изречение — то ще му стигне. 💌', ta); return; }
      clearHint(btn);
      // 🔴🔴 25.08: най-скъпото писмо в приложението. При паднал запис картата
      //    се пресъздаваше, черновата се триеше и се празнуваше „Запечатано с
      //    обич 💌“ — а нищо не беше запечатано. Първо записът, после празникът.
      if (!save('bl_letter_baby', { t: v, ts: Date.now() })) return;
      save('bl_draft_letterbaby', '');
      fx().confetti(btn); fx().cheer('Запечатано с обич 💌');
      c.replaceWith(letterToBabyCard());
    });
    c.appendChild(ta); c.appendChild(btn);
    return c;
  }

  // 🗳️ Изборът на име
  function namesCard() {
    if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return null;
    // 🟠 11.08 (обиколка като майка): подзаглавието беше „мама и тати гласуват“,
    //    а второто копче — 🧢. Жена, която чака сама (или не с „тати“), отваряше
    //    карта, направена за двойка. Гласовете си остават два — просто вече не
    //    казваме КОЙ е вторият. Ключовете m/t не се пипат: записаното остава.
    const c = card('Изборът на име 🗳️ <span class="jr-sub">два гласа — твоят и на когото решиш</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе). Гласът и кошчето
    //    намират името си по ИМЕ в пресния масив, не по номер в старата снимка.
    let items = load('bl_names_vote', []);
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'име-кандидат…'; inp.maxLength = 20;
    const add = el('button', 'jr-chip', '+ Добави'); add.type = 'button';
    addRow.appendChild(inp); addRow.appendChild(add);
    const list = el('div', 'nm-list');
    const добавиИме = () => {
      const v = inp.value.trim();
      if (!v) { nudge(addRow, 'Напиши име първо. 💜', inp); return; }
      if (items.some(x => x.n.toLowerCase() === v.toLowerCase())) { nudge(addRow, 'Това име вече е горе. 💜', inp); return; }
      clearHint(addRow);
      items = load('bl_names_vote', []);   // пресен прочит ПРЕДИ записа
      items.push({ n: v, m: 0, t: 0 });
      if (!save('bl_names_vote', items)) return;   // 🔴 25.08: иначе името изчезва от полето
      inp.value = ''; fx().buzz(8); draw();
    };
    add.addEventListener('click', добавиИме);
    // 12.08: на телефон клавиатурата дава „Готово/Enter“ — то не правеше нищо тук.
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добавиИме(); } });
    function draw() {
      items = load('bl_names_vote', []);   // пресен прочит при всяко рисуване
      list.innerHTML = items.length ? '' : '<p class="jr-privacy">Добави имената, които харесвате. После гласувайте. 💜</p>';
      const подредени = items.slice().sort((a, b) => (b.m + b.t) - (a.m + a.t));
      подредени.forEach((it, място) => {
        const row = el('div', 'nm-row');
        // Б8.5: водещото име носи коронка — гласуването значи нещо
        const корона = място === 0 && (it.m + it.t) > 0 ? ' 👑' : '';
        row.innerHTML = `<strong class="nm-name">${esc(it.n)}${корона}</strong>
          <button class="nm-vote" data-w="m" type="button" aria-label="Първи глас за „${esc(it.n)}“">🌸 ${+it.m || 0}</button>
          <button class="nm-vote" data-w="t" type="button" aria-label="Втори глас за „${esc(it.n)}“">💙 ${+it.t || 0}</button>
          <button class="nt-del" type="button" aria-label="Махни името „${esc(it.n)}“">🗑</button>`;
        // 👆 12.08 (мерено 44.6×40.4): touch.css вдига .nm-vote само до 40.
        row.querySelectorAll('.nm-vote').forEach(b => { b.style.minHeight = '44px'; b.style.minWidth = '44px'; });
        row.querySelectorAll('.nm-vote').forEach(b => b.addEventListener('click', () => {
          // броячът НЕ бива да зацикля на 6-то докосване (одит-флот П23, проход
          // 2 №16): 6-ти глас връщаше на 0 и короната скачаше тихо на друго име
          items = load('bl_names_vote', []);   // пресен прочит ПРЕДИ записа
          const мой = items.find(x => x && x.n === it.n) || it;
          мой[b.dataset.w] = Math.min((+мой[b.dataset.w] || 0) + 1, 99);
          // 🪞 05.09: гласът се рисуваше и вибрираше дори когато не е записан
          if (!save('bl_names_vote', items)) {
            if (window.BL_UI) BL_UI.note('Не можах да запазя промяната — паметта на телефона е пълна. Нищо не е загубено: освободи малко място (видеа, стари снимки) и опитай пак.', { emoji: '💾' });
            return;
          }
          fx().buzz(8);
          // Б8.5: сърцето прескача един удар — после списъкът се преподрежда
          b.classList.add('nm-beat');
          setTimeout(() => draw(), 240);
        }));
        row.querySelector('.nt-del').addEventListener('click', () => { items = load('bl_names_vote', []); const k = items.findIndex(x => x && x.n === it.n); if (k > -1) items.splice(k, 1);
          // 🪞 05.09: изтритото име се връщаше при следващо отваряне
          if (!save('bl_names_vote', items)) { if (window.BL_UI) BL_UI.note('Не можах да запазя промяната — паметта на телефона е пълна. Нищо не е загубено: освободи малко място (видеа, стари снимки) и опитай пак.', { emoji: '💾' }); return; }
          draw(); });
        list.appendChild(цели(row));
      });
    }
    c.appendChild(addRow); c.appendChild(list); draw();
    return c;
  }

  // 🎶 Плейлист за коремчето
  function playlistCard() {
    if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return null;
    const c = card('Музика за коремчето 🎶 <span class="jr-sub">песните, с които те чакахме</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе). Кошчето търси
    //    песента по текст+дата в пресния масив, не по номер в старата снимка.
    let items = load('bl_playlist', []);
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'песен / изпълнител…'; inp.maxLength = 60;
    const add = wide(el('button', 'jr-chip', '+')); add.type = 'button';
    add.setAttribute('aria-label', 'Добави песента в списъка');
    addRow.appendChild(inp); addRow.appendChild(add);
    const list = el('div', 'nt-list');
    // 🔇 12.08 (мерено): празно поле → нула промяна в списъка, нула в паметта.
    //    И Enter не работеше — само тапът по „+“.
    const добави = () => {
      const v = inp.value.trim();
      if (!v) { nudge(addRow, 'Коя песен? Стига и само „Ave Maria“. 🎵', inp); return; }
      clearHint(addRow);
      items = load('bl_playlist', []);   // пресен прочит ПРЕДИ записа
      items.push({ t: v, d: Date.now() });
      if (!save('bl_playlist', items)) return;     // 🔴 25.08: иначе песента изчезва от полето
      inp.value = ''; fx().buzz(8); draw();
    };
    add.addEventListener('click', добави);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добави(); } });
    function draw() {
      items = load('bl_playlist', []);   // пресен прочит при всяко рисуване
      list.innerHTML = items.length ? '' : '<p class="jr-privacy">Първата песничка? От около 24-та седмица бебето чува и музиката. 🎵</p>';
      items.slice().reverse().forEach((it, ri) => {
        const row = el('div', 'nt-row');
        row.innerHTML = `<div class="nt-txt">🎵 ${esc(it.t)}</div><div class="nt-meta"><span>${dstr(it.d)}</span><button class="nt-del" type="button" aria-label="Махни „${esc(it.t)}“ от списъка">🗑</button></div>`;
        row.querySelector('.nt-del').addEventListener('click', () => { items = load('bl_playlist', []); const k = items.findIndex(x => x && x.t === it.t && x.d === it.d); if (k > -1) items.splice(k, 1); save('bl_playlist', items); draw(); });
        list.appendChild(цели(row));
      });
    }
    c.appendChild(addRow); c.appendChild(list); draw();
    return c;
  }

  // ═══════════════ 🍼 МОЕТО БЕБЕ (Н5) ═══════════════

  // 🤱 Кърмене-таймер
  function nursingCard() {
    const c = card('Кърмене-таймер 🤱 <span class="jr-sub">ляво/дясно + колко време — помни вместо теб</span>');
    const disp = el('div', 'nr-disp', '00:00');
    const row = el('div', 'jr-quick');
    // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js — 10 форми на крив запис):
    //    подразбиращото се е `null` → `load` няма форма за сравнение и пускаше
    //    всичко. `bl_nursing_open = {}` даваше „NaN:NaN" на живия часовник на
    //    кърменето, а „Спри" щеше да запише кърмене с продължителност NaN.
    //    Тук е СПРАВОЧНИК ЗА ХРАНЕНЕ — по-добре таймерът да е спрян, отколкото
    //    да брои несъществуващи минути. ПЪТ НАЗАД: `let openS = state;`.
    const state = load('bl_nursing_open', null); // {side, t0}
    const stateЦял = !!(state && typeof state === 'object' && !Array.isArray(state)
      && typeof state.side === 'string' && state.side
      && typeof state.t0 === 'number' && isFinite(state.t0) && state.t0 > 0);
    let openS = stateЦял ? state : null;
    let tick = null;
    const btns = {};
    [['Л', '🤱 Ляво'], ['Д', '🤱 Дясно'], ['Ш', '🍼 Шише']].forEach(([v, lb]) => {
      const b = el('button', 'jr-chip', lb); b.type = 'button';
      btns[v] = b;
      b.addEventListener('click', () => {
        // 28.12 (v1081): забравен таймер (над 2 ч) не се записва наум — първо пита колко е сукало. ПЪТ НАЗАД: махни реда.
        if (openS && Date.now() - openS.t0 > ЗАБРАВЕН) { питайЗабравен(true); return; }
        if (openS && openS.side === v) { stop(); return; }
        if (openS) stop();
        openS = { side: v, t0: Date.now(), de: window.BL_DK && BL_DK('bl_nursing') !== 'bl_nursing' ? 2 : 1 };   // 23.12 (v1048): таймерът пише при детето, за което е пуснат
        save('bl_nursing_open', openS);
        каз.textContent = 'Тръгна ' + lb.replace(/^\S+\s/, '') + ' — докосни пак за стоп.';
        update();
      });
      row.appendChild(b);
    });
    const hist = el('div', 'nr-hist');
    const каз = el('p', 'jr-hint'); // тихият ред „какво стана“ под таймера
    // ↺ 25.11 (одит G-07): грешен стоп оставаше в дневника завинаги — нямаше път назад. Сега 10 s след
    //    записа има „↺ Върни“. Стои ИЗВЪН .jr-quick (pl-bebe фокусира първия чип там). Маха САМО своя ред
    //    (последния със същите ts + страна + време, никога по позиция), а bl_feed връща само ако суровият
    //    запис е същият — иначе е писала друга карта и не я пипаме (като ↺ в rooms2 „Кога яде за последно?“).
    //    ПЪТ НАЗАД: window.BL_G07_SLIV = false → бутонът не се показва.
    const суровоLS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const върниБ = el('button', 'jr-chip nr-undo', '↺ Върни (махни този запис)'); върниБ.type = 'button'; върниБ.hidden = true;
    let снимка = null, върниТ = null;
    // 23.12 (v1048): ключът на детето — de 2 → „@2“; стар отворен таймер без de = първото. ПЪТ НАЗАД: const кДе = k => k;
    const кДе = (k, de) => (de === 2 ? k + '@2' : k), кСега = k => (window.BL_DK ? BL_DK(k) : k);
    върниБ.addEventListener('click', () => {
      const сн = снимка; снимка = null; clearTimeout(върниТ); върниБ.hidden = true;
      if (!сн) return;
      const items = load(кДе('bl_nursing', сн.de), []);
      let i = -1;
      for (let j = items.length - 1; j >= 0; j--) { const x = items[j]; if (x && x.ts === сн.ts && x.s === сн.s && x.dur === сн.dur) { i = j; break; } }
      if (i < 0) { каз.textContent = 'Този запис вече го няма — нищо не пипам.'; drawHist(); return; }
      items.splice(i, 1);
      if (!save(кДе('bl_nursing', сн.de), items)) {
        // пътят назад НЕ изчезва при провал — бутонът остава още 10 s
        снимка = сн; върниБ.hidden = false;
        върниТ = setTimeout(() => { върниБ.hidden = true; снимка = null; }, 10000);
        каз.textContent = '⚠️ Паметта на телефона е пълна — не успях да го махна. Пробвай пак.';
        return;
      }
      let бел = '↺ Махнах този запис.';
      if (сн.feedWritten) {
        if (суровоLS(кДе('bl_feed', сн.de)) === сн.feedRaw) {
          if (!save(кДе('bl_feed', сн.de), сн.feedPrev)) бел += ' (Началният екран може да не се обнови.)';
        } else бел += ' Междувременно се записа друго хранене — него не го пипам. 💜';
      }
      fx().buzz(8);
      каз.textContent = бел;
      update(); drawHist();
    });
    const ЗАБРАВЕН = 2 * 3600 * 1000;
    function stop(избрани) {   // избрани = секундите, които мама е казала при забравен таймер
      const dur = избрани || Math.round((Date.now() - openS.t0) / 1000), de = openS.de;
      const items = load(кДе('bl_nursing', de), []);
      if (dur > 20) {
        items.push({ s: openS.side, dur, ts: openS.t0 });
        // 🔴 26.08 (dev/lazhliv_uspeh.js): тук се казваше „✔ Записах“, БЕЗ да
        //    се гледа върнатото от save. При пълна памет save връща false
        //    (ред 59) — стойността просто се хвърляше. Значи при пълен
        //    телефон мама вижда потвърждение за хранене, което го няма, и
        //    после дневникът ѝ е с дупки, които не е правила тя.
        //    Времето ОСТАВА на екрана при провал, за да може да си го запише.
        const записано = save(кДе('bl_nursing', de), items.slice(-60));
        // bl_feed е ОГЛЕДАЛО за началния екран (последното хранене), а не самият
        // дневник. Затова провалът му НЕ обръща съобщението на не-записах — това
        // би било лъжа в обратната посока, щом редът вече е в дневника. Казва се
        // точно каквото е: записано е, но началният екран може да изостане.
        // 25.11 (одит G-07): огледалото пишеше СЛЯПО — таймер 10:00→10:20 затриваше бързото „Ляво“ от 10:05
        //    и „последно хранене“ тръгваше назад. Сега пише само ако в bl_feed няма по-ново хранене.
        //    ПЪТ НАЗАД: window.BL_G07_SLIV = false → пак пише винаги.
        const предF = load(кДе('bl_feed', de), null);
        const поНово = window.BL_G07_SLIV !== false && !!(предF && typeof предF.t === 'number' && предF.t > openS.t0);
        const огледало = поНово ? true : save(кДе('bl_feed', de), { t: openS.t0, s: openS.side === 'Л' ? 'left' : openS.side === 'Д' ? 'right' : 'bottle' });
        // ↺ 25.11 (одит G-07): снимката за „↺ Върни“ — само при истински запис в дневника
        снимка = (записано && window.BL_G07_SLIV !== false)
          ? { ts: openS.t0, s: openS.side, dur, de, feedWritten: !поНово && огледало, feedPrev: предF, feedRaw: суровоLS(кДе('bl_feed', de)) }
          : null;
        clearTimeout(върниТ); върниБ.hidden = !снимка;
        if (снимка) върниТ = setTimeout(() => { върниБ.hidden = true; снимка = null; }, 10000);
        fx().buzz(записано ? 12 : 6);
        каз.textContent = записано
          ? '✔ Записах ' + fmt(dur) + '.' + (огледало ? '' : ' (Началният екран може да не се обнови.)')
          : '⚠️ Не можах да го запазя — паметта на телефона е пълна. Времето беше '
            + fmt(dur) + ', запиши си го.';
      } else {
        // 🔇 12.08 (мерено): стоп под 20 сек връщаше таймера на 00:00 и МЪЛЧЕШЕ.
        //    Правилото си стои (случайно докосване), но мама заслужава да ѝ се
        //    каже защо записът го няма — иначе решава, че таймерът е счупен.
        каз.textContent = 'Само ' + dur + ' сек — не го записах (пазя те от случайно докосване).';
        fx().buzz(6);
      }
      openS = null; save('bl_nursing_open', null);
      update(); drawHist();
    }
    // над един час „210:17“ не се чете като 3 часа и половина — часовете
    // излизат отпред, както на всеки часовник
    function fmt(sec) {
      const ч = Math.floor(sec / 3600);
      const м = Math.floor(sec / 60) % 60, с = sec % 60;
      return (ч ? ч + ':' + String(м).padStart(2, '0') : String(Math.floor(sec / 60)).padStart(2, '0'))
        + ':' + String(с).padStart(2, '0');
    }
    function update() {
      clearInterval(tick);
      Object.entries(btns).forEach(([v, b]) => b.classList.toggle('on', !!openS && openS.side === v));
      if (openS) {
        disp.classList.add('run');
        // проход 4: самочистещ се интервал — при напускане на стаята с активно
        // кърмене осиротелият таймер спираше да пише завинаги (теч + натрупване).
        tick = setInterval(() => {
          if (!disp.isConnected) { clearInterval(tick); return; }
          disp.textContent = fmt(Math.round((Date.now() - openS.t0) / 1000));
        }, 1000);
        disp.textContent = fmt(Math.round((Date.now() - openS.t0) / 1000));
      } else { disp.classList.remove('run'); disp.textContent = '00:00'; }
    }

    // 12.11.5: заключеният екран.
    // Времето само по себе си е вярно — броим от `t0`, не от тиктакане.
    // Но докато телефонът е заключен, браузърът спира тиктака и при връщане
    // мама вижда замръзнало число за секунда. Затова при връщане рисуваме
    // веднага, без да чакаме следващия тик.
    if (!document._nrVisBound) {
      document._nrVisBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        const жив = load('bl_nursing_open', null);
        const д = document.querySelector('.nr-disp');
        if (жив && д) д.textContent = fmt(Math.round((Date.now() - жив.t0) / 1000));
      });
    }
    // 🚨 Предпазителят: мама заспива с бебето — това е най-нормалното нещо
    // на света. Без него таймерът щеше да запише „кърмене 7 часа и 40 мин“
    // и да отрови статистиката ѝ завинаги.
    // 28.12 (v1081): „Спри“ записваше и часовете сън, а след 10 секунди нямаше как да се махне. Сега се избира колко е сукало.
    //   ПЪТ НАЗАД: махни чиповете с минутите и питайЗабравен(true) по-горе.
    function питайЗабравен(натиснат) {
      const стар = c.querySelector('.nr-forgot'); if (стар) стар.remove();
      const мн = Math.round((Date.now() - openS.t0) / 60000);
      const пит = el('div', 'nr-forgot');
      пит.innerHTML = `<p>Таймерът върви от <strong>${Math.floor(мн / 60)} ч${мн % 60 ? ' и ' + (мн % 60) + ' мин' : ''}</strong>. Заспахте ли? 💜 Колко суче наистина?</p>`;
      const р = el('div', 'jr-quick');
      [10, 20, 30, 45].forEach(м => {
        const b = el('button', 'jr-chip', м + ' мин'); b.type = 'button';
        b.setAttribute('aria-label', 'Запиши ' + м + ' минути');
        b.addEventListener('click', () => { if (!openS) return; пит.remove(); stop(м * 60); });
        р.appendChild(b);
      });
      if (натиснат) {
        const цяло = el('button', 'jr-chip', 'Цялото време'); цяло.type = 'button';
        цяло.addEventListener('click', () => { if (!openS) return; пит.remove(); stop(); });
        р.appendChild(цяло);
      }
      const изхвърли = el('button', 'jr-chip', '🗑️ Забрави го'); изхвърли.type = 'button';
      изхвърли.addEventListener('click', () => { openS = null; save('bl_nursing_open', null); пит.remove(); update(); });
      const остави = el('button', 'jr-chip', '✔ Не, върви си'); остави.type = 'button';
      остави.addEventListener('click', () => пит.remove());
      р.appendChild(изхвърли); р.appendChild(остави);
      пит.appendChild(р);
      if (натиснат) c.insertBefore(пит, каз); else c.appendChild(пит);
    }
    if (openS && Date.now() - openS.t0 > ЗАБРАВЕН) питайЗабравен(false);
    // 28.12 (v1081): ред от „Последни“ може да се махне и след 10-те секунди. Маха точно своя запис (ts + страна + време);
    //   ако същото хранене е и „последно“ на Начало, там застава предишното. ПЪТ НАЗАД: махни ✕ в drawHist.
    function махниРед(it) {
      const к = кСега('bl_nursing'), items = load(к, []);
      const i = items.findIndex(x => x && x.ts === it.ts && x.s === it.s && x.dur === it.dur);
      if (i < 0) { drawHist(); return; }
      items.splice(i, 1);
      if (!save(к, items)) { каз.textContent = '⚠️ Паметта на телефона е пълна — не успях да го махна. Пробвай пак.'; return; }
      const кф = кСега('bl_feed'), f = load(кф, null);
      if (f && f.t === it.ts) {
        const н = items.filter(x => x && typeof x.ts === 'number').sort((a, b) => b.ts - a.ts)[0];
        const л = Math.max(0, ...[].concat(load(кСега('bl_feedlog'), []) || []).filter(t => typeof t === 'number' && t !== it.ts));
        save(кф, л > (н ? н.ts : 0) ? { t: л, s: 'chas' } : н ? { t: н.ts, s: н.s === 'Л' ? 'left' : н.s === 'Д' ? 'right' : 'bottle' } : null);
      }
      снимка = null; clearTimeout(върниТ); върниБ.hidden = true;
      fx().buzz(8); каз.textContent = 'Махнах го. 💜'; drawHist();
    }
    function drawHist() {
      // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js): при крив bl_nursing (внесено копие,
      //    списък от числа) редът излизаше „🍼 шише · NaN:NaN · Invalid Date".
      //    Записът на кърменето е {s, dur, ts} — взимаме само тези, които са
      //    такива. По-добре по-къс списък, отколкото измислени часове.
      //    ПЪТ НАЗАД: махаш .filter(...) — един израз.
      const items = load(кСега('bl_nursing'), [])
        .filter(x => x && typeof x.ts === 'number' && isFinite(x.ts) && typeof x.dur === 'number' && isFinite(x.dur))
        .slice(-5).reverse();
      hist.innerHTML = items.length ? '<p class="jr-weekcap">Последни:</p>' : '';
      items.forEach(it => { const ред = el('p', 'nr-hrow',
        `${it.s === 'Л' ? '🤱 ляво' : it.s === 'Д' ? '🤱 дясно' : '🍼 шише'} · <strong>${fmt(it.dur)}</strong> · ${new Date(it.ts).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' })} ${dstr(it.ts)}`);
        const x = wide(el('button', 'jr-x', '✕')); x.type = 'button'; x.style.minHeight = '44px';
        x.setAttribute('aria-label', 'Махни записа от ' + new Date(it.ts).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' }));
        x.addEventListener('click', () => {
          (window.BL_UI ? BL_UI.confirm('Да махна ли този запис (' + fmt(it.dur) + ')?', { emoji: '🤱', okText: 'Махни', cancelText: 'Остави', danger: true }) : Promise.resolve(confirm('Да махна ли този запис?'))).then(да => { if (да) махниРед(it); });
        });
        ред.appendChild(x); hist.appendChild(ред); });
    }
    c.appendChild(disp); c.appendChild(row); c.appendChild(каз); c.appendChild(върниБ); c.appendChild(hist);   // 25.11 (G-07): ↺ извън .jr-quick
    c.appendChild(el('p', 'jr-privacy', 'Спри със същия бутон. Под 20 секунди не се записва.'));
    update(); drawHist();
    if (window.BL_NACHIN) BL_NACHIN.сгъни(c, ['kurma', 'smeseno'], 'Кърмене-таймер');   // 32 · 5.Н5
    return c;
  }

  // 📊 Седмицата в една картинка
  function weekPicCard() {
    const кД = k => (window.BL_DK ? BL_DK(k) : k);   // 23.12 (v1049): пелените и храненията на активното дете
    const чия = window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2() ? esc(BL_CHAS.имеЗаЕкран(BL_CHAS.дете())) + ' · ' : '';
    const c = card('Седмицата в картинка 📊 <span class="jr-sub">' + чия + 'пелени · хранения · настроения — с един поглед</span>');
    const box = el('div', 'wp-box');
    const dip = load(кД('bl_diapers'), {}), cks = load('bl_checkins', {}), dph = load('bl_dayphoto', {});
    // 05.08 (одит г06, №160): броеше САМО кърмене-таймера. Бързите чипове
    // („🤱 Ляво“ в „Кога яде за последно?“) пишат в bl_feed + bl_feedlog — тях
    // картинката не ги виждаше и показваше точки вместо хранения. Сливаме
    // изворите с дедуп на близнаци под 60 сек, точно както rooms2.js:339.
    const nurTs = [...load(кД('bl_nursing'), []).map(x => x && x.ts), ...load(кД('bl_feedlog'), [])]
      .filter(Boolean).sort((a, b) => a - b).filter((x, i, a) => i === 0 || x - a[i - 1] > 60000);
    let html = '<div class="wp-grid"><div class="wp-h"></div>';
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(localDate(d)); }
    days.forEach(k => { html += `<div class="wp-h">${k.slice(8)}.${k.slice(5, 7)}</div>`; });
    html += '<div class="wp-l">💧</div>';
    days.forEach(k => { const n = dip[k] ? (dip[k].wet + dip[k].dirty) : 0; html += `<div class="wp-c">${n || '·'}</div>`; });
    html += '<div class="wp-l">🍼</div>';
    days.forEach(k => { const n = nurTs.filter(ts => localDate(new Date(ts)) === k).length; html += `<div class="wp-c">${n || '·'}</div>`; });
    html += '<div class="wp-l">💜</div>';
    days.forEach(k => { html += `<div class="wp-c">${лице(cks[k])}</div>`; });   // 🟠 25.08: без пазач писа „undefined“
    html += '<div class="wp-l">📸</div>';
    days.forEach(k => { html += `<div class="wp-c">${dph[k] ? '●' : '·'}</div>`; });
    html += '</div>';
    box.innerHTML = html;
    c.appendChild(box);
    c.appendChild(el('p', 'jr-privacy', 'Пълни се само̀ от пелените, кърменето, „Как си днес“ и снимката на деня.'));
    return c;
  }

  // 🏆 Рекордите на бебето
  function recordsCard() {
    const c = card('Рекордите 🏆 <span class="jr-sub">малките световни първенства у дома</span>');
    const baby = getBaby();
    const recs = [];
    const nur = load('bl_nursing', []);
    // 🔴 26.08 (ИЗМЕРЕНО): крив запис даваше „undefined сек (Invalid Date)".
    const nurОК = nur.filter(x => x && isFinite(x.dur) && isFinite(x.ts));
    if (nurОК.length) { const m = nurОК.reduce((a, x) => x.dur > a.dur ? x : a); const durTxt = m.dur >= 60 ? Math.round(m.dur / 60) + ' мин' : m.dur + ' сек'; recs.push(`🤱 Най-дълго хранене: <strong>${durTxt}</strong> (${dstr(m.ts)})`); }
    const dip = load('bl_diapers', {});
    // 🟡 11.08 (обиколка във времето): рекордът се вадеше и от ден-ключ с БЪДЕЩА
    //    дата. Измерено наживо: bl_diapers['2026-08-13'] при днешна дата 11.08 →
    //    „💧 Пелени-рекорд: 11 за ден (13.08.2026 г.)“ — рекорд, постигнат
    //    вдругиден. Нищо не се трие: щом денят дойде, рекордът си идва сам.
    //    ПЪТ НАЗАД: върни `const dk = Object.keys(dip);`.
    const днесРек = today();
    const dk = Object.keys(dip).filter(k => k <= днесРек);
    // 🟡 11.08 (обиколка във времето): датата тук излизаше сурова („2026-08-13“),
    //    а редът точно над нея пише „13.08.2026 г.“ — един и същи ден, два езика.
    //    Ключът е 'YYYY-MM-DD'; 'T12:00' пази деня при всяка часова зона.
    if (dk.length) { const m = dk.reduce((a, k) => (dip[k].wet + dip[k].dirty) > (dip[a].wet + dip[a].dirty) ? k : a); const n = dip[m].wet + dip[m].dirty; if (n) recs.push(`💧 Пелени-рекорд: <strong>${n} за ден</strong> (${dstr(new Date(m + 'T12:00').getTime())}) 😄`); }
    const teeth = load('bl_teeth', []);
    if (teeth.length) recs.push(`🦷 Зъбки на борда: <strong>${teeth.length} / 20</strong>`);
    const tried = Object.keys(load('bl_tried', {}));
    if (tried.length) recs.push(`🥄 Опитани храни: <strong>${tried.length}</strong> — смелчага!`);
    const lex = Object.keys(load('bl_baby_lexicon', {}));
    if (lex.length) recs.push(`🌟 Лексиконът: <strong>${lex.length}</strong> ${lex.length === 1 ? 'отговор-съкровище' : 'отговора-съкровища'}`);
    const walk = load('bl_walk_days', {});
    const wk = Object.keys(walk);
    if (wk.length) recs.push(`✨ Дни с мигове в Бейби Ленд: <strong>${wk.length}</strong>`);
    const ms = Object.values(load('bl_ms_done', {})).filter(Boolean).length;
    if (ms) recs.push(`🧸 Разцъфнали умения: <strong>${ms}</strong>`);
    if (!recs.length) { c.appendChild(el('p', 'jr-privacy', `Рекордите на ${esc(baby.name) || 'бебето'} се пишат сами от пелените, храненията, зъбките… Първият идва скоро! 🏆`)); return c; }
    const list = el('div', 'rc-list bl-stagger');
    recs.forEach(r => list.appendChild(el('p', 'rc-row', r)));
    c.appendChild(list);
    return c;
  }

  // ═══════════════ 🥄 ЗАХРАНВАНЕ (Н6) ═══════════════

  // 📅 Меню-планер за седмицата
  function menuCard() {
    const c = card('Меню за седмицата 📅 <span class="jr-sub">цялата седмица наведнъж — същото като „Нашето меню“ горе</span>');   // 20.12 (G2.25)
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let menu = load('bl_menu', {});
    // 05.08 (одит г06, №173): изборът се смяташе ВЕДНЪЖ, при строежа на картата.
    // Календарът на храните е в СЪЩАТА стая — мама отбелязваше шест храни, връщаше
    // се и изборът пак беше празен. Сега се чете при всяко отваряне на деня.
    // 🍯 11.08 (обиколка като майка на 7-месечно): собственият запис на мама носи
    //    и МЕСЕЦ — и замразените правила го коригират („Мед“ → от 12 м., виж
    //    rooms2.js:964). Менюто обаче вземаше всички „Мои“ без да гледа възрастта:
    //    същото приложение, което току-що ѝ каза „мед не се дава преди навършена
    //    1 година — никога, дори капчица“, ѝ предлагаше „Мед“ като избор за обяда
    //    на седеммесечното. Ненавършеното не се предлага тук; стои си при „Мои“ в
    //    календара и влиза в менюто, щом дойде времето. Опитаното вече (tried)
    //    остава винаги — то е нейн факт, не наша препоръка.
    const опции = () => {
      const tried = Object.keys(load(window.BL_DK ? BL_DK('bl_tried') : 'bl_tried', {}));   // 24.12 (v1050): опитаното на същото (активното) дете като възрастта
      const a = window.BL_AGE ? BL_AGE((window.BL_BEBE ? BL_BEBE() : getBaby()).birth) : null;   // v1049: активното дете — „Мед от 12 м.“ не за малкото
      const месеци = a ? (a.devMonths != null ? a.devMonths : a.ym) : null;
      const custom = load('bl_custom_foods', [])
        .filter(f => {
          if (!f) return false;
          if (месеци == null || typeof f !== 'object' || f.from == null) return true;
          return tried.indexOf(f.n) >= 0 || f.from <= месеци + 0.5;
        })
        .map(f => (f && f.n) || f).filter(Boolean);
      // v1050 (находка danni7): храна със записана реакция (и несигурна „провери“) не се предлага в менюто. ПЪТ НАЗАД: махни .filter.
      //   Менюто е общо (bl_menu не е по дете) → алергиите и на двете деца.
      const зле = new Set((window.BL_ALERGII ? (BL_ALERGII.заДокумент || BL_ALERGII.всички)().flatMap(з => з.алергии.map(x => x.храна)) : (() => { const т = load('bl_tried', {}) || {}; return Object.keys(т).filter(k => String(т[k] || '').includes('⚠️')); })()).map(x => String(x).toLowerCase()));
      const засегната = x => !!(window.BL_ALERGII && BL_ALERGII.засяга && BL_ALERGII.всички().some(з => BL_ALERGII.засяга(x, з.дете).length));   // „яйца“ в паспорта скрива и „Яйце“, и „Яйчен крем“
      return [...new Set(tried.concat(custom))].filter(x => !зле.has(String(x).toLowerCase()) && !засегната(x));
    };
    const days = ['пон', 'вт', 'ср', 'чет', 'пет', 'съб', 'нед'];
    const mon = (() => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return d; })();
    const grid = el('div', 'mn-grid');
    // 👆 12.08 (мерено в 375px телефон): mega.css дава `repeat(auto-fit,
    //    minmax(44px,1fr))` — в 311px кутия това прави 6 колони за 7 дни, тоест
    //    неделя пада сама на втори ред. По-лошото: клетките НЕ се разтягат до
    //    траковете си (бутон в грид не се stretch-ва) и се мерят по текста —
    //    „вт“ излезе 16.8 px ШИРОКА, до съседи от 47.7. Седемнайсет пиксела за
    //    пръст. Мерено с getBoundingClientRect, x=100 в трак 84.7–132.4.
    //    Четири колони × 74 px: всеки ден е еднакъв, уцелваем и има място за
    //    името на храната. ПЪТ НАЗАД: махаш двата реда стил по-долу.
    grid.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))';
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon); d.setDate(d.getDate() + i);
      const key = localDate(d);
      const cell = el('button', 'mn-cell' + (key === today() ? ' today' : '')); cell.type = 'button';
      cell.style.width = '100%';
      const val = menu[key];
      cell.innerHTML = `<span class="mn-day">${days[i]}</span><span class="mn-val">${val ? esc(val) : '+'}</span>`;
      cell.setAttribute('aria-label', days[i] + ', ' + key.slice(8) + '.' + key.slice(5, 7) + (val ? ': ' + val : ' — още нищо'));
      cell.addEventListener('click', () => pick(key, cell));
      grid.appendChild(cell);
    }
    const picker = el('div', 'mn-picker'); picker.hidden = true;
    // 05.08 (одит г06, №173 + №242): подсказката вече е ЖИВ възел — гасне в
    // мига, в който има какво да се избира. И посоката е вярна: „Календар на
    // храните“ е в кътче „🍓 Храните“, което стои ПОД „🥄 Днес на масата“
    // (order4.js:31-36 + keepOrder) — значи по-долу, не горе.
    const подсказка = el('p', 'jr-privacy', 'Докосни ден и напиши какво планираш. Опитаните храни от „Календар на храните“ се появяват тук за избор.');
    подсказка.style.marginTop = '12px';   // 20.12 (G2.25): беше залепена за клетките
    function pick(key, cell) {
      picker.hidden = false;
      picker.innerHTML = '';
      const t = el('p', 'jr-weekcap', 'Какво планираме за ' + key.slice(8) + '.' + key.slice(5, 7) + '?');
      picker.appendChild(t);
      const wrapC = el('div', 'jr-quick');
      // #46: без опитани храни НЕ подхвърляме фалшиви „тиквичка/морков" като реални
      // избори (мама можеше да ги избере, без да ги е въвела). Свободното поле долу
      // покрива планиране на нова храна; подсказката под грида я праща към календара.
      const options = опции();
      подсказка.hidden = options.length > 0;
      options.slice(0, 14).forEach(o => {
        const b = el('button', 'jr-chip', esc(o)); b.type = 'button';   // 14.3.11: име на храна = мамин текст
        b.addEventListener('click', () => { menu = load('bl_menu', {}); menu[key] = o; save('bl_menu', menu); cell.querySelector('.mn-val').textContent = o; picker.hidden = true; fx().buzz(8); });
        wrapC.appendChild(b);
      });
      const clr = el('button', 'jr-chip', '✕ изчисти'); clr.type = 'button';
      clr.addEventListener('click', () => { menu = load('bl_menu', {}); delete menu[key]; save('bl_menu', menu); cell.querySelector('.mn-val').textContent = '+'; picker.hidden = true; });
      wrapC.appendChild(clr);
      picker.appendChild(wrapC);
      const inpRow = el('div', 'jr-addrow');
      const inp = el('input', 'jr-word'); inp.placeholder = 'или напиши свое…'; inp.maxLength = 30;
      // проход 4: поле с бутон + Enter (беше единственото, което пише само при blur).
      // 🔇 12.08 (мерено): при празно поле „✔“ не правеше нищо и не казваше нищо —
      //    прозорчето стоеше отворено и мама не знаеше дали е записано.
      const запиши = тихо => {
        if (!inp.value.trim()) { if (тихо !== true) nudge(inpRow, 'Напиши какво планираш за този ден. 🥄', inp); return; }
        clearHint(inpRow);
        menu = load('bl_menu', {});   // пресен прочит ПРЕДИ записа
        menu[key] = inp.value.trim();
        if (!save('bl_menu', menu)) return;        // 🔴 25.08: иначе прозорчето се затваря върху нищо
        cell.querySelector('.mn-val').textContent = menu[key];
        picker.hidden = true; fx().buzz(8);
      };
      const ок = wide(el('button', 'jr-chip', '✔')); ок.type = 'button'; ок.setAttribute('aria-label', 'запази');
      ок.addEventListener('click', () => запиши(false));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); запиши(false); } });
      inp.addEventListener('change', () => запиши(true));
      inpRow.appendChild(inp); inpRow.appendChild(ок);
      picker.appendChild(inpRow);
    }
    c.appendChild(grid); c.appendChild(picker); c.appendChild(подсказка);
    // 32 · 5.Н12 (одит): „желязо: N от 7 дни“ — от 6 м. запасите свършват (ESPGHAN 2017, Fewtrell et al.): месо, риба,
    //   яйце, бобови, обогатени зърнени. Броят се дните от тази седмица, в които планираното съдържа такава храна.
    //   Само факт, без оценка. Следи клетките живо (MutationObserver). ПЪТ НАЗАД: махни блока до „/5.Н12“.
    const ЖЕЛЯЗО = /пиле|пилеш|пуйк|пуешк|телеш|говежд|заеш|агнеш|свинск|кайма|кюфт|месо|черен дроб|дробче|риба|рибк|сьомга|пъстърва|хек|яйц|яйчн|омлет|леща|грах|боб|нахут|обогатен/i;
    const жРед = el('p', 'v32d-zhelyazo'); жРед.setAttribute('aria-live', 'polite');
    const жБрой = () => {
      const m = load('bl_menu', {}) || {};
      let n = 0;
      for (let i = 0; i < 7; i++) { const d = new Date(mon); d.setDate(d.getDate() + i); if (ЖЕЛЯЗО.test(String(m[localDate(d)] || ''))) n++; }
      const има = Object.keys(m).length > 0;
      жРед.hidden = !има;
      жРед.innerHTML = '<span class="v32d-zh-ico" aria-hidden="true">💪</span> Желязо: <strong>' + n + ' от 7 дни</strong> тази седмица <span class="jr-sub">месо, риба, яйце, бобови</span>';
    };
    жБрой(); c.appendChild(жРед);
    try { new MutationObserver(жБрой).observe(grid, { childList: true, characterData: true, subtree: true }); } catch (e) {}
    // /5.Н12
    подсказка.hidden = опции().length > 0;
    return c;
  }

  // 🃏 Рецепти + „имам вкъщи“
  const RECIPES = [
    { n: 'Пюре от тиквичка', e: '🥒', from: 6, ing: ['тиквичка', 'зехтин'], how: 'Задуши тиквичката 10 мин, пасирай с капчица зехтин.' },
    { n: 'Морков + картоф', e: '🥕', from: 6, ing: ['морков', 'картоф'], how: 'Свари на пара, пасирай. Класика, която не издъхва.' },
    { n: 'Печена ябълка', e: '🍎', from: 6, ing: ['ябълка'], how: 'Печи 20 мин на 180° — става медено-мека.' },
    { n: 'Овесена кашичка', e: '🥣', from: 7, ing: ['овес', 'мляко'], how: 'Фини люспи + мляко/вода, 5 мин на слаб огън.' },
    { n: 'Тиква на фурна', e: '🎃', from: 6, ing: ['тиква'], how: 'Печена тиква, пасирана — сладка без нищо добавено.' },
    { n: 'Банан + авокадо', e: '🥑', from: 6, ing: ['банан', 'авокадо'], how: 'Намачкай с вилица. Нула готвене, максимум обич.' },
    { n: 'Пилешко с ориз', e: '🍗', from: 8, ing: ['пилешко', 'ориз', 'морков'], how: 'Сварено пиле + ориз + морков, пасирай на едро.' },
    { n: 'Крем-супа броколи', e: '🥦', from: 7, ing: ['броколи', 'картоф'], how: 'Свари, пасирай с малко от бульона. Зелено чудо.' }
  ];
  function recipesCard() {
    const c = card('Рецепти-карти 🃏 <span class="jr-sub">напиши какво имаш вкъщи и ще ти предложа рецепта</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let state = load('bl_recipes_state', {});
    const inp = el('input', 'jr-word'); inp.placeholder = '🧺 имам: морков, ориз…';
    c.appendChild(inp);
    const list = el('div', 'rp-list');
    function draw() {
      state = load('bl_recipes_state', {});   // пресен прочит при всяко рисуване
      const have = inp.value.toLowerCase().split(/[,\s]+/).filter(x => x.length > 2);
      list.innerHTML = '';
      let shown = RECIPES;
      if (have.length) {
        shown = RECIPES.filter(r => have.some(h => r.ing.some(g => g.startsWith(h.slice(0, 4)))));
        // 📚 12.08 (правило „обещава ли текстът функция“): тук пишеше „но
        //    библиотеката иде!“ — обещание за нещо, което ОТДАВНА го има
        //    (js/lib.js, търсачката ѝ е в приложението). Мама чака доставка,
        //    която вече е пристигнала. Казваме къде да гледа сега.
        if (!shown.length) { list.appendChild(el('p', 'jr-privacy', 'С това още нямам рецепта тук. Питай на началния екран, в реда „💬 Кажи ми какво търсиш“ — там търся из цялата библиотека.')); return; }
      }
      shown.forEach(r => {
        const st = state[r.n] || {};
        const row = el('div', 'rp-card');
        row.innerHTML = `<div class="rp-top"><span class="rp-e">${r.e}</span><strong>${r.n}</strong><span class="rp-from">от ${r.from} м.</span></div>
          <p class="rp-ing">${r.ing.join(' · ')}</p><p class="rp-how">${r.how}</p>
          <div class="jr-quick"><button class="jr-chip ${st.done ? 'on' : ''}" data-a="done" type="button">Сготвих ✓</button>
          <button class="jr-chip ${st.fav ? 'on' : ''}" data-a="fav" type="button">Любимо 💜</button></div>`;
        row.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
          // 🔴 25.08 (същият клас): „Сготвих ✓“ светваше и при паднал запис.
          const беше = !!st[b.dataset.a];
          st[b.dataset.a] = !беше;
          state = load('bl_recipes_state', {});   // пресен прочит ПРЕДИ записа
          state[r.n] = st;
          if (!save('bl_recipes_state', state)) { st[b.dataset.a] = беше; return; }
          b.classList.toggle('on'); fx().buzz(8);
        }));
        list.appendChild(цели(row));
      });
    }
    inp.addEventListener('input', draw);
    c.appendChild(list); draw();
    return c;
  }

  // 🌈 Дъгата на седмицата
  // ♿ 11.08 (клавиатура-четец): шестте чипа бяха само емоджи, а единственото им
  //    име беше `title = 'Ядохме ' + k` — тоест „Ядохме red". Четвъртата колонка е
  //    името по нашенски: то влиза и във видимата подсказка, и в името за четеца.
  const RAINBOW = [['red', '🍅', '#e8574f', 'червено'], ['orange', '🥕', '#f2913d', 'оранжево'], ['yellow', '🍌', '#f2c53d', 'жълто'], ['green', '🥦', '#5cab6d', 'зелено'], ['purple', '🫐', '#8a6fc9', 'лилаво'], ['white', '🥛', '#c9c3bd', 'бяло']];
  function rainbowCard() {
    const c = card('Дъгата на седмицата 🌈 <span class="jr-sub">яжте цветовете — дъгата се пълни</span>');
    let data = load('bl_rainbow', {});
    const mon = (() => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return localDate(d); })();
    // проход 3 T11: персистирай нулирането веднага (не само в паметта до тап),
    // за да не хвали чатът цветовете от миналата седмица в понеделник сутрин.
    if (data.week !== mon) { data.week = mon; data.cols = []; save('bl_rainbow', data); }
    const box = el('div', 'rb-box');
    const row = el('div', 'jr-quick rb-row');   // 20.12 (G2.22): шестте цвята на един ред (css/pl-hranene.css)
    // рисуваме SVG-то ВЕДНЪЖ; тапът обновява само своята дъга → тя се чертае,
    // а не всички да мигат наново (pathLength=1 нормализира дължината за всеки радиус)
    let svg = `<svg viewBox="0 0 200 105" class="rb-svg">`;
    RAINBOW.forEach(([k, e, col], i) => {
      const r = 88 - i * 13;
      const on = data.cols.includes(k);
      svg += `<path data-k="${k}" pathLength="1" d="M ${100 - r} 100 A ${r} ${r} 0 0 1 ${100 + r} 100" fill="none" stroke="${on ? col : '#e8e2f0'}" stroke-width="11" stroke-linecap="round" class="rb-arc${on ? ' rb-on' : ''}"/>`;
    });
    svg += `</svg><p class="cs-note rb-count">${data.cols.length} / ${RAINBOW.length} цвята тази седмица</p>`;
    box.innerHTML = svg;
    const colOf = k => (RAINBOW.find(x => x[0] === k) || [])[2] || '#e8e2f0';
    RAINBOW.forEach(([k, e, , име]) => {
      const b = el('button', 'jr-chip' + (data.cols.includes(k) ? ' on' : ''), e); b.type = 'button';
      b.title = 'Ядохме ' + име;
      b.setAttribute('aria-label', 'Ядохме ' + име);
      b.setAttribute('aria-pressed', data.cols.includes(k) ? 'true' : 'false');
      b.addEventListener('click', () => {
        // 🔴 11.08 капанът на снимката: `data` беше прочетено при РИСУВАНЕ.
        //    Превключваме върху ПРЕСНИЯ склад — иначе чужд запис изчезва.
        data = load('bl_rainbow', { week: mon, cols: [] });
        if (!Array.isArray(data.cols)) data.cols = [];
        const path = box.querySelector(`path[data-k="${k}"]`);
        if (data.cols.includes(k)) {
          data.cols = data.cols.filter(x => x !== k);
          if (path) { path.setAttribute('stroke', '#e8e2f0'); path.classList.remove('rb-on'); }
        } else {
          data.cols.push(k); fx().buzz(8);
          if (path) { path.setAttribute('stroke', colOf(k)); path.classList.add('rb-on'); }
          if (data.cols.length === RAINBOW.length) { fx().confetti(box); fx().cheer('ЦЯЛА ДЪГА тази седмица! 🌈'); }
        }
        // 🔴 25.08 (същият клас): дъгата се оцветяваше и броячът се вдигаше и при
        //    паднал запис — до следващото влизане в стаята. При провал връщаме
        //    рисунката към истината, вместо да оставим цвят без памет.
        if (!save('bl_rainbow', data)) {
          const p2 = box.querySelector(`path[data-k="${k}"]`);
          const истина = load('bl_rainbow', { cols: [] });
          const има = Array.isArray(истина.cols) && истина.cols.includes(k);
          if (p2) { p2.setAttribute('stroke', има ? colOf(k) : '#e8e2f0'); p2.classList.toggle('rb-on', има); }
          return;
        }
        const n = box.querySelector('.rb-count'); if (n) n.textContent = `${data.cols.length} / ${RAINBOW.length} цвята тази седмица`;
        b.classList.toggle('on', data.cols.includes(k));   // по ИСТИНАТА, не сляпо
        b.setAttribute('aria-pressed', data.cols.includes(k) ? 'true' : 'false');
      });
      row.appendChild(b);
    });
    c.appendChild(box); c.appendChild(row);
    return c;
  }

  // 🛡️ Алергия-паспорт (печатаем)
  function allergyPassCard() {
    const c = card('Алергия-паспорт 🛡️ <span class="jr-sub">картичка за баба и детегледачката</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    // 24.12 (v1050): паспортът е на ИЗБРАНОТО дете — алергиите от BL_ALERGII (store.js), ръчните в неговия ключ
    //   (BL_DK), името в подзаглавието и на печата. Смяна на детето → прерисуване. Несигурни стари записи (две деца,
    //   мама още не е казала чии са) излизат с „провери за кое дете е“ — не се крият.
    //   ПЪТ НАЗАД: А = null (старата сметка по първото дете).
    const А = window.BL_ALERGII || null;
    let д = А ? А.заДете().дете : 1;
    const кМ = () => (window.BL_DK ? BL_DK('bl_allergy_manual', д) : 'bl_allergy_manual');
    let manual = load(кМ(), []);
    // 05.08 (одит г06, №211): `auto` се четеше ВЕДНЪЖ, извън draw() — реакция,
    // отбелязана в календара, не влизаше в паспорта до повторно влизане в стаята.
    const авто = () => { if (А) return А.заДете(д).алергии.filter(x => !x.ръчна || (x.провери && д === 2)).map(x => x.храна); const tried = load('bl_tried', {}); return Object.keys(tried).filter(k => String(tried[k] || '').includes('⚠️')); };
    const провери = a => !!(А && А.заДете(д).алергии.some(x => x.провери && x.храна === a));
    // ⚠️ 32 · 5.Н11: последната записана реакция (bl_reakcii от Календара на храните) — какво, след колко, кога.
    const реакДет = a => { if (А) { const x = А.заДете(д).алергии.find(y => y.храна === a); return x ? (x.детайл ? ' — ' + x.детайл : '') + (x.провери ? ' · провери за кое дете е' : '') : ''; }
      const р = load('bl_reakcii', []).filter(x => x && x.храна === a).pop(); if (!р) return '';
      return ' — ' + [(р.знаци || []).join(', '), р.мин ? 'след ' + р.мин : '', new Date(р.t).toLocaleDateString('bg-BG', { day: 'numeric', month: 'numeric', year: 'numeric' })].filter(Boolean).join(' · '); };
    const list = el('div', 'jr-quick');
    function draw() {
      if (А) { д = А.заДете().дете; const з = А.заДете(д); const под = c.querySelector('.jr-title .jr-sub');
        if (под) под.textContent = з.две ? 'за ' + з.име + ' · картичка за баба и детегледачката' : 'картичка за баба и детегледачката'; }
      manual = load(кМ(), []);   // пресен прочит при всяко рисуване
      const auto = авто();
      list.innerHTML = '';
      auto.forEach(a => list.appendChild(el('span', 'fd-pill ap-pill', '⚠️ ' + esc(a) + esc(реакДет(a)))));
      // 05.08 (одит г06, №211): ръчно добавеният алерген нямаше как да се махне —
      // нула изтривания в целия проект. Написан в паника, той оставаше завинаги
      // и на картичката за баба и детегледачката. Всяко ръчно хапче вече има ✕.
      manual.forEach((a, i) => {
        const pill = el('span', 'fd-pill ap-pill', '⚠️ ' + esc(a) + (провери(a) ? ' · провери за кое дете е' : '') + ' ');
        const x = wide(el('button', 'jr-x', '✕')); x.type = 'button';
        x.style.minHeight = '44px';
        x.setAttribute('aria-label', 'Махни „' + a + '“ от паспорта');
        const кХ = кМ(); x.addEventListener('click', () => { manual = load(кХ, []); const k = manual.indexOf(a); if (k > -1) manual.splice(k, 1); save(кХ, manual); draw(); });
        pill.appendChild(x);
        list.appendChild(pill);
      });
      // 🛡️ 11.08 (обиколка като майка на 7-месечно): тук пишеше „Няма отбелязани
      //    реакции — прекрасно!“. Празният екран не е доказателство: на 7 месеца
      //    половината алергени още не са опитвани изобщо. Казваме какво ЗНАЕМ
      //    (нищо не е записано), не какво ПРЕДПОЛАГАМЕ (че няма алергия).
      // 24.12 (v1050 · част Б, условие 2): „без известни“ се казва САМО изрично — един чип в празния паспорт, за това
      //   дете, с „Върни“. Своя нова алергия/⚠️ го чисти (store.js). ПЪТ НАЗАД: махни блока „if (А && А.безИзвестни…“.
      if (!auto.length && !manual.length) {
        const безИзв = !!(А && А.безИзвестни && А.заДете(д).състояние === 'без-известни');
        list.appendChild(el('p', 'jr-privacy', безИзв ? 'Без известни алергии — така отбеляза ти.' : 'Още няма записи. Празно не значи „няма алергия“, а че още не сте опитали всичко. Ако знаеш за алергия, добави я.'));
        if (А && А.безИзвестни) {
          const дЧ = д, ч0 = wide(el('button', 'jr-chip', безИзв ? 'Върни' : 'Няма известни алергии')); ч0.type = 'button'; ч0.style.minHeight = '44px';
          ч0.setAttribute('aria-pressed', String(безИзв));
          ч0.addEventListener('click', () => { if (А.безИзвестни(дЧ, !безИзв) === false) return; fx().buzz(8); draw(); });
          list.appendChild(ч0);
        }
      }
    }
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'добави алерген ръчно…'; inp.maxLength = 30;
    const add = wide(el('button', 'jr-chip', '+')); add.type = 'button';
    add.setAttribute('aria-label', 'Добави алергена в паспорта');
    // 🔇 12.08 (мерено): празно поле → нищо. И втори път същият алерген влизаше
    //    ПАК — на картичката за баба излизаше „⚠️ ядки · ⚠️ ядки“.
    const добавиАл = () => {
      const v = inp.value.trim();
      if (!v) { nudge(addRow, 'Кой алерген? Напиши го както го знаеш ти. 🛡️', inp); return; }
      if (manual.some(x => String(x).toLowerCase() === v.toLowerCase())) { nudge(addRow, 'Този вече е в паспорта. 💜', inp); return; }
      clearHint(addRow);
      const кЗ = кМ(); manual = load(кЗ, []);   // пресен прочит ПРЕДИ записа (v1050: в ключа на избраното дете)
      manual.push(v);
      // 🔴 25.08: алергенът е записан В ПАНИКА. Ако записът падне, а полето се
      //    изчисти, мама вярва, че е в паспорта за бабата — а го няма.
      if (!save(кЗ, manual)) return;
      try { if (А && А.ново) А.ново(д); } catch (e) {}   // v1050: своя нова алергия → „без известни“ пада
      inp.value = ''; fx().buzz(8); draw();
    };
    add.addEventListener('click', добавиАл);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добавиАл(); } });
    addRow.appendChild(inp); addRow.appendChild(add);
    const pr = el('button', 'jr-btn', '🖨️ Направи картичката'); pr.type = 'button';
    pr.addEventListener('click', () => {
      // v1050: второто — винаги СВОЕТО име (BL_BEBE(2) за още неродено връща профила на първото → картичка с чуждо име);
      //   рождена дата само ако вече е родено. ПЪТ НАЗАД: върни BL_BEBE(д) || getBaby().
      const baby = А && д === 2 && А.профил ? А.профил(2) : getBaby();
      const sos = load('bl_sos', {});
      // v1050 (находка dokumenti5): при две деца и празно име на първото — „Първото дете“, не „Бебето“. Едно дете — както преди.
      const зП = А ? А.заДете(д) : null; const имеП = (зП && зП.две ? зП.име : '') || baby.name || '';
      const all = авто().map(a => a + реакДет(a)).concat(manual.map(a => a + (провери(a) ? ' — провери за кое дете е' : '')));
      // 05.08 (одит г06, №118): тук се четеше `sos.doc` — ключ, който НИКОЙ не
      // записва (sos.js:15 пази pedName/pedPhone/…). Условието беше винаги false
      // и телефонът на педиатъра не се печаташе никога.
      const пед = sos.pedPhone ? ' или на педиатъра' + (sos.pedName ? ' (' + esc(sos.pedName) + ')' : '') + ': ' + esc(sos.pedPhone) : '';
      BL_EXPR.printOverlay('Алергия-паспорт',
        `<p class="pr-big">${esc(имеП) || 'Бебето'}${baby.birth ? ' · родено ' + new Date(baby.birth).toLocaleDateString('bg-BG') : ''}</p>
         ${all.length ? `<p>Внимавай с:</p><ul class="pr-list">${all.map(a => `<li>⚠️ ${esc(a)}</li>`).join('')}</ul>` : (А && А.заДете(д).състояние === 'без-известни' ? '<p>Без известни алергии (така е отбелязала мама). Нищо ново без нейно знание.</p>' : '<p>Мама още няма записана реакция към нищо. Това НЕ значи „няма алергия“ — значи само, че още не всичко е опитвано. Затова: нищо ново без нейно знание.</p>')}
         <p class="pr-note">При реакция (обрив, подуване, затруднено дишане): звънни на мама${пед}. При спешност: 112.</p>`);
    });
    c.appendChild(list); c.appendChild(addRow); c.appendChild(pr);
    draw();
    // 🛡️ 11.08: паспортът четеше bl_tried само при рисуване. Мама отбелязваше
    //    „⚠️ реакция“ на яйцето в „Календар на храните“ и ДВЕ карти по-долу, в
    //    същия миг, паспортът продължаваше да твърди, че няма нищо записано —
    //    двете карти си противоречаха на един екран. Слушателят се маха сам,
    //    щом картата излезе от документа (стаята се пресъздава при всяко влизане).
    const прерисувай = () => {
      if (!c.isConnected) { document.removeEventListener('bl:tried-changed', прерисувай); return; }
      draw();
    };
    document.addEventListener('bl:tried-changed', прерисувай);
    const приДетеП = () => { if (!c.isConnected) { document.removeEventListener('bl:dete', приДетеП); return; } draw(); };
    if (window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2()) document.addEventListener('bl:dete', приДетеП);   // v1050: паспортът следва избраното дете (при едно дете — без слушател)
    return c;
  }

  // ═══════════════ 🩺 ЗДРАВЕ (Н7) ═══════════════

  // 🌡️ Температурен дневник
  function tempCard() {
    const c = card('Температурен дневник 🌡️ <span class="jr-sub">епизодът като графика — за прегледа</span>');
    // проход 3 T28: let + чети наново при add — иначе запис от „Температурен ориентир"
    // (rooms2) в същата сесия се претрива при добавяне тук (stale-array).
    // v1054 (MS1): градусите са на ИЗБРАНОТО дете — ключът се взема при всяко действие (BL_DK: 'bl_temps' / 'bl_temps@2'),
    //   „↺ Върни“ пази ключа от записа, при две деца името е в подзаглавието и картата следва смяната на детето.
    //   ПЪТ НАЗАД: rooms3_predi.js (scratchpad p32/u53).
    const кТ = () => (window.BL_DK ? BL_DK('bl_temps') : 'bl_temps');
    const подТ = c.querySelector('.jr-title .jr-sub'), подТ0 = подТ ? подТ.textContent : '';
    let items = load(кТ(), []);
    const row = el('div', 'jr-addrow');
    // 20.12 (обиколка G2.5): десетичната е запетая — „37,2“, както подсказва и часовникът. Полето е текстово с
    //   цифрова клавиатура: type=number на английски телефон не приема запетая. ПЪТ НАЗАД: type = 'number', step 0.1.
    const inp = el('input', 'jr-word'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.maxLength = 5; inp.placeholder = '37,2…';
    inp.setAttribute('aria-label', 'Температура в градуси');
    const гр = v => String(v).replace('.', ',') + '°';   // 20.12 (G2.5): 38,4°
    const add = el('button', 'jr-chip', '+ Запиши'); add.type = 'button';
    row.appendChild(inp); row.appendChild(add);
    const box = el('div', 'tp-box');
    // 20.12 (обиколка G2.3): сбърканото мерене (34,8 вместо 38,4) оставаше в графиката и в „Болничният епизод“ —
    //   10 s след запис стои „↺ Върни“, както в часовника (chasovnik.js покажиВърни). ПЪТ НАЗАД: махни върниТ и покажиВърниТ.
    const върниТ = el('div', 'jr-quick tp-undo'); върниТ.hidden = true; върниТ.setAttribute('aria-live', 'polite');
    let таймерТ = null;
    function покажиВърниТ(з, кЗ) {
      const час = new Date(з.ts).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' });
      върниТ.innerHTML = '';
      const б = el('button', 'jr-chip', '↺ Върни (махни ' + гр(з.v) + ' от ' + час + ')'); б.type = 'button';
      б.addEventListener('click', () => {
        clearTimeout(таймерТ); върниТ.hidden = true;
        const св = load(кЗ, []);
        const i = св.findIndex(x => x && x.ts === з.ts && x.v === з.v);
        if (i > -1) { св.splice(i, 1); save(кЗ, св); }
        draw(); fx().buzz(8);
        try { if (typeof window.BL_EPISODE_REDRAW === 'function') window.BL_EPISODE_REDRAW(); } catch (e) {}
      });
      върниТ.appendChild(б); върниТ.hidden = false;
      clearTimeout(таймерТ); таймерТ = setTimeout(() => { върниТ.hidden = true; }, 10000);
    }
    add.addEventListener('click', () => {
      const v = parseFloat(String(inp.value || '').replace(',', '.'));
      if (isNaN(v) || v < 34 || v > 43) { hint(row, 'Въведи в градуси (напр. 37,2).'); return; }
      clearHint(row);
      const к = кТ();
      items = load(к, []);
      const нов = { v, ts: Date.now() };
      items.push(нов);
      // 🔴 25.08: температурата се мери, за да се покаже на лекаря. Тихо паднал
      //    запис + изчистено поле = дупка точно в дните на болестта.
      if (!save(к, items.slice(-80))) return;
      inp.value = ''; fx().buzz(10); draw(); покажиВърниТ(нов, к);
    });
    function draw() {
      items = load(кТ(), []);
      if (подТ) подТ.textContent = (window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2() ? BL_CHAS.имеЗаЕкран(BL_CHAS.дете()) + ' · ' : '') + подТ0;
      const last = items.filter(x => Date.now() - x.ts < 7 * 86400000).slice(-20);
      if (!last.length) { box.innerHTML = '<p class="jr-privacy">Записвай всяко мерене. Графиката показва дали спада, или се качва.</p>'; return; }
      const min = 36, max = 41;
      const X = i => 16 + i / Math.max(1, last.length - 1) * 288, Y = v => 92 - (Math.min(max, Math.max(min, v)) - min) / (max - min) * 74;
      let svg = `<svg viewBox="0 0 320 106" class="pw-svg">`;
      svg += `<line x1="14" y1="${Y(38)}" x2="306" y2="${Y(38)}" class="tp-38"/><text x="308" y="${Y(38) + 3}" class="tp-lbl">38°</text>`;
      svg += `<polyline points="${last.map((p, i) => X(i) + ',' + Y(p.v)).join(' ')}" class="tp-line"/>`;
      last.forEach((p, i) => { svg += `<circle cx="${X(i)}" cy="${Y(p.v)}" r="3" class="${p.v >= 38 ? 'tp-hot' : 'pw-dot'}"><title>${гр(p.v)} · ${new Date(p.ts).toLocaleString('bg-BG')}</title></circle>`; });
      svg += `</svg>`;
      const lastV = last[last.length - 1];
      box.innerHTML = svg + `<p class="cs-note">Последно: <strong>${гр(lastV.v)}</strong> (${new Date(lastV.ts).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' })}). ${lastV.v >= 38 ? 'Виж „Температурен ориентир“ точно над тази карта — и при съмнение, лекар. 💚' : 'Спокойни градуси. 💚'}</p>`;
    }
    c.appendChild(row); c.appendChild(върниТ); c.appendChild(box); draw();
    // 11.08: „Температурен ориентир“ (rooms2) пише в СЪЩИЯ bl_temps и казва
    // „✔ Записано — посоката е в дневника“, а дневникът точно под него оставаше
    // с „Записвай при мерене…“ до презареждане — изглеждаше все едно не се е
    // записало. Оставяме една кука (не слушател → не се трупа при всяко влизане).
    window.BL_TEMPS_REDRAW = () => { draw(); };
    const приДетеТ = () => { if (!c.isConnected) { document.removeEventListener('bl:dete', приДетеТ); return; } clearTimeout(таймерТ); върниТ.hidden = true; draw(); };
    if (window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2()) document.addEventListener('bl:dete', приДетеТ);
    return c;
  }

  // 💊 Дневник на даденото
  function medsCard() {
    const c = card('Дневник на даденото 💊 <span class="jr-sub">какво и кога — по лекарско предписание</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let items = load('bl_meds', []);
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'напр. „лекарство по лекаря“…'; inp.maxLength = 50;
    const add = el('button', 'jr-chip', '+ Сега'); add.type = 'button';
    addRow.appendChild(inp); addRow.appendChild(add);
    const quick = el('div', 'jr-quick');
    const list = el('div', 'nt-list');
    // 20.12 (обиколка G2.4): „↻ …“ записваше доза с едно докосване, без въпрос и без „↺ Върни“ — двойно докосване
    //   в 3 през нощта = две дози. Като часовника (chasovnik.js ДВОЙНО_MS): второ докосване до 60 s пита
    //   „Още една доза ли е?“; след всеки запис 10 s „↺ Върни“. ПЪТ НАЗАД: махни пакМ/покажиВърниМ/запишиЛек.
    const пакМ = el('div', 'jr-quick md-pak'); пакМ.hidden = true; пакМ.setAttribute('aria-live', 'polite');
    let таймерМ = null;
    const ччМ = t => new Date(t).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' });
    function покажиВърниМ(з) {
      пакМ.innerHTML = '';
      const б = el('button', 'jr-chip', '↺ Върни (махни „' + esc(з.n) + '“ от ' + ччМ(з.ts) + ')'); б.type = 'button';
      б.addEventListener('click', () => {
        clearTimeout(таймерМ); пакМ.hidden = true;
        items = load('bl_meds', []); const i = items.findIndex(x => x && x.ts === з.ts && x.n === з.n);
        if (i > -1) { items.splice(i, 1); save('bl_meds', items); }
        draw(); fx().buzz(8);
      });
      пакМ.appendChild(б); пакМ.hidden = false;
      clearTimeout(таймерМ); таймерМ = setTimeout(() => { пакМ.hidden = true; }, 10000);
    }
    function запишиЛек(n) {
      items = load('bl_meds', []); const з = сДете({ n, ts: Date.now() });
      items.push(з); items = items.slice(-60);
      if (!save('bl_meds', items)) return false;
      draw(); fx().buzz(10); покажиВърниМ(з); return true;
    }
    function пакСега(n) {
      const пред = load('bl_meds', []).filter(x => x && x.n === n && заДете(x)).reduce((м, x) => Math.max(м, +x.ts || 0), 0);
      const мин = Date.now() - пред;
      if (!пред || мин < 0 || мин >= 60000) { запишиЛек(n); return; }
      clearTimeout(таймерМ); пакМ.innerHTML = '';
      пакМ.appendChild(el('p', 'jr-hint', '„' + esc(n) + '“ е записано преди ' + Math.max(1, Math.round(мин / 1000)) + ' сек. Още една доза ли е?'));
      const да = el('button', 'jr-chip', 'Да, още една доза'); да.type = 'button';
      const не = el('button', 'jr-chip', 'Не, същото е'); не.type = 'button';
      да.addEventListener('click', () => { пакМ.hidden = true; запишиЛек(n); });
      не.addEventListener('click', () => { пакМ.hidden = true; });
      пакМ.appendChild(да); пакМ.appendChild(не); пакМ.hidden = false;
      try { не.focus({ preventScroll: true }); } catch (e) {}
    }
    // 🍼🍼 25.11 (вълна 3, решение на собственика): при второ дете дневникът е по дете — същото „активно дете“ като
    //    „⏳ Преди колко време?“ (bl_chas_dete). Старите записи (без поле dete) са на първото; новите за второто носят dete:2.
    //    ПЪТ НАЗАД: без второ дете всичко е както преди; полето dete другите четци го пренебрегват.
    const Ч = () => window.BL_CHAS || {}; const две = () => !!(Ч().има2 && Ч().има2()); const дт = () => (две() && Ч().дете) ? Ч().дете() : 1;
    const заДете = x => (дт() === 2 ? x.dete === 2 : x.dete !== 2);
    const сДете = о => (две() && дт() === 2 ? Object.assign(о, { dete: 2 }) : о);
    const децаРед = el('div', 'jr-quick md-deca'); децаРед.setAttribute('role', 'group'); децаРед.setAttribute('aria-label', 'За кое дете');
    // 🔇 12.08 (мерено): празно поле → нула ред в списъка, нула в паметта.
    const добавиЛек = () => {
      const v = inp.value.trim();
      if (!v) { nudge(addRow, 'Напиши какво е дадено (както го е казал лекарят). 💚', inp); return; }
      clearHint(addRow);
      items = load('bl_meds', []);   // пресен прочит ПРЕДИ записа
      const нов = сДете({ n: v, ts: Date.now() });
      items.push(нов); items = items.slice(-60);
      // 🔴 25.08: дневникът на даденото пази мама от двойна доза при уморена
      //    глава. „✔ Записано“ без запис е точно грешката, която той предотвратява.
      if (!save('bl_meds', items)) return;
      inp.value = ''; draw(); fx().buzz(10);
      tick(add, '✔ Записано'); покажиВърниМ(нов);   // 20.12 (G2.4)
    };
    add.addEventListener('click', добавиЛек);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добавиЛек(); } });
    function draw() {
      items = load('bl_meds', []);   // пресен прочит при всяко рисуване
      децаРед.innerHTML = ''; децаРед.hidden = !две();
      if (две()) [1, 2].forEach(д => { const б = el('button', 'jr-chip' + (д === дт() ? ' on' : ''), esc(Ч().имеДете(д))); б.type = 'button'; б.setAttribute('aria-pressed', String(д === дт())); б.addEventListener('click', () => { save('bl_chas_dete', д); try { document.dispatchEvent(new CustomEvent('bl:dete', { detail: д })); } catch (e) {} draw(); }); децаРед.appendChild(б); });
      quick.innerHTML = '';
      [...new Set(items.filter(заДете).slice(-10).map(x => x.n))].slice(0, 3).forEach(n => {
        const b = el('button', 'jr-chip', '↻ Пак сега: ' + esc(n)); b.type = 'button';   // 20.12 (G2.4): казва какво прави
        b.addEventListener('click', () => пакСега(n));
        quick.appendChild(b);
      });
      // 💊 25.11 (одит G-02): дозите, отбелязани в „⏳ Преди колко време?“ (bl_chas), вече стоят и тук —
      //    един списък на даденото. Не се копират в bl_meds (иначе часовникът би ги броил два пъти);
      //    🗑 на такъв ред маха дозата от часовника. ПЪТ НАЗАД: махни „отЧ“ — пак само bl_meds.
      const отЧ = typeof window.BL_LEK_DOZI === 'function' ? window.BL_LEK_DOZI(Date.now() - 7 * 86400000, дт()) : [];
      const всички = items.filter(x => x && isFinite(x.ts) && заДете(x)).concat(отЧ).sort((a, b) => a.ts - b.ts);
      list.innerHTML = всички.length ? '' : '<p class="jr-privacy">Тук не даваме дози. Записваш какво е дадено по лекарско предписание, за да не се объркаш с уморена глава. 💚</p>';
      всички.slice(-8).reverse().forEach(it => {
        const row = el('div', 'nt-row');
        row.innerHTML = `<div class="nt-txt">💊 ${esc(it.n)}${it.отЧасовника ? ' <span class="jr-sub">· от „Преди колко време?“</span>' : ''}</div><div class="nt-meta"><span>${new Date(it.ts).toLocaleString('bg-BG', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) /* 20.12 (G2.20): „20.12, 16:39“ като в „Болничният епизод“ */}</span><button class="nt-del" type="button" aria-label="Махни записа „${esc(it.n)}“">🗑</button></div>`;
        row.querySelector('.nt-del').addEventListener('click', () => {
          if (it.отЧасовника) { if (window.BL_CHAS && BL_CHAS.махниДоза) BL_CHAS.махниДоза(it.id, it.ts, it.дете); draw(); return; }
          items = load('bl_meds', []); const i = items.findIndex(x => x && x.ts === it.ts && x.n === it.n); if (i > -1) items.splice(i, 1); save('bl_meds', items); draw();
        });
        list.appendChild(цели(row));
      });
    }
    c.appendChild(децаРед); c.appendChild(addRow); c.appendChild(quick); c.appendChild(пакМ); c.appendChild(list); draw();
    return c;
  }

  // 🩺 Бележка за прегледа — авто-събрана, печатаема
  // 25.11 (одит G-09 · пет карти за прегледа → една): тук вече стоят и живите числа („Готова за
  //    прегледа 📋“, checkups.js), списъкът „Какво искам да го попитам 💭“ (checkups.js) и петте
  //    въпроса „за неговата възраст ❓“ (rooms10.js) — вградени, със СЪЩИТЕ ключове
  //    (bl_doc_questions, bl_visit_q, bl_qped …). Нищо не се мести и не се трие; старите карти
  //    само не се лепят (checkups.js / rooms10.js питат BL_ZA_PREGLEDA_SLIVA, вдигнат долу).
  //    Заглавието (първият текст) е същото — значките/сгъването/търсенето/печатаемата кутия
  //    го намират както досега. Нов е бутонът „📤 Сподели“ — само при докосване, към споделянето
  //    на телефона или буфера; нищо не отива към сървър.
  //    ПЪТ НАЗАД: window.BL_ZA_PREGLEDA_VKL = false → старата бележка + петте стари карти.
  window.BL_ZA_PREGLEDA_SLIVA = true;
  function visitNoteCard(root) {
    const слята = window.BL_ZA_PREGLEDA_VKL !== false;
    const c = card('Бележка за прегледа 🩺 <span class="jr-sub">' + (слята ? 'въпросите ти и числата на едно място — за печат или изпращане' /* 20.12 (G2.19) */ : 'всичко събрано — влизаш подготвена') + '</span>');
    let числа = null, вбокс = null;
    if (слята) {
      // (i) живите числа — същата кутия като „Готова за прегледа 📋“ + даденото за 7 дни
      try {
        числа = typeof window.BL_ZA_PREGLEDA_CHISLA === 'function' ? window.BL_ZA_PREGLEDA_CHISLA({ лекарства: true }) : null;
        if (числа && числа.кутия) { c.appendChild(el('h5', 'jr-elabel', 'Числата ти — събрани сами 📋')); c.appendChild(числа.кутия); }
        else числа = null;
      } catch (e) { числа = null; }
      // (ii) общият списък въпроси (bl_doc_questions)
      try {
        вбокс = typeof window.BL_VAPROSI_BOKS === 'function' ? window.BL_VAPROSI_BOKS({ самостоятелна: true, пример: 'напр. „Този обрив трябва ли да се гледа?“' }) : null;
        if (вбокс) { c.appendChild(el('h5', 'jr-elabel', 'Какво искам да го попитам 💭')); c.appendChild(вбокс); }
      } catch (e) { вбокс = null; }
      // (iii) петте въпроса за възрастта (null без рождена дата — тогава блокът просто го няма)
      try {
        const възр = typeof window.BL_PITAY_PED === 'function' ? window.BL_PITAY_PED({ вградена: true }) : null;
        if (възр) c.appendChild(възр);
      } catch (e) {}
      // Числата и списъкът се пишат с докосване в стаята (температура, лекарство, ✕ на въпрос) —
      // пречертаваме след докосване, както checkups.js. ЕДИН слушател за двете; отвързва се сам,
      // щом картата е откачена (#roRoom е един и същ елемент при всяко отваряне — иначе се трупат).
      if (root && (числа || вбокс)) {
        let чакай = null;
        const приДокосване = () => {
          if (!c.isConnected) { root.removeEventListener('click', приДокосване, true); clearTimeout(чакай); return; }
          clearTimeout(чакай);
          чакай = setTimeout(() => {
            if (!c.isConnected) return;
            try { if (числа) числа.рисувай(); } catch (e) {}
            try { if (вбокс && typeof вбокс._пречертай === 'function') вбокс._пречертай(); } catch (e) {}
          }, 350);
        };
        root.addEventListener('click', приДокосване, true);
      }
    }
    const ta = el('textarea', 'jr-paper'); ta.rows = 2; ta.placeholder = слята ? 'Още нещо за лекаря — с твои думи…' : 'Въпросите ми към лекаря…';
    ta.dataset.draft = 'bl_visit_q'; ta.value = load('bl_visit_q', '');
    const btn = el('button', 'jr-btn', '🖨️ Събери бележката'); btn.type = 'button';
    // 25.11 (одит G-09): данните се събират в ЕДНА функция — печатът и „📤 Сподели“ четат едно и
    //    също, за да не се разминат. Печатът е същият; при слятата бележка има и разликата в теглото.
    // 24.12 (v1050): при две деца бележката е за ИЗБРАНОТО дете и всичко е под неговото име — градуси (BL_DK),
    //   даденото и бележките (dete: 2), реакциите (BL_ALERGII). Тегло и ваксини се водят само за първото → при второто
    //   ги няма (не са чужди под това име). ПЪТ НАЗАД: двеБ = () => false.
    const двеБ = () => { try { return !!(window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2()); } catch (e) { return false; } };
    const събери = () => {
      const две = двеБ(), дт = две && BL_CHAS.дете() === 2 ? 2 : 1, първо = дт === 1;
      const своеД = x => !две || (дт === 2 ? x && x.dete === 2 : x && x.dete !== 2);
      const baby = две && window.BL_ALERGII && BL_ALERGII.профил ? BL_ALERGII.профил(дт) : (две && window.BL_BEBE ? Object.assign({}, BL_BEBE(дт) || {}) : getBaby());   // v1050: неродено второ — не с датата на първото
      if (две) baby.name = (BL_CHAS.имеЗаЕкран ? BL_CHAS.имеЗаЕкран(дт) : baby.name) || baby.name;
      const a = baby.birth && window.BL_AGE ? BL_AGE(baby.birth) : null;
      const temps = load(две && window.BL_DK ? BL_DK('bl_temps', дт) : 'bl_temps', []).filter(x => Date.now() - x.ts < 3 * 86400000);
      const meds = load('bl_meds', []).filter(x => Date.now() - x.ts < 7 * 86400000 && своеД(x)).map((window.BL_MEDS_IME || (x => x)))   // 25.11 (G-02): + дозите от часовника
        .concat(typeof window.BL_LEK_DOZI === 'function' ? window.BL_LEK_DOZI(Date.now() - 7 * 86400000, две ? дт : undefined) : []).sort((a, b) => a.ts - b.ts);
      const notes = load('bl_notes_health', []).filter(своеД).slice(-4);
      const растеж = първо ? load('bl_growth', []) : [];
      const growth = растеж.slice(-1)[0];
      // 25.11 (G-09): „от предишното: +0.3 кг“ — същото правило като в „Готова за прегледа“ (checkups.js):
      //    само валидни числа, иначе редът го няма. ПЪТ НАЗАД: BL_ZA_PREGLEDA_VKL = false.
      let разлика = null;
      if (слята && growth) {
        const gv = растеж.filter(x => x && x.w != null && x.w !== '' && isFinite(Number(x.w)));
        if (gv.length > 1 && gv[gv.length - 1] === growth) {
          const р = Math.round((Number(growth.w) - Number(gv[gv.length - 2].w)) * 100) / 100;
          if (!isNaN(р)) разлика = р;
        }
      }
      // 11.08: картата обещаваше „и въпросите ти“, а печаташе САМО полето отдолу —
      // въпросите от „Какво искам да го попитам“ (един и същ ключ навсякъде) оставаха
      // вкъщи. Сега влизат и те.
      const qs = load('bl_doc_questions', []).filter(q => String(q || '').trim());
      // 💉 11.08: „📌 Днес имахме ваксина“ (rooms6.js) пишеше в bl_vax_log и
      //    ключът се четеше САМО в собствената си карта. След два дни бебето
      //    гори, мама сяда да събере бележката — и приложението не помни, че е
      //    имало ваксина. Тук влиза само датата, гола: какво значи температура
      //    след ваксина казва лекарят, не приложението.
      const vax = (първо ? load('bl_vax_log', []) : [])
        .map(d => new Date(d).getTime())
        .filter(t => !isNaN(t) && Date.now() - t < 14 * 86400000)
        .sort((x, y) => y - x);
      let alrg;
      if (window.BL_ALERGII) alrg = BL_ALERGII.заДете(дт).алергии.map(BL_ALERGII.ред);
      else { const tried = load('bl_tried', {}); alrg = Object.keys(tried).filter(k => String(tried[k] || '').includes('⚠️')); }
      return { baby, a, temps, meds, notes, growth, разлика, qs, vax, alrg };
    };
    const разликаТекст = р => р === null ? '' : 'от предишното: ' + (р >= 0 ? '+' : '') + р + ' кг';
    btn.addEventListener('click', () => {
      const { baby, a, temps, meds, notes, growth, разлика, qs, vax, alrg } = събери();
      BL_EXPR.printOverlay('Бележка за прегледа',
        `<p class="pr-big">${esc(baby.name) || 'Бебето'}${a ? ' · ' + a.text : ''}${growth ? ' · ' + growth.w + ' кг (' + growth.d + ')' : ''}${разлика !== null ? ' · ' + разликаТекст(разлика) : ''}</p>
         ${temps.length ? `<h3>🌡️ Температури (72 ч)</h3><ul class="pr-list">${temps.map(t => `<li>${String(t.v).replace('.', ',')}° — ${new Date(t.ts).toLocaleString('bg-BG')}</li>`).join('')}</ul>` : ''}
         ${meds.length ? `<h3>💊 Дадено (7 дни)</h3><ul class="pr-list">${meds.map(m => `<li>${esc(m.n)} — ${new Date(m.ts).toLocaleString('bg-BG')}</li>`).join('')}</ul>` : ''}
         ${vax.length ? `<h3>💉 Ваксина (14 дни)</h3><ul class="pr-list">${vax.map(t => `<li>${new Date(t).toLocaleDateString('bg-BG')}</li>`).join('')}</ul>` : ''}
         ${alrg.length ? `<h3>⚠️ Реакции към храни</h3><ul class="pr-list">${alrg.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
         ${notes.length ? `<h3>📝 Бележки</h3><ul class="pr-list">${notes.map(n => `<li>${new Date(n.d).toLocaleDateString('bg-BG')}: ${esc(n.t).slice(0, 160)}</li>`).join('')}</ul>` : ''}
         ${(qs.length || ta.value.trim()) ? `<h3>❓ Въпросите на мама</h3>${qs.length ? `<ul class="pr-list">${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}${ta.value.trim() ? `<p>${esc(ta.value)}</p>` : ''}` : ''}
         <p class="pr-note">Събрано от Бейби Ленд — данните са водени от родителя.</p>`);
    });
    if (!слята) {
      c.appendChild(ta); c.appendChild(btn);
      c.appendChild(el('p', 'jr-privacy', 'Събира: температури (72 ч), лекарства (7 дни), отбелязана ваксина (14 дни), реакции, здравни бележки и въпросите ти.'));
      return c;
    }
    // 📤 25.11 (одит G-09): същото съдържание като печата, като обикновен текст — за Вайбър/имейл до
    //    лекаря или до таткото. Тръгва САМО при докосване: към споделянето на телефона, а ако го няма —
    //    в буфера (същият начин като polish.js „📤 Прати ги на екипа“). Никакъв сървър, нищо не се пише.
    //    ПЪТ НАЗАД: BL_ZA_PREGLEDA_VKL = false (бутонът го няма).
    const текстЗаСподеляне = () => {
      const { baby, a, temps, meds, notes, growth, разлика, qs, vax, alrg } = събери();
      const р = ['🩺 Бележка за прегледа',
        (baby.name || 'Бебето') + (a ? ' · ' + a.text : '') + (growth ? ' · ' + growth.w + ' кг (' + growth.d + ')' : '') + (разлика !== null ? ' · ' + разликаТекст(разлика) : '')];
      const блок = (з, редове) => { if (редове.length) { р.push('', з); редове.forEach(x => р.push('• ' + x)); } };
      блок('🌡️ Температури (72 ч)', temps.map(t => String(t.v).replace('.', ',') + '° — ' + new Date(t.ts).toLocaleString('bg-BG')));
      блок('💊 Дадено (7 дни)', meds.map(m => String(m.n) + ' — ' + new Date(m.ts).toLocaleString('bg-BG')));
      блок('💉 Ваксина (14 дни)', vax.map(t => new Date(t).toLocaleDateString('bg-BG')));
      блок('⚠️ Реакции към храни', alrg.map(x => String(x)));
      блок('📝 Бележки', notes.map(n => new Date(n.d).toLocaleDateString('bg-BG') + ': ' + String(n.t || '').slice(0, 160)));
      const свободно = ta.value.trim();
      if (qs.length || свободно) {
        р.push('', '❓ Въпросите на мама');
        qs.forEach(q => р.push('• ' + q));
        if (свободно) р.push(свободно);
      }
      р.push('', 'Събрано от Бейби Ленд — данните са водени от родителя.');
      return р.join('\n');
    };
    const спод = el('button', 'jr-chip', '📤 Сподели'); спод.type = 'button';
    const споделиКажи = el('p', 'jr-hint', ''); споделиКажи.hidden = true; споделиКажи.setAttribute('aria-live', 'polite');
    спод.addEventListener('click', async () => {
      const текст = текстЗаСподеляне();
      споделиКажи.hidden = true;
      if (navigator.share) {
        try { await navigator.share({ title: 'Бележка за прегледа', text: текст }); return; }
        catch (e) { if (e && e.name === 'AbortError') return; }
      }
      try {
        await navigator.clipboard.writeText(текст);
        tick(спод, '✔ Копирах я — постави я където искаш', 2200); fx().buzz(8);
      } catch (e) {
        споделиКажи.textContent = 'Телефонът не ми даде да я копирам — ползвай „🖨️ Събери бележката“. 💜';
        споделиКажи.hidden = false;
      }
    });
    const бутони = el('div', 'jr-quick'); бутони.appendChild(спод);   // печатът стои както досега, „Сподели“ — под него
    c.appendChild(ta); c.appendChild(btn); c.appendChild(бутони); c.appendChild(споделиКажи);
    c.appendChild(el('p', 'jr-privacy', 'Печатът и „Сподели“ събират: тегло, температури (72 ч), дадено (7 дни, и от „Преди колко време?“), ваксина (14 дни), реакции към храни, здравни бележки и всичките ти въпроси. Остава в телефона, докато не го пратиш ти. 💜'));
    return c;
  }

  // 🧸 Аптечка вкъщи
  function pharmacyCard() {
    // 25.11 (одит G-08 · три аптечки → една): „Аптечка бърз старт 🧰“ (rooms4) и „Аптечката 💊“ (rooms8)
    //    живеят ТУК като списък „какво да има“ с отметка „имам“. Пише се в bl_pharmacy ({n,exp}, както
    //    досега — hero.js, polish.js и rooms5.js четат само него); bl_medkit ('кога|i' → true/false) се
    //    чете за старите отметки и се пише огледално. Нищо не се мести, нито един ключ не се трие.
    //    Първият текстов възел на заглавието е СЪЩИЯТ → data-blkey/пиновете/търсачката остават.
    //    ПЪТ НАЗАД: window.BL_APTECHKA_EDNA = false → тази карта е както преди и двете стари се връщат.
    const едно = !!window.BL_APTECHKA_EDNA && Array.isArray(window.BL_APTECHKA_SPISAK);
    const c = card('Аптечката вкъщи 🧸 <span class="jr-sub">' + (едно ? 'какво да има · отметни „имам“ · срок по желание' : 'какво имате и кога изтича') + '</span>');
    const items = load('bl_pharmacy', []);
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'напр. „физиологичен серум“'; inp.maxLength = 40;
    const dt = el('input', 'jr-word ph-date'); dt.type = 'date';
    // ♿ 11.08 (клавиатура-четец): при type=date подсказката не се показва — полето
    //    стоеше без име, а „+" не казваше какво добавя.
    dt.setAttribute('aria-label', 'Срок на годност (по желание)');
    // 20.12 (обиколка G2.9): на английски телефон полето показваше голо „mm/dd/yyyy“ — без надпис какво е.
    //   Надписът е на свой ред между името и датата (flex 100%); lang=bg помага, където браузърът го чете.
    dt.lang = 'bg'; dt.id = 'phExp' + Math.random().toString(36).slice(2, 7);
    const срокЛ = el('label', 'jr-sub ph-date-l', 'Срок на годност (по желание):'); срокЛ.htmlFor = dt.id;
    срокЛ.style.cssText = 'flex:1 1 100%;margin:2px 0 -4px;';
    const add = wide(el('button', 'jr-chip', '+')); add.type = 'button';
    add.setAttribute('aria-label', 'Добави го в аптечката');
    addRow.appendChild(inp); addRow.appendChild(срокЛ); addRow.appendChild(dt); addRow.appendChild(add);
    const list = el('div', 'nt-list');
    // 🔴 11.08 (обиколка като майка): „Аптечка бърз старт“ пише направо в
    // bl_pharmacy. Тази карта държеше СТАРО копие отпреди това и при първото
    // „+“ го записваше отгоре — добавеното с бърз старт ИЗЧЕЗВАШЕ безшумно.
    // Същият капан беше оправен по-горе в tempCard; тук беше останал.
    const sync = () => { const cur = load('bl_pharmacy', []); items.length = 0; cur.forEach(x => items.push(x)); };
    // ── 25.11 (одит G-08): списъкът „какво да има“ — групите и номерата са ТЕЗИ от rooms8 (АПТЕЧКА),
    //    защото старите отметки в bl_medkit стоят на 'кога|номер'. Не се копира и не се пренарежда.
    //    + трите неща, които имаше само бързият старт (rooms4 PHARMACY_START), отиват при „Винаги“.
    //    Псевдонимите връзват имената, с които бързият старт е писал в bl_pharmacy. Сравнение без
    //    главни букви и интервали по краищата — ръчно написан „термометър“ също се брои.
    const норм = s => String(s == null ? '' : s).trim().toLowerCase();
    const ПСЕВДО = {
      'Термометър (за под мишница или челен)': ['Термометър'],
      'Физиологичен разтвор на ампули': ['Физиологичен серум'],
      'Аспиратор за нос': ['Назален аспиратор'],
      'Стерилни марли и лепенки': ['Стерилни марли'],
      'Крем за под пелената': ['Крем за подсичане']
    };
    const САМО_ЧИП = ['Пробиотик (по лекарско)', 'Спринцовка-дозатор', 'Пинсета за кърлежи'];
    // ред = { име (на екрана), mk ('кога|i' в bl_medkit или null), зап (името, което се записва —
    //    краткото от бързия старт, за да го познае и неговият чип по пътя назад), имена (за сравнение) }
    const групи = едно ? window.BL_APTECHKA_SPISAK.map(([кога, неща]) => [кога, неща.map((н, i) => {
      const alt = ПСЕВДО[н] || [];
      return { име: н, mk: кога + '|' + i, зап: alt[0] || н, имена: [н].concat(alt).map(норм) };
    })]) : [];
    if (групи.length) { const винаги = групи.find(g => g[0] === 'Винаги') || групи[0]; САМО_ЧИП.forEach(н => винаги[1].push({ име: н, mk: null, зап: н, имена: [норм(н)] })); }
    const всички = new Set(); групи.forEach(([, редове]) => редове.forEach(р => р.имена.forEach(н => всички.add(н))));
    const вСписъка = it => !!(it && всички.has(норм(it.n)));
    const съвпада = (р, it) => !!(it && р.имена.indexOf(норм(it.n)) > -1);
    // показваме (и местим датата на) записа с най-ранен срок — същия, по който къщичката светва ⚠️
    const главен = съв => { const сс = съв.filter(x => x.exp).sort((a, b) => String(a.exp).localeCompare(String(b.exp))); return сс[0] || съв[0] || null; };
    const срокТекст = exp => {
      if (!exp) return { cls: '', txt: 'без срок — сложи дата, ако има' };
      const dl = Math.ceil((new Date(exp) - Date.now()) / 86400000);
      if (dl < 0) return { cls: ' ph-exp', txt: '⚠️ ИЗТЕКЛО' };
      if (dl < 30) return { cls: ' ph-soon', txt: '⏳ изтича до месец' };
      return { cls: '', txt: 'до ' + new Date(exp).toLocaleDateString('bg-BG') };
    };
    const бел = едно ? el('p', 'jr-privacy', '⚠️ Тук пише <strong>какво</strong>, не <strong>колко</strong>. Никакво лекарство не се дава по интернет — дозата е по тегло и я казва педиатърът.') : null;
    const спис = el('div', 'ph-spisak');
    const твоиH = едно ? el('p', 'mk-h', 'Твои неща') : null;
    // ↩ махането на отметка трие записите от bl_pharmacy (и датата в тях) → точно връщане
    const отмени = wide(el('button', 'jr-chip', '↩ Върни последното')); отмени.type = 'button';
    отмени.style.minHeight = '44px'; отмени.hidden = true;
    let последно = null;
    const покажиОтмяна = т => { последно = т; отмени.hidden = !т; };
    отмени.addEventListener('click', () => {
      if (!последно) return;
      const сега = load('bl_pharmacy', []);   // пресен прочит ПРЕДИ записа
      const старо = сега.slice();
      последно.махнати.forEach(({ i, x }) => сега.splice(Math.min(i, сега.length), 0, x));
      if (!save('bl_pharmacy', сега)) return;   // не мине ли записът — не казваме, че е върнато
      if (последно.mk) {
        const мк = load('bl_medkit', {});
        if (последно.мкБеше === undefined) delete мк[последно.mk]; else мк[последно.mk] = последно.мкБеше;
        if (!save('bl_medkit', мк)) { save('bl_pharmacy', старо); return; }
      }
      покажиОтмяна(null); fx().buzz(6); draw();
    });
    const отметни = р => {
      const сега = load('bl_pharmacy', []);   // пресен прочит — другаде може да е писано
      const мк = load('bl_medkit', {});
      const съв = сега.filter(x => съвпада(р, x));
      const имам = съв.length > 0 || (р.mk ? !!мк[р.mk] : false);
      if (!имам) {
        const старо = сега.slice();
        сега.push({ n: р.зап, exp: '' });
        if (!save('bl_pharmacy', сега)) return;     // без запис — без „✔“
        if (р.mk) { мк[р.mk] = true; if (!save('bl_medkit', мк)) { save('bl_pharmacy', старо); return; } }
        покажиОтмяна(null); fx().buzz(8); draw();
        return;
      }
      // махане: САМО записите на този ред — свободно написаните „Твои неща“ не се пипат
      const махнати = [], остават = [];
      сега.forEach((x, i) => { if (съвпада(р, x)) махнати.push({ i, x }); else остават.push(x); });
      const мкБеше = р.mk && Object.prototype.hasOwnProperty.call(мк, р.mk) ? мк[р.mk] : undefined;
      if (!save('bl_pharmacy', остават)) return;
      if (р.mk) { мк[р.mk] = false; if (!save('bl_medkit', мк)) { save('bl_pharmacy', сега); return; } }
      покажиОтмяна({ махнати, mk: р.mk, мкБеше });
      fx().buzz(6); draw();
    };
    const рисувайСпис = () => {
      if (!едно) return;
      const мк = load('bl_medkit', {});
      спис.innerHTML = '';
      групи.forEach(([кога, редове]) => {
        спис.appendChild(el('p', 'mk-h', esc(кога)));
        редове.forEach(р => {
          const съв = items.filter(x => съвпада(р, x));   // items е пресен (sync в draw)
          const имам = съв.length > 0 || (р.mk ? !!мк[р.mk] : false);
          const b = el('button', 'qd-row' + (имам ? ' done' : '')); b.type = 'button'; b.style.minHeight = '44px';
          b.setAttribute('aria-pressed', имам ? 'true' : 'false');
          b.innerHTML = `<span class="jr-check">${имам ? '✔' : ''}</span><span>${esc(р.име)}</span>`;
          b.addEventListener('click', () => отметни(р));
          спис.appendChild(b);
          if (!имам) return;
          const гл = главен(съв);
          const с = срокТекст(гл ? гл.exp : '');
          const ред = el('div', 'nt-row' + с.cls);
          ред.innerHTML = `<div class="nt-txt">${с.txt}</div><div class="nt-meta"></div>`;
          const д = el('input', 'jr-word ph-date'); д.type = 'date'; д.value = гл && гл.exp ? гл.exp : '';
          д.setAttribute('aria-label', 'Срок на „' + р.име + '“');
          д.addEventListener('change', () => {
            const сега = load('bl_pharmacy', []);
            const цел = главен(сега.filter(x => съвпада(р, x)));
            if (цел) цел.exp = д.value || ''; else сега.push({ n: р.зап, exp: д.value || '' });   // отметнато само в bl_medkit
            if (!save('bl_pharmacy', сега)) { д.value = гл && гл.exp ? гл.exp : ''; return; }
            fx().buzz(6); draw();
          });
          ред.querySelector('.nt-meta').appendChild(д);
          спис.appendChild(ред);
        });
      });
    };
    if (едно) inp.placeholder = 'напр. „капки за нос“';
    // 🔇 12.08 (мерено): празно поле → нищо. Мама попълваше САМО датата (полето
    //    е до него) и натискаше „+“ — нула реакция, нула обяснение защо.
    const добавиАпт = () => {
      const v = inp.value.trim();
      if (!v) { nudge(addRow, dt.value ? 'Само датата не стига — напиши и какво е това. 🧸' : 'Какво имате? Напр. „физиологичен серум“.', inp); return; }
      clearHint(addRow);
      sync();
      items.push({ n: v, exp: dt.value || '' });
      if (!save('bl_pharmacy', items)) return;     // 🔴 25.08: „✔“ без запис
      inp.value = ''; dt.value = ''; fx().buzz(8); draw();
      tick(add, '✔');
    };
    add.addEventListener('click', добавиАпт);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добавиАпт(); } });
    function draw() {
      sync();   // 🔴 11.08: и рисуването тръгва от ПРЕСНИЯ склад, не от снимка
      рисувайСпис();   // 25.11 (G-08): списъкът горе — от същия пресен склад
      // 25.11 (G-08): каквото е отметнато в списъка горе, не се повтаря тук — тук са само „Твои неща“
      //    (ПЪТ НАЗАД: при BL_APTECHKA_EDNA = false `показ` е целият склад, както преди)
      const показ = едно ? items.filter(it => !вСписъка(it)) : items;
      list.innerHTML = показ.length ? '' : (едно
        ? '<p class="jr-privacy">Нещо, което го няма горе? Запиши го тук — със срок, ако има.</p>'
        : '<p class="jr-privacy">Запиши какво имате: серум, термометър, аспиратор… Нощем няма да гадаеш.</p>');
      показ.forEach((it, idx) => {
        let expCls = '', expTxt = '';
        if (it.exp) {
          const dl = Math.ceil((new Date(it.exp) - Date.now()) / 86400000);
          expTxt = 'до ' + new Date(it.exp).toLocaleDateString('bg-BG');
          if (dl < 0) { expCls = ' ph-exp'; expTxt = '⚠️ ИЗТЕКЛО'; }
          else if (dl < 30) { expCls = ' ph-soon'; expTxt = '⏳ изтича до месец'; }
        }
        const row = el('div', 'nt-row' + expCls);
        row.innerHTML = `<div class="nt-txt">${esc(it.n)}</div><div class="nt-meta"><span>${expTxt}</span><button class="nt-del" type="button" aria-label="Махни „${esc(it.n)}“ от аптечката">🗑</button></div>`;
        // 🔴 11.08: триенето също чете ПРЯСНО и търси реда по съдържание —
        //    номерът „idx“ важи за старата снимка, а бързият старт може да е писал.
        row.querySelector('.nt-del').addEventListener('click', () => { sync(); const k = items.findIndex(x => x && x.n === it.n && (x.exp || '') === (it.exp || '')); if (k > -1) items.splice(k, 1); save('bl_pharmacy', items); draw(); });
        list.appendChild(цели(row));
      });
    }
    // 25.11 (G-08): бележката за дозата (от rooms8) · списъкът · ↩ · „Твои неща“ над свободния ред
    if (едно) { c.appendChild(бел); c.appendChild(спис); c.appendChild(отмени); c.appendChild(твоиH); }
    c.appendChild(addRow); c.appendChild(list); draw();
    // 11.08: „Аптечка бърз старт“ (rooms4) пише в СЪЩИЯ bl_pharmacy и обещава
    // „Появяват се в „Аптечката вкъщи“ по-горе“ — а тук нищо не се появяваше до
    // презареждане. Кука, не слушател → не се трупа при всяко влизане в стаята.
    window.BL_PHARMACY_REDRAW = () => { sync(); draw(); };
    return c;
  }

  // ═══════════════ 🧸 РАЗВИТИЕ (Н8) ═══════════════

  // 🌳 Дървото на уменията — разцъфва
  function skillTreeCard() {
    const c = card('Дървото на уменията 🌳 <span class="jr-sub">всяко умение е цвят — гледай как цъфти</span>');
    const box = el('div', 'st-box');
    c.appendChild(box);
    // 🔴 12.08 (известният клас, мерено наживо): „📈 Какво умее сега?“ стои
    //    ТОЧНО НАД тази карта в същата стая. Отбелязах пет умения — дървото
    //    продължи да пише „Дървото чака първия цвят“. Цветовете се появиха чак
    //    при повторно влизане в стаята. rooms17.js вече праща `bl:ms-changed`
    //    (ред 175 и 224) — никой не го слушаше тук. Слушателят се маха сам,
    //    щом картата излезе от документа.
    рисувайДърво();
    const прерисувай = () => {
      if (!c.isConnected) { document.removeEventListener('bl:ms-changed', прерисувай); return; }
      рисувайДърво();
    };
    document.addEventListener('bl:ms-changed', прерисувай);
    return c;

    function рисувайДърво() {
    const done = load('bl_ms_done', {});
    const ids = Object.keys(done).filter(k => done[k]);
    const branches = { motor: { ang: -58, col: '#f291bd' }, fine: { ang: -20, col: '#f2c53d' }, speech: { ang: 20, col: '#8fc0e8' }, social: { ang: 58, col: '#9fd8c6' } };
    let svg = `<svg viewBox="0 0 320 210" class="st-svg">`;
    svg += `<path d="M160 205 C 158 160, 162 140, 160 118" class="st-trunk"/>`;
    Object.entries(branches).forEach(([k, b]) => {
      const rad = b.ang * Math.PI / 180;
      const x2 = 160 + Math.sin(rad) * 92, y2 = 118 - Math.cos(rad) * 72;
      svg += `<path d="M160 122 Q ${160 + Math.sin(rad) * 40} ${118 - Math.cos(rad) * 42}, ${x2} ${y2}" class="st-branch"/>`;
      const mine = ids.filter(id => id.endsWith('_' + k));
      mine.forEach((id, i) => {
        const t = (i + 1) / (mine.length + 1);
        const bx = 160 + Math.sin(rad) * 92 * t + ((i % 2) ? 9 : -9);
        const by = 118 - Math.cos(rad) * 72 * t - 4;
        svg += `<circle cx="${bx}" cy="${by}" r="6" fill="${b.col}" class="st-bloom" style="animation-delay:${i * 0.15}s"/><circle cx="${bx}" cy="${by}" r="2" fill="#fff" opacity="0.85"/>`;
      });
    });
    svg += `<ellipse cx="160" cy="206" rx="55" ry="6" class="st-ground"/></svg>`;
    box.innerHTML = svg +
      `<p class="cs-note">${ids.length ? `<strong>${ids.length}</strong> ${ids.length === 1 ? 'цвят е разцъфнал' : 'цвята са разцъфнали'} 🌸 — отбелязвай уменията в „Какво умее сега?“` : 'Дървото чака първия цвят — отбележи умение в „Какво умее сега?“ 🌱'}</p>` +
      `<p class="st-legend">${Object.entries({ motor: '🤸', fine: '✋', speech: '🗣️', social: '💛' }).map(([k, e]) => `<span style="color:${branches[k].col}">●</span> ${e}`).join('  ')}</p>`;
    }
  }

  // 📚 Лог на книжките
  function booksCard() {
    const c = card('Книжките ни 📚 <span class="jr-sub">кои четете — и коя е ЛЮБИМАТА</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let items = load('bl_books', []);
    const addRow = el('div', 'jr-addrow');
    const inp = el('input', 'jr-word'); inp.placeholder = 'заглавие…'; inp.maxLength = 60;
    const add = wide(el('button', 'jr-chip', '+')); add.type = 'button';
    add.setAttribute('aria-label', 'Добави книжката в списъка');
    addRow.appendChild(inp); addRow.appendChild(add);
    const list = el('div', 'nt-list');
    // 🔇 12.08 (мерено): празно поле → нула. И Enter не работеше.
    const добавиКн = () => {
      const v = inp.value.trim();
      if (!v) { nudge(addRow, 'Как се казва книжката? 📖', inp); return; }
      clearHint(addRow);
      items = load('bl_books', []);   // пресен прочит ПРЕДИ записа
      items.push({ t: v, fav: false, ts: Date.now() });
      if (!save('bl_books', items)) return;        // 🔴 25.08: иначе заглавието изчезва от полето
      inp.value = ''; fx().buzz(8); draw();
    };
    add.addEventListener('click', добавиКн);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); добавиКн(); } });
    function draw() {
      items = load('bl_books', []);   // пресен прочит при всяко рисуване
      list.innerHTML = items.length ? '' : '<p class="jr-privacy">Първата книжка се помни цял живот. Коя е вашата? 📖</p>';
      items.slice().sort((a, b) => b.fav - a.fav).forEach(it => {
        const row = el('div', 'nt-row');
        row.innerHTML = `<div class="nt-txt">📖 ${esc(it.t)} ${it.fav ? '💜' : ''}</div>
          <div class="nt-meta"><button class="jr-chip bk-fav" type="button" aria-label="${it.fav ? 'Махни „' + esc(it.t) + '“ от любимите' : 'Направи „' + esc(it.t) + '“ любима'}">${it.fav ? 'Любима 💜' : 'направи любима'}</button><button class="nt-del" type="button" aria-label="Махни „${esc(it.t)}“ от книжките">🗑</button></div>`;
        // 🔴 11.08: и двете четат ПРЯСНО и намират книжката по заглавие+час
        row.querySelector('.bk-fav').addEventListener('click', () => { const нов = !it.fav; items = load('bl_books', []); const м = items.find(x => x && x.t === it.t && x.ts === it.ts); if (м) м.fav = нов; save('bl_books', items); draw(); });
        row.querySelector('.nt-del').addEventListener('click', () => { items = load('bl_books', []); const k = items.findIndex(x => x && x.t === it.t && x.ts === it.ts); if (k > -1) items.splice(k, 1); save('bl_books', items); draw(); });
        list.appendChild(цели(row));
      });
    }
    c.appendChild(addRow); c.appendChild(list); draw();
    return c;
  }

  // ═══════════════ 🛠️ ИНСТРУМЕНТИ (Н8) ═══════════════

  // 🔄 Конвертори
  function convCard() {
    // 📏 25.11 (одит G-14): размерите живеят в „Размер на дрешки“ (rooms2) — тук остават мл↔унции и водата.
    //    Сменя се само подзаглавието (ключът „Инструменти|Конвертори 🔄“ е първият текстов възел — същият).
    //    Редовете с размери мълчат само ако rooms2 наистина е сляла в това рисуване (BL_RAZMERI_SLYATO.ok).
    //    ПЪТ НАЗАД: window.BL_RAZMERI_EDNA = false → подзаглавието и редовете както преди.
    const размериСлети = !!(window.BL_RAZMERI_EDNA && window.BL_RAZMERI_SLYATO && window.BL_RAZMERI_SLYATO.ok);
    const c = card('Конвертори 🔄 <span class="jr-sub">' + (размериСлети ? 'мл ↔ унции · вода за банята' : 'мл ↔ унции · размери · вода за банята') + '</span>');
    const r1 = el('div', 'cv-row');
    const ml = el('input', 'jr-word'); ml.type = 'number'; ml.placeholder = 'мл';
    ml.setAttribute('aria-label', 'Милилитри');
    const oz = el('input', 'jr-word'); oz.type = 'number'; oz.placeholder = 'унции';   // 20.12: G5.21 подсказката на кирилица, като подзаглавието
    // ♿ 11.08 (клавиатура-четец): подсказката „oz" е чуждица — четецът я срича
    //    буква по буква и не се разбира, че са унции.
    oz.setAttribute('aria-label', 'Унции');
    ml.addEventListener('input', () => { oz.value = ml.value ? (ml.value / 29.5735).toFixed(1) : ''; });
    oz.addEventListener('input', () => { ml.value = oz.value ? Math.round(oz.value * 29.5735) : ''; });
    r1.appendChild(ml); r1.appendChild(el('span', 'cv-eq', '↔')); r1.appendChild(oz);
    c.appendChild(el('p', 'jr-weekcap', '🍼 Мляко:')); c.appendChild(r1);
    if (!размериСлети) {
      c.appendChild(el('p', 'jr-weekcap', '👕 Размери (по височина, см):'));
      c.appendChild(el('p', 'cv-tbl', '56=0–1 м · 62=1–3 м · 68=3–6 м · 74=6–9 м · 80=9–12 м · 86=12–18 м · 92=18–24 м'));
    }
    c.appendChild(el('p', 'jr-weekcap', '🛁 Вода:'));
    // 05.08 (одит г06, №312): „хладко" противоречеше на собствената база (kb.js:1889
    // „Топло, не горещо — капка на китката ти не бива да се усеща"). И конверторът
    // беше единственото място с температури в стаята, а точно горещата вода за
    // праха липсваше — мама правеше млякото с хладка вода. Формулировките са
    // едно към едно с kb.js:1794 и 1889, за да няма два текста за едно правило.
    c.appendChild(el('p', 'cv-tbl', 'Баня: <strong>36–37°</strong> (лакътят не усеща нищо) · Стая за сън: <strong>18–21°</strong> · Шише: капка на китката не бива да се усеща (телесна температура)'));
    c.appendChild(el('p', 'cv-tbl', 'Адаптирано мляко: с прясно преварена вода, изстинала <strong>не повече от 30 мин</strong> (около 70°) — прахът не е стерилен и водата трябва да е достатъчно гореща.'));
    return c;
  }

  // 🐷 Касичка-цел
  // 21.11 (instrumenti_funkc_proba): „Започни“ и „↺ нова цел“ сменяха цялата карта с
  //    c.replaceWith(goalCard()) — новата нямаше data-blkey, ▾ и 📍 (polish ги слага само при
  //    отваряне на стаята). Сега се пълни СЪЩАТА карта: заглавието (с украсата) остава,
  //    сменя се само тялото под него. ПЪТ НАЗАД: goalCard() без аргумент + c.replaceWith.
  function goalCard(c0) {
    const c = c0 || card('Касичка-цел 🐷 <span class="jr-sub">събираме за нещо голямо</span>');
    if (c0) [...c0.children].forEach(x => { if (!x.classList.contains('jr-title')) x.remove(); });
    // 🪤 26.08 (ИЗМЕРЕНО, dev/kriv_zapis.js — 9 форми на крив запис):
    //    подразбиращото се тук е `null`, тоест `load` НЯМА форма, с която да
    //    сравни, и пускаше всичко. Внесено копие с `bl_goal = {}` даваше
    //    „🐷 undefined / undefined лв · NaN%" — карта, която се строи, но
    //    показва глупост, и мама няма как да я нулира без бутона „нова касичка".
    //    Празната касичка (входните полета) е ЧЕСТНИЯТ изход: тя вижда, че
    //    няма цел, и си я слага пак. Собственият ѝ запис минава: {n,target,saved}.
    //    ПЪТ НАЗАД: `const g = load('bl_goal', null);` както беше.
    const gСуров = load('bl_goal', null);
    const gЦял = !!(gСуров && typeof gСуров === 'object' && !Array.isArray(gСуров)
      && typeof gСуров.n === 'string' && gСуров.n
      && typeof gСуров.target === 'number' && isFinite(gСуров.target) && gСуров.target > 0);
    const g = gЦял ? gСуров : null;
    if (g && (typeof g.saved !== 'number' || !isFinite(g.saved))) g.saved = 0;
    if (!g) {
      const inp = el('input', 'jr-word'); inp.placeholder = 'за какво събираме? (напр. столче за кола)'; inp.maxLength = 40;
      const amt = el('input', 'jr-word'); amt.type = 'number'; amt.placeholder = 'колко € са нужни?';
      const btn = el('button', 'jr-btn', 'Започни касичката 🐷'); btn.type = 'button';
      // 🔇 12.08 (мерено с натискане): празно → нула промяна в DOM и в паметта.
      //    Същото при „-50“. Два безмълвни отказа в един бутон.
      btn.addEventListener('click', () => {
        const n = inp.value.trim(), t = parseFloat(amt.value);
        if (!n) { nudge(btn, 'За какво събирате? Напиши го с твои думи. 🐷', inp); return; }
        if (isNaN(t)) { nudge(btn, 'Напиши и колко евро са нужни (само число). 🐷', amt); return; }
        if (t <= 0) { nudge(btn, 'Сумата трябва да е над нула. 🐷', amt); return; }
        clearHint(btn);
        // 🔴 25.08: при паднал запис картата се пресъздаваше празна и двете
        //    попълнени полета (за какво + колко) изчезваха.
        if (!save('bl_goal', { n, target: t, saved: 0 })) return;
        goalCard(c);
      });
      c.appendChild(inp); c.appendChild(amt); c.appendChild(btn);
      return c;
    }
    // 🎞️ 12.08 (правило „анимация само по transform/opacity“): лентата се
    //    пълнеше с `width:%`, а mega.css:183 ѝ дава `transition: width .6s` —
    //    прерисуване на всеки кадър. Ширината става 100% веднъж, а движението
    //    е по scaleX. ПЪТ НАЗАД: `style="width:${pct}%"` както преди.
    const pct = Math.min(100, Math.round(g.saved / g.target * 100));
    const тихо = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const bar = el('div', 'gl-bar', `<div class="gl-fill" style="width:100%;transform-origin:left center;transform:scaleX(${pct / 100});transition:${тихо ? 'none' : 'transform .5s cubic-bezier(.22,1,.36,1)'}"></div><span class="gl-txt">${g.saved} / ${g.target} € · ${pct}%</span>`);
    c.appendChild(el('p', 'cs-note', `Събираме за: <strong>${esc(g.n)}</strong> 🐷`));
    c.appendChild(bar);
    const мал = el('p', 'jr-hint');
    // ↩ 12.08: „+50 лв“ вместо „+5 лв“ беше необратимо — сумата не се маха
    //    отникъде, освен като нулираш цялата касичка. Връщаме последното.
    const назад = el('button', 'jr-chip', '↩ Върни последното'); назад.type = 'button'; назад.hidden = true;
    const обнови = () => {
      const p = Math.min(100, Math.round(g.saved / g.target * 100));
      const f = bar.querySelector('.gl-fill'); if (f) f.style.transform = 'scaleX(' + (p / 100) + ')';
      const t = bar.querySelector('.gl-txt'); if (t) t.textContent = `${g.saved} / ${g.target} € · ${p}%`;
      мал.textContent = g.saved >= g.target
        ? (g.saved > g.target ? 'Събрахте ги — и още ' + (+(g.saved - g.target).toFixed(2)) + ' € отгоре. 🎉' : 'Събрахте ги! 🎉')
        : 'Остават ' + (+(g.target - g.saved).toFixed(2)) + ' €.';
    };
    const quick = el('div', 'jr-quick');
    [5, 10, 20, 50].forEach(v => {
      const b = el('button', 'jr-chip', '+' + v + ' €'); b.type = 'button';
      b.addEventListener('click', () => {
        // 🔴 11.08 капанът на снимката: `g` е прочетено при рисуване. Пресен
        //    прочит преди записа — иначе втора отворена касичка връща стар сбор.
        const свеж = load('bl_goal', null);
        if (свеж && свеж.n === g.n && свеж.target === g.target) g.saved = свеж.saved;
        const преди = g.saved;
        g.saved = +(g.saved + v).toFixed(2);
        // 🔴 25.08: лентата и „N / M лв“ се движеха и при паднал запис — картата
        //    НЕ се пресъздава при всяко докосване (нарочно, заради анимацията),
        //    затова фалшивото число остава до излизане от стаята.
        if (!save('bl_goal', g)) { g.saved = преди; return; }
        назад.hidden = false; назад.__преди = преди;
        // картата вече не се пресъздава при всяко докосване — лентата се движи
        обнови();
        if (преди < g.target && g.saved >= g.target) { fx().confetti(bar); fx().cheer('СЪБРАХТЕ ГИ! 🎉 ' + g.n + ' идва!'); }
        else fx().buzz(10);
      });
      quick.appendChild(b);
    });
    назад.addEventListener('click', () => {
      if (назад.__преди === undefined) return;
      const свеж2 = load('bl_goal', null);   // пресен прочит ПРЕДИ записа
      if (свеж2 && свеж2.n === g.n && свеж2.target === g.target) { g.saved = свеж2.saved; }
      const предиВръщане = g.saved;
      g.saved = назад.__преди;
      if (!save('bl_goal', g)) { g.saved = предиВръщане; return; }   // 🔴 25.08: виж „+N лв“ горе
      назад.hidden = true; назад.__преди = undefined;
      обнови(); fx().buzz(8);
    });
    const reset = el('button', 'jr-chip', '↺ нова цел'); reset.type = 'button';
    reset.addEventListener('click', () => { (window.BL_UI ? BL_UI.confirm('Нова касичка? Старата се нулира.', { emoji: '🐷', okText: 'Нова', cancelText: 'Откажи' }) : Promise.resolve(confirm('Нова касичка? Старата се нулира.'))).then(да => { if (да) { save('bl_goal', null); goalCard(c); } }); });
    quick.appendChild(назад);
    quick.appendChild(reset);
    c.appendChild(quick);
    c.appendChild(мал);
    обнови();
    return c;
  }

  // 👕 Гардероб-инвентар
  // 📏 25.11 (одит G-14): незадължителният сегОтвън идва от „Размер на дрешки“ (rooms2) — размерът по ръст
  //    или по коригирана възраст, същият, който картата там казва. Без него — както преди (по .months).
  function wardrobeCard(сегОтвън) {
    const c = card('Гардеробчето 👕 <span class="jr-sub">какво имате по размери — да не купиш пак 62!</span>');
    // 🔴 11.08 капанът на снимката (виж dayPhotoCard горе)
    let w = load('bl_wardrobe', {});
    const grid = el('div', 'wd-grid');
    // 👆 12.08 (мерено): mega.css дава на ± твърди 24×24, touch.css ги вдига до
    //    40 — но в четириколонния грид клетката е 73 px, а съдържанието ѝ иска
    //    91: гридът тръгваше на хоризонтален скрол (scrollWidth 330 > 311) и
    //    последната колонка се криеше. Мерено с две колони и цели 44×44:
    //    клетка 152 px, scrollWidth 311 = clientWidth 311 — нула скрол, нула
    //    смачкване. На по-широк екран auto-fit сам връща три и четири колони.
    //    ПЪТ НАЗАД: махаш този ред и трите style реда при бутоните по-долу.
    grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(140px, 1fr))';
    // 🔴 11.08 (обиколка „документи и пари“): долният ред се пишеше ВЕДНЪЖ, при
    //    строежа. Мама брои дрешките в магазина, натиска „+“ до 74 три пъти —
    //    квадратчето показва 3, а редът отдолу продължава да казва „имате 0 бр.“
    //    Точно това, което картата обещава да предотврати („да не купиш пак“).
    //    Числото се появяваше чак след презареждане. Сега редът се пресмята пак.
    const обобщение = el('p', 'jr-privacy', '');
    const a = window.BL_AGE ? BL_AGE(getBaby().birth) : null;
    const сегашен = сегОтвън || (a ? (typeof window.BL_RAZMER_VAZRAST === 'function' ? window.BL_RAZMER_VAZRAST(a.months) : a.months < 1 ? '56' : a.months < 3 ? '62' : a.months < 6 ? '68' : a.months < 9 ? '74' : a.months < 12 ? '80' : a.months < 18 ? '86' : '92') : null);
    const освежи = () => {
      if (!сегашен) return;
      const бр = w[сегашен] || 0;
      обобщение.innerHTML = `Сега сте около размер <strong>${сегашен}</strong> — ${бр ? 'имате ' + бр + ' бр. от него.' : 'още няма записани дрехи в него.'}`;
    };
    ['50', '56', '62', '68', '74', '80', '86', '92'].forEach(sz => {
      const cell = el('div', 'wd-cell');
      const n = w[sz] || 0;
      cell.innerHTML = `<span class="wd-sz">${sz}</span><div class="wd-ctl"><button type="button">−</button><strong>${n}</strong><button type="button">+</button></div>`;
      const [minus, plus] = cell.querySelectorAll('button');
      const num = cell.querySelector('strong');
      // ♿ 11.08 (клавиатура-четец): осем размера × „−/+" = шестнайсет еднакви
      //    бутона. Четецът казваше „минус, нула, плюс" осем пъти — мама нямаше
      //    как да разбере на кой размер стои. Размерът влиза в името.
      minus.setAttribute('aria-label', 'Едно по-малко от размер ' + sz);
      plus.setAttribute('aria-label', 'Едно повече от размер ' + sz);
      minus.style.cssText += ';min-width:44px;min-height:44px;width:44px;height:44px;';
      plus.style.cssText += ';min-width:44px;min-height:44px;width:44px;height:44px;';
      num.setAttribute('aria-live', 'polite');
      num.setAttribute('aria-label', 'бройки от размер ' + sz);
      minus.addEventListener('click', () => {
        // 🔇 12.08 (мерено): „−“ на нула не правеше НИЩО — нито числото, нито
        //    редът отдолу, нито паметта. Мама натиска пак и пак. Сега казваме.
        w = load('bl_wardrobe', {});   // пресен прочит ПРЕДИ записа
        if (!(w[sz] || 0)) { num.textContent = '0'; обобщение.textContent = 'Размер ' + sz + ' е вече на нула — по-надолу няма. 💜'; fx().buzz(5); setTimeout(освежи, 1600); return; }
        // 🔴 25.08: числото в квадратчето се сменяше и при паднал запис — картата,
        //    която пази мама „да не купи пак 62“, показваше бройки, които ги няма.
        w[sz] = w[sz] - 1; if (!save('bl_wardrobe', w)) return;
        num.textContent = w[sz]; fx().buzz(5); освежи();
      });
      plus.addEventListener('click', () => {
        w = load('bl_wardrobe', {}); w[sz] = (w[sz] || 0) + 1;
        if (!save('bl_wardrobe', w)) return;   // 🔴 25.08: виж „−“ по-горе
        num.textContent = w[sz]; fx().buzz(6); освежи();
      });
      grid.appendChild(cell);
    });
    c.appendChild(grid);
    // 12.08: редът се закачаше САМО когато има рождена дата — а сега през него
    //    говори и „−“ на нула. Стои винаги; при непопълнена дата е просто празен.
    освежи(); c.appendChild(обобщение);
    return c;
  }
  // 📏 25.11 (одит G-14): „Размер на дрешки“ (rooms2) мести решетката и реда от тази карта в себе си —
  //    МЕСТИ, не клонира, затова слушателите ±, пресният прочит и записът на bl_wardrobe остават същите.
  //    ПЪТ НАЗАД: махни реда (rooms2 тогава не слива и Гардеробчето се рисува самостоятелно).
  window.BL_GARDEROB = wardrobeCard;

  // 👵 Картичка за бабата — авто-попълнена
  // 25.11 (одит G-15 · листовете за бабата → един): ЕДИНСТВЕНИЯТ превключвател. Чете се при отваряне на стаята,
  //    затова редът rooms3/rooms8/rooms19 в index.html няма значение. Включен → обединената картичка (листЗаБаба
  //    отдолу), а „QR за бабата“ (rooms19) и „Кой го гледа днес“ (rooms8) не се закачат — кодът им стои.
  //    ПЪТ НАЗАД: window.BL_LIST_BABA = false (или сложено false ПРЕДИ този файл) → трите карти, както преди.
  if (window.BL_LIST_BABA === undefined) window.BL_LIST_BABA = true;
  function grannyCard() {
    if (window.BL_LIST_BABA) {
      // ако новата картичка гръмне (крив запис, липсващ модул) — старата, а не празно място
      try { return листЗаБаба(); } catch (e) { try { console.warn('[G-15] листЗаБаба', e); } catch (_) {} }
    }
    const c = card('Картичка за бабата 👵 <span class="jr-sub">всичко важно, когато бебето остава при някого</span>');
    const ta = el('textarea', 'jr-paper'); ta.rows = 3; ta.placeholder = 'Особености: „заспива само със зайчето“, „обича да гледа през прозореца“…';
    ta.dataset.draft = 'bl_granny_notes'; ta.value = load('bl_granny_notes', '');
    const btn = el('button', 'jr-btn', '🖨️ Направи картичката'); btn.type = 'button';
    btn.addEventListener('click', () => {
      const baby = getBaby();
      const a = baby.birth && window.BL_AGE ? BL_AGE(baby.birth) : null;
      const sos = load('bl_sos', {});
      const feed = load('bl_feed', null);
      // 24.12 (v1050 · част Б): резервната картичка — алергиите по дете от BL_ALERGII (при две деца всяка до името си).
      //   ПЪТ НАЗАД: А2 = null.
      const А2 = window.BL_ALERGII || null;
      const tried = load('bl_tried', {});
      const alrg = А2 ? ((А2.заДокумент || А2.всички)().length > 1
        ? (А2.заДокумент || А2.всички)().map(з => з.име + ': ' + (з.алергии.length ? з.алергии.map(x => x.храна + (x.провери ? ' (провери за кое дете е)' : '')).join(', ') : А2.празно(з.състояние)))
        : А2.заДете(1).алергии.map(x => x.храна + (x.провери ? ' (провери за кое дете е)' : '')))
        : Object.keys(tried).filter(k => String(tried[k] || '').includes('⚠️')).concat(load('bl_allergy_manual', []));
      // 🟡 12.08: тук се вземаше ПЪРВАТА добавена песен и на листа за бабата
      //    излизаше „🎵 Любимата песничка: …“. Плейлистът няма „любима“ — това
      //    е просто най-старият запис. Приложението твърдеше нещо, което не
      //    знае, и бабата го чете като факт. Казваме какво наистина имаме.
      const song = (load('bl_playlist', [])[0] || {}).t;
      const вс2 = А2 ? (А2.заДокумент || А2.всички)() : [];   // v1050: резервната картичка при две деца — заглавие и хранене по дете
      BL_EXPR.printOverlay((window.BL_ALERGII && (BL_ALERGII.заДокумент || BL_ALERGII.всички)().length > 1 ? 'Нашите деца' : 'Нашето бебе') + ' — наръчник за близките',
        `<p class="pr-big">${вс2.length > 1 ? esc(вс2.map(з => з.име).join(' и ')) : (esc(baby.name) || 'Бебето') + (a ? ' · ' + a.text : '')}</p>
         <ul class="pr-list">
           ${вс2.length > 1 ? вс2.map(з => { const ф = load(window.BL_DK ? BL_DK('bl_feed', з.дете) : 'bl_feed', null); return ф && ф.t ? `<li>🍼 ${esc(з.име)} — последно хранене: ${new Date(ф.t).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' })}</li>` : ''; }).join('') : ''}
           ${вс2.length < 2 && feed ? `<li>🍼 Последно хранене: ${new Date(feed.t).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' })}</li>` : ''}
           ${/* 🔴 04.08 (обиколка, армия Инструменти): празният списък се превеждаше
                 като ПОЛОЖИТЕЛНО твърдение за безопасност. Алергиите се пълнят само
                 от стая „Захранване“ — дете с диагностицирана алергия, която мама не
                 е въвела, получаваше „💚 Няма известни алергии“ на листа за бабата.
                 Бабата чете зелената отметка като проверен факт и черпи. Празно
                 значи „нямам записано“, не „няма“. */''}
           ${А2 && (А2.заДокумент || А2.всички)().length > 1
             ? (А2.заДокумент || А2.всички)().map(з => з.алергии.length ? `<li>⚠️ ${esc(з.име)} — ВНИМАВАЙ С: <strong>${з.алергии.map(x => esc(x.храна + (x.провери ? ' (провери за кое дете е)' : ''))).join(', ')}</strong></li>` : `<li>❔ ${esc(з.име)} — ${esc(А2.празно(з.състояние))}</li>`).join('')
             : (alrg.length ? `<li>⚠️ ВНИМАВАЙ С: <strong>${alrg.map(esc).join(', ')}</strong></li>` : '<li>❔ За алергии <strong>питай мама</strong> — в приложението няма записани.</li>')}
           ${song ? `<li>🎵 Песничка от нашия списък: ${esc(song)}</li>` : ''}
           ${ta.value.trim() ? `<li>📝 ${esc(ta.value)}</li>` : ''}
           ${/* 🔴 05.08 (одит г06, №118): редът четеше `sos.doc` — ключ, който
                 никой не записва. Мама беше попълнила педиатъра в СОС-центъра,
                 а на листа за бабата пишеше само „Мама: ____". Точно човекът,
                 на когото се звъни, липсваше. Истинските ключове са pedPhone /
                 fastPhone (sos.js:15). Своя номер приложението не знае — затова
                 той честно остава за ръка, не се измисля. */''}
           <li>📞 Мама: ${(load('bl_sos', {}) || {}).mamaPhone ? '<strong>' + esc(load('bl_sos', {}).mamaPhone) + '</strong>' : '__________ <small>(попълни на ръка)</small>'}</li>
           ${sos.pedPhone ? `<li>🩺 Педиатър${sos.pedName ? ' ' + esc(sos.pedName) : ''}: <strong>${esc(sos.pedPhone)}</strong></li>` : ''}
           ${sos.fastPhone ? `<li>⭐ Бърз номер${sos.fastName ? ' — ' + esc(sos.fastName) : ''}: <strong>${esc(sos.fastPhone)}</strong></li>` : ''}
           <li>🚨 При спешност: 112</li>
         </ul>
         <p class="pr-note">Благодарим ти, че пазиш нашето съкровище! 💜</p>`);
    });
    c.appendChild(ta); c.appendChild(btn);
    return c;
  }

  // 👵 25.11 (одит G-15 · пет листа за бабата → една „Картичка за бабата“ от живите данни)
  //    Пет карти печатаха парчета от един и същ лист за човека, който остава с бебето: „Кой го гледа днес“
  //    (rooms8, bl_sitter), „QR за бабата“ (rooms19), старата картичка отгоре, „Алергия-паспорт“ и „Досието“.
  //    И си противоречаха: квадратът наричаше бързия номер „Мама“ (а в SOS той е „човекът, на когото звъниш
  //    първо“, sos.js), тук „последно хранене“ четеше само bl_feed (без таймера за кърмене, дневника и
  //    часовника), алергиите се лепяха с повторения. Сега — ЕДИН лист:
  //      · мама отмята какво да влезе (bl_list_baba — само предпочитание; връщане = отметни пак / махни ключа);
  //      · шестте полета на bl_sitter се пишат тук — същият ключ, същата форма, същата присъда при пълна памет;
  //      · алергии, хранене, сън, лекар, телефони се четат ПРЕСНО при всяко натискане (никакво копие);
  //      · квадратът е от същия кодер (window.BL_QR, rooms19) и носи само животоспасяващото.
  //    Алергия-паспортът и Досието остават по местата си — те са единственият писач на bl_allergy_manual и
  //    единственият източник на bl_lab; тук само се четат. Заглавието е СЪЩОТО (blkey, printbox, pl-instrumenti).
  //    Личният лекар (bl_sos.gp*) НЕ влиза: в SOS той е „твоят лекар“ — на мама, не на бебето.
  //    ПЪТ НАЗАД: window.BL_LIST_BABA = false. Нито един ключ не е изтрит или преместен.
  const ЛБ_ИЗБОР = [
    // [ключ, етикет, по подразбиране]
    ['alergii', '⚠️ Алергии', true], ['hranene', '🍼 Последно хранене', true], ['san', '😴 Сънят днес', true],
    ['ritam', '🕐 Ритъм', true], ['yade', '🥣 Какво яде', true], ['zaspiva', '🌙 Как заспива', true],
    ['uspokoyava', '🤗 Какво успокоява', true], ['zabrani', '🚫 Какво НЕ бива', true], ['belezhki', '📝 Особености', true],
    ['telefoni', '📞 Телефони', true], ['lekar', '🩺 Педиатър', true],
    ['pesen', '🎵 Песничка', false], ['otkritia', '🔬 Открития', false], ['qr', '🔳 QR на листа', true]
  ];
  // [поле в bl_sitter, отметка, етикет] — етикетите са думите на „Кой го гледа днес“ (rooms8)
  const ЛБ_ПОЛЕТА = [
    ['режим', 'ritam', 'Дневният ритъм (кога спи, кога яде)'],
    ['яде', 'yade', 'Какво и колко яде'],
    ['спи', 'zaspiva', 'Как заспива (ритуал)'],
    ['успокоява', 'uspokoyava', 'Какво го успокоява, когато плаче'],
    ['забрани', 'zabrani', 'Какво НЕ бива (храни, играчки, места)'],
    ['тел', 'telefoni', 'Телефони при нужда']
  ];
  const ЛБ_ПРАЗЕН = () => ({ режим: '', яде: '', спи: '', успокоява: '', забрани: '', тел: '' });
  const ЛБ_ПЪЛНА = '⚠️ Това НЕ се записа — паметта на телефона е пълна. Написаното ти стои в полето, не го трий: освободи място и пипни пак някоя буква.';

  function листЗаБаба() {
    const c = card('Картичка за бабата 👵 <span class="jr-sub">листът за баба · отметни какво да влезе · печат, QR, сподели</span>');
    c.appendChild(el('p', 'jr-privacy', 'Един лист за човека, който остава с бебето. Алергиите, храненето, сънят и телефоните се взимат сами от приложението — в момента на печата. Попълваш само това, което приложението не знае.'));
    const час = t => new Date(t).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' });
    const кога = t => (localDate(new Date(t)) === today() ? '' : new Date(t).toLocaleDateString('bg-BG', { day: 'numeric', month: 'numeric' }) + ' ') + час(t);
    const ситър = () => Object.assign(ЛБ_ПРАЗЕН(), load('bl_sitter', {}));
    const избор = () => {
      const з = load('bl_list_baba', {});
      const о = {};
      ЛБ_ИЗБОР.forEach(([к, , д]) => { о[к] = typeof з[к] === 'boolean' ? з[к] : д; });
      return о;
    };

    // ── всичко живо, прочетено СЕГА (не при рисуването на картата) ──
    const данни = () => {
      const baby = getBaby();
      let a = null; try { a = baby.birth && window.BL_AGE ? BL_AGE(baby.birth) : null; } catch (e) { a = null; }
      const sos = load('bl_sos', {});
      // 24.12 (v1050 · част Б): алергиите — от BL_ALERGII (store.js), по дете. При две деца alrgПо носи двете деца и
      //   всеки ред на листа/QR/екрана е „<име> — …“; дете без записи казва „още не е записано“ (не мълчи).
      //   Нищо не се реже заради място: QR, който не се събира, не се прави, а листът носи всичко (виж опресни()).
      //   ПЪТ НАЗАД: А = null → старата сметка по първото дете.
      const А = window.BL_ALERGII || null;
      let alrg, alrgПо = null, alrgСъст = 'незаписано';
      if (А) {
        const вс = (А.заДокумент || А.всички)();   // dokumenti3: нероденото второ без записи не влиза в листа/QR
        alrg = вс[0].алергии.map(x => x.храна + (x.провери ? ' (провери за кое дете е)' : '')); alrgСъст = вс[0].състояние;
        if (вс.length > 1) alrgПо = вс;
      } else {
        const tried = load('bl_tried', {});
        const реакции = Object.keys(tried).filter(k => String(tried[k] || '').includes('⚠️'));
        // реакциите + ръчните от Алергия-паспорт, БЕЗ повторения (старата картичка ги лепеше двойно)
        const видени = new Set();
        alrg = реакции.concat(load('bl_allergy_manual', [])).map(x => String(x == null ? '' : x).trim()).filter(x => {
          const к = x.toLowerCase(); if (!к || видени.has(к)) return false; видени.add(к); return true;
        });
      }
      // 24.12 (v1050 · находка dokumenti4): храненето и сънят — ПО ДЕТЕ (ключовете на второто са с @2, BL_DK); при две
      //   деца листът ги казва с името на всяко. ПЪТ НАЗАД: К = k => k и махни хсПо.
      const хранСън = дд => {
        const К = k => (window.BL_DK ? BL_DK(k, дд) : k);
        // последно хранене = най-новото от всички следи (рецептата на chasovnik.js вънХранене + bl_chas.hrana)
        const ts = [];
        const f = load(К('bl_feed'), null); if (f && f.t) ts.push(+f.t);
        load(К('bl_nursing'), []).forEach(x => { if (x && x.ts) ts.push(+x.ts); });
        load(К('bl_feedlog'), []).forEach(x => { if (x) ts.push(+x); });
        const хр = (load(К('bl_chas'), {}) || {}).hrana;
        if (хр && typeof хр === 'object') { if (хр.t) ts.push(+хр.t); if (Array.isArray(хр.hist)) хр.hist.forEach(x => { if (x) ts.push(+x); }); }
        const сега = Date.now();
        const добри = ts.filter(x => isFinite(x) && x > 0 && x <= сега + 60000);
        const хранене = добри.length ? Math.max.apply(null, добри) : 0;
        // сънят — само днешният запис (bl_sleep {d, segs:[{s,e}], open}, rooms2)
        let сън = '';
        const сн = load(К('bl_sleep'), null);
        if (сн && typeof сн === 'object' && сн.d === today()) {
          if (сн.open && isFinite(+сн.open)) сън = 'спи от ' + час(+сн.open);
          else {
            const краища = (Array.isArray(сн.segs) ? сн.segs : []).map(x => x && +x.e).filter(x => isFinite(x) && x > 0);
            if (краища.length) сън = 'последно се събуди в ' + час(Math.max.apply(null, краища));
          }
        }
        return { хранене, сън };
      };
      const хс1 = хранСън(1), хранене = хс1.хранене, сън = хс1.сън;
      const хсПо = alrgПо ? alrgПо.map(з => Object.assign({ име: з.име }, хранСън(з.дете))) : null;
      const лаб = load('bl_lab', {});
      const открития = (Array.isArray(лаб.done) ? лаб.done : []).filter(x => x && typeof x === 'object' && x.t);
      const song = (load('bl_playlist', [])[0] || {}).t;
      return { baby, a, sos, alrg, alrgПо, alrgСъст, хранене, сън, хсПо, ситър: ситър(), открития, song };
    };
    // v1050: имената и списъците на едно дете — един източник за QR, листа, споделянето и екрана
    const алИмена = з => з.алергии.map(x => x.храна + (x.провери ? ' (провери за кое дете е)' : ''));
    const алПразно = з => (window.BL_ALERGII ? BL_ALERGII.празно(з.състояние) : 'алергии: още не е записано');

    // v1050 (dokumenti1): къси редове за две деца — „Алекс: БЕЗ Яйце,Мляко“ / „Мия: питай мама“ / „без известни алергии“;
    //   несигурните стари (провери) — един общ ред „Алекс и Мия: провери Яйце“, ако са еднакви при двете (пести байтове),
    //   иначе „; провери: …“ на реда на детето. Нищо не се реже: не се ли събере — квадрат няма, листът носи всичко.
    const qrДве = вс => {
      const нс = з => з.алергии.filter(x => x.провери).map(x => x.храна);
      const общи = вс.length > 1 && нс(вс[0]).length && вс.every(з => нс(з).join('|') === нс(вс[0]).join('|'));
      let р = вс.map(з => {
        const св = з.алергии.filter(x => !x.провери).map(x => x.храна), пр = общи ? [] : нс(з);
        if (!св.length && !пр.length) return общи ? null : з.име + ': ' + (з.състояние === 'без-известни' ? 'без известни алергии' : 'питай мама');   // при общ ред „провери“ — детето е в него
        return з.име + ': ' + [св.length ? 'БЕЗ ' + св.join(',') : '', пр.length ? 'БЕЗ ' + пр.map(х => х + ' (чие?)').join(',') : ''].filter(Boolean).join('; ');
      }).filter(Boolean);
      if (общи) р.push(вс.map(з => з.име).join(' и ') + ': БЕЗ ' + нс(вс[0]).join(',') + ' (чие?)');
      return р;
    };
    // квадратът: само животоспасяващото (таванът е ~133 байта, кирилицата е по 2) — независимо от отметките
    const qrРедове = д => {
      const р = [];
      if (д.alrgПо) р.push(...qrДве(д.alrgПо));
      else {
        if (д.baby.name) р.push(String(д.baby.name));
        if (д.alrg.length) р.push('ВНИМАВАЙ С: ' + д.alrg.join(','));
      }
      // бързият номер е „човекът, на когото звъниш първо“ (sos.js) — не непременно мама
      if (д.sos.fastPhone) р.push((д.sos.fastName || 'Бърз номер') + ': ' + д.sos.fastPhone);
      else if (д.sos.closePhone) р.push((д.sos.closeName || 'Близък') + ': ' + д.sos.closePhone);
      else if (String(д.sos.mamaPhone || '').trim()) р.push('Мама: ' + String(д.sos.mamaPhone).trim());   // от „Спешна картичка“
      if (д.sos.pedPhone) р.push('Педиатър: ' + д.sos.pedPhone);
      р.push('Спешно: 112');
      return р;
    };

    // редовете на листа — {h: за печат, t: за „Сподели“ (null = само на хартия)}
    const редове = (д, из, бел) => {
      const р = [];
      const ред = (h, t) => р.push({ h, t });
      if (из.alergii) {
        // празно значи „нямам записано“, не „няма“ (04.08, старата картичка) — никога зелена отметка
        if (д.alrgПо) д.alrgПо.forEach(з => {   // v1050: всяка алергия до името на своето дете
          if (з.алергии.length) ред(`⚠️ ${esc(з.име)} — ВНИМАВАЙ С: <strong>${алИмена(з).map(esc).join(', ')}</strong>`, '⚠️ ' + з.име + ' — ВНИМАВАЙ С: ' + алИмена(з).join(', '));
          else if (з.състояние === 'без-известни') ред(`${esc(з.име)} — без известни алергии <small>(така е отбелязала мама)</small>`, з.име + ' — без известни алергии (така е отбелязала мама)');
          else ред(`❔ ${esc(з.име)} — за алергии <strong>питай мама</strong>: в приложението още не е записано.`, '❔ ' + з.име + ' — за алергии питай мама: в приложението още не е записано.');
        });
        else if (д.alrg.length) ред(`⚠️ ВНИМАВАЙ С: <strong>${д.alrg.map(esc).join(', ')}</strong>`, '⚠️ ВНИМАВАЙ С: ' + д.alrg.join(', '));
        else if (д.alrgСъст === 'без-известни') ред('Без известни алергии <small>(така е отбелязала мама)</small>', 'Без известни алергии (така е отбелязала мама)');
        else ред('❔ За алергии <strong>питай мама</strong> — в приложението няма записани.', '❔ За алергии питай мама — в приложението няма записани.');
      }
      if (д.хсПо) д.хсПо.forEach(x => {   // v1050 (dokumenti4): при две деца — по дете, с името
        if (из.hranene && x.хранене) ред(`🍼 ${esc(x.име)} — последно хранене: <strong>${esc(кога(x.хранене))}</strong>`, '🍼 ' + x.име + ' — последно хранене: ' + кога(x.хранене));
        if (из.san && x.сън) ред(`😴 ${esc(x.име)} — сънят днес: ${esc(x.сън)}`, '😴 ' + x.име + ' — сънят днес: ' + x.сън);
      });
      else {
        if (из.hranene && д.хранене) ред(`🍼 Последно хранене: <strong>${esc(кога(д.хранене))}</strong>`, '🍼 Последно хранене: ' + кога(д.хранене));
        if (из.san && д.сън) ред(`😴 Сънят днес: ${esc(д.сън)}`, '😴 Сънят днес: ' + д.сън);
      }
      // „Попълни веднъж“: празното поле се печата „(не съм попълнила)“ — празно ≠ „няма забрани“ (rooms8, 11.08).
      //   Ако мама не е пипнала нито едно — блокът не излиза изобщо (старата картичка го нямаше).
      const пълни = ЛБ_ПОЛЕТА.some(([п]) => п !== 'тел' && String(д.ситър[п] || '').trim());
      if (пълни) ЛБ_ПОЛЕТА.forEach(([п, к, л]) => {
        if (п === 'тел' || !из[к]) return;
        const v = String(д.ситър[п] || '').trim() || '(не съм попълнила)';
        ред(`<strong>${esc(л)}:</strong> ${esc(v).replace(/\n/g, '<br>')}`, л + ': ' + v);
      });
      if (из.belezhki && бел) ред(`📝 ${esc(бел).replace(/\n/g, '<br>')}`, '📝 ' + бел);
      if (из.pesen && д.song) ред(`🎵 Песничка от нашия списък: ${esc(д.song)}`, '🎵 Песничка от нашия списък: ' + д.song);
      if (из.telefoni) {
        const тел = String(д.ситър.тел || '').trim();
        if (тел) ред(`📞 ${esc(тел).replace(/\n/g, '<br>')}`, '📞 ' + тел);
        // своя номер приложението не знае — честно остава за ръка (05.08, старата картичка)
        { const мт = String((load('bl_sos', {}) || {}).mamaPhone || '').trim(); if (мт) ред('📞 Мама: <strong>' + esc(мт) + '</strong>', '📞 Мама: ' + мт); else ред('📞 Мама: __________ <small>(попълни на ръка)</small>', null); }   // 24.12: телефонът от „Спешна картичка“ (bl_sos.mamaPhone)
        if (д.sos.fastPhone) ред(`⭐ ${esc(д.sos.fastName || 'Бърз номер')}: <strong>${esc(д.sos.fastPhone)}</strong>`, '⭐ ' + (д.sos.fastName || 'Бърз номер') + ': ' + д.sos.fastPhone);
        if (д.sos.closePhone) ред(`💜 ${esc(д.sos.closeName || 'Близък човек')}: <strong>${esc(д.sos.closePhone)}</strong>`, '💜 ' + (д.sos.closeName || 'Близък човек') + ': ' + д.sos.closePhone);
      }
      // без квадрат листът носи точно каквото би носил той: ЕДИН телефон, не всички (мама може да е махнала „Телефони“ нарочно)
      if (из.едноТел) { const т = д.sos.fastPhone ? [д.sos.fastName || 'Бърз номер', д.sos.fastPhone] : д.sos.closePhone ? [д.sos.closeName || 'Близък човек', д.sos.closePhone] : д.sos.mamaPhone ? ['Мама', д.sos.mamaPhone] : null; if (т) ред('📞 ' + esc(т[0]) + ': <strong>' + esc(т[1]) + '</strong>', '📞 ' + т[0] + ': ' + т[1]); }
      if (из.lekar && д.sos.pedPhone) ред(`🩺 Педиатър${д.sos.pedName ? ' ' + esc(д.sos.pedName) : ''}: <strong>${esc(д.sos.pedPhone)}</strong>`, '🩺 Педиатър' + (д.sos.pedName ? ' ' + д.sos.pedName : '') + ': ' + д.sos.pedPhone);
      ред('🚨 При спешност: <strong>112</strong>', '🚨 При спешност: 112');
      return р;
    };

    // 📝 особеностите — същото поле, същият ключ, същият общ запис (data-draft → daily.js)
    const ta = el('textarea', 'jr-paper'); ta.rows = 3; ta.placeholder = 'Особености: „заспива само със зайчето“, „обича да гледа през прозореца“…';
    ta.dataset.draft = 'bl_granny_notes'; ta.value = load('bl_granny_notes', '');
    c.appendChild(ta);

    // ✏️ „Попълни веднъж“ — шестте полета на bl_sitter (бяха „Кой го гледа днес“ в „Моето бебе“)
    const дет = el('details', 'cm-row lb-sitter');
    const сум = el('summary', '');
    дет.appendChild(сум);
    const надпис = () => {
      const п = ситър();
      сум.textContent = '✏️ Попълни веднъж — ритъм, храна, заспиване, телефони (' + ЛБ_ПОЛЕТА.filter(([к]) => String(п[к] || '').trim()).length + ' от 6)';
    };
    надпис();
    const п0 = ситър();
    let окСитър = true;      // присъдата на последния запис — чете се от знака отдолу
    ЛБ_ПОЛЕТА.forEach(([к, , л]) => {
      const id = 'lbaba-sitter-' + к;
      const лбл = el('label', 'bb-lbl'); лбл.textContent = л; лбл.setAttribute('for', id);
      const t = el('textarea', 'jr-paper'); t.rows = 2; t.id = id; t.value = String(п0[к] || '');
      t.addEventListener('input', () => {
        // пресен прочит преди запис — ако „Кой го гледа днес“ е върната, пише същия ключ
        const п = ситър(); п[к] = t.value; окСитър = save('bl_sitter', п);
      });
      дет.appendChild(лбл); дет.appendChild(t);
    });
    const прието = el('p', 'jr-privacy', ''); прието.hidden = true; прието.setAttribute('aria-live', 'polite');
    дет.appendChild(прието);
    c.appendChild(дет);

    // ☑️ какво да влезе
    c.appendChild(el('p', 'bb-lbl', 'Какво да влезе в листа'));
    const отм = el('div', 'jr-quick lb-izbor');
    const белИзбор = el('p', 'sp-warn', ''); белИзбор.hidden = true;
    const из0 = избор();
    ЛБ_ИЗБОР.forEach(([к, л]) => {
      const lab = el('label', 'jr-chip');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!из0[к]; cb.dataset.lb = к;
      lab.appendChild(cb); lab.appendChild(document.createTextNode(' ' + л));
      cb.addEventListener('change', () => {
        const з = избор(); з[к] = cb.checked;
        if (!save('bl_list_baba', з)) {
          cb.checked = !cb.checked;      // отметката не лъже: каквото е в паметта, това излиза на листа
          белИзбор.textContent = '⚠️ Изборът НЕ се записа — паметта на телефона е пълна. Листът ще излезе както преди.';
          белИзбор.hidden = false; return;
        }
        белИзбор.hidden = true;
      });
      отм.appendChild(lab);
    });
    c.appendChild(отм); c.appendChild(белИзбор);

    // ⚠️ алергиите — само четене; пишат се там, където се отбелязват реакциите
    const алрг = el('p', 'jr-privacy', '');
    const къмЗахр = el('button', 'jr-chip', '➕ Добави алерген → Захранване'); къмЗахр.type = 'button'; къмЗахр.style.minHeight = '44px';
    къмЗахр.addEventListener('click', () => {
      if (window.MamaHelper && MamaHelper.open) { MamaHelper.open('Захранване'); return; }
      алрг.textContent = 'Алергените се пишат в стая „Захранване“ → „Алергия-паспорт 🛡️“.';
    });
    c.appendChild(алрг); c.appendChild(къмЗахр);

    // 🔳 QR за бабата (бившата отделна карта, rooms19) — същият кодер, пресни данни
    c.appendChild(el('p', 'bb-lbl', '🔳 QR за бабата — баба не сваля приложения, но снима с телефона'));
    const кутия = el('div', 'qr-box');
    const изход = el('p', 'qr-out', '');
    const няма = el('p', 'sp-warn', '⚠️ Още нямаш записани номера. Сложи поне един — иначе квадратът носи само 112.');
    const къмSOS = el('button', 'jr-chip', '🆘 Отвори SOS-центъра'); къмSOS.type = 'button'; къмSOS.style.minHeight = '44px';
    const опресни = () => {
      const д = данни();
      алрг.innerHTML = д.alrgПо
        ? д.alrgПо.map(з => esc(з.име) + ': ' + (з.алергии.length ? '⚠️ <strong>' + алИмена(з).map(esc).join(', ') + '</strong>' : esc(алПразно(з)))).join('<br>') + ' <small>(от „Захранване“)</small>'
        : д.alrg.length
        ? '⚠️ Внимавай с: <strong>' + д.alrg.map(esc).join(', ') + '</strong> <small>(от „Захранване“)</small>'
        : (д.alrgСъст === 'без-известни' ? 'Без известни алергии — така отбеляза ти.' : '❔ Няма записани алергени. На листа ще пише „питай мама“ — не „няма алергии“.');
      const празно = !д.sos.fastPhone && !д.sos.closePhone && !д.sos.pedPhone && !д.sos.mamaPhone;
      няма.hidden = !празно; къмSOS.hidden = !празно;
      const текст = qrРедове(д).join('\n');
      if (!window.BL_QR || !BL_QR.svg) { кутия.innerHTML = ''; изход.textContent = 'Квадратът не се зареди в момента — листът се печата и без него. Затвори и отвори стаята.'; return; }
      const s = BL_QR.svg(текст, 190);
      if (!s) {
        кутия.innerHTML = '';
        // v1050: при две деца причината почти винаги са алергиите — не съветваме да се скъсява името
        изход.innerHTML = д.alrgПо
          ? '⚠️ За две деца най-важното не се събира в един квадрат — затова квадрат няма. Всичко е на листа: отпечатай го или го сподели.'
          : '⚠️ Текстът не се побира в един квадрат (' + new TextEncoder().encode(текст).length + ' от макс ' + BL_QR.MAX + ' байта). Нищо не е изпуснато — листът носи всичко. Ако искаш и квадрат, скъси името или някой от номерата.';
        return;
      }
      кутия.innerHTML = s;
      изход.innerHTML = 'Съдържа: <em>' + esc(текст.replace(/\n/g, ' · ')) + '</em>';
    };
    къмSOS.addEventListener('click', () => {
      if (window.BL_SOS_CENTER) BL_SOS_CENTER.open();
      else if (window.MamaHelper && MamaHelper.open) { MamaHelper.open('Здраве и SOS'); return; }
      // същият пазач като rooms19 (12.08): 4 сек за отваряне, до 10 мин за затваряне, един часовник наведнъж
      clearInterval(къмSOS._пази);
      let видян = false, тик = 0;
      къмSOS._пази = setInterval(() => {
        const ов = document.getElementById('sosOverlay');
        const отворен = !!ов && !ов.hidden;
        if (отворен) видян = true;
        тик++;
        const край = !document.body.contains(кутия) || (!видян && тик >= 10) || (видян && !отворен) || тик >= 1500;
        if (!край) return;
        clearInterval(къмSOS._пази); къмSOS._пази = null;
        if (document.body.contains(кутия)) опресни();
      }, 400);
    });
    c.appendChild(кутия); c.appendChild(изход); c.appendChild(няма); c.appendChild(къмSOS);

    // знакът под „Попълни веднъж“ — с полусекунда закъснение, за да не мига на всяка буква (rooms8, 12.08)
    let _пт = 0;
    дет.addEventListener('input', e => {
      if (!e.target || e.target.tagName !== 'TEXTAREA') return;
      clearTimeout(_пт);
      _пт = setTimeout(() => {
        прието.textContent = окСитър === false ? ЛБ_ПЪЛНА : '✔ Записано. Листът те чака тук.';
        прието.hidden = false; надпис(); опресни();
      }, 600);
    });
    // реакция, отбелязана в „Захранване“, влиза веднага (същото събитие като Алергия-паспорт)
    const наРеакция = () => { if (!c.isConnected) { document.removeEventListener('bl:tried-changed', наРеакция); return; } опресни(); };
    document.addEventListener('bl:tried-changed', наРеакция);
    опресни();

    // 🖨️ / 📤
    const бел = el('p', 'jr-privacy', ''); бел.hidden = true; бел.setAttribute('aria-live', 'polite');
    const покажи = т => { бел.textContent = т; бел.hidden = false; };
    const ръчно = el('textarea', 'jr-paper'); ръчно.rows = 6; ръчно.readOnly = true; ръчно.hidden = true;
    const откритияHtml = д => '<h3>🔬 Открития — проверено у дома</h3><ul class="pr-list">' +
      д.открития.map(x => '<li><strong>' + esc(x.t) + '</strong>' + (x.q ? '<br><small>' + esc(x.q) + '</small>' : '') + '</li>').join('') + '</ul>';
    const пр = el('button', 'jr-btn', '🖨️ Направи листа'); пр.type = 'button';
    пр.addEventListener('click', () => {
      опресни();
      if (!window.BL_EXPR || !BL_EXPR.printOverlay) { покажи('⚠️ Печатницата не се зареди. Затвори и отвори стаята — листът те чака, нищо не се губи.'); return; }
      const д = данни(); const из = избор();
      const сQR = из.qr && window.BL_QR && BL_QR.svg;
      const s = сQR ? BL_QR.svg(qrРедове(д).join('\n'), 260) : null;
      // v1050 (dokumenti2): квадратът носеше алергиите, телефоните и лекаря — няма ли го, те влизат в листа дори с махната
      //   отметка (из е нов обект, паметта не се пипа). Така „Нищо не е изпуснато: всичко е в списъка“ е вярно.
      if (из.qr && !s) { из.alergii = true; из.едноТел = !из.telefoni; из.lekar = true; }   // и когато кодерът не се е заредил
      const р = редове(д, из, ta.value.trim());
      // няма квадрат — няма и изречение за квадрат (rooms19, 11.08)
      const бележкаQR = s
        ? '<p class="pr-note">Квадратът се снима с камерата на телефона — работи и без интернет. В него е само най-важното: име, алергии, един телефон, педиатър, 112.</p>'
        : (сQR ? '<p class="pr-note">Квадрат няма — най-важното е твърде дълго за един. Нищо не е изпуснато: всичко е в списъка отгоре.</p>' : '');
      BL_EXPR.printOverlay((window.BL_ALERGII && (BL_ALERGII.заДокумент || BL_ALERGII.всички)().length > 1 ? 'Нашите деца' : 'Нашето бебе') + ' — наръчник за близките',
        (s ? `<div class="pr-qr">${s}</div>` : '') +
        `<p class="pr-big">${д.alrgПо ? esc(д.alrgПо.map(з => з.име).join(' и ')) : (esc(д.baby.name) || 'Бебето') + (д.a && д.a.text ? ' · ' + esc(д.a.text) : '')}</p>
         <ul class="pr-list">${р.map(x => '<li>' + x.h + '</li>').join('')}</ul>` +
        (из.otkritia && д.открития.length ? откритияHtml(д) : '') +
        бележкаQR +
        '<p class="pr-note">Благодарим ти, че пазиш нашето съкровище! 💜</p>');
    });
    const сп = el('button', 'jr-btn', '📤 Сподели'); сп.type = 'button';
    сп.addEventListener('click', async () => {
      const д = данни(); const из = избор();
      // v1050 (dokumenti2): в съобщението квадрат няма никога → каквото би носил квадратът, влиза в текста
      if (из.qr) из.alergii = true;   // алергиите винаги; телефоните и педиатърът — по избора на мама
      const р = редове(д, из, ta.value.trim()).filter(x => x.t);
      const откр = из.otkritia && д.открития.length ? '\n\n🔬 Открития:\n' + д.открития.map(x => '• ' + x.t).join('\n') : '';
      const text = '👵 ' + (д.alrgПо ? д.alrgПо.map(з => з.име).join(' и ') : (д.baby.name || 'Бебето') + (д.a && д.a.text ? ' · ' + д.a.text : '')) + '\n' +
        р.map(x => x.t).join('\n') + откр + '\n\n(с обич, през Бейби Ленд 🎈)';
      // моделът на „Сподели списъка“ (extras2.js): споделяне → клипборд → текст за ръчно копиране
      if (navigator.share) { try { await navigator.share({ text }); покажи('✔ Пратих го нататък.'); return; } catch (e) { if (e && e.name === 'AbortError') { покажи('Добре — листът си стои тук. 💜'); return; } } }
      try { await navigator.clipboard.writeText(text); покажи('✔ Копирах листа — постави го в съобщение до човека, който ще гледа бебето.'); return; } catch (e) {}
      ръчно.value = text; ръчно.hidden = false;
      покажи('Телефонът не дава „Сподели“ и копиране оттук — задръж пръст върху текста отдолу и избери „Копирай“.');
    });
    const ботуни = el('div', 'jr-quick'); ботуни.appendChild(пр); ботуни.appendChild(сп);
    c.appendChild(ботуни); c.appendChild(бел); c.appendChild(ръчно);
    c.appendChild(el('p', 'jr-privacy', '🔒 Нищо не се качва никъде — листът и квадратът се правят в телефона ти.'));
    return c;
  }

  // ═══════════════ регистрация по стаите ═══════════════

  // 25.11 (одит G-08 · три аптечки → една): ЕДИНСТВЕНИЯТ превключвател. Чете се при отваряне на
  //    стаята (не при зареждане), така че редът rooms3/rooms4/rooms8 в index.html няма значение.
  //    rooms4 (бърз старт) и rooms8 (аптечката по възраст) не се закачат, докато е включен.
  //    ПЪТ НАЗАД: window.BL_APTECHKA_EDNA = false (или сложено false ПРЕДИ този файл) → три карти, както преди.
  if (window.BL_APTECHKA_EDNA === undefined) window.BL_APTECHKA_EDNA = true;

  const PACKS = {
    // 🎙️ 25.11 (одит G-13): „Гласови бележки“ става ЕДИН запис с цел (бележка · песен · писмо · миг),
    //    expr.js voiceHubCard — пише в старите ключове, показва и старите bl_voice записи.
    //    Заглавието до подзаглавието е същото („Гласови бележки 🎙️ “) → blkey/забождания/секция jt не мърдат.
    //    ПЪТ НАЗАД: window.BL_GLAS_EDIN = false → старата карта на bl_voice (30 сек), ред по ред както беше.
    'Дневник на мама': r => { r.appendChild(constellationCard()); r.appendChild(dayPhotoCard()); r.appendChild(wordCloudCard()); if (window.BL_EXPR) r.appendChild((window.BL_GLAS_EDIN && BL_EXPR.voiceHubCard) ? BL_EXPR.voiceHubCard('Гласови бележки 🎙️ ') : BL_EXPR.voiceCard('Гласови бележки 🎙️ <span class="jr-sub">кажи го — за 3 през нощта, когато писането е много</span>', 'bl_voice', { maxSec: 30 })); const пс = lettersCard(); if (пс) r.appendChild(пс); },
    'Бременност': r => { [symptomCard(), pregWeightCard(), bumpCard(), letterToBabyCard(), namesCard(), playlistCard(), birthPlanCard()].forEach(c => c && r.appendChild(c)); },
    'Моето бебе': r => { r.appendChild(nursingCard()); r.appendChild(weekPicCard()); r.appendChild(recordsCard()); if (window.BL_EXPR) r.appendChild(BL_EXPR.voiceCard('Звукови мигове 🎙️ <span class="jr-sub">гукане, смях, първа дума — съкровища</span>', 'bl_baby_sounds', { labels: ['гукане', 'смях', 'дума', 'друго'], maxSec: 20 })); },
    'Захранване': r => { r.appendChild(rainbowCard()); r.appendChild(menuCard()); r.appendChild(recipesCard()); r.appendChild(allergyPassCard()); if (window.BL_EXPR) r.appendChild(BL_EXPR.photoListCard('Първата реакция 😋 <span class="jr-sub">гримасите при нова храна — злато</span>', 'bl_food_faces', { notePrompt: 'Коя храна беше?', empty: 'Първата гримаса при броколи си заслужава кадър. 😄' })); },
    'Здраве и SOS': r => { r.appendChild(tempCard()); r.appendChild(medsCard()); r.appendChild(visitNoteCard(r)); if (window.BL_EXPR) { const обрив = BL_EXPR.photoListCard('Фото на обрив 📷 <span class="jr-sub">снимай — показваш на лекаря как е изглеждало</span>', 'bl_rash', { notePrompt: 'Къде е обривът?', empty: 'Дано никога не потрябва. Но ако — снимай веднага.' });
      // 🥛 32 · 5.Н16: тестът с чашата ПРЕДИ снимката (NHS: обрив, който не избледнява, с температура е знак за
      //    менингококова инфекция — часовете имат значение). ПЪТ НАЗАД: махни трите реда до r.appendChild(обрив).
      const чаша = document.createElement('div'); чаша.className = 'v32d-chasha';
      чаша.innerHTML = '<p><strong>Първо — тестът с чашата:</strong> притисни прозрачна чаша върху обрива. <strong>Не избледнява → 112 веднага</strong>, особено при температура.</p><a class="v32d-chasha-112" href="tel:112">📞 112</a>';
      const заглОбрив = обрив.querySelector('.jr-title'); if (заглОбрив) заглОбрив.insertAdjacentElement('afterend', чаша); else обрив.prepend(чаша);
      r.appendChild(обрив); } r.appendChild(pharmacyCard()); },
    // 05.08 (одит г06, №181): тук имаше втора галерия за рисунки — „Първите
    // драскулки 🎨“ на ключ bl_art, с ДУМА ПО ДУМА същото подзаглавие като
    // „Рисунките по месеци 🎨“ (rooms15.js:185) и с друга памет. Двете падаха
    // едно до друго в кътче „🎨 Творби и спомени“: мама слагаше драскулка в
    // едната, а другата продължаваше да пише „първата драскулка идва скоро“.
    // Остава по-новата (rooms15) — тя пита и за месеца. Старите снимки се
    // преливат веднъж по-долу; bl_art НЕ се трие (това е пътят назад).
    'Развитие и игри': r => { r.appendChild(skillTreeCard()); r.appendChild(booksCard()); },
    // 📏 25.11 (одит G-14): Гардеробчето не се рисува, САМО ако rooms2 наистина го е сляла в „Размер на дрешки“
    //    в това рисуване (BL_RAZMERI_SLYATO.garderob) — смесен кеш пак го показва. ПЪТ НАЗАД: window.BL_RAZMERI_EDNA = false.
    'Инструменти': r => { const сл = window.BL_RAZMERI_SLYATO; r.appendChild(convCard()); if (!(window.BL_RAZMERI_EDNA && сл && сл.garderob)) r.appendChild(wardrobeCard()); r.appendChild(goalCard()); r.appendChild(grannyCard()); }
  };
  Object.keys(PACKS).forEach(room => {
    const base = window.ROOM_FEATURES && window.ROOM_FEATURES[room];
    if (base) window.ROOM_FEATURES[room] = root => { base(root); PACKS[room](root); };
    else { window.ROOM_FEATURES = window.ROOM_FEATURES || {}; window.ROOM_FEATURES[room] = root => PACKS[room](root); }
  });

  // 05.08 (одит г06, №181): еднократно преливане на старата галерия „Първите
  // драскулки" (bl_art) в останалата „Рисунките по месеци" (bl_art_months).
  // Двете носят една и съща форма {img, note, ts} (expr.js:70), затова сливането
  // е просто долепяне. Оригиналът остава непокътнат — ако нещо се обърка, махаш
  // само флага bl_art_merged и вдигаш пак старата карта.
  (function прелейДраскулките() {
    try {
      if (localStorage.getItem('bl_art_merged')) return;
      const стари = load('bl_art', []);
      if (стари.length) {
        const нови = load('bl_art_months', []);
        const имали = new Set(нови.map(x => x && x.ts));
        const добавка = стари.filter(x => x && !имали.has(x.ts));
        // 🤫 25.08: този блок върви при ЗАРЕЖДАНЕ на приложението, не при
        //    натискане на мама. Ако мине през save(), при пълна памет тя щеше да
        //    получава модал „Не можах да го запазя“ още на отваряне — за нещо,
        //    което не е поискала. Пише се тихо; пробва се пак утре.
        if (добавка.length) {
          let ок = true;
          try { localStorage.setItem('bl_art_months', JSON.stringify(нови.concat(добавка))); } catch (e) { ок = false; }
          if (!ок) return;
        }
      }
      localStorage.setItem('bl_art_merged', '1');
    } catch (e) {}
  })();

  window.BL_ROOMS3 = { constellationCard };
})();
