// 20.12: проверка на жълтите/полиш поправки от обиколката, участък G2 — „Захранване“ и „Здраве и SOS“ (бебе на 9 м.).
//   Пуск: node dev/proba/cdp_proba_dostap.js --out zh_G2 --port 8912 --profile baby --steps dev/proba/zh_G2_steps.js
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const скр = `(() => { let e = document.querySelector('#roRoom'); while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e || document.scrollingElement; })()`;
// картата по текст в заглавието: разгъва я, ако е сгъната, и я докарва под лентата
const до = txt => `(async () => { ${п} const к = [...document.querySelectorAll('#roRoom .jr-card')].find(e => e.getClientRects().length && ((e.querySelector('.jr-title') || {}).textContent || '').includes(${JSON.stringify(txt)})); if (!к) return null;
  if (к.classList.contains('folded')) { const б = к.querySelector('.fold-btn'); if (б) б.click(); await п(400); }
  const ск = ${скр}; for (let i = 0; i < 4; i++) { ск.style.scrollBehavior = 'auto'; ск.scrollTop += к.getBoundingClientRect().top - 150; await п(300); } return к; })()`;
const стая = име => `(async () => { ${п} const х = document.querySelector('#roomOverlay .ro-close, #roClose'); if (х && х.getClientRects().length) { х.click(); await п(700); } MamaHelper.open(${JSON.stringify(име)}); await п(2400); return 1; })()`;
module.exports = () => ({ steps: [
  // Захранване: плочките (G2.23), картата с надпис (G2.21)
  { ime: '01_hrani_vrah', expr: `(async () => { ${п} await ${стая('Захранване')}; const т = [...document.querySelectorAll('#roRoom .sec-chip .pl-tl')].map(x => JSON.stringify(x.textContent)).join(' ');
      const м = document.querySelector('#roTabs .st-map'); return 'плочки: ' + т + ' | карта: ' + (м ? м.innerText.trim() + ' ' + Math.round(м.getBoundingClientRect().width) + 'px' : '-'); })()`, wait: 900 },
  // дъгата (G2.22)
  { ime: '02_daga', expr: `(async () => { ${п} const к = await ${до('Дъгата на седмицата')}; if (!к) return 'няма'; const р = к.querySelector('.rb-row'); const б = [...р.children].map(x => Math.round(x.getBoundingClientRect().top)); return 'редове на бутоните: ' + [...new Set(б)].length + ' · ' + б.join(','); })()`, wait: 900 },
  // „Нашето меню“: избран друг ден (G2.24)
  { ime: '03_menu_den', expr: `(async () => { ${п} const д = [...document.querySelectorAll('.pl-hr .pl-hr-d')]; if (!д.length) return 'няма дни'; const ск = ${скр}; д[0].scrollIntoView({ block: 'center' }); await п(300);
      const друг = д.find(x => !x.classList.contains('is-today')); друг.click(); await п(600);
      return д.map(x => x.textContent.trim() + (x.classList.contains('pl-gel') ? '[гел]' : '') + (x.classList.contains('is-today') ? '[днес]' : '') + (x.getAttribute('aria-pressed') === 'true' ? '[избран]' : '')).join(' '); })()`, wait: 900 },
  // „Меню за седмицата“ (G2.25)
  { ime: '04_menu_sedmica', expr: `(async () => { ${п} const к = await ${до('Меню за седмицата')}; if (!к) return 'няма'; const п2 = [...к.querySelectorAll('p.jr-privacy')].find(x => /Докосни ден/.test(x.textContent)); return (к.querySelector('.jr-sub') || {}).textContent + ' | отстъп: ' + (п2 ? getComputedStyle(п2).marginTop + (п2.hidden ? ' (скрита)' : '') : '-'); })()`, wait: 900 },
  // Календарът: „Мои“ празно (G2.7) + „Готови ли сме“ след календара и сгъната (G2.26)
  { ime: '05_kalendar_moi', expr: `(async () => { ${п} const к = await ${до('Календар на храните')}; if (!к) return 'няма'; const ч = [...к.querySelectorAll('.fd-filter .jr-chip')].find(x => x.textContent.trim() === 'Мои'); ч.click(); await п(500);
      const к2 = await ${до('Календар на храните')}; const кар = [...document.querySelectorAll('#roRoom .jr-card')]; const иК = кар.indexOf(к), иГ = кар.findIndex(x => /Готови ли сме/.test((x.querySelector('.jr-title') || {}).textContent || ''));
      const г = кар[иГ]; return 'бележка: ' + JSON.stringify(к.querySelector('.fd-agenote').textContent) + ' скрита=' + к.querySelector('.fd-agenote').hidden + ' | мрежа: ' + к.querySelector('.fd-grid').innerText.trim() + ' | готовност след календара=' + (иГ > иК) + ' сгъната=' + (г && г.classList.contains('folded')); })()`, wait: 900 },
  // BLW (G2.8)
  { ime: '06_blw', expr: `(async () => { ${п} const к = await ${до('пюрета')}; return к ? к.querySelector('.jr-title').textContent.trim() + ' | ' + к.querySelector('.bw-head').innerText.replace(/\\s+/g, ' ') : 'няма'; })()`, wait: 900 },
  // Здраве: заглавия на групите (G2.13)
  { ime: '07_zdrave_grupi', expr: `(async () => { ${п} await ${стая('Здраве и SOS')}; const х = document.querySelector('#roRoom .sec-head'); const ск = ${скр}; ск.scrollTop += х.getBoundingClientRect().top - 200; await п(500);
      return [...document.querySelectorAll('#roRoom .sec-head')].map(x => x.textContent.trim().replace(/\\s+/g, ' ') + ' фон=' + getComputedStyle(x).backgroundColor).join(' | '); })()`, wait: 900 },
  // Температурен дневник: 38,4 → „↺ Върни“ (G2.3, G2.5)
  { ime: '08_temp_varni', expr: `(async () => { ${п} const к = await ${до('Температурен дневник')}; if (!к) return 'няма'; const в = к.querySelector('input.jr-word'); в.value = '38,4'; в.dispatchEvent(new Event('input', { bubbles: true }));
      [...к.querySelectorAll('button')].find(x => /Запиши/.test(x.textContent)).click(); await п(700);
      const у = к.querySelector('.tp-undo'); return 'подсказка: ' + в.placeholder + ' | ' + (к.querySelector('.cs-note') || {}).textContent + ' | върни: ' + (у && !у.hidden ? у.innerText.trim() : 'НЯМА'); })()`, wait: 900 },
  { ime: '09_temp_sled_varni', expr: `(async () => { ${п} const к = await ${до('Температурен дневник')}; const б = к.querySelector('.tp-undo button'); б.click(); await п(600); return 'след върни: bl_temps=' + localStorage.getItem('bl_temps') + ' | ' + (к.querySelector('.tp-box') || {}).innerText; })()`, wait: 900 },
  // Дневник на даденото: запис → „↻ Пак сега“ → въпрос (G2.4), дата (G2.20), 🗑 (G2.12)
  { ime: '10_meds', expr: `(async () => { ${п} const к = await ${до('Дневник на даденото')}; if (!к) return 'няма'; const в = к.querySelector('input.jr-word'); в.value = 'Парацетамол по лекаря';
      [...к.querySelectorAll('button')].find(x => /\\+ Сега/.test(x.textContent)).click(); await п(700);
      const пак = [...к.querySelectorAll('.jr-quick button')].find(x => /Пак сега/.test(x.textContent)); пак.click(); await п(600);
      const в2 = к.querySelector('.md-pak'); const ред = к.querySelector('.nt-row .nt-meta span');
      return 'чип: ' + пак.textContent.trim() + ' | въпрос: ' + (в2 && !в2.hidden ? в2.innerText.replace(/\\s+/g, ' ') : 'НЯМА') + ' | дата: ' + (ред ? ред.textContent : '-') + ' | записи: ' + JSON.parse(localStorage.getItem('bl_meds') || '[]').length; })()`, wait: 900 },
  // Нощта с болно дете (G2.6, G2.18) + Болничният епизод (G2.5, G2.17)
  { ime: '11_epizod', expr: `(async () => { ${п} const к = await ${до('Болничният епизод')}; return к ? к.innerText.replace(/\\s+/g, ' ').slice(0, 220) : 'няма'; })()`, wait: 900 },
  { ime: '12_nosht', expr: `(async () => { ${п} const к = await ${до('Нощта с болно дете')}; return к ? к.innerText.replace(/\\s+/g, ' ').slice(0, 260) + ' | бутон: ' + !!к.querySelector('.nk-chas') : 'няма'; })()`, wait: 900 },
  // Аптечката: надпис на срока (G2.9)
  { ime: '13_aptechka', expr: `(async () => { ${п} const к = await ${до('Аптечката вкъщи')}; if (!к) return 'няма'; const л = к.querySelector('.ph-date-l'); if (л) { const ск = ${скр}; ск.scrollTop += л.getBoundingClientRect().top - 300; await п(400); } return 'надпис: ' + (л ? л.textContent : 'НЯМА'); })()`, wait: 900 },
  // Първа помощ → Задавяне (G2.11)
  { ime: '14_zadavyane', expr: `(async () => { ${п} BL_FIRSTAID.open('zadavi'); await п(700); const о = document.getElementById('faOverlay'); return [...о.querySelectorAll('.fa-steps li')].map((x, i) => (i + 1) + '. ' + x.textContent.slice(0, 50)).join(' / ') + ' | бутон: ' + !!о.querySelector('.fa-go'); })()`, wait: 900 },
  { ime: '15_reanim_ot_zadav', expr: `(async () => { ${п} const о = document.getElementById('faOverlay'); о.querySelector('.fa-go').click(); await п(700); const т = о.querySelector('.fa-title').textContent; о.querySelector('#faClose').click(); await п(300); return 'отвори: ' + т; })()`, wait: 600 },
  // Начало: часовникът празен (G2.27) и „↺ Върни“ прибира числата (G2.28)
  { ime: '16_chasovnik', expr: `(async () => { ${п} const х = document.querySelector('#roomOverlay .ro-close, #roClose'); if (х && х.getClientRects().length) { х.click(); await п(900); }
      const к = document.querySelector('#todaySection .ch-card'); if (!к) return 'няма часовник'; к.scrollIntoView({ block: 'start' }); await п(500);
      return [...к.querySelectorAll('.ch-row')].map(р => р.dataset.id + '=' + JSON.stringify(р.querySelector('.ch-kolko').textContent)).join(' '); })()`, wait: 900 },
  { ime: '17_chas_varni', expr: `(async () => { ${п} const р = [...document.querySelectorAll('#todaySection .ch-row')].find(x => x.dataset.id === 'nurofen'); if (!р) return 'няма ред Ибупрофен';   /* Парацетамол вече е „току-що“ от дневника на даденото → 60 s въпрос */
      р.querySelector('.ch-hit').click(); await п(700); const нОтв = !р.querySelector('.ch-set').hidden; const гр = р.querySelector('.ch-set-grp'); const гТ = гр ? Math.round(гр.getBoundingClientRect().top) + '/' + Math.round(р.querySelector('.ch-set-row').getBoundingClientRect().top) : '-';
      р.querySelector('.ch-varni .ch-cancel').click(); await п(600);
      return 'числа отворени след запис=' + нОтв + ' · група top/ред top=' + гТ + ' · след ↺: отворени=' + !р.querySelector('.ch-set').hidden + ' · ' + р.querySelector('.ch-kolko').textContent; })()`, wait: 900 },
] });
