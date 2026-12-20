// 20.12: проверка на 9-те червени от обиколката (бебе на 9 м.) — един кадър на поправка.
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const скрол = sel => `(async () => { ${п} const к = [...document.querySelectorAll(${JSON.stringify(sel)})].find(e => e.getClientRects().length); if (!к) return 'НЯМА ' + ${JSON.stringify(sel)};
  const ск = (() => { let e = к.parentElement; while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e; })();
  for (let i = 0; i < 4; i++) { if (ск) { ск.style.scrollBehavior = 'auto'; ск.scrollTop += к.getBoundingClientRect().top - 160; } else window.scrollBy(0, к.getBoundingClientRect().top - 160); await п(300); }
  return к; })()`;
const затвори = `(async () => { ${п} const х = document.querySelector('#roomOverlay .ro-close, #roClose'); if (х && х.getClientRects().length) { х.click(); await п(700); } })()`;
const стая = (име, sel) => `(async () => { ${п} await ${затвори}; MamaHelper.open(${JSON.stringify(име)}); await п(2200); ${sel ? `const к = await ${скрол(sel)}; return typeof к === 'string' ? к : (к.innerText || '').replace(/\\s+/g, ' ').slice(0, 120);` : `return 'отворена';`} })()`;
module.exports = () => ({ steps: [
  { ime: '1_mira', expr: `(async () => { ${п} const к = await ${скрол('.pl-mira')}; if (typeof к === 'string') return к; const i = к.querySelector('i'); return к.innerText.replace(/\\s+/g, ' ') + ' | лице: ' + getComputedStyle(i).backgroundPosition; })()`, wait: 900 },
  { ime: '2_tarsene', expr: `(async () => { ${п} document.getElementById('searchTrigger').click(); await п(600); const в = document.getElementById('searchInput'); в.value = 'температура'; в.dispatchEvent(new Event('input', { bubbles: true })); await п(1200);
      const р = [...document.querySelectorAll('#searchResults [data-pl-ts-k="tool"]')]; return р.length + ' инструмента: ' + р.slice(0, 3).map(б => (б.querySelector('.sr-sub') || {}).textContent + ' / арка ' + (getComputedStyle(б.querySelector('.pl-ts-arch') || б).backgroundImage.slice(0, 60))).join(' ‖ '); })()`, wait: 900 },
  { ime: '3_hrani_vrah', expr: `(async () => { ${п} document.getElementById('searchClose').click(); await п(500); return ${стая('Захранване')}; })()`, wait: 1500 },
  { ime: '4_zdrave_vrah', expr: стая('Здраве и SOS'), wait: 1500 },
  { ime: '5_termometar', expr: `(async () => { ${п} const к = await ${скрол('.jr-card')}; const т = [...document.querySelectorAll('#roRoom .jr-card')].find(c => /Термометърът/.test(c.textContent)); if (!т) return 'няма Термометърът';
      const ск = (() => { let e = т.parentElement; while (e && !(e.scrollHeight > e.clientHeight + 20)) e = e.parentElement; return e; })(); ск.scrollTop += т.getBoundingClientRect().top - 200; await п(500);
      const р = [...т.querySelectorAll('.th-row')]; return 'сгъната=' + т.classList.contains('folded') + ' · видими редове ' + р.filter(x => x.getClientRects().length).length + '/' + р.length; })()`, wait: 900 },
  { ime: '6_instrumenti_vrah', expr: стая('Инструменти'), wait: 1500 },
  { ime: '7_balonche', expr: `(async () => { ${п} await ${стая('Дневник на мама')}; const ск = (() => { let e = document.querySelector('#roRoom'); while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e; })();
      ск.dispatchEvent(new Event('scroll')); ск.scrollTop = 900; await п(1500); const ф = document.getElementById('roFab');
      const среда = 'среда: away=' + document.documentElement.classList.contains('pl-fab-away') + ' filter=' + (ф ? getComputedStyle(ф).filter : '-') + ' pe=' + (ф ? getComputedStyle(ф).pointerEvents : '-');
      ск.scrollTop = 0; await п(1500); return среда + ' | горе: away=' + document.documentElement.classList.contains('pl-fab-away'); })()`, wait: 600 }
] });
