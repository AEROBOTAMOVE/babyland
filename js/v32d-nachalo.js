// ═══════════════════════════════════════════════════════════════════════════
// 🏠 32 · гл. 5 — НАЧАЛО: запис с едно докосване (5.Н1), плочката „кимва“ (5.А1),
//   нощната конзола 23:00–06:00 (5.Н2) и „Предай смяната“ (5.Н3).
//   Нищо не записва в свои ключове: пише в СЪЩИТЕ складове и по СЪЩИТЕ правила като
//   картите в „Моето бебе“ (rooms2.js — хранене ~ред 683, пелени ~ред 820–910, сън ~ред 1010–1040):
//   · хранене → bl_feed { t, s: left|right|bottle } + bl_feedlog (само времена, до 200);
//   · сън → bl_sleep { d, segs, open } — под 20 s не се записва, отворен над 14 ч е забравяне;
//   · пелени → bl_diapers[днес].wet|dirty + bl_diapers_log [{ t, k }] (60 дни).
//   Всеки запис има 10 s „↺ Върни“, което връща СКЛАДА само ако никой друг не е писал междувременно.
//   Закача се към DOM на premium-home.js (#plHome .pl-day) — premium-home.js не се пипа.
//   ПЪТ НАЗАД: махни <script src="js/v32d-nachalo.js"> от index.html.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (window.BL_NACHALO32) return;
  // 32 · 8.6: при второ дете (bl_chas_dete = 2) записите отиват в складовете на ВТОРОТО — същият ключ + „@2“,
  //   както chasovnik.js и стаята „Моето бебе“. Без второ дете — нищо не се променя. ПЪТ НАЗАД: ДЕТСКИ_К = new Set().
  const ДЕТСКИ_К = new Set(['bl_feed', 'bl_feedlog', 'bl_sleep', 'bl_diapers', 'bl_diapers_log', 'bl_nursing', 'bl_breast']);
  const има2 = () => { try { return !!(window.BL_CHAS && BL_CHAS.има2 && BL_CHAS.има2()); } catch (e) { return false; } };
  let принуд = 0;   // 33 · преглед: докато тече „↺ Върни“ — детето, при което е направен записът (виж сДете долу)
  const активно = () => { if (принуд) return принуд; try { return има2() && BL_CHAS.дете && BL_CHAS.дете() === 2 ? 2 : 1; } catch (e) { return 1; } };
  const кД = k => (ДЕТСКИ_К.has(k) && активно() === 2 ? k + '@2' : k);
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(кД(k))); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(кД(k), JSON.stringify(v)); return true; } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } };
  const сурово = k => { try { return localStorage.getItem(кД(k)); } catch (e) { return null; } };
  const върниСурово = (k, v) => { try { if (v == null) localStorage.removeItem(кД(k)); else localStorage.setItem(кД(k), v); return true; } catch (e) { return false; } };
  const имеАктивно = () => { try { if (има2() && BL_CHAS.имеДете) return BL_CHAS.имеДете(активно()); } catch (e) {} return ((load('bl_baby', {}) || {}).name || '').trim(); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const днес = () => { const д = new Date(); return д.getFullYear() + '-' + String(д.getMonth() + 1).padStart(2, '0') + '-' + String(д.getDate()).padStart(2, '0'); };
  const чм = т => { const д = new Date(т); return String(д.getHours()).padStart(2, '0') + ':' + String(д.getMinutes()).padStart(2, '0'); };
  const ТАВАН_СЪН = 14 * 3600000;
  const СТРАНА = { left: 'лява', right: 'дясна', bottle: 'шише' };
  const буц = n => { try { if (window.BL_FX && BL_FX.buzz) BL_FX.buzz(n); } catch (e) {} };

  // ── записите (правилата на rooms2.js) ─────────────────────────────────
  function сънДанни() {
    const т = днес();
    let s = load('bl_sleep', null);
    if (!s || s.d !== т) {
      if (window.BL_SLEEPHIST && BL_SLEEPHIST.прибери) { try { BL_SLEEPHIST.прибери(); } catch (e) {} s = load('bl_sleep', null); }
      if (!s || s.d !== т) s = { d: т, segs: s && s.d === т ? s.segs : [], open: s && s.open && Date.now() - s.open <= ТАВАН_СЪН ? s.open : null };
    }
    if (!Array.isArray(s.segs)) s.segs = [];
    return s;
  }
  const спиЛи = () => { const s = сънДанни(); return !!(s.open && Date.now() - s.open >= 0 && Date.now() - s.open <= ТАВАН_СЪН); };

  function хранене(страна) {
    const преди = { feed: сурово('bl_feed'), log: сурово('bl_feedlog') };
    if (!save('bl_feed', { t: Date.now(), s: страна })) return null;
    const fl = load('bl_feedlog', []); const л = Array.isArray(fl) ? fl : []; л.push(Date.now());
    save('bl_feedlog', л.slice(window.BL_G07_SLIV === false ? -16 : -200));
    const след = { feed: сурово('bl_feed'), log: сурово('bl_feedlog') };
    return { текст: 'Хранене · ' + СТРАНА[страна], плочка: 'plDayFeed', върни: () => {
      if (сурово('bl_feed') !== след.feed) return false;   // междувременно е писала друга карта — не пипаме
      върниСурово('bl_feed', преди.feed);
      if (сурово('bl_feedlog') === след.log) върниСурово('bl_feedlog', преди.log);
      return true;
    } };
  }
  function сън() {
    const преди = сурово('bl_sleep');
    const s = сънДанни();
    let текст;
    if (s.open) {
      if (Date.now() - s.open > ТАВАН_СЪН) { s.open = null; save('bl_sleep', s); return { текст: 'Броячът стоя пуснат над 14 ч — не го записах като сън.', плочка: 'plDaySleep', безВръщане: true }; }
      const сек = Math.round((Date.now() - s.open) / 1000);
      if (сек < 20) { s.open = null; save('bl_sleep', s); return { текст: 'Само ' + сек + ' сек — не го записах (пазя те от случайно докосване).', плочка: 'plDaySleep', безВръщане: true }; }
      s.segs.push({ s: s.open, e: Date.now() }); s.open = null; текст = 'Събуди се · ' + чм(Date.now());
    } else { s.open = Date.now(); текст = 'Заспа · ' + чм(s.open); }
    if (!save('bl_sleep', s)) return null;
    const след = сурово('bl_sleep');
    return { текст, плочка: 'plDaySleep', върни: () => { if (сурово('bl_sleep') !== след) return false; върниСурово('bl_sleep', преди); return true; } };
  }
  function пелена(k) {
    const д = днес();
    const o = load('bl_diapers', {}) || {};
    if (!o[д] || typeof o[д] !== 'object') o[д] = { wet: 0, dirty: 0 };
    o[д][k] = (+o[д][k] || 0) + 1;
    if (!save('bl_diapers', o)) return null;
    const нов = { t: Date.now(), k };
    let л = load('bl_diapers_log', []); if (!Array.isArray(л)) л = [];
    л.push(нов);
    const праг = Date.now() - 60 * 864e5; л = л.filter(x => x && typeof x.t === 'number' && x.t >= праг).slice(-600);
    save('bl_diapers_log', л);
    return { текст: k === 'wet' ? 'Мокра пелена' : 'Пелена с изхождане', плочка: 'plDayDiaper', върни: () => {
      const o2 = load('bl_diapers', {}) || {}; if (o2[д] && o2[д][k] > 0) { o2[д][k]--; save('bl_diapers', o2); }
      const л2 = load('bl_diapers_log', []); if (Array.isArray(л2)) { const i = л2.findIndex(x => x && x.t === нов.t && x.k === k); if (i >= 0) { л2.splice(i, 1); save('bl_diapers_log', л2); } }
      return true;
    } };
  }

  // ── „↺ Върни“ 10 s ────────────────────────────────────────────────────
  // (преглед): последното действие клавиатура ли е (Tab/Enter/Space) или пръст/мишка — само при клавиатура местим фокуса
  let последноКлав = false;
  document.addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') последноКлав = true; }, true);
  document.addEventListener('pointerdown', () => { последноКлав = false; }, true);
  function съобщи(з) {
    // (преглед): с клавиатура „↺ Върни“ трябва да е на едно Tab разстояние — фокусът отива на него и се връща после
    const отКлав = (() => { try { const а = document.activeElement; return а && а !== document.body && последноКлав ? а : null; } catch (e) { return null; } })();
    let т = document.getElementById('v32dBzUnd'); if (т) т.remove();
    т = el('div', 'v32d-bz-und'); т.id = 'v32dBzUnd'; т.setAttribute('role', 'status');
    т.appendChild(el('span', '', (з.безВръщане ? '' : '✔ ') + esc(з.текст)));
    if (!з.безВръщане && з.върни) {
      const б = el('button', 'jr-chip', '↺ Върни'); б.type = 'button';
      б.addEventListener('keydown', e => { if (e.key === 'Escape') { т.remove(); if (отКлав && отКлав.isConnected) try { отКлав.focus(); } catch (e2) {} } });
      б.addEventListener('click', () => { const ок = з.върни(); т.remove(); if (отКлав && отКлав.isConnected) try { отКлав.focus(); } catch (e) {} опресни(); { const ж = document.getElementById('v32dBzLive'); if (ж && ок) { ж.textContent = ''; setTimeout(() => { ж.textContent = 'Върнах го: ' + з.текст + '.'; }, 60); } }   /* 8.13 */ if (!ок) съобщи({ текст: 'Междувременно се записа друго — не го пипам. 💜', безВръщане: true }); });
      т.appendChild(б);
    }
    document.body.appendChild(т);
    // 32 · 8.13: живата област стои в страницата ПОСТОЯННО — вмъкнат наготово role=status четецът често го пропуска.
    //   Текстът влиза след кадър, за да се чуе всеки път (и при същия текст). ПЪТ НАЗАД: махни блока до „// /8.13“.
    т.removeAttribute('role');
    { let ж = document.getElementById('v32dBzLive');
      if (!ж) { ж = el('div', 'v32-sr'); ж.id = 'v32dBzLive'; ж.setAttribute('aria-live', 'polite'); ж.setAttribute('aria-atomic', 'true'); document.body.appendChild(ж); }
      ж.textContent = ''; setTimeout(() => { ж.textContent = (з.безВръщане ? '' : 'Записах: ') + з.текст + (з.безВръщане || !з.върни ? '' : '. Има копче „Върни“ за 10 секунди.'); }, 60); }
    // /8.13
    if (отКлав) { const б2 = т.querySelector('button'); if (б2) try { б2.focus(); } catch (e) {} }
    setTimeout(() => { if (т.isConnected) { const бешеВ = т.contains(document.activeElement); т.remove(); if (бешеВ && отКлав && отКлав.isConnected) try { отКлав.focus(); } catch (e) {} } }, з.безВръщане ? 5000 : 10000);
  }
  function направи(ф, ...арг) {
    const з = ф(...арг); if (!з) return;
    // 32 · 8.6: при второ дете бележката казва ЗА КОГО е записът (активното дете). ПЪТ НАЗАД: махни реда.
    try { if (!з.безВръщане && има2()) з.текст += ' · ' + (имеАктивно() || (активно() === 2 ? 'второто дете' : 'първото дете')); } catch (e) {}
    буц(6);
    опресни();
    setTimeout(опресни, 1100);   // „спи от 0м“: брояч, отворен в същата милисекунда, плочката го вижда чак след нея
    съобщи(з);
  }
  function опресни() {
    try { if (window.BL_PREMIUM_HOME && BL_PREMIUM_HOME.опресни) BL_PREMIUM_HOME.опресни(); } catch (e) {}
    рисувайЧипове(); рисувайКонзола(); рисувайГърда();
    try { if (window.BL_HOME2_SEGA) BL_HOME2_SEGA(); } catch (e) {}   // 23.12 5.Нг2: и големият ред „Сега“ (home2.js)
  }

  // ── 5.Нг1: плочката „Хранене“ казва коя гърда е наред — „Л → сега Д“. Същите три следи като стаята
  //    (rooms2.js гърдаНаРед: bl_feed, bl_nursing, bl_breast). Отделен <em>, за да не се бие с текста, който
  //    premium-home.js пише в <small>. ПЪТ НАЗАД: махни рисувайГърда() и извикванията му.
  function гърда() {
    let най = null;
    const f = load('bl_feed', null);
    if (f && f.t && (f.s === 'left' || f.s === 'right')) най = { last: f.s === 'left' ? 'L' : 'R', ts: f.t };
    else if (f && (f.lr === 'left' || f.lr === 'right') && typeof f.lrT === 'number' && f.lrT > 0) най = { last: f.lr === 'left' ? 'L' : 'R', ts: f.lrT };
    (load('bl_nursing', []) || []).forEach(x => { if (!x || !x.ts || (x.s !== 'Л' && x.s !== 'Д')) return; if (!най || x.ts > най.ts) най = { last: x.s === 'Л' ? 'L' : 'R', ts: x.ts }; });
    const st = load('bl_breast', null);
    if (st && (st.last === 'L' || st.last === 'R') && typeof st.ts === 'number' && st.ts > 0 && (!най || st.ts > най.ts)) най = { last: st.last, ts: st.ts };
    return най;
  }
  function рисувайГърда() {
    const е = document.getElementById('plDayFeed'); const б = е && е.closest('.pl-day-it'); if (!б) return;
    let м = б.querySelector('.v32d-gr');
    const г = window.BL_G07_SLIV === false ? null : гърда();
    const т = г && Date.now() - г.ts < 12 * 3600000 ? (г.last === 'L' ? 'Л → сега Д' : 'Д → сега Л') : '';
    if (!т) { if (м) м.remove(); return; }
    if (!м) { м = document.createElement('em'); м.className = 'v32d-gr'; (е.parentElement || б).appendChild(м); }
    if (м.textContent !== т) м.textContent = т;
    const ар = б.getAttribute('aria-label') || ''; if (ар && !ар.includes('сега')) б.setAttribute('aria-label', ар + ' · ' + (г.last === 'L' ? 'сега дясна' : 'сега лява'));
  }

  // ── 5.А1: плочката „кимва“, щом числото ѝ се смени (оттук или от стаята) ──
  const видяно = {};
  function следи() {
    ['plDayFeed', 'plDaySleep', 'plDayDiaper'].forEach(ид => {
      const е = document.getElementById(ид); if (!е || е._v32кимва) return;
      е._v32кимва = true; видяно[ид] = е.textContent;
      new MutationObserver(() => {
        if (ид === 'plDayFeed') рисувайГърда();
        if (е.textContent === видяно[ид]) return;
        видяно[ид] = е.textContent;
        const б = е.closest('.pl-day-it'); if (!б) return;
        б.classList.remove('v32d-kimni'); void б.offsetWidth; б.classList.add('v32d-kimni');
        setTimeout(() => б.classList.remove('v32d-kimni'), 700);
      }).observe(е, { childList: true, characterData: true, subtree: true });
    });
  }

  // ── 5.Н1: мини-чиповете под плочките ──────────────────────────────────
  let чипове = null;
  function рисувайЧипове() {
    if (!чипове) return;
    const сп = спиЛи();
    const сънБ = чипове.querySelector('[data-bz="son"]');
    if (сънБ) { сънБ.textContent = сп ? '🌅 Събуди се' : '😴 Заспа'; сънБ.setAttribute('aria-pressed', String(сп)); }
    // 8.6: „👶 Име ⇄“ — за кого пишат копчетата; само при второ дете
    const дБ = document.getElementById('v32dDete');
    if (дБ) { const д2 = има2(); дБ.hidden = !д2; if (д2) { const и = имеАктивно(); дБ.textContent = '👶 ' + и + ' ⇄'; дБ.setAttribute('aria-label', 'Записите са за ' + и + '. Смени детето'); } }
  }
  function монтирай() {
    const ден = document.querySelector('#plHome .pl-day');
    if (!ден) return;
    следи();
    if (!чипове || !чипове.isConnected) {
      чипове = el('div', 'v32d-bz');
      чипове.innerHTML =
        '<div class="v32d-bz-g" role="group" aria-label="Запиши хранене"><button type="button" data-bz="left" aria-label="Хранене, лява гърда">Лява</button><button type="button" data-bz="right" aria-label="Хранене, дясна гърда">Дясна</button><button type="button" data-bz="bottle" aria-label="Хранене, шише">🍼 Шише</button></div>' +
        '<div class="v32d-bz-g" role="group" aria-label="Сън"><button type="button" data-bz="son" aria-pressed="false">😴 Заспа</button></div>' +
        '<div class="v32d-bz-g" role="group" aria-label="Запиши пелена"><button type="button" data-bz="wet" aria-label="Мокра пелена">💧<small>мокра</small></button><button type="button" data-bz="dirty" aria-label="Пелена с изхождане">💩<small>пълна</small></button></div>';
      ден.insertAdjacentElement('afterend', чипове);
      const смяна = el('button', 'v32d-smyana', '🤝 Предай смяната'); смяна.type = 'button';
      смяна.addEventListener('click', предай);
      чипове.insertAdjacentElement('afterend', смяна);
      // 8.6: смяна на активното дете — същият избор като „⏳ Преди колко време?“ (bl_chas_dete)
      const дете = el('button', 'v32d-smyana v32d-dete'); дете.type = 'button'; дете.id = 'v32dDete'; дете.hidden = true;
      дете.addEventListener('click', () => {
        if (!има2()) return;
        const ново = активно() === 2 ? 1 : 2;
        try { localStorage.setItem('bl_chas_dete', JSON.stringify(ново)); } catch (e) {}
        try { document.dispatchEvent(new CustomEvent('bl:dete', { detail: ново })); } catch (e) {}
        опресни();
        съобщи({ текст: 'Записите вече са за ' + имеАктивно() + '.', безВръщане: true });
      });
      смяна.insertAdjacentElement('beforebegin', дете);
      чипове.addEventListener('click', e => {
        const б = e.target.closest('[data-bz]'); if (!б) return;
        e.stopPropagation();
        const в = б.dataset.bz;
        if (в === 'left' || в === 'right' || в === 'bottle') направи(хранене, в);
        else if (в === 'son') направи(сън);
        else направи(пелена, в);
      });
    }
    рисувайЧипове();
  }

  // ── 5.Н3: „Предай смяната“ — денят в един ред, системното „Сподели“ ────
  function смянаТекст() {
    const сега = Date.now(), ч = [];
    const име = имеАктивно() || 'Бебето';   // 8.6: на активното дете
    ч.push(име);
    const f = load('bl_feed', null);
    if (f && typeof f.t === 'number' && сега - f.t < 24 * 3600000) ч.push('яде ' + чм(f.t) + (СТРАНА[f.s] ? ' ' + СТРАНА[f.s] : ''));
    const s = сънДанни();
    if (s.open && сега - s.open <= ТАВАН_СЪН) ч.push('спи от ' + чм(s.open));
    else if (s.segs.length) ч.push('будно от ' + чм(s.segs[s.segs.length - 1].e));
    const п = (load('bl_diapers', {}) || {})[днес()];
    if (п && (+п.wet || +п.dirty)) ч.push((+п.wet || 0) + ' ' + ((+п.wet || 0) === 1 ? 'мокра' : 'мокри') + ', ' + (+п.dirty || 0) + ' с изхождане днес');
    try {
      if (window.BL_CHAS && BL_CHAS.своиДози) {
        const посл = {};
        BL_CHAS.своиДози(сега - 24 * 3600000).forEach(x => { посл[x.n] = x.ts; });
        Object.keys(посл).forEach(n => ч.push(n + ' ' + чм(посл[n])));
      }
    } catch (e) {}
    return ч.length > 1 ? ч.join(' · ') : '';
  }
  async function предай() {
    const т = смянаТекст();
    if (!т) { съобщи({ текст: 'Днес още няма записи за предаване.', безВръщане: true }); return; }
    if (navigator.share) { try { await navigator.share({ text: т }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    let ок = false; try { await navigator.clipboard.writeText(т); ок = true; } catch (e) {}
    съобщи({ текст: (ок ? 'Копирах го — пусни го на когото поема: ' : 'Ето го: ') + т, безВръщане: true });
  }

  // ── 5.Н2: нощната конзола 23:00–06:00 ─────────────────────────────────
  const нощЛи = (д = new Date()) => д.getHours() >= 23 || д.getHours() < 6;
  let конзола = null;
  function последноРед() {
    const ч = [];
    const f = load('bl_feed', null);
    if (f && typeof f.t === 'number' && Date.now() - f.t < 12 * 3600000) ч.push((СТРАНА[f.s] || 'хранене') + ' ' + чм(f.t));
    try {
      if (window.BL_CHAS && BL_CHAS.своиДози) { const д = BL_CHAS.своиДози(Date.now() - 12 * 3600000); const п = д[д.length - 1]; if (п) ч.push(п.n + ' ' + чм(п.ts)); }
    } catch (e) {}
    return ч.length ? 'Последно: ' + ч.join(' · ') : '';
  }
  function рисувайКонзола() {
    if (!конзола) return;
    const сп = спиЛи();
    const б = конзола.querySelector('[data-nk="son"]');
    if (б) { б.innerHTML = сп ? '<b>🌅</b><span>Събуди се</span>' : '<b>😴</b><span>Заспа</span>'; б.setAttribute('aria-pressed', String(сп)); }
    const р = конзола.querySelector('.v32d-nk-posl'); if (р) { const т = последноРед(); р.textContent = т; р.hidden = !т; }
  }
  // 23.12 (ББ ЛЕНД, пътят на майката на 36 м.): панелът „лява · дясна · шише · пелени“ крие цялото Начало до „Още“ → само при бебе
  //   под 1 година (което и да е от двете) или ако до 3 дни назад тя е записвала хранене/пелена. ПЪТ НАЗАД: махни „заБебе()“ от „може“.
  function заБебе() {
    const сега = Date.now(), мл = р => { const d = Date.parse(String(р || '') + 'T00:00'); return !isNaN(d) && сега - d < 365 * 864e5; };
    let в = {}; try { в = JSON.parse(localStorage.getItem('bl_baby2')) || {}; } catch (e) {}
    if (мл((load('bl_baby', {}) || {}).birth) || (има2() && мл(в.birth))) return true;
    const х = load('bl_feed', null), пд = load('bl_diapers', {}) || {};
    if (х && сега - (+х.t || 0) < 3 * 864e5) return true;
    const сп = [].concat(load('bl_feedlog', []) || [], load('bl_nursing', []) || []);   // и таймерът за кърмене
    if (сп.some(z => сега - (+(z && z.ts || z) || 0) < 3 * 864e5)) return true;
    return [0, 1, 2].some(i => { const п = пд[new Date(сега - i * 864e5).toLocaleDateString('sv-SE')]; return !!(п && (+п.wet || +п.dirty)); });
  }
  function нощ() {
    const дом = document.getElementById('plHome');
    const бебе = load('bl_baby', {}) || {};
    // гл.5 Съкр.2: кръгът „Едно денонощие“ (home.js mountDayCircle) стои само за нова мама без профил на бебе — с профил „Сега“ върши работата
    document.documentElement.classList.toggle('v32d-ima-bebe', !!бебе.birth);
    const може = !!(дом && document.querySelector('#plHome .pl-day') && бебе.birth && заБебе() && !document.documentElement.classList.contains('pl-preg'));
    const вкл = може && нощЛи() && !window.BL_NOSHT_IZKL;
    document.documentElement.classList.toggle('v32d-nosht', вкл);
    if (!вкл) { if (конзола) { конзола.remove(); конзола = null; } document.documentElement.classList.remove('v32d-nosht-oshte'); return; }
    if (!конзола || !конзола.isConnected) {
      конзола = el('section', 'v32d-nk'); конзола.setAttribute('aria-label', 'Нощни записи');
      конзола.innerHTML =
        '<div class="v32d-nk-g">' +
          '<div class="v32d-nk-b v32d-nk-hr" role="group" aria-label="Хранене"><button type="button" data-nk="left"><b>Л</b><span>лява</span></button><button type="button" data-nk="right"><b>Д</b><span>дясна</span></button><button type="button" data-nk="bottle"><b>🍼</b><span>шише</span></button></div>' +
          '<button type="button" class="v32d-nk-b" data-nk="son" aria-pressed="false"></button>' +
          '<div class="v32d-nk-b v32d-nk-pel" role="group" aria-label="Пелена"><button type="button" data-nk="wet"><b>💧</b><span>мокра</span></button><button type="button" data-nk="dirty"><b>💩</b><span>изхождане</span></button></div>' +
          '<button type="button" class="v32d-nk-b" data-nk="lamp"><b>🔦</b><span>Лампа</span></button>' +
        '</div>' +
        '<p class="v32d-nk-posl" hidden></p>' +
        '<button type="button" class="v32d-nk-oshte" aria-expanded="false">Още ▾</button>';
      дом.insertBefore(конзола, дом.firstChild);
      конзола.addEventListener('click', e => {
        const о = e.target.closest('.v32d-nk-oshte');
        if (о) { const отв = document.documentElement.classList.toggle('v32d-nosht-oshte'); о.setAttribute('aria-expanded', String(отв)); о.textContent = отв ? 'По-малко ▴' : 'Още ▾'; return; }
        const б = e.target.closest('[data-nk]'); if (!б) return;
        const в = б.dataset.nk;
        if (в === 'lamp') { if (window.BL_LAMP) BL_LAMP(); return; }
        if (в === 'left' || в === 'right' || в === 'bottle') направи(хранене, в);
        else if (в === 'son') направи(сън);
        else направи(пелена, в);
      });
    }
    рисувайКонзола();
  }

  function всичко() { монтирай(); нощ(); рисувайГърда(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(всичко, 60)); else setTimeout(всичко, 60);
  // 24.12 (преглед): смяна на детето от часовника сменяше само плочките, а „👶 Ана ⇄“ и „Събуди се“ оставаха на старото до 30 s
  document.addEventListener('bl:dete', () => { рисувайЧипове(); рисувайКонзола(); рисувайГърда(); try { if (window.BL_HOME2_SEGA) BL_HOME2_SEGA(); } catch (e) {} });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) всичко(); });
  window.addEventListener('storage', e => { if (e.key && /^bl_(feed|sleep|diapers|nursing)$/.test(e.key)) { рисувайЧипове(); рисувайКонзола(); рисувайГърда(); } });
  setInterval(() => { if (!document.hidden) всичко(); }, 30000);
  // 33 · преглед (v1049): „↺ Върни“ маха записа при ДЕТЕТО, при което е направен — и когато междувременно е сменено
  //   активното дете (чипове в „Нощта с болно дете“, часовника…). Иначе връщаше брояча на другото дете.
  //   ПЪТ НАЗАД: махни трите присвоявания.
  const подДете = (д, ф) => { const пред = принуд; принуд = д; try { return ф(); } finally { принуд = пред; } };
  const сДете = ф => (...арг) => { const дЗ = активно(); const р = ф(...арг); if (р && typeof р.върни === 'function') { const в = р.върни; р.върни = () => подДете(дЗ, в); } return р; };
  хранене = сДете(хранене); сън = сДете(сън); пелена = сДете(пелена);
  window.BL_NACHALO32 = { всичко, смянаТекст, нощЛи, запис: { хранене, сън, пелена }, съобщи, гърда };
})();
