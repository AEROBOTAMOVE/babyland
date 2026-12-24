// ═══════════════════════════════════════════════════════════
// 📖 ЧЕТЕЦЪТ — надграждане (план 19, част 12.2)
//
// 🔤 12.2.1  Размер на шрифта
// 📊 12.2.2  Докъде съм стигнала — лента отгоре
// 📤 12.2.7  Сподели статия
// ✔️ 12.2.11 Прочетените да личат
//
// ⛔ 12.2.10 (свайп) НЕ Е ТУК — articles.js ВЕЧЕ го има (swipeNext, ред 412).
//    Щях да го дублирам; grep-ът го хвана. Двата слушателя щяха да се бият.
//
// Не пипам articles.js — обвивам `BL_ARTICLES.open`. Така читателят си
// остава негов, а надстройката е отделна и се маха с един ред.
// ЗАРЕЖДА СЕ СЛЕД articles.js.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (!window.BL_ARTICLES) return;

  const $ = id => document.getElementById(id);
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const raw = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const fx = () => window.BL_FX || { buzz() {}, cheer() {} };

  // ── 12.2.1 РАЗМЕРЪТ НА ШРИФТА ──
  // 3 стъпки. Пази се между статии и сесии — веднъж нагласен, забравен.
  const РАЗМЕРИ = [
    { id: 's', н: 'A', px: 15.5 },
    { id: 'm', н: 'A', px: 17.5 },
    { id: 'l', н: 'A', px: 20 }
  ];
  // 22.12 (план 32 · гл.4 Надграждане 13): по подразбиране беше най-малкият (15,5 px) — нощем, с една ръка, изморява.
  //   Новите започват на средния; избраният (bl_art_size) не се пипа. ПЪТ НАЗАД: върни РАЗМЕРИ[0].
  function размерът() { const r = raw('bl_art_size'); return РАЗМЕРИ.find(x => x.id === r) || РАЗМЕРИ[1]; }
  function приложиРазмер() {
    const b = $('artBody'); if (!b) return;
    b.style.fontSize = размерът().px + 'px';
  }

  // ── 12.2.11 ПРОЧЕТЕНИТЕ ──
  const прочетени = () => load('bl_art_read', {});
  function отбележиПрочетена(id) {
    const r = прочетени();
    if (r[id]) return;
    r[id] = Date.now();
    save('bl_art_read', r);
  }

  // ── 22.12 (план 32 · гл.4 Ново 3): „ПРОДЪЛЖИ ОТТУК“ ──
  // Четецът се връщаше в началото при всяко отваряне — бебето се събужда по средата на статията и мама
  // търси мястото отначало. Пазим % на скрола (bl_art_pos, само на телефона), до 60 статии; прочетената
  // (над 92%) се маха. При ново отваряне на 8–92% горе излиза хапче „Продължи от „…“ · 60%“.
  // ПЪТ НАЗАД: махни запомниМястото/хапчеПродължи и двата им извиквания.
  let мястоТаймер = null;
  function запомниМястото(id, пр) {
    if (!id) return;
    clearTimeout(мястоТаймер);
    мястоТаймер = setTimeout(() => {
      const м = load('bl_art_pos', {});
      if (пр > 92 || пр < 5) { if (м[id]) { delete м[id]; save('bl_art_pos', м); } return; }
      м[id] = { p: пр, t: Date.now() };
      const ключове = Object.keys(м);
      if (ключове.length > 60) ключове.sort((a, b) => м[a].t - м[b].t).slice(0, ключове.length - 60).forEach(k => delete м[k]);
      save('bl_art_pos', м);
    }, 400);
  }
  function заглавиеНа(body, пр) {
    // най-близкото подзаглавие над мястото — да е ясно докъде е стигнала
    const ц = (body.scrollHeight - body.clientHeight) * пр / 100;
    let име = '';
    body.querySelectorAll('h5').forEach(h => { if (h.offsetTop - body.offsetTop <= ц + 40) име = h.textContent.replace(/[🚨]/g, '').trim(); });
    return име;
  }
  function хапчеПродължи(body, id) {
    const стар = body.querySelector('.art-cont'); if (стар) стар.remove();
    const м = load('bl_art_pos', {})[id];
    if (!м || м.p < 8 || м.p > 92) return;
    const и = заглавиеНа(body, м.p);
    const б = el('button', 'art-cont', '↓ Продължи ' + (и ? 'от „' + и.slice(0, 34) + (и.length > 34 ? '…' : '') + '“' : 'оттам, докъдето стигна') + ' · ' + м.p + '%');
    б.type = 'button';
    б.addEventListener('click', () => {
      const макс = body.scrollHeight - body.clientHeight;
      body.scrollTop = Math.round(макс * м.p / 100);
      б.remove(); fx().buzz(6);
    });
    const ред = body.querySelector('.art-tagrow');
    if (ред) ред.after(б); else body.prepend(б);
  }

  // ── 22.12 (план 32 · гл.4 Надграждане 14): свайпът е видим ──
  // Плъзгането наляво/надясно работеше, но никъде не пишеше. При първото отваряне на статия веднъж излиза
  // плюшена ръчичка „плъзни за следващата“ (1,5 s, после никога: bl_art_swipe_hint). ПЪТ НАЗАД: махни функцията.
  function подсказкаПлъзни(body) {
    if (raw('bl_art_swipe_hint')) return;
    if (/⏳ Разгръщам/.test(body.textContent || '')) return;   // тялото още не е дошло — чакаме истинското рисуване
    if (!съседи.prev && !съседи.next) return;
    try { localStorage.setItem('bl_art_swipe_hint', '1'); } catch (e) {}
    const п = el('div', 'art-swipe-hint', '<span class="art-swipe-hand" aria-hidden="true">👆</span><span>плъзни за следващата</span>');
    п.setAttribute('role', 'status');
    body.appendChild(п);
    setTimeout(() => { п.classList.add('out'); setTimeout(() => п.remove(), 400); }, 1500);
  }

  // ── лентата, шрифтът, споделянето — в главата на четеца ──
  function монтирайЛента() {
    const head = document.querySelector('.art-head');
    if (!head || $('artProg')) return;

    // 12.2.2: прогрес-лента отгоре
    const p = el('div', 'art-prog'); p.id = 'artProg';
    p.innerHTML = '<span class="art-progfill" id="artProgFill"></span>';
    head.parentNode.insertBefore(p, head.nextSibling);

    // 12.2.1: A / A / A
    const fs = el('div', 'art-fs'); fs.id = 'artFs';
    РАЗМЕРИ.forEach(r => {
      const b = el('button', 'art-fsb art-fs-' + r.id + (r.id === размерът().id ? ' on' : ''), r.н);
      b.type = 'button'; b.setAttribute('aria-label', 'Размер ' + r.id);
      b.addEventListener('click', () => {
        try { localStorage.setItem('bl_art_size', r.id); } catch (e) {}
        fs.querySelectorAll('.art-fsb').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        приложиРазмер(); fx().buzz(6);
      });
      fs.appendChild(b);
    });
    head.appendChild(fs);

    // 12.2.7: сподели
    const sh = el('button', 'ro-nav', '📤'); sh.id = 'artShare'; sh.type = 'button';
    sh.setAttribute('aria-label', 'Сподели статията');
    head.appendChild(sh);

    // прогресът следи скрола на тялото
    const body = $('artBody');
    if (body && !body._progBound) {
      body._progBound = true;
      body.addEventListener('scroll', () => {
        const макс = body.scrollHeight - body.clientHeight;
        const пр = макс > 20 ? Math.min(100, Math.round(body.scrollTop / макс * 100)) : 0;
        // 22.12 (план 32 · bl-ekrani): лентата се движи с transform (scaleX) в rAF — width прерисуваше при всеки скрол.
        //   ПЪТ НАЗАД: върни „f.style.width = пр + '%'“ и махни правилото #artProgFill в pl-statii.css.
        if (!body._progRaf) body._progRaf = requestAnimationFrame(() => { body._progRaf = 0; const f = $('artProgFill'); if (f) f.style.transform = 'scaleX(' + (body._progPr / 100) + ')'; });
        body._progPr = пр;
        // 12.2.11: прочетена = стигнала е до дъното
        if (пр > 92 && body.dataset.artId) отбележиПрочетена(body.dataset.artId);
        if (!body._blТихо || Date.now() - body._blТихо > 900) запомниМястото(body.dataset.artId, пр);
      }, { passive: true });
    }
  }

  // ── видими стрелки „предишна / следваща“ ──
  // Свайпът си е в articles.js (swipeNext) — но той е невидим и мама не
  // знае за него. Стрелките показват СЪЩИЯ рафт (стая + категория), за да
  // не се разминават с това, което свайпът прави.
  let съседи = { prev: null, next: null };
  function изчислиСъседи(a) {
    съседи = { prev: null, next: null };
    if (!a) return;
    const данни = window.BL_ARTICLES_DATA || [];
    const наРафта = BL_ARTICLES.наРафта || (() => true);   // 22.12: без старите вградени (articles.js)
    const рафт = данни.filter(x => x.room === a.room && (x.cat || '') === (a.cat || '') && наРафта(x));
    const i = рафт.findIndex(x => x.id === a.id);
    if (i < 0) return;
    съседи.prev = i > 0 ? рафт[i - 1] : null;
    съседи.next = i < рафт.length - 1 ? рафт[i + 1] : null;
  }
  function монтирайСтрелки() {
    const body = $('artBody');
    if (!body) return;
    body.querySelectorAll('.art-nav').forEach(x => x.remove());
    if (!съседи.prev && !съседи.next) return;
    // 15.09 (обход на 9-те стаи: необработен promise „reading 'slice'" в Лабораторията):
    //   съсед без заглавие-низ спираше стрелките — сега е празен низ, не грешка.
    const кратко = t => { const s = String(t == null ? '' : t); return s.slice(0, 22) + (s.length > 22 ? '…' : ''); };
    const ред = el('div', 'art-nav');
    if (съседи.prev) {
      const b = el('button', 'art-navb', '‹ ' + съседи.prev.emoji + ' ' + кратко(съседи.prev.title));
      b.type = 'button';
      b.addEventListener('click', () => BL_ARTICLES.open(съседи.prev.id));
      ред.appendChild(b);
    }
    if (съседи.next) {
      const b = el('button', 'art-navb art-navr', съседи.next.emoji + ' ' + кратко(съседи.next.title) + ' ›');
      b.type = 'button';
      b.addEventListener('click', () => BL_ARTICLES.open(съседи.next.id));
      ред.appendChild(b);
    }
    body.appendChild(ред);
    // 22.12 (план 32 · гл.4 Надграждане 14): стрелките стоят и горе, под заглавието — долу са след „Виж също“
    const горе = ред.cloneNode(false); горе.classList.add('art-nav-top');
    ред.querySelectorAll('.art-navb').forEach((b, i) => {
      // свой клас (art-navt), не art-navb — pl-statii.js обвива art-navb с икона и пълно заглавие (тук са само стрелки)
      const к = el('button', 'art-navt pl-soft' + (b.classList.contains('art-navr') ? ' art-navt-r' : ''), b.classList.contains('art-navr') ? '›' : '‹'); к.type = 'button';
      к.setAttribute('aria-label', (b.classList.contains('art-navr') ? 'Следваща: ' : 'Предишна: ') + b.textContent.replace(/[‹›]/g, '').trim());
      к.addEventListener('click', () => b.click());
      горе.appendChild(к);
    });
    const заг = body.querySelector('.art-title');
    if (заг) заг.after(горе);
  }

  // ── обвивката ──
  // ⚠️ articles.js вика ВЪТРЕШНИЯ openArticle при свайп и при „свързани
  //    статии“ — тогава BL_ARTICLES.open изобщо не минава. Затова освен
  //    обвивката гледам и самото тяло: щом се смени, надграждам пак.
  let последноЗаредено = { id: null, t: 0 };
  function следЗареждане(id) {
    if (!id) return;
    // 22.12: обвивката и наблюдателят викаха това ДВА пъти за едно отваряне — вторият връщаше скрола на 0
    //   и щеше да изтрие скока до раздела. Едно отваряне = едно надграждане (същото id в рамките на 500 ms).
    //   Ново рисуване на тялото (дойде отложено) има нов първи елемент → тогава надграждаме пак.
    const тялоСега = $('artBody');
    const първи = тялоСега ? тялоСега.firstElementChild : null;
    if (последноЗаредено.id === id && последноЗаредено.първи === първи && Date.now() - последноЗаредено.t < 500) return;
    последноЗаредено = { id, t: Date.now(), първи };
    if (тялоСега) тялоСега._blТихо = Date.now();   // скролът на 0 при отваряне не бива да изтрива запазеното място
    const a = (window.BL_ARTICLES_DATA || []).find(x => x.id === id);
    монтирайЛента();
    приложиРазмер();
    изчислиСъседи(a);
    монтирайСтрелки();
    // ⚡ 24.12 (v1057): облеклото (pl-statii.js) — тук, преди първото четене на размери: статията се подрежда веднъж, вече готова.
    //   ПЪТ НАЗАД: махни реда (наблюдателите на pl-statii.js ще я облекат в микро-такта).
    try { if (window.BL_PL_STATII) BL_PL_STATII.четец(); if (window.BL_PL_STATII21) BL_PL_STATII21.сверка(); } catch (e) {}

    const body = $('artBody');
    if (body) { body.dataset.artId = id; body.scrollTop = 0; }
    const f = $('artProgFill'); if (f) f.style.transform = 'scaleX(0)';   // 22.12: transform, не width
    // 22.12 (план 32 · гл.4 Надграждане 3): отворена „на раздел“ (BL_ARTICLES.open(id, раздел)) → там, с розово
    //   светване (art-h-hit); иначе — хапчето „Продължи оттук“, ако е започната.
    if (body) {
      const раздел = window._blArtRazdel; window._blArtRazdel = null;
      const н = s => String(s || '').toLowerCase().replace(/[^а-яa-z0-9]+/gi, ' ').trim();
      const цел = раздел ? [...body.querySelectorAll('h5')].find(h => н(h.textContent).includes(н(раздел))) : null;
      if (цел) {
        setTimeout(() => {
          body.scrollTop = цел.offsetTop - body.offsetTop - 8;
          цел.classList.add('art-h-hit'); setTimeout(() => цел.classList.remove('art-h-hit'), 1400);
        }, 60);
      } else хапчеПродължи(body, id);
      подсказкаПлъзни(body);
    }

    // кратките статии не се скролват → маркирай ги прочетени веднага
    setTimeout(() => {
      if (!body) return;
      if (body.scrollHeight - body.clientHeight < 40) отбележиПрочетена(id);
    }, 120);

    // 12.2.7: споделянето знае за ТАЗИ статия
    const sh = $('artShare');
    if (sh && a) {
      sh.onclick = async () => {
        // 22.12 (план 32 · гл.4 Надграждане 8): завършваше с „(от Помощника на мама 🎈)“ — друго име и без адрес.
        //   Публични страници на статиите още няма (блогът е отделна точка) → адресът е самото приложение.
        const адрес = (location.origin && /^https?:/.test(location.origin)) ? location.origin + '/' : '';
        const текст = a.emoji + ' ' + a.title + ' — от Бейби Ленд\n\n' +
          (a.summary || '').slice(0, 180) + (адрес ? '\n\n' + адрес : '');
        if (navigator.share) {
          try { await navigator.share({ text: текст }); return; } catch (e) { if (e.name === 'AbortError') return; }
        }
        try {
          await navigator.clipboard.writeText(текст);
          sh.textContent = '✔'; fx().cheer('Копирано — прати го на приятелка 💜');
          setTimeout(() => sh.textContent = '📤', 1600);
        } catch (e) {}
      };
    }
  }

  const оригОтвори = BL_ARTICLES.open;
  BL_ARTICLES.open = function (id, раздел, отРафта) {
    // 24.12: 'чака' = тялото още пътува, отварянето ще мине пак оттук; без това се надграждаше СТАРАТА статия
    if (оригОтвори.call(BL_ARTICLES, id, раздел, отРафта) === 'чака') return 'чака';
    // 22.12: старото id може да е пренасочено (articles.js ПРЕНАСОЧИ) — надграждаме реално отворената.
    //   Ако пренасочването чака библиотеката, наблюдателят отдолу ще я хване, щом се смени.
    if (window._blCurArt) следЗареждане(window._blCurArt);
  };

  // свайпът и „свързани статии“ минават покрай обвивката → гледам тялото
  document.addEventListener('DOMContentLoaded', () => {
    const body = $('artBody');
    if (!body) return;
    let последна = null;
    new MutationObserver(() => {
      const id = window._blCurArt;
      if (!id || id === последна) return;
      последна = id;
      следЗареждане(id);
    }).observe(body, { childList: true });
  });

  // ── 12.2.11: прочетените личат в СПИСЪКА ──
  // ⚠️ `.art-card` НЯМА data-id (articles.js закача клика през closure).
  // Затова свързвам по ЗАГЛАВИЕ — единственото, което картата показва.
  // Списъкът се пре-рисува при търсене/филтър → MutationObserver.
  const оригСписък = BL_ARTICLES.renderList;
  BL_ARTICLES.renderList = function (room, container) {
    оригСписък.call(BL_ARTICLES, room, container);
    let поЗаглавие = null, брой = -1;   // 24.12: картата заглавие→id се строи веднъж, не при всяка промяна в рафта
    const маркирай = () => {
      const r = прочетени();
      const д = window.BL_ARTICLES_DATA || [];
      if (!поЗаглавие || брой !== д.length) { поЗаглавие = {}; брой = д.length; д.forEach(a => { поЗаглавие[a.title] = a.id; }); }
      container.querySelectorAll('.art-card').forEach(c => {
        const t = c.querySelector('.art-ctitle');
        if (!t) return;
        const id = поЗаглавие[t.textContent];
        c.classList.toggle('art-done', !!(id && r[id]));
      });
    };
    маркирай();
    // ⚡ 24.12 (v1057): рафтът излиза облечен — преди helper.js/tabs.js да прочетат размери. ПЪТ НАЗАД: махни реда.
    try { if (window.BL_PL_STATII) BL_PL_STATII.списък(false); if (window.BL_PL_STATII21) BL_PL_STATII21.сверка(); } catch (e) {}
    if (!container._readObs) {
      container._readObs = new MutationObserver(() => маркирай());
      container._readObs.observe(container, { childList: true, subtree: true });
    }
  };

  window.BL_READER = { прочетени, размерът };
})();
