// ═══════════════════════════════════════════════════════════
// 🖨️ ПЕЧАТАЕМАТА КУТИЯ (план 19, част 5.1) — в Инструменти
//
// 8 неща за печат живееха разпръснати из 7 различни стаи — мама нямаше
// шанс да си спомни, че „Наръчникът за близките“ е в Инструменти →
// Бабина проверка. Тук стоят на едно място. Бутонът НЕ дублира логиката
// на всяка карта (числата зависят от нейни собствени избори) — отвежда я
// точно до истинския бутон, в истинската стая, и го подсветва.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';

  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const sub = s => '<span class="jr-sub">' + s + '</span>';

  const ПЕЧАТАЕМИ = [
    { e: '🧳', label: 'План за раждане', room: 'Бременност', match: /План за раждане/ },
    { e: '⚠️', label: 'Алергия-паспорт', room: 'Захранване', match: /Алергия-паспорт/ },
    { e: '🩺', label: 'Бележка за прегледа', room: 'Здраве и SOS', match: /Бележка за прегледа/ },
    { e: '👵', label: 'Картичка за бабата', room: 'Инструменти', match: /Картичка за бабата/ },
    { e: '📅', label: 'Какво предстои (30 дни)', room: 'Инструменти', match: /Какво предстои/ },
    { e: '📄', label: 'CV на майката', room: 'Жената в мен', match: /CV на майката/ },
    { e: '📋', label: 'Досието на бебето', room: 'Лабораторията', match: /Досието/ },
    { e: '📖', label: 'Годишникът', room: 'Дневник на мама', match: /Годишник/ },
    // одит-флот П23, проход 2 №6: стаи 14-19 добавиха печатаеми, кутията
    // изостана. Заглавията са СВЕРЕНИ срещу реалните карти (грешен regex =
    // тихият провал от №16).
    { e: '🛒', label: 'Списък за пазар', room: 'Захранване', match: /Списък за пазар/ },
    { e: '📏', label: 'Ръстът на стената', room: 'Моето бебе', match: /Ръстът на стената/ },
    { e: '📓', label: 'Тетрадката', room: 'Лабораторията', match: /Тетрадката/ }
  ];

  // 🔴 11.08 (обиколка „документи и пари“): картата обещава „те отвежда ПРАВО
  //    при него“ — и не го правеше НИТО ВЕДНЪЖ, нито в чужда стая, нито в
  //    своята. Причината: скролът тръгва 60 ms след отварянето, докато картите
  //    още влизат на стъпала (.is-pending → .card-in) и височината на стаята
  //    расте; плавният скрол се прекъсва от тази пренареждаща се страница.
  //    Измерено наживо: „Картичка за бабата“ оставаше на 1990 px под сгъвката,
  //    „CV на майката“ — на 3286 px, а подсветването (.pb-flash, 1.7 сек)
  //    светваше някъде долу и загасваше, без мама изобщо да го види.
  //    Лек: моментален скрол (не се прекъсва) + втори опит, след като
  //    влизането е свършило. Проверено: 1990 px → 344 px, стабилно.
  function отидиИПечатай(п) {
    if (!window.MamaHelper) return;
    MamaHelper.open(п.room);
    let намерена = null;
    const скочи = () => {
      const cards = [...document.querySelectorAll('#roRoom .jr-card:not(.toc-card)')];
      const target = cards.find(c => { const t = c.querySelector('.jr-title'); return t && п.match.test(t.textContent); });
      if (!target) return false;
      if (target.classList.contains('folded')) { const ф = target.querySelector('.fold-btn'); if (ф) ф.click(); else target.classList.remove('folded'); }   // 26.12 (v1067): листът идва сгънат
      намерена = target;
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      return true;
    };
    setTimeout(() => {
      if (!скочи()) {
        // №16: преименувана/скрита карта → не мълчим, а казваме къде е
        if (window.BL_FX && BL_FX.cheer) BL_FX.cheer('Картата е в тази стая — превърти надолу 👇');
        return;
      }
      // вторият опит хваща изместването от влизащите карти; подсветваме чак
      // тогава, за да е под очите на мама, а не някъде извън екрана.
      setTimeout(() => {
        скочи();
        if (намерена) {
          намерена.classList.add('pb-flash');
          setTimeout(() => намерена.classList.remove('pb-flash'), 1700);
        }
      }, 450);
    }, 60);
  }

  function printBoxCard() {
    const c = card('Печатаемата кутия 🖨️ ' + sub('всичко за принтиране — на едно място'));
    c.appendChild(el('p', 'jr-privacy', 'Докосни лист, за да отидеш при него и да го принтираш.'));
    const g = el('div', 'pb-grid');
    // 🔴 05.08 (одит г14, №229): на пауза на очакването (загуба) картата „План
    //    за раждане“ вече я няма в стая Бременност — но плочката тук си стоеше
    //    и я хвърляше в стаята с „превърти надолу“ към нещо, което го няма.
    const наПауза = !!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused());
    // 20.12: G5.17 — родено бебе (и няма по-нова бременност) → „План за раждане“ отива последен, не първи.
    //   ПЪТ НАЗАД: върни `ПЕЧАТАЕМИ.forEach`.
    const роден = (() => { try {
      const б = JSON.parse(localStorage.getItem('bl_baby') || 'null') || {};
      const t = б.birth ? new Date(б.birth).getTime() : NaN;
      if (!(t <= Date.now())) return false;
      const л = window.BL_EXPECT && BL_EXPECT.lmp ? BL_EXPECT.lmp() : '';
      return !(л && new Date(л).getTime() > t);
    } catch (e) { return false; } })();
    const ред = роден ? ПЕЧАТАЕМИ.filter(п => п.room !== 'Бременност').concat(ПЕЧАТАЕМИ.filter(п => п.room === 'Бременност')) : ПЕЧАТАЕМИ;
    ред.forEach(п => {
      if (наПауза && п.room === 'Бременност') return;
      const b = el('button', 'pb-item', `<span class="pb-e">${п.e}</span><span class="pb-l">${п.label}</span><span class="pb-r">${п.room}</span>`);
      b.type = 'button';
      b.addEventListener('click', () => отидиИПечатай(п));
      g.appendChild(b);
    });
    // 23.12 · план 32, 3.Ново 2: „Вечерният ритуал“ за хладилника. Печатът живее в js/v32c-vecher.js
    //   (window.BL_VECHER.печатайРитуала — същият лист като бутона „🖨️ Печатай ритуала“ в картата), затова тук
    //   плочката печата направо, без да води до стаята. Показва се в прозореца на картата (18–72 м.; без дата — да).
    //   ПЪТ НАЗАД: махни този блок до „/3.Ново 2“.
    const ритуалМес = (() => { try {
      const б = JSON.parse(localStorage.getItem('bl_baby') || 'null') || {};
      const а = б.birth && window.BL_AGE ? window.BL_AGE(б.birth) : null;
      return а && а.devMonths != null ? Math.floor(а.devMonths) : null;
    } catch (e) { return null; } })();
    if (window.BL_VECHER && typeof BL_VECHER.печатайРитуала === 'function' && (ритуалМес == null || (ритуалМес >= 18 && ритуалМес <= 72))) {
      const b = el('button', 'pb-item pb-ritual', '<span class="pb-e">🌙</span><span class="pb-l">Вечерният ритуал</span><span class="pb-r">лента за хладилника</span>');
      b.type = 'button';
      b.addEventListener('click', () => { try { BL_VECHER.печатайРитуала(); } catch (e) { if (window.BL_FX && BL_FX.cheer) BL_FX.cheer('Печатът не тръгна — пробвай пак 💜'); } });
      g.appendChild(b);
    }
    // /3.Ново 2
    c.appendChild(g);
    return c;
  }

  // 🔴 05.08 (одит г14, №306): printbox.js се зарежда СЛЕД polish.js, тоест
  //    `база` вече включва organize() — а organize снима децата на root и
  //    пренарежда по кътчета. Като добавяхме картата СЛЕД база(root), тя
  //    оставаше извън всички кътчета: без data-blkey, без сгъване и закачане,
  //    и извън броенето „Разгледани N от M“. Правилото за нея в order4.js
  //    (/печатаема/i → 'tb') не се задействаше никога.
  //    Затова я слагаме ПРЕДИ база(root) — organize я вижда и я прибира при
  //    останалите. (Редът на <script> в index.html го вдига главният.)
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES['Инструменти'];
  if (база) window.ROOM_FEATURES['Инструменти'] = root => { root.appendChild(printBoxCard()); база(root); };
})();
