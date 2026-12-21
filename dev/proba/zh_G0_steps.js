// 20.12: проверка на жълтите/полировката G0 (начало, търсене, профил, SOS, долна лента) — бебе на 9 м.
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const горе = sel => `(() => { const е = document.querySelector(${JSON.stringify(sel)}); if (!е) return null; scrollTo(0, scrollY + е.getBoundingClientRect().top - 90); return е; })()`;
const затвориСт = `(async () => { ${п} const х = document.querySelector('#roomOverlay .ro-close, #roClose'); if (х && х.getClientRects().length) { х.click(); await п(700); } })()`;
module.exports = () => ({ steps: [
  // G0.3 лентата · G0.9 „Важно днес“
  { ime: '1_lenta', expr: `(async () => { ${п} await п(1500); const н = document.querySelector('.bottom-nav').getBoundingClientRect();
      const нп = document.getElementById('plNapomni'); return 'лента ' + Math.round(н.left) + '…' + Math.round(н.right) + ' (екран ' + innerWidth + ') · важно: ' + (нп ? нп.innerText.replace(/\\s+/g, ' ') : '-'); })()`, wait: 600 },
  // G0.9 / G0.11 — „Днес“ с „още“
  { ime: '2_dnes', expr: `(async () => { ${п} const м = document.querySelector('#todaySection .pl-dg-more[data-pl-dg="a"]'); if (м) м.click(); await п(600); ${горе('#todaySection .td-inner')}; await п(800);
      const ч = document.querySelector('#todaySection .td-cheer'); const г = document.querySelector('#todaySection .td-game strong'), т = document.querySelector('#todaySection .td-trick strong');
      return 'td-cheer видим=' + !!(ч && ч.getClientRects().length) + ' · игра strong ' + (г ? getComputedStyle(г).fontSize + ' ' + getComputedStyle(г).fontFamily.slice(0, 12) : '-') + ' · трик strong ' + (т ? getComputedStyle(т).fontSize : '-'); })()`, wait: 600 },
  // G0.17 / G0.5 — часовникът
  { ime: '3_chasovnik', expr: `(async () => { ${п} ${горе('#todaySection .ch-card')}; await п(900); const е = [...document.querySelectorAll('#todaySection .ch-emo')];
      return е.length + ' ch-emo · вътрешни видими pl-em: ' + е.filter(x => { const и = x.querySelector('.pl-em'); return и && getComputedStyle(и).display !== 'none'; }).length + ' · друго: ' + ([...document.querySelectorAll('.ch-add-b')].map(b => b.textContent).find(t => /Друго/.test(t)) || '-'); })()`, wait: 600 },
  // G0.7 / G0.8 / G0.21 — „За теб, мамо“
  { ime: '4_za_teb', expr: `(async () => { ${п} const м = document.querySelector('#todaySection .pl-dg-more[data-pl-dg="b"]'); if (м) м.click(); await п(700); ${горе('#todaySection .wk-card')}; await п(800);
      const б = document.querySelector('#todaySection .brief-txt'), q = document.querySelector('#todaySection .fd-qn'), и = document.querySelector('#todaySection .fd-qi');
      return 'Луна: ' + (б ? JSON.stringify(б.innerText) : '-') + ' · брояч: ' + (q ? q.textContent : '-') + ' · поле: ' + (и ? и.placeholder : '-'); })()`, wait: 600 },
  // G0.6 / G0.24 — „Още за Бейби Ленд“
  { ime: '5_oshte', expr: `(async () => { ${п} const с = document.querySelector('main > .netsec'); с.querySelector('.pl-svit-b').click(); await п(700);
      const ф = document.querySelector('main > .faq'); if (ф && !ф.classList.contains('pl-svit-on')) ф.querySelector('.pl-svit-b').click(); await п(500);
      const у = [...с.querySelectorAll('.net-node')]; const з = у.find(g => /Здраве/.test(g.textContent)) || у[0]; з.dispatchEvent(new MouseEvent('click', { bubbles: true })); await п(1200);
      ${горе('main > .askme')}; scrollBy(0, -260); await п(900); const пе = с.querySelector('.net-pe'), а = document.querySelector('main > .askme');
      return 'стая: ' + с.querySelector('.net-pt').textContent + ' · иконка ' + getComputedStyle(пе).backgroundImage.slice(-22) + ' ' + getComputedStyle(пе).backgroundPosition + ' · askme класове: ' + а.className + ' · долни ъгли ' + getComputedStyle(а).borderBottomLeftRadius; })()`, wait: 700 },
  // G0.2 / G0.12 / G0.20 — търсенето
  { ime: '6_tarsene', expr: `(async () => { ${п} scrollTo(0, 0); await п(300); document.getElementById('searchTrigger').click(); await п(900);
      const ч = [...document.querySelectorAll('#searchResults .sf-idea:not(.sf-recent):not(.sf-forget)')].map(b => b.dataset.q); const пов = ч.filter((x, i) => ч.indexOf(x) !== i);
      const в = document.getElementById('searchInput'); в.value = 'температура'; в.dispatchEvent(new Event('input', { bubbles: true })); await п(1600);
      const р = [...document.querySelectorAll('#searchResults .search-res')].slice(0, 6).map(б => (б.querySelector('.sr-t, b, strong') || б).textContent.trim().slice(0, 40));
      return 'чипове ' + ч.length + ', повторени: ' + JSON.stringify(пов) + ' · сгънато=' + document.getElementById('searchOverlay').classList.contains('pl-ts-pisane') + ' · списък ' + document.getElementById('searchResults').clientHeight + 'px · първите: ' + JSON.stringify(р); })()`, wait: 900 },
  // G0.19 — филтър „Статии“
  { ime: '7_statii', expr: `(async () => { ${п} const ф = [...document.querySelectorAll('#searchOverlay .pl-ts-f')].find(b => /Статии/.test(b.textContent)); if (!ф) return 'няма филтър'; ф.click(); await п(700);
      const л = document.querySelector('#searchResults .sf-found'); const т1 = л && л.textContent; const вс = document.querySelector('#searchOverlay .pl-ts-f[data-f="all"]'); вс.click(); await п(300); const т2 = л && л.textContent; ф.click(); await п(500);
      return 'Статии: „' + т1 + '“ · Всичко: „' + т2 + '“'; })()`, wait: 600 },
  // G0.4 / G0.23 — SOS
  { ime: '8_sos', expr: `(async () => { ${п} document.getElementById('searchClose').click(); await п(600); BL_SOS_CENTER.open(); await п(1200);
      const пн = document.querySelector('.sos-ov .sos-panel'); пн.scrollTop = пн.scrollHeight; await п(600); const н = [...document.querySelectorAll('.sos-ov .sos-big')].find(a => /насилие/.test(a.textContent));
      return 'outline: ' + getComputedStyle(пн).outlineStyle + ' · ::before: ' + getComputedStyle(пн, '::before').content + ' · насилие: ' + JSON.stringify(н ? н.innerText.split('\\n')[0] : '-'); })()`, wait: 600 },
  // G0.13 / G0.14 / G0.22 / G0.27 — профилът
  { ime: '9_profil', expr: `(async () => { ${п} const х = document.querySelector('.sos-ov .sos-x, .sos-ov [aria-label*="Затвори"], .sos-ov .sos-close'); if (х) х.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await п(700);
      document.getElementById('bnProfile').click(); await п(2200); const с = document.querySelector('.prof-sub'); const р = [...document.querySelectorAll('.prof-fam')].find(x => /Алекс/.test(x.textContent)); const и = р && р.querySelector('.prof-fame > .pl-em');
      return 'под името: ' + JSON.stringify(с && с.innerText) + ' · дете в реда: ' + (и ? getComputedStyle(и).backgroundImage.slice(-22) + ' ' + getComputedStyle(и).backgroundPosition : '-') + ' · визитка: ' + (document.querySelector('.pl-pv-av') ? document.querySelector('.pl-pv-av').style.backgroundImage.slice(-22) + ' ' + document.querySelector('.pl-pv-av').style.backgroundPosition : '-'); })()`, wait: 600 },
  { ime: '10_danni', expr: `(async () => { ${п} const h = [...document.querySelectorAll('.prof-overlay h4')].find(x => /Данните ми/.test(x.textContent)); const к = h.closest('.prof-card'); const ск = document.querySelector('.prof-overlay .prof-box') || document.querySelector('.prof-overlay');
      let е = к.parentElement; while (е && !(е.scrollHeight > е.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(е).overflowY))) е = е.parentElement; if (е) е.scrollTop += к.getBoundingClientRect().top + 420; await п(900);
      const л = [...document.querySelectorAll('.prof-overlay .prof-legal')].map(x => x.innerText).find(t => /Смяна на телефон/.test(t));
      return 'жълти кутии: ' + к.querySelectorAll('.prof-warn').length + ' · „Копчето е в“: ' + /Копчето е в/.test(к.innerText) + ' · ТОЗИ: ' + /ТОЗИ/.test(к.innerText) + ' · бележка: ' + JSON.stringify(л || '-'); })()`, wait: 600 },
  // G0.18 — „Виж всички ›“ в „Нашият ден“
  { ime: '11_vij_vsichki', expr: `(async () => { ${п} const х = document.querySelector('.prof-overlay .prof-close'); if (х) х.click(); await п(800); scrollTo(0, 0); await п(300);
      const б = document.querySelector('#plHome .pl-all[data-room="Моето бебе"]'); if (!б) return 'няма бутон'; б.click(); await п(5500);
      const к = [...document.querySelectorAll('#roRoom .jr-card')].find(c => /Денят на един кръг/.test((c.querySelector('.jr-title') || c).textContent));
      return к ? 'картата „Денят на един кръг“ top=' + Math.round(к.getBoundingClientRect().top) : 'няма картата'; })()`, wait: 600 },
] });
