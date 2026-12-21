// 20.12: проверка на поправките на група G3 (Дневник на мама + Развитие и игри) — един кадър на поправка.
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const скрол = sel => `(async () => { ${п} const к = [...document.querySelectorAll(${JSON.stringify(sel)})].find(e => e.getClientRects().length); if (!к) return 'НЯМА ' + ${JSON.stringify(sel)};
  const ск = (() => { let e = к.parentElement; while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e; })();
  for (let i = 0; i < 4; i++) { if (ск) { ск.style.scrollBehavior = 'auto'; ск.scrollTop += к.getBoundingClientRect().top - 160; } else window.scrollBy(0, к.getBoundingClientRect().top - 160); await п(300); }
  return к; })()`;
const затвори = `(async () => { ${п} const х = document.querySelector('#roomOverlay .ro-close, #roClose'); if (х && х.getClientRects().length) { х.click(); await п(700); } })()`;
const стая = име => `(async () => { ${п} await ${затвори}; MamaHelper.open(${JSON.stringify(име)}); await п(2600); const т = document.querySelector('#roTabs [data-tab="room"]'); if (т && !т.classList.contains('on')) { т.click(); await п(1200); } })()`;
// картата по заглавие (без медала отпред); разгъва я, ако е сгъната
const карта = re => `(() => { const к = [...document.querySelectorAll('#roRoom .jr-card')].find(s => ${re}.test(((s.querySelector('.jr-title') || {}).textContent || '').replace(/^[^A-Za-zА-Яа-я]+/, '').trim())); if (к && к.classList.contains('folded')) { const b = к.querySelector('.fold-btn'); if (b) b.click(); } return к; })()`;
const до = к => `{ const ск = (() => { let e = ${к}.parentElement; while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e; })(); for (let i = 0; i < 4; i++) { if (ск) { ск.style.scrollBehavior = 'auto'; ск.scrollTop += ${к}.getBoundingClientRect().top - 120; } await п(300); } }`;
module.exports = () => ({ steps: [
  { ime: 'g3_2_umee', expr: `(async () => { ${п} await ${стая('Развитие и игри')}; const к = ${карта('/^Какво умее сега/')}; if (!к) return 'НЯМА картата'; ${до('к')} await п(500);
      const ред = к.querySelector('.dv-mrow'), он = ред && ред.querySelector('.jr-chip.on'); const рр = ред.getBoundingClientRect(), ор = он.getBoundingClientRect();
      return 'заглавие: ' + к.querySelector('.dv-mstitle').textContent + ' · чипът ' + он.textContent + ' вътре в лентата: ' + (ор.left >= рр.left && ор.right <= рр.right); })()` },
  { ime: 'g3_1_parvite', expr: `(async () => { ${п} const к = ${карта('/^Първите пъти/')}; if (!к) return 'НЯМА'; ${до('к')} await п(400);
      const р = к.querySelectorAll('.dv-firstbg'); return 'надписи по нашенски: ' + р.length + ' · ' + [...р].slice(0, 2).map(x => x.textContent).join(' | ') + ' · lang=' + (к.querySelector('input[type=date]') || {}).lang; })()` },
  { ime: 'g3_10_pesnichki', expr: `(async () => { ${п} const к = ${карта('/^Приспивни песнички/')}; if (!к) return 'НЯМА'; ${до('к')} await п(300);
      const преди = к.querySelectorAll('.lul-fav .jr-chip').length; const ч = к.querySelector('.jr-quick > .jr-chip'); ч.click(); await п(500);
      try { speechSynthesis.cancel(); } catch (e) {} const след = [...к.querySelectorAll('.lul-fav .jr-chip')].map(x => x.textContent);
      return 'сърца преди докосване: ' + преди + ' · след: ' + JSON.stringify(след); })()` },
  { ime: 'g3_27_darvo', expr: `(async () => { ${п} const б = document.querySelector('#roRoom .st-print'); if (!б) return 'НЯМА бутона'; return 'печат при голо дърво hidden=' + б.hidden + ' (bl_ms_done=' + localStorage.getItem('bl_ms_done') + ')'; })()`, snimka: false },
  { ime: 'g3_3_igra', expr: `(async () => { ${п} const б = await ${скрол('#roRoom .pl-ig-play')}; if (typeof б === 'string') return б; б.click(); await п(1200);
      const s = document.querySelector('.pl-ig-sheet'); const sos = s && s.querySelector('.pl-ig-112'); return 'бутон: ' + (sos && sos.outerHTML.slice(0, 140)) + ' · tel: ' + !!(s && s.querySelector('a[href^="tel:"]')) + ' · текст: ' + ((s && s.querySelector('.pl-ig-steps')) || {}).innerText; })()` },
  { ime: 'g3_3_sos_vodi', expr: `(async () => { ${п} const sos = document.querySelector('.pl-ig-sheet .pl-ig-112'); if (!sos) return 'НЯМА'; sos.click(); await п(3200);
      return 'след SOS стаята е: ' + ((document.querySelector('#roomOverlay .ro-title, #roTitle') || {}).textContent || '').trim().slice(0, 40); })()` },
  { ime: 'g3_15_sedmica', expr: `(async () => { ${п} await ${стая('Дневник на мама')}; const w = await ${скрол('#roRoom .jr-week')}; if (typeof w === 'string') return w;
      return 'дни: ' + [...w.querySelectorAll('.jr-dow')].map(x => x.textContent).join(' '); })()` },
  { ime: 'g3_12_nebe', expr: `(async () => { ${п} const к = ${карта('/^Съзвездието ти/')}; if (!к) return 'НЯМА'; ${до('к')} await п(400);
      const svg = к.querySelector('.cs-svg'); return 'небе h=' + Math.round(svg.getBoundingClientRect().height) + ' · ' + (к.querySelector('.jr-privacy') || {}).textContent + ' · бутон: ' + !!к.querySelector('.cs-go'); })()` },
  { ime: 'g3_7_glas', expr: `(async () => { ${п} const к = ${карта('/^Гласови бележки/')}; if (!к) return 'НЯМА'; ${до('к')} await п(400);
      const р = [...к.querySelectorAll('.vc-rec')].find(x => x.getClientRects().length); const ред = р.previousElementSibling; let е = р.previousElementSibling; while (е && !е.getClientRects().length) е = е.previousElementSibling;
      return 'етикет: ' + [...к.querySelectorAll('.dv-flabel')].map(x => x.textContent).join(' | ') + ' · отстъп над бутона: ' + Math.round(р.getBoundingClientRect().top - е.getBoundingClientRect().bottom) + ' px'; })()` },
  { ime: 'g3_20_pdf', expr: `(async () => { ${п} const б = await ${скрол('#roRoom .yb2-pdf')}; if (typeof б === 'string') return б; const а = б.querySelector('.pl-ar'); return 'отстъп след стрелката: ' + getComputedStyle(а).marginRight; })()` },
  { ime: 'g3_28_tamno', expr: `(async () => { ${п} document.documentElement.setAttribute('data-theme', 'dark'); await п(400); const к = ${карта('/^Подканата на деня/')} || document.querySelector('#roRoom > .jr-card:nth-of-type(4)'); ${до('к')} await п(400);
      return 'сянка: ' + getComputedStyle(к).boxShadow; })()` },
]});
