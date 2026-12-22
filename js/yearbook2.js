// ═══════════════════════════════════════════════════════════
// 📖 ГОДИШНИКЪТ — флагманът пораства (план 19, част 12.8)
//
// ☑️ 12.8.3  Мама избира КОИ страници влизат
// 💌 12.8.4  Посвещението — мама пише първата страница
// ⬇️ 12.8.5  Запази като PDF — истински файл през системния прозорец
// 🎂 12.8.6  „Годишникът на 1-вата година“ — специалният
// 🔔 12.8.7  Напомняне около рождения ден: „готов е“
//
// ⛔ 12.8.1, 12.8.2 — ГОТОВИ в yearbook.js. Не ги пипам.
//
// Обвивам BL_YEARBOOK.build (пост-обработка на страниците) и добавям
// управлението в СЪЩАТА карта в Дневника. ЗАРЕЖДА СЕ СЛЕД yearbook.js
// и СЛЕД badges2.js (той също обвива build — редът пази и неговата страница).
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (!window.BL_YEARBOOK) return;

  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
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
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const бебе = () => load('bl_baby', {});

  // страниците, които мама може да включва/изключва — по ЗАГЛАВИЕТО им
  const СТРАНИЦИ = [
    ['📸', 'Как порасна'], ['🌟', 'Първите пъти'], ['🌟 л', 'Лексиконът'],
    ['🔢', 'Числата на любовта'], ['✍️', 'Редовете на мама'],
    ['🌸', 'Годината на жената'], ['🔬', 'Какво открих за теб'], ['🏅', 'Малките победи']
  ];
  const ИЗБОР = 'bl_yb_pages';

  // ═══════════ обвивката на build ═══════════
  const оригКнига = BL_YEARBOOK.build;
  BL_YEARBOOK.build = function (реж) {
    let html = оригКнига.call(this);
    const кутия = document.createElement('div');
    кутия.innerHTML = html;

    // 12.8.3: махни страниците, които мама е изключила
    const изкл = load(ИЗБОР, {});
    кутия.querySelectorAll('.yb-page').forEach(с => {
      const з = с.querySelector('h2');
      if (!з) return;
      const име = СТРАНИЦИ.find(([, и]) => з.textContent.includes(и));
      if (име && изкл[име[1]]) с.remove();
    });

    // 12.8.4: посвещението — веднага след корицата, с почерка на мама
    const текст = String(load('bl_yb_dedic', '') || '').trim();
    if (текст) {
      const кор = кутия.querySelector('.yb-cover');
      const стр = document.createElement('div');
      стр.className = 'yb-page yb-dedic';
      стр.innerHTML = `<p class="yb-dedic-t">${esc(текст).replace(/\n/g, '<br>')}</p><p class="yb-dedic-s">— мама 💜</p>`;
      if (кор && кор.parentNode) кор.insertAdjacentElement('afterend', стр);
      else кутия.prepend(стр);
    }

    // 12.8.6: специалният режим „първата година“ — реже всичко след
    // първия рожден ден и преименува корицата
    if (реж === 'year1' && бебе().birth) {
      const първиРД = window.BL_DATE ? BL_DATE.addMonths(бебе().birth, 12) : new Date(new Date(бебе().birth).setMonth(new Date(бебе().birth).getMonth() + 12));
      // снимките: подписът „N мес.“ казва месеца
      кутия.querySelectorAll('.yb-photogrid figure').forEach(f => {
        const п = f.querySelector('figcaption');
        const м = п && п.textContent.match(/^(\d+) мес\./);
        if (м && +м[1] > 12) f.remove();
        // 32 · 2.П8: снимките на деня вече носят пълна дата (data-d) → влизат, ако са до първия рожден ден
        if (f.dataset.d) { const дд = new Date(f.dataset.d + 'T12:00:00'); if (isNaN(дд) || дд >= първиРД) f.remove(); }
        else { const дн = п && п.textContent.match(/^(\d{1,2})\.(\d{1,2})$/); if (дн) f.remove(); }
      });
      // редове с дата дд.мм.гггг — първите пъти и редовете на мама
      кутия.querySelectorAll('.pr-list li, .yb-line').forEach(р => {
        const м = р.textContent.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
        if (м && new Date(+м[3], +м[2] - 1, +м[1]) > първиРД) р.remove();
      });
      const заглавие = кутия.querySelector('.yb-cover .yb-sub');
      if (заглавие) заглавие.textContent = 'Книгата на ПЪРВАТА година 🎂';
      // 32 · 2.П7: годините на първата година — като плаката (photos.js): родено юни 2025 → „2025–2026“
      const гд = кутия.querySelector('.yb-cover .yb-year');
      if (гд) { const р = new Date(бебе().birth + 'T12:00:00'); const г2 = new Date(+първиРД - 864e5).getFullYear(); if (!isNaN(р)) гд.textContent = р.getFullYear() === г2 ? String(г2) : р.getFullYear() + '–' + г2; }
    }
    return кутия.innerHTML;
  };

  // ═══════════ управлението — в картата на годишника ═══════════
  function намериКарта(root) {
    return [...root.querySelectorAll('.jr-card')].find(c => {
      const t = c.querySelector('.jr-title');
      return t && t.textContent.includes('Годишникът');
    });
  }
  function надградиКарта(карта) {
    if (!карта || карта.querySelector('.yb2-box')) return;
    const кутия = el('div', 'yb2-box');

    // 12.8.4: посвещението
    const п = el('textarea', 'jr-paper yb2-dedic');
    п.rows = 2; п.maxLength = 400;
    п.placeholder = '💌 Посвещение за първата страница… (по желание — „За теб, който ни направи трима“)';
    п.value = load('bl_yb_dedic', '');
    п.addEventListener('input', () => save('bl_yb_dedic', п.value.slice(0, 400)));
    кутия.appendChild(п);

    // 12.8.3: изборът на страници
    const ред = el('div', 'jr-quick yb2-pages');
    const изкл = () => load(ИЗБОР, {});
    СТРАНИЦИ.forEach(([, име]) => {
      const b = el('button', 'jr-chip' + (изкл()[име] ? '' : ' on'), име);
      b.type = 'button';
      b.addEventListener('click', () => {
        const и = изкл(); и[име] = !и[име]; save(ИЗБОР, и);
        b.classList.toggle('on', !и[име]);
      });
      ред.appendChild(b);
    });
    кутия.appendChild(el('p', 'cs-note', 'Кои страници да влязат в книгата — светналите са вътре:'));
    кутия.appendChild(ред);

    // 12.8.6: специалният — щом бебето наближи/мине годинка
    const б = бебе();
    if (б.birth) {
      // 19.08: месеците идват от ЕДИН източник (BL_AGE), както навсякъде другаде —
      //   средният месец от 30.4375 дни отваряше бутона 5 дни по-рано от
      //   календарните 11 месеца, които приложението показва на екрана.
      //   ПЪТ НАЗАД: `(Date.now() - new Date(б.birth)) / (30.4375 * 86400000)`.
      const в = window.BL_AGE ? BL_AGE(б.birth) : null;
      const месеци = в ? в.ym : (Date.now() - new Date(б.birth)) / (30.4375 * 86400000);
      if (месеци >= 11) {
        const сп = el('button', 'jr-btn yb2-year1', '🎂 Годишникът на ПЪРВАТА година');
        сп.type = 'button';
        сп.addEventListener('click', () => {
          if (window.BL_EXPR) BL_EXPR.printOverlay('', BL_YEARBOOK.build('year1'), { cls: 'yb-book' });
        });
        кутия.appendChild(сп);
      }
    }

    // 12.8.5: истинският файл — системният прозорец умее „Запази като PDF“
    const pdf = el('button', 'jr-chip yb2-pdf', '⬇️ Запази като PDF');
    pdf.type = 'button';
    pdf.addEventListener('click', () => {
      if (window.BL_EXPR) BL_EXPR.printOverlay('', BL_YEARBOOK.build(), { cls: 'yb-book' });
      if (window.BL_FX) BL_FX.cheer('В прозореца за печат избери „Запази като PDF“ — и книгата е файл. 📄');
    });
    кутия.appendChild(pdf);
    карта.appendChild(кутия);
  }
  const базаДневник = window.ROOM_FEATURES && window.ROOM_FEATURES['Дневник на мама'];
  if (базаДневник) window.ROOM_FEATURES['Дневник на мама'] = root => {
    базаДневник(root);
    надградиКарта(намериКарта(root));
  };

  // ═══════════ 🔔 12.8.7 НАПОМНЯНЕТО ═══════════
  // Седмица преди рожден ден (1/2/3 г.) — един ред на „Днес“, веднъж годишно.
  const предиШни = window.BL_TODAY_EXTRAS;
  window.BL_TODAY_EXTRAS = function (baby, a) {
    let html = предиШни ? предиШни(baby, a) : '';
    if (baby && baby.birth) {
      // 🔴 19.08 (ИЗМЕРЕНО, dev/vremeto.js): и двете страни бяха МОМЕНТИ, не дни.
      //   Рожденият ден идваше „в 02:00“ (низът „YYYY-MM-DD“ се чете като полунощ
      //   по Гринуич), а „сега“ е когато мама е отворила приложението. В 01:00 на
      //   САМИЯ рожден ден Math.ceil даваше 1 и този ред пишеше „След 1 ден е
      //   големият ден“, докато на същия екран банерът вече празнуваше „1 годинка“
      //   и балоните летяха. А в западна часова зона (--zona=America/New_York)
      //   разликата е обратната: тук „Днес е големият ден“, горе — нищо.
      //   Сега и двете са ЛОКАЛНА ПОЛУНОЩ и разликата е в ЦЕЛИ дни.
      //   ПЪТ НАЗАД: `const сега = new Date()`, addMonths(baby.birth, …), Math.ceil.
      const ден0 = v => {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
        if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
        const x = new Date(v);
        return isNaN(x) ? x : new Date(x.getFullYear(), x.getMonth(), x.getDate());
      };
      const рожд = ден0(baby.birth), сега = ден0(new Date());
      if (isNaN(рожд)) return html;
      for (let г = 1; г <= 3; г++) {
        const рд = window.BL_DATE ? BL_DATE.addMonths(рожд, г * 12) : null;
        if (!рд) break;
        const дни = Math.round((рд - сега) / 86400000);
        if (дни >= 0 && дни <= 7 && load('bl_yb_remind', '') !== String(г)) {
          save('bl_yb_remind', String(г));
          html += `<div class="td-yb">📔 ${дни === 0 ? 'Днес е големият ден' : 'След ' + дни + ' ' + (дни === 1 ? 'ден' : 'дни') + ' е големият ден'} — годишникът е готов и чака в Дневника. 🎂</div>`;
          break;
        }
      }
    }
    return html;
  };

  window.BL_YEARBOOK2 = { СТРАНИЦИ };
})();
