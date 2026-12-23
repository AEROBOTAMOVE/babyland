// ═══════════════════════════════════════════════════════════
// DEV — РЕДЪТ И ПРЕМИУМЪТ В „РАЗВИТИЕ И ИГРИ“ 🧸✨
// 5 смислени кътчета + избор навсякъде: играта се избира по
// време и настроение, любимите се пазят, уменията се гледат
// по месец назад и напред, приказката има дължина и се запазва.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const ROOM = 'Развитие и игри';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const fx = () => window.BL_FX || { confetti() {}, cheer() {}, buzz() {} };
  const getBaby = () => load('bl_baby', { name: '', birth: '' });

  // ═══════════ 🗂️ 32 · 3.Подредба 6 (23.12): стаята по възрастта ═══════════
  //   Стаята е за 0–6 г. Карта, чийто етап е минал, слиза в последното кътче „🗂️ Отминали етапи“ и идва сгъната
  //   (само заглавието; докосването я отваря чрез ▾ на polish.js). Горната граница е тази на съдържанието на картата:
  //   „Три неща за бебето“ до 18 м. (3.П6, games2.js) · „Кога „обикновено““ — ДИАПАЗОНИ до 24 м. (rooms17.js): от 24 м. слиза (до = 23, сравнение м > до; UX2г S2)
  //   „Първите книжки“ вече няма: „Книжките 📚“ (rooms10.js, 3.Подредба 3) стига до 6 г.
  //   Без рождена дата нищо не слиза. Закачената 📌 карта остава горе разгъната. Нов ключ няма.
  //   Без ^ в шаблоните: плюшът може да сложи иконка пред заглавието.
  //   ПЪТ НАЗАД: махни ['dx', …] от SECTIONS, минала() от match, отминали(root) от свързването и BL_ОТМИНАЛИ.
  const ДО_МЕСЕЦ = [
    [/Три неща за бебето/, 18],
    // 32 · UX2г S2/vid-06 (bl-ekrani, 23.12): последната лента („Свързва 2 думи“, rooms17.js ДИАПАЗОНИ) свършва на 24 м. —
    //   от 24 м. всички ленти са минали и картата слиза сгъната в „Отминали етапи“. Сравнението е „м > до“, затова 24 − 1:
    //   на 24 м. слиза, на 20 м. стои на мястото си. ПЪТ НАЗАД: върни „24 + 6“.
    [/Кога „обикновено“/, 24 - 1]
  ];
  const месециСега = () => { const b = getBaby(); const a = b && b.birth && window.BL_AGE ? BL_AGE(b.birth) : null; return a && a.devMonths != null && isFinite(a.devMonths) ? Math.floor(a.devMonths) : null; };
  const минала = (заглавие, м) => м != null && ДО_МЕСЕЦ.some(([re, до]) => re.test(String(заглавие || '')) && м > до);
  window.BL_ОТМИНАЛИ = true;   // games2.js: „Три неща“ се рисува и над 18 м. — тук слиза сгъната

  // ── петте кътчета ──
  const SECTIONS = [
    ['dg', '📈 Расте и учи'],
    ['dp', '🎲 Играем заедно'],
    ['df', '🌟 Първите пъти'],
    ['dt', '🎨 Творби и спомени'],
    ['dm', '🧿 Кътче за мама'],
    ['dx', '🗂️ Отминали етапи']   // 32 · 3.Подредба 6 — винаги последно; празното кътче polish не рисува
  ];
  // „Играем заедно" (dp, default) беше кофа — сигнали/диапазони/рисунки падаха
  // там. Пращаме ги по места (одит-флот П23): развитие/сигнали → dg; рисунки →
  // dt; екранно време → dm (родителски инструмент, не игра).
  const RULES = [
    [/какво умее|дърво|кога да се допитам|кога обикновено|диапазон|двуезич|сигнал|първите 50 думи|сам мога/i, 'dg'],
    [/какво да правим|играта|приказка|приспивн|книжки/i, 'dp'],
    [/първите пъти|витрина|гордост/i, 'df'],
    [/драскулк|рисунк|мигове|сподели|споменче|какво каза днес/i, 'dt'],
    // г07/62: „екранн" хващаше и картата с игрите ЗА БЕБЕТО („не са екранно
    // време, а инструмент") и я пращаше в „Кътче за мама". Само заглавието на
    // родителската карта („Екранното време 📺") трябва да пада тук.
    // 32 · 3.Подредба 5 (23.12): „Баба каза“ и „За хладилника“ (wisdom2.js) са за мама, не игри за детето.
    //   ПЪТ НАЗАД: махни „|баба каза|за хладилника“.
    [/мит или истина|екранното време|баба каза|за хладилника/i, 'dm']
  ];
  window.BL_ROOM_SECTIONS = window.BL_ROOM_SECTIONS || {};
  window.BL_ROOM_SECTIONS[ROOM] = {
    sections: SECTIONS,
    match: t => минала(t, месециСега()) ? 'dx' : (RULES.find(([re]) => re.test(t)) || [null, 'dp'])[1],   // 32 · 3.Подредба 6
    keepOrder: true, toc: true
  };

  // ═══════════ 🎲 „КАКВО ДА ПРАВИМ ДНЕС“ 2.0 — с истински избор ═══════════
  const TIME_FILTER = [
    ['all', '⏱️ Все едно'],
    ['quick', '⚡ 5 минутки'],
    ['calm', '😌 Тихичко'],
    ['move', '🤸 Да размърдаме']
  ];
  const NEED_FILTER = [
    ['всичко', '🎁 С каквото имаме'],
    ['нищо', '🙌 Без нищо'],
    ['кухня', '🍳 Кухнята'],
    ['хартия', '📄 Хартия'],
    ['плат', '🧻 Платчета']
  ];
  // тихите и подвижните игри — по думите в описанието
  const CALM_RE = /гушк|тих|шепот|книж|приказк|поглед|слуша|сгуш|огледал|песнич|сортир|прехвърл|нижи|рисув|драскул/i;
  const MOVE_RE = /танц|тунел|пълз|скач|топка|мечеш|тича|барабан|стълб|катер|коляно|велосипед|колело|подскок/i;
  const QUICK_RE = /минут|бърз|секунд/i;
  window.BL_PLAY_FILTRI = { TIME_FILTER, NEED_FILTER, CALM_RE, MOVE_RE, QUICK_RE };   // 32 · гл.3 Подредба 1: листът „Игра за днес“ (pl-igri.js) взема етикетите и правилата оттук

  function playCard2() {
    const c = card('Какво да правим днес? 🎲 <span class="jr-sub">кажи ми колко време имаш и с какво — аз ще избера</span>');
    const D = window.BL_DATA || { activities: [] };
    const baby = getBaby();
    const a = baby.birth && window.BL_AGE ? BL_AGE(baby.birth) : null;
    let need = 'всичко', mode = 'all', last = null;

    function chipRow(list, cur, onPick) {
      const row = el('div', 'jr-quick');
      list.forEach(([v, lbl]) => {
        const b = el('button', 'jr-chip' + (v === cur ? ' on' : ''), lbl); b.type = 'button';
        b.addEventListener('click', () => {
          row.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on'));
          b.classList.add('on'); onPick(v); fx().buzz(6);
        });
        row.appendChild(b);
      });
      return row;
    }
    c.appendChild(el('p', 'dv-flabel', '⏱️ Колко време и настроение:'));
    c.appendChild(chipRow(TIME_FILTER, 'all', v => { mode = v; }));
    c.appendChild(el('p', 'dv-flabel', '🎁 Какво имаме подръка:'));
    c.appendChild(chipRow(NEED_FILTER, 'всичко', v => { need = v; }));

    const spin = el('button', 'jr-btn', '🎡 Дай идея'); spin.type = 'button';
    const out = el('div', 'dv-act');
    c.appendChild(spin); c.appendChild(out);

    function pool() {
      // 32 · Б4 (22.12): без дата не гадаем 8 м. — взимаме всички, а подписът отдолу казва, че датата липсва.
      //   Няма ли игри за възрастта — празно (никога бебешка игра на 4-годишно). ПЪТ НАЗАД: „a ? a.devMonths : 8“ и двата реда „if (!p.length)“.
      const am = a ? a.devMonths : null;
      const заВъзр = am == null ? D.activities.slice() : D.activities.filter(x => am >= x.a0 && am <= x.a1);
      let p = заВъзр.slice();
      if (need !== 'всичко') p = p.filter(x => x.need === need);
      if (mode === 'calm') p = p.filter(x => CALM_RE.test(x.t + ' ' + x.x));
      else if (mode === 'move') p = p.filter(x => MOVE_RE.test(x.t + ' ' + x.x));
      else if (mode === 'quick') p = p.filter(x => QUICK_RE.test(x.x) || x.need === 'нищо');
      if (!p.length) p = заВъзр;
      return p;
    }
    function draw(act) {
      last = act;
      const favs = load('bl_play_favs', []);
      const done = load('bl_play_done', {});
      const isFav = favs.includes(act.t);
      const times = done[act.t] || 0;
      out.innerHTML = `<div class="dv-actcard pop">
        <h5>${esc(act.t)}</h5><p>${esc(act.x)}</p>
        <div class="jr-quick dv-actrow">
          <button class="jr-chip ${isFav ? 'on' : ''}" data-a="fav" type="button">${isFav ? '💜 Любима' : '🤍 Любима'}</button>
          <button class="jr-chip" data-a="done" type="button">✔ Направихме я${times ? ' (' + times + ')' : ''}</button>
          <button class="jr-chip" data-a="next" type="button">🎲 Друга</button>
        </div></div>`;
      out.querySelector('[data-a="fav"]').addEventListener('click', (e) => {
        const f = load('bl_play_favs', []);
        const i = f.indexOf(act.t);
        if (i > -1) f.splice(i, 1); else { f.push(act.t); fx().buzz(10); }
        save('bl_play_favs', f); drawFavs(); draw(act);   // г07/251: и списъкът „Твоите любими" се обновява
      });
      out.querySelector('[data-a="done"]').addEventListener('click', (e) => {
        // 32 · 3.Н13: с дата — през общия дневник в pl-igri.js (иначе старото броене)
        if (window.BL_PLAY_LOG) BL_PLAY_LOG.запиши(act.t);
        else { const d = load('bl_play_done', {}); d[act.t] = (d[act.t] || 0) + 1; save('bl_play_done', d); }
        fx().confetti(e.target, 12); fx().cheer('Браво на вас! 🎉'); draw(act);
      });
      out.querySelector('[data-a="next"]').addEventListener('click', () => spin.click());
    }
    spin.addEventListener('click', () => {
      const всички = pool();
      if (!всички.length) { out.innerHTML = '<p class="jr-privacy">За тази възраст още нямам игри тук — идват.</p>'; return; }   // 32 · Б4
      const p = всички.filter(x => !last || x.t !== last.t);
      const act = (p.length ? p : всички)[Math.floor(Math.random() * (p.length ? p.length : всички.length))];
      draw(act); fx().buzz(8);
    });

    // любимите — на едно докосване
    const favBox = el('div', 'dv-favs');
    function drawFavs() {
      const f = load('bl_play_favs', []);
      favBox.innerHTML = f.length ? '<p class="dv-flabel">💜 Твоите любими:</p>' : '';
      const row = el('div', 'jr-quick');
      f.forEach(t => {
        const act = (D.activities || []).find(x => x.t === t);
        if (!act) return;
        const b = el('button', 'jr-chip', '💜 ' + t); b.type = 'button';
        b.addEventListener('click', () => draw(act));
        row.appendChild(b);
      });
      if (f.length) favBox.appendChild(row);
    }
    drawFavs();
    c.appendChild(favBox);
    // г07/261: басейнът се филтрира по КОРИГИРАНАТА възраст (devMonths), а подписът
    // казваше календарната — за недоносено двете се разминават и мама чете, че
    // играта е „за 6 месеца“, докато е за 4. Казваме същото число, по което избираме.
    const пм = a ? (a.corr ? a.corr.ym : a.ym) : 0;
    const бр = a ? D.activities.filter(x => a.devMonths >= x.a0 && a.devMonths <= x.a1).length : 0;   // 32 · Б4: подписът не обещава повече, отколкото има
    c.appendChild(el('p', 'jr-privacy', a && бр < 3 ? `За ${пм} ${пм === 1 ? 'месец' : 'месеца'} имам ${бр} ${бр === 1 ? 'игра' : 'игри'} — още идват.` : a ? `Подбрано за ${esc(baby.name) || 'бебето'} на ${пм} ${пм === 1 ? 'месец' : 'месеца'}${a.corr ? ' коригирани' : ''}.` : 'Задай рождена дата в „Моето бебе“ и ще подбирам по възрастта.'));
    return c;
  }

  // ═══════════ 📈 „КАКВО УМЕЕ СЕГА“ 2.0 — избор на месец (назад и напред) ═══════════
  function skillsPicker(root) {
    const cards = [...root.querySelectorAll(':scope > .jr-card')];
    // 🔴 05.08 (скептик, близнакът на rooms2 №207): търсенето беше по ТЕКСТ,
    //    а „Дървото на уменията“ (rooms3.js) СПОМЕНАВА „Какво умее сега?“ в
    //    подканата си. Щом истинската карта я няма (бременна без бебе), тази
    //    беше следващата и пикерът кацаше В НЕЯ. Търсим по заглавието.
    const sc = cards.find(c => { const h = c.querySelector('h4'); return h && /Какво умее сега/.test(h.textContent); });
    if (!sc || sc.querySelector('.dv-mpick')) return;
    const D = window.BL_DATA;
    if (!D || !D.milestones) return;
    const baby = getBaby();
    const a = baby.birth && window.BL_AGE ? BL_AGE(baby.birth) : null;
    // 🤰 без рождена дата няма „сега“: пикерът падаше на 6-ия месец и редовете
    //    му са БУТОНИ — бременната можеше да отметне умение и в bl_ms_d да
    //    легне дата за несъществуващо бебе. Стаята се събужда с раждането.
    if (!a) return;
    // коригирана възраст (devMonths) от ДВЕТЕ страни — иначе за недоносено сравнява
    // кандидат-по-коригирана срещу текущ-по-календарна и избира грешния милестоун
    // 🔴 11.08 (обиколка като майка на 14 месеца): изборът беше „НАЙ-БЛИЗКИЯТ“
    //    месец. На 14 месеца най-близкият е 15 — и картата обявяваше „📍 Сега —
    //    около 15-ия месец: Ходи самостоятелно“, а 12-ия месец го наричаше
    //    „💭 Спомен“. Мама на непрохождащо дете чете, че НЕЩО, което още не се
    //    е случило, вече е „сега“ — при това докато съседната карта в същата
    //    стая казва честното „Проходва обикновено 9-18 м.“. Вече взимаме
    //    последния ПРЕМИНАТ месец, не следващия: показваме какво вече е било,
    //    не какво „трябва“ да е. Напред се гледа само нарочно, с чип.
    const минали = a ? D.milestones.filter(x => x.m <= a.devMonths) : [];
    const cur = a ? (минали.length ? минали[минали.length - 1] : D.milestones[0]) : D.milestones[4];

    const pick = el('div', 'dv-mpick');
    pick.appendChild(el('p', 'dv-flabel', '👀 Виж по месеци — назад за спомен, напред за очакване:'));
    const row = el('div', 'jr-quick dv-mrow');
    D.milestones.forEach(ms => {
      // 32 · 3.П5: от 3 г. нататък чипът казва години („3 г.“), не „36 м.“
      const b = el('button', 'jr-chip' + (ms.m === cur.m ? ' on' : ''), ms.m >= 36 && ms.m % 12 === 0 ? (ms.m / 12) + ' г.' : ms.m + ' м.'); b.type = 'button';
      b.addEventListener('click', () => {
        row.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        renderMs(ms);
        fx().buzz(6);
      });
      row.appendChild(b);
    });
    pick.appendChild(row);
    // 20.12 (обиколка G3.2): избраният чип стоеше отрязан на десния ръб — центрираме го в лентата (без скрол на страницата)
    setTimeout(() => { const о = row.querySelector('.jr-chip.on'); if (о && row.clientWidth) row.scrollLeft = Math.max(0, о.offsetLeft - (row.clientWidth - о.offsetWidth) / 2); }, 350);
    const box = el('div', 'dv-ms2');
    pick.appendChild(box);

    // 32 · UX2г P1 (bl-ekrani, 23.12): и отметката, и махането ѝ казват какво стана и дават 10 s „↩ Отмени“ (като v32c-vecher.js отмени()).
    //   Отмяната връща ТОЧНОТО предишно състояние — и датата в bl_ms_d: махната по грешка отметка не губи деня, в който е сложена.
    //   Редът стои под четирите умения (не между тях), за да не мести следващото докосване. Без анимация; тъмната тема е в v32c-vecher.css (.v32v-undo).
    //   ПЪТ НАЗАД: махни отменаМс() и реда „отменаМс(r, …)“ + „бешеО/бешеД“ в обработчика (scratchpad/v32_backup/impl/dev.js.ux.bak).
    function отменаМс(ред, текст, отметнато, id, бешеО, бешеД) {
      const стар = box.querySelector('.dv-ms-undo'); if (стар) { clearTimeout(стар._край); стар.remove(); }
      const р = el('p', 'v32v-undo dv-ms-undo', esc((отметнато ? 'Отбелязах: „' : 'Махнах отметката: „') + текст + '“.') + ' ');
      const б = el('button', 'jr-chip', '↩ Отмени'); б.type = 'button';
      б.addEventListener('click', () => {
        const d2 = load('bl_ms_done', {}), md2 = load('bl_ms_d', {});
        if (бешеО === undefined) delete d2[id]; else d2[id] = бешеО;
        if (бешеД === undefined) delete md2[id]; else md2[id] = бешеД;
        const ок1 = save('bl_ms_done', d2), ок2 = save('bl_ms_d', md2);
        clearTimeout(р._край); р.remove();
        if (!ок1 || !ок2) return;
        const вкл = !!d2[id];
        ред.classList.toggle('done', вкл); ред.querySelector('.jr-check').textContent = вкл ? '✔' : '';
        try { ред.focus({ preventScroll: true }); } catch (e) {}
        fx().buzz(6);
      });
      // 32 · ПР38 aria (bl-ekrani, 23.12): редът се вмъкваше с role=status И текста наведнъж — четците често го пропускат (pr38_js_aria_steps.js).
      //   Сега думите отиват в BL_FX.say (жив регион, сложен предварително в горния прозорец); без say — пак role=status.
      //   ПЪТ НАЗАД: върни „р.setAttribute('role', 'status')“ преди appendChild (scratchpad v32_backup/impl/dev.js.pr38.bak).
      р.appendChild(б);
      const редове = box.querySelectorAll('.dv-msrow');
      (редове[редове.length - 1] || ред).after(р);
      if (window.BL_FX && BL_FX.say) BL_FX.say((отметнато ? 'Отбелязах: „' : 'Махнах отметката: „') + текст + '“.'); else р.setAttribute('role', 'status');
      р._край = setTimeout(() => р.remove(), 10000);
    }
    function renderMs(ms) {
      const done = load('bl_ms_done', {});
      const rows = [['motor', '🤸 Едро моторно'], ['fine', '✋ Фино моторно'], ['speech', '🗣️ Говор'], ['social', '💛 Социално']];
      // „сега“ е точно преминатият месец (cur). Всичко над него е „очаква ви“ —
      // никога „сега“, за да не се чете като мярка, на която детето не отговаря.
      const isNow = a && ms.m === cur.m;
      const isPast = a && ms.m < cur.m;
      // 20.12 (обиколка G3.2): горе пише „9 месеца“, а тук „Сега — около 8-ия месец“ — две възрасти на един екран.
      //   Сега казваме и истинската възраст, и кой е последният етап в таблицата.
      box.innerHTML = `<p class="dv-mstitle">${isNow && a.devMonths < 1 ? '📍 Сега, през' : isNow && Math.floor(a.devMonths) === ms.m ? '📍 Сега, около' : isNow ? '📍 Сега сте на ' + Math.floor(a.devMonths) + ' месеца. Това идва около' : isPast ? '💭 Спомен — около' : '🔮 Очаква ви — около'} ${ms.m >= 36 && ms.m % 12 === 0 ? (ms.m / 12) + ' години' : ms.m + '-ия месец'}:</p>`;   // 32 · 3.П5
      rows.forEach(([k, lbl]) => {
        const id = ms.m + '_' + k;
        const r = el('button', 'dv-msrow' + (done[id] ? ' done' : ''));
        r.type = 'button';
        r.innerHTML = `<span class="jr-check">${done[id] ? '✔' : ''}</span><span class="dv-mslbl">${lbl}</span><span class="dv-mstxt">${ms[k]}</span>`;
        r.addEventListener('click', () => {
          const d = load('bl_ms_done', {});
          // 32 · UX2г P1 (bl-ekrani, 23.12): точното състояние ПРЕДИ докосването (и датата в bl_ms_d) — „↩ Отмени“ го връща.
          const има = (о, к) => Object.prototype.hasOwnProperty.call(о, к);
          const бешеО = има(d, id) ? d[id] : undefined;
          d[id] = !d[id];
          const md = load('bl_ms_d', {});
          const бешеД = има(md, id) ? md[id] : undefined;
          // 🔴 г07/59: махнеш ли отметката, датата в bl_ms_d оставаше — Дървото
          //    забравяше умението, а Витрината и хапчето на банера продължаваха
          //    да го броят. Изключването чисти и датата.
          if (d[id]) { if (!md[id]) md[id] = Date.now(); } else { delete md[id]; }
          // 🔴 25.08 (dev/lazhliv_uspeh.js): и двата записа хвърляха отговора си,
          //    а отметката пак светваше и „Ново умение! Дървото цъфна" пак падаше —
          //    при пълна памет умението изчезваше при следващото отваряне.
          //    Двата записа са ЕДНО действие: опитваме и двата, но екранът мърда
          //    само ако и двата са минали. `save` вече вика BL_ZAPIS_PADNA (ред 11).
          const окОтметка = save('bl_ms_done', d);
          const окДата = save('bl_ms_d', md);
          if (!окОтметка || !окДата) return;
          r.classList.toggle('done'); r.querySelector('.jr-check').textContent = d[id] ? '✔' : '';
          if (d[id]) { fx().confetti(r, 14); fx().cheer('Ново умение! Дървото цъфна 🌳'); }
          отменаМс(r, ms[k], !!d[id], id, бешеО, бешеД);   // 32 · UX2г P1
        });
        box.appendChild(r);
      });
      // 🔴 04.08 (обиколка): флагът се показваше САМО когато разгледаният месец
      //    е „сега“ (±1.5 м.). Между два чипа обаче никой месец не е „сега“ —
      //    дете на 21 месеца гледа чип 18 („💭 Спомен“, флагът скрит) и чип 24
      //    („🔮 Очаква ви“, флагът скрит). Между 19.5 и 22.5 месеца
      //    предупреждението за говора просто не съществуваше.
      //    Сега важи ВЪЗРАСТТА НА ДЕТЕТО, не кой чип е натиснат.
      const ключове = Object.keys(D.milestoneFlags || {}).map(Number).sort((x, y) => x - y);
      const най = (праг) => {
        let f = '';
        ключове.forEach(fk => { if (праг >= fk) f = D.milestoneFlags[fk]; });
        return f;
      };
      const флагСега = a ? най(a.devMonths) : '';
      const флагНаМесеца = най(ms.m);

      // това, което важи ЗА ТВОЕТО ДЕТЕ сега — независимо кой месец разглеждаш
      if (флагСега) {
        box.appendChild(el('p', 'dv-flag', '👀 ' + флагСега));
        // г07/370: най-важното изречение свършваше в мълчание. Тук е бутонът,
        //   който го занася в „Какво искам да го попитам 💭“ (Моето бебе →
        //   Прегледи) — за да не се разчита на паметта в 23:40.
        // 🔴 05.08 (СКЕПТИКЪТ към №370): бутонът се раждаше винаги в състояние
        //    „още не е записано“, а renderMs() се пуска наново при ВСЕКИ месечен
        //    чип. Мама записва въпроса, натиска съседния месец — и същият флаг
        //    пак ѝ предлага „📝 Запиши го“. Пазачът `!q.includes` не дава дубли,
        //    но екранът твърди обратното на паметта. Питаме списъка, не себе си.
        const вечеЗаписан = load('bl_doc_questions', []).includes(флагСега);
        const питай = el('button', 'jr-chip', вечеЗаписан ? '✔ Записано за лекаря' : '📝 Запиши го като въпрос за лекаря');
        питай.type = 'button';
        питай.disabled = вечеЗаписан;
        питай.addEventListener('click', () => {
          const q = load('bl_doc_questions', []);
          if (!q.includes(флагСега)) { q.push(флагСега); save('bl_doc_questions', q.slice(-30)); }
          питай.textContent = '✔ Записано за лекаря';
          питай.disabled = true;
          fx().buzz(10); fx().cheer('Чака те при въпросите за педиатъра, в „Моето бебе“ 💜');
        });
        box.appendChild(питай);
      }
      // а ако гледа напред и там пазим друго — казваме го като очакване, не като мярка
      if (флагНаМесеца && флагНаМесеца !== флагСега && (!a || ms.m > a.devMonths)) {
        // г07/254: „ще гледаме ДРУГО“ обещава нещо казано преди. При празна памет
        //   флагСега е '' и преди него не е казано нищо — тогава го казваме просто.
        // 32 · 3.Н2 (23.12): от 3 г. и тук години („Към 6 години“), като чипа и заглавието — не „72-ия месец“.
        const към = ms.m >= 36 && ms.m % 12 === 0 ? (ms.m / 12) + ' години' : ms.m + '-ия месец';
        box.appendChild(el('p', 'dv-flag dv-flag-soon', флагСега
          ? '🔮 Към ' + към + ' ще гледаме друго: ' + флагНаМесеца
          : '🔮 Към ' + към + ' се гледа: ' + флагНаМесеца));
      }
      // 32 · 3.Подредба 4: едно правило важи на всяка възраст (KB rz-parvi-dumi, rz-jestove, rz-gukane, w3-fonova-muzika).
      //   Флаговете 6 („изчезнали“) и 30 („загубата“) вече го казват — тогава не го повтаряме.
      if (a && !/губ|изчез/i.test(флагСега)) box.appendChild(el('p', 'dv-flag dv-flag-loss', '👀 Дума, жест или умение, които вече е имало и е изгубило, не се чакат на никаква възраст — кажи на личния педиатър.'));
      box.appendChild(el('p', 'jr-privacy', 'Прозорците са широки. Това са ориентири, не изпит. 💜'));
    }
    // старото тяло си отива, новото поема
    const oldBox = sc.querySelector('.dv-ms');
    if (oldBox) oldBox.remove();
    sc.appendChild(pick);
    renderMs(cur);
  }

  // ═══════════ 📖 32 · 3.Н4 + 3.Н5: приказката — схема, възраст, дължина и „днес“ ═══════════
  //   Схемата: KB z2-izmislena-prikazka (име, място, малка беда, помощ, край в леглото; „в парка или на морето?“;
  //   „било е на лекар, тръгнало е на ясла“ — днешното с добър край). Под 2 г.: звук + дума (KB zn4b-bebeshki-dumi).
  //   От 3 г.: три сцени и един въпрос, без да чакаш дълъг отговор (KB zn6-legenda-leka-nosht).
  //   Тялото на картата е от extras.js (storyCard, файл на session) — не го пипаме: тук махаме двата му реда
  //   чипове и бутона и слагаме свои. Изходът е в същия .st-out като .st-story > p, затова „Запази я на рафта“
  //   и „Нашите приказки“ работят без промяна. Нула нови ключове, нищо не се пази, без глас.
  //   ПЪТ НАЗАД: махни реда `приказка32(sc);` в storyPlus.
  function приказка32(sc) {
    const D = window.BL_DATA || {}, S = D.story2, H = D.story && D.story.heroes;
    const out = sc.querySelector(':scope > .st-out');
    if (!S || !H || !out || sc.querySelector('.st32')) return;
    const б2 = (window.BL_BABY2 && BL_BABY2.has && BL_BABY2.has()) ? (BL_BABY2.get() || {}) : null;
    const деца = [load('bl_baby', {}) || {}].concat(б2 ? [б2] : []);
    const имеНа = i => i === 0 ? ((деца[0].name || '').trim() || (деца.length > 1 ? 'първото' : '')) : BL_BABY2.име('второто');
    const сл = { дете: '0', герой: Object.keys(H)[0], място: 'гора', беда: 'мече', днес: '', дълга: '0' };
    const бебе = () => деца[+сл.дете] || {};
    const месеци = () => { const б = бебе(); const а = б.birth && window.BL_AGE ? window.BL_AGE(б.birth) : null; const м = а ? (+сл.дете ? а.months : а.devMonths) : null; return м != null && isFinite(м) ? Math.floor(м) : null; };   // дробно; второто — без корекцията на първото
    const ниво = х => х == null ? 'B' : х < 24 ? 'A' : х < 36 ? 'B' : 'C';
    const вПрозорец = (о, х) => !!о && (х == null || (х >= (о.от || 0) && х <= (о.до == null ? 999 : о.до)));
    const кутия = el('div', 'st32');
    const gen = el('button', 'jr-btn', '✨ Разкажи ми приказка'); gen.type = 'button';
    function ред(етикет, ключ, опции) {
      const р = el('div', 'st32-row'); р.dataset.k = ключ;
      р.appendChild(el('p', 'dv-flabel', етикет));
      const q = el('div', 'jr-quick');
      опции.forEach(([v, л]) => {
        const b = el('button', 'jr-chip', esc(л)); b.type = 'button'; b.dataset.v = v; b.style.minHeight = '44px';
        b.addEventListener('click', () => {
          сл[ключ] = ключ === 'днес' && сл.днес === v ? '' : v;   // „днес“ се маха с второ докосване
          fx().buzz(6);
          if (ключ === 'дете') рисувай(); else отбележи();
        });
        q.appendChild(b);
      });
      р.appendChild(q); return р;
    }
    function отбележи() {
      const д = S.днес.find(z => z[0] === сл.днес);
      кутия.querySelectorAll('.st32-row').forEach(р => {
        const к = р.dataset.k;
        р.querySelectorAll('.jr-chip').forEach(b => { const да = b.dataset.v === сл[к]; b.classList.toggle('on', да); b.setAttribute('aria-pressed', да ? 'true' : 'false'); });
        р.classList.toggle('st32-off', !!д && д[1] === к);
      });
      const бел = кутия.querySelector('.st32-note');
      if (бел) бел.textContent = !д ? '' : д[1] === 'място' ? 'Днешното става мястото в приказката.' : 'Днешното става малката беда в приказката.';
    }
    function рисувай() {
      const х = месеци(), н = ниво(х), ясла = х != null && х < 36 ? 'ясла' : 'градина';
      const беди = Object.keys(S.беди).filter(к => !S.беди[к].само && вПрозорец(S.беди[к], х));
      if (беди.indexOf(сл.беда) < 0) сл.беда = беди[0];
      const днес = S.днес.filter(z => z[1] === 'място' || вПрозорец(S.беди[z[0]], х));
      if (сл.днес && !днес.some(z => z[0] === сл.днес)) сл.днес = '';
      кутия.innerHTML = '';
      if (деца.length > 1) кутия.appendChild(ред('За кого е приказката?', 'дете', деца.map((б, i) => [String(i), имеНа(i)])));
      кутия.appendChild(ред('Героят', 'герой', Object.keys(H).map(h => [h, H[h] + ' ' + h.split(' ')[1]])));
      кутия.appendChild(ред('Къде отива?', 'място', Object.keys(S.места).filter(к => !S.места[к].само).map(к => [к, S.места[к].е + ' ' + S.места[к].чип])));
      if (беди.length > 1) кутия.appendChild(ред('Малката беда', 'беда', беди.map(к => [к, S.беди[к].е + ' ' + S.беди[к].чип.replace('{ясла}', ясла)])));
      if (днес.length) кутия.appendChild(ред('Какво беше днес? (по желание)', 'днес', днес.map(z => [z[0], z[2]])));
      кутия.appendChild(el('p', 'st32-note'));
      if (н !== 'A') кутия.appendChild(ред('Дължина', 'дълга', [['0', '⏱️ кратка'], ['1', '⏱️ по-дълга']]));
      кутия.appendChild(el('p', 'jr-privacy', (н === 'A'
        ? 'До 2 години приказката е четири кратки реда — звук и дума заедно.'
        : 'Нека детето избере мястото: „в гората или на морето?“.') + ' Изборът не се пази и нищо не излиза от телефона.'));
      отбележи();
    }
    const посл = {};
    const тегли = (к, арр) => { if (!арр || !арр.length) return ''; if (арр.length < 2) return арр[0]; let i; do { i = Math.floor(Math.random() * арр.length); } while (i === посл[к]); посл[к] = i; return арр[i]; };
    gen.addEventListener('click', () => {
      const х = месеци(), н = ниво(х), дълга = н !== 'A' && сл.дълга === '1';
      const нм = (бебе().name || '').trim() || 'слънчице';
      const пълно = сл.герой, кратко = пълно.split(' ')[0], герой = пълно.split(' ')[1] || кратко;
      const д = S.днес.find(z => z[0] === сл.днес);
      const мк = д && д[1] === 'място' ? д[0] : сл.място, бк = д && д[1] === 'беда' ? д[0] : сл.беда;
      const М = S.места[мк], Б = S.беди[бк], К = S.краища;
      if (!М || !Б) return;
      const гл = s => s.charAt(0).toUpperCase() + s.slice(1);
      const зам = { пълно, Пълно: гл(пълно), кратко, Кратко: гл(кратко), герой, име: нм, в: (д && д[0] === мк && М.вДнес) || М.в, ясла: х != null && х < 36 ? 'ясла' : 'градина' };
      const п = s => гл(String(s).replace(/\{(пълно|Пълно|кратко|Кратко|герой|име|в|ясла)\}/g, (_, к) => зам[к]));   // функция: име с $& не се разширява
      const ред = [];
      if (н === 'A') {
        ред.push(['{име} и {кратко} отидоха {в}. ' + М.звук]);
        (Б.А || S.беди.мече.А).forEach(t => ред.push([t]));
        ред.push([К.А]);
      } else {
        const сц = н === 'C' ? 'st-sc' : '';
        ред.push([тегли('нач', S.начала)]);
        ред.push([[дълга ? М.опис.join(' ') : тегли('м-' + мк, М.опис), д && д[1] === 'място' ? 'Точно там беше и {име} днес.' : '', дълга ? М.още : ''].filter(Boolean).join(' ')]);
        if (дълга) {
          const мид = ((D.story && D.story.mid) || []).filter(s => !(бк === 'тъмно' && /светулка/.test(s)) && !(бк === 'мече' && /врабченце/.test(s)));
          if (мид.length) ред.push([мид.slice().sort(() => Math.random() - 0.5).slice(0, 2).join(' ')]);   // две срещи по пътя — като старата приказка
        }
        ред.push([[(д && д[0] === бк && Б.днесБеда) || Б.беда, дълга ? Б.още : ''].filter(Boolean).join(' '), сц]);
        if (н === 'C') ред.push([Б.въпрос, 'st-q']);
        ред.push([[Б.помощ[0], дълга ? Б.още2 : '', Б.помощ[1]].filter(Boolean).join(' '), сц]);
        ред.push([тегли('пр', К.прибиране) + ' ' + (дълга ? К.бавно.join(' ') : К.легло)]);
        ред.push([К.последно]);
      }
      out.innerHTML = '<div class="st-story pop">' + ред.map(([t, к]) => '<p' + (к ? ' class="' + к + '"' : '') + '>' + esc(п(t)) + '</p>').join('') + '</div>' +
        (н === 'C' ? '<p class="jr-privacy st32-hint">Въпросът е за детето: спри и изчакай. Дълъг отговор не е нужен.</p>' : '');
      out.querySelectorAll('.st-story > p').forEach((p, i) => { p.style.animationDelay = Math.min(i * 0.25, 2.5) + 's'; });   // 3.А1 и за 6+ абзаца
    });
    рисувай();   // първо строим — ако гръмне, старата карта остава цяла
    sc.insertBefore(кутия, out); sc.insertBefore(gen, out);
    sc.querySelectorAll(':scope > .jr-quick, :scope > .jr-btn').forEach(n => { if (n !== gen) n.remove(); });
  }

  // 32 · 3.Подредба 4 (23.12): една врата към сигналите. „Кога да се допитам“ (rooms7.js) и „Кога „обикновено““
  //   (rooms17.js, бутонът се слага от v32c-vecher.js) водят тук. Разгъва „Какво умее сега“ със СЪЩИЯ ▾ на polish.js
  //   (той пази bl_folds и aria), скача до сигнала и той проблясва веднъж (само opacity). При намалено движение:
  //   без проблясък и без плавен скрол. ПЪТ НАЗАД: махни тази функция (бутоните без нея не правят нищо).
  window.BL_КЪМ_УМЕНИЯТА = function (отКъде) {
    const стая = (отКъде && отКъде.closest && отКъде.closest('#roRoom')) || document.getElementById('roRoom');
    if (!стая) return false;
    const к = [...стая.querySelectorAll('.jr-card')].find(c => { const h = c.querySelector('h4'); return h && /Какво умее сега/.test(h.textContent); });   // без ^: плюшът слага иконка пред заглавието
    if (!к) return false;
    if (к.classList.contains('folded')) { const ф = к.querySelector('.fold-btn'); if (ф) ф.click(); else к.classList.remove('folded'); }
    const тихо = document.documentElement.getAttribute('data-motion') === 'reduce' ||
      (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const цел = к.querySelector('.dv-flag') || к;
    цел.scrollIntoView({ behavior: тихо ? 'auto' : 'smooth', block: 'center' });
    if (!тихо && цел !== к) { цел.classList.remove('v32r-svetni'); void цел.offsetWidth; цел.classList.add('v32r-svetni'); setTimeout(() => цел.classList.remove('v32r-svetni'), 1300); }
    return true;
  };

  // ═══════════ 📖 приказката: дължина + запазване ═══════════
  function storyPlus(root) {
    const sc = [...root.querySelectorAll(':scope > .jr-card')].find(c => /Приказка за лека нощ/.test(c.textContent));
    if (!sc || sc.querySelector('.st-keep')) return;
    try { приказка32(sc); } catch (e) { if (window.console) console.warn('приказка32:', e.message); }
    // 32 · 3.Н6 (22.12): детето иска СЪЩАТА приказка 30 вечери подред, а „Мигове за спомен“ я режеше на 400 знака.
    //   Сега пълният текст отива на рафта „📚 Нашите приказки“ (bl_tales: [{d, p:[абзаци], fav}], до 60) с дата,
    //   ♡ „любима“ и „Прочети пак“; любимата е първа. В Мигове за спомен остава ред-препратка.
    //   ПЪТ НАЗАД: върни надписа „💾 Запази приказката в спомените“, махни рафт()/bl_tales и върни „кратко“ в notes.
    const keep = el('button', 'jr-chip st-keep', '💾 Запази я на рафта'); keep.type = 'button';
    const рафтК = el('details', 'st-shelf');
    function рафт() {
      const вс = load('bl_tales', []);
      рафтК.hidden = !вс.length;
      if (!вс.length) { рафтК.innerHTML = ''; return; }
      const ред = вс.map((x, i) => ({ x, i })).sort((a, b) => (b.x.fav ? 1 : 0) - (a.x.fav ? 1 : 0) || b.x.d - a.x.d);
      const дата = d => new Date(d).toLocaleDateString('bg-BG', { day: 'numeric', month: 'long' });
      рафтК.innerHTML = '<summary>📚 Нашите приказки <span class="st-n">' + вс.length + '</span></summary><ul class="st-list">' +
        ред.map(({ x, i }) => '<li><button type="button" class="st-fav" data-i="' + i + '" aria-pressed="' + (x.fav ? 'true' : 'false') + '" aria-label="' + (x.fav ? 'Махни от любимите' : 'Любима') + '">' + (x.fav ? '💜' : '🤍') + '</button>' +
          '<span class="st-li"><b>' + esc((x.p[1] || x.p[0] || '').slice(0, 70)) + ((x.p[1] || x.p[0] || '').length > 70 ? '…' : '') + '</b><small>' + дата(x.d) + '</small></span>' +
          '<button type="button" class="jr-chip st-again" data-i="' + i + '">Прочети пак</button></li>').join('') + '</ul>';
    }
    рафтК.addEventListener('click', e => {
      const б = e.target.closest('button[data-i]');
      if (!б) return;
      const вс = load('bl_tales', []), x = вс[+б.dataset.i];
      if (!x) return;
      if (б.classList.contains('st-fav')) { x.fav = !x.fav; if (save('bl_tales', вс)) { рафт(); рафтК.open = true; fx().buzz(6); } return; }
      const out = sc.querySelector('.st-out');
      if (out) { out.innerHTML = '<div class="st-story pop">' + x.p.map(p => '<p>' + esc(p) + '</p>').join('') + '</div>'; out.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    keep.addEventListener('click', () => {
      const txt = sc.querySelector('.st-story');
      if (!txt) { fx().cheer('Първо направи приказка 📖'); return; }
      const notes = load('bl_notes_dev', []);
      // г07/262: textContent събираше и бутона „🔊 Прочети на глас“ и слепваше
      //   съседните абзаци без дъх, а slice режеше насред думата. Взимаме само
      //   абзаците, разделяме ги и режем на цяла дума.
      const абзаци = [...txt.querySelectorAll('p')].map(p => p.textContent.trim()).filter(Boolean);
      const s = абзаци.length ? абзаци.join(' ') : txt.textContent.trim();
      const вс = load('bl_tales', []);
      if (вс.some(x => x.p.join(' ') === s)) { fx().cheer('Тази вече е на рафта 📚'); return; }
      вс.push({ d: Date.now(), p: абзаци.length ? абзаци : [s], fav: false });
      if (!save('bl_tales', вс.slice(-60))) return;
      const начало = s.length > 60 ? s.slice(0, 60).replace(/\s\S*$/, '') + '…' : s;
      notes.push({ t: '📖 Приказка „' + начало + '“ — цялата е на рафта „Нашите приказки“', d: Date.now() });
      // 🔴 25.08 (dev/lazhliv_uspeh.js): при пълна памет приказката НЕ влизаше в
      //    „Мигове за спомен", а приложението пускаше конфети и го обявяваше.
      //    `save` вече вика BL_ZAPIS_PADNA (dev.js:11) — тук остава да не лъжем.
      if (!save('bl_notes_dev', notes)) return;
      try { document.dispatchEvent(new CustomEvent('bl:notes', { detail: { key: 'bl_notes_dev' } })); } catch (e) {}   // 15.09 dete2g-08
      fx().confetti(keep, 14); fx().cheer('Приказката е на рафта „Нашите приказки“ 💜');
      рафт(); рафтК.open = true;
      // 32 · ПР37 ml-raft (bl-ekrani, 23.12): „Запази я на рафта“ пишеше два записа (bl_tales + ред в bl_notes_dev) без 10 s „↩ Отмени“.
      //   Сега има — маха точно тези два записа (по дата и текст). Лентата е .v32v-undo (тъмната тема е в v32c-vecher.css).
      //   ПЪТ НАЗАД: махни този блок (scratchpad/v32_backup/impl/dev.js.pr37.bak).
      try {
        const дР = вс[вс.length - 1].d, бел = notes[notes.length - 1];
        const стар = sc.querySelector('.st-undo'); if (стар) { clearTimeout(стар._край); стар.remove(); }
        const р = el('p', 'v32v-undo st-undo', 'Сложих я на рафта. ');
        const б = el('button', 'jr-chip', '↩ Отмени'); б.type = 'button';
        б.addEventListener('click', () => {
          const т2 = load('bl_tales', []).filter(x => !(x && x.d === дР && Array.isArray(x.p) && x.p.join(' ') === (абзаци.length ? абзаци : [s]).join(' ')));
          const н2 = load('bl_notes_dev', []).filter(x => !(x && x.d === бел.d && x.t === бел.t));
          const ок1 = save('bl_tales', т2), ок2 = save('bl_notes_dev', н2);
          clearTimeout(р._край); р.remove();
          if (!ок1 || !ок2) return;
          try { document.dispatchEvent(new CustomEvent('bl:notes', { detail: { key: 'bl_notes_dev' } })); } catch (e) {}
          рафт(); try { keep.focus({ preventScroll: true }); } catch (e) {}
          fx().buzz(6);
        });
        // 32 · ПР38 aria (bl-ekrani, 23.12): редът се вмъкваше с role=status И текста наведнъж — четците често го пропускат (pr38_js_aria_steps.js).
        //   Сега думите отиват в BL_FX.say (жив регион, сложен предварително в горния прозорец); без say — пак role=status.
        //   ПЪТ НАЗАД: върни „р.setAttribute('role', 'status')“ преди appendChild (scratchpad v32_backup/impl/dev.js.pr38.bak).
        р.appendChild(б);
        keep.after(р);
        if (window.BL_FX && BL_FX.say) BL_FX.say('Сложих я на рафта.'); else р.setAttribute('role', 'status');
        р._край = setTimeout(() => р.remove(), 10000);
      } catch (e) {}
    });
    sc.appendChild(keep);
    рафт(); sc.appendChild(рафтК);
  }

  // ═══════════ 🎵 приспивните: любима песничка ═══════════
  function lullabyPlus(root) {
    const lc = [...root.querySelectorAll(':scope > .jr-card')].find(c => { const з = c.querySelector('h4.jr-title'); return з && /Приспивни песнички|Песнички(?![а-яА-Я])/.test(з.textContent); });
    if (!lc || lc.querySelector('.lul-fav')) return;
    const box = el('div', 'lul-fav');
    // 20.12 (обиколка G3.10): трите песни стояха ДВА пъти в картата (горе и пак със сърца) — изглеждаше като
    //   повторен блок. Сега редът е един: докоснатата горе песен получава едно копче „💜 … е нашата песен“.
    //   bl_lullaby_fav е същият. ПЪТ НАЗАД: върни втория ред с „💜 “ + името на всяка песен.
    let последна = '';
    lc.addEventListener('click', e => {
      const ch = e.target.closest('.jr-quick > .jr-chip');
      if (!ch || ch.closest('.lul-fav') || !lc.contains(ch)) return;
      последна = ch.textContent.trim(); if (!load('bl_lullaby_fav', '')) draw();
    });
    function draw() {
      const fav = load('bl_lullaby_fav', '');
      box.innerHTML = fav
        ? `<p class="dv-flabel">💜 Вашата песен: <strong>${esc(fav)}</strong> <button class="jr-chip lul-x" type="button">смени</button></p>`
        : '<p class="dv-flabel">Докосни песничка горе — после я направи „вашата“. 💜</p>';
      const x = box.querySelector('.lul-x');
      if (x) x.addEventListener('click', () => { save('bl_lullaby_fav', ''); draw(); });
      if (!fav && последна) {
        const b = el('button', 'jr-chip', '💜 „' + esc(последна.replace(/[^\p{L}\p{N}\s-]+$/u, '').trim()) + '“ е нашата песен'); b.type = 'button';   // емоджито извън кавичките (като G3.13)
        const nm = последна;
        b.addEventListener('click', () => { save('bl_lullaby_fav', nm); fx().buzz(10); draw(); });
        box.appendChild(b);
      }
    }
    draw();
    lc.appendChild(box);
  }

  // ═══════════ 🧿 играта: избор на тема ═══════════
  function quizTheme(root) {
    const qc = [...root.querySelectorAll(':scope > .jr-card')].find(c => /Мит или истина/.test(c.textContent));
    if (!qc || qc.querySelector('.qz-theme') || !window.BL_WISDOM) return;
    const THEMES = [['all', '🎲 Всичко'], ['Бременност', '🤰 Бременност'], ['Моето бебе', '🍼 Бебето'], ['Захранване', '🥄 Храна'], ['Здраве и SOS', '🩺 Здраве'], ['Развитие и игри', '🧸 Развитие']];
    const row = el('div', 'jr-quick qz-theme');
    // 🟠 11.08 (обиколка): етикетът обещаваше „по коя тема“, а темата хваща само
    //    МИТОВЕТЕ — истините (24 бр.) нямат тема и влизат в тестето винаги, инак
    //    всеки отговор щеше да е „Мит“ и играта се разпада. Измерено: при
    //    „🧸 Развитие“ тестето е 45 карти, от които 24 (повече от половината) са
    //    от други теми. Обещаваме това, което правим.
    row.appendChild(el('p', 'dv-flabel', '🎯 Митовете по коя тема (истините идват отвсякъде):'));
    const chips = el('div', 'jr-quick');
    // проход 3 T19: маркирай чипа на ТЕКУЩАТА тема (не винаги първия) — иначе при
    // повторно отваряне чиповете показват „Всичко", а тестето е още филтрирано.
    const тек = window.BL_QUIZ_THEME || 'all';
    THEMES.forEach(([v, lbl]) => {
      const b = el('button', 'jr-chip' + (v === тек ? ' on' : ''), lbl); b.type = 'button';
      b.addEventListener('click', () => {
        chips.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        window.BL_QUIZ_THEME = v === 'all' ? null : v;
        // #28: опресняваме САМО куиза с новата тема — стаята не се пре-рисува
        // (пази скрол/сгъвания). Fallback към старото ако методът липсва.
        if (typeof qc._reTheme === 'function') qc._reTheme();
        else if (window.MamaHelper) { MamaHelper.close(); MamaHelper.open(ROOM); }
        fx().buzz(6);
      });
      chips.appendChild(b);
    });
    row.appendChild(chips);
    qc.insertBefore(row, qc.children[1] || null);
  }

  // 32 · 3.Подредба 6: отминалата карта идва сгъната (преди organize; polish decorate пази вече сложения 'folded').
  function отминали(root) {
    const м = месециСега(); if (м == null) return;
    const pins = load('bl_pins', {});
    root.querySelectorAll(':scope > .jr-card').forEach(c => {
      const т = c.querySelector('.jr-title');
      if (!т || !минала(т.textContent, м)) return;
      // същият ключ като polish.js cardKey: закачената карта не се сгъва
      const ключ = ROOM + '|' + (т.childNodes[0] ? т.childNodes[0].textContent.trim().slice(0, 30) : 'x') + (c.dataset.blkeyExtra ? '|' + c.dataset.blkeyExtra : '');
      if (pins[ключ]) return;
      c.classList.add('folded');
    });
  }

  // ── свързване: подредба + ъпгрейдите ──
  const base = window.ROOM_FEATURES && window.ROOM_FEATURES[ROOM];
  if (base) {
    window.ROOM_FEATURES[ROOM] = root => {
      base(root);
      // старата „Какво да правим днес?“ отстъпва на новата с избор
      const old = [...root.querySelectorAll(':scope > .jr-card')].find(c => /Какво да правим днес/.test(c.textContent));
      if (old) old.remove();   // 32 · гл.3 Подредба 1: изборът е в листа „Игра за днес“ (pl-igri.js). ПЪТ НАЗАД: old.replaceWith(playCard2())
      skillsPicker(root);
      storyPlus(root);
      lullabyPlus(root);
      quizTheme(root);
      отминали(root);   // 32 · 3.Подредба 6 — преди organize (polish обвива тази функция)
    };
  }
})();
