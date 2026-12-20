// 20.12: червените в „Бременност“ (27-ма седмица): триместър, ръст, „отваря се на 28-ма“.
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const скрол = txt => `(async () => { ${п} const к = [...document.querySelectorAll('#roRoom .jr-card')].find(e => e.getClientRects().length && e.textContent.includes(${JSON.stringify(txt)})); if (!к) return 'НЯМА ' + ${JSON.stringify(txt)};
  const ск = (() => { let e = к.parentElement; while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e; })();
  for (let i = 0; i < 4; i++) { ск.style.scrollBehavior = 'auto'; ск.scrollTop += к.getBoundingClientRect().top - 160; await п(300); }
  return (к.innerText || '').replace(/\\s+/g, ' ').slice(0, 200); })()`;
module.exports = () => ({ steps: [
  { ime: '1_vrah', expr: `(async () => { ${п} MamaHelper.open('Бременност'); await п(2400); const т = document.querySelector('#roRoom').innerText; return (т.match(/ТАЗИ СЕДМИЦА[^\\n]*\\n?[^\\n]*\\n?[^\\n]*/i) || [''])[0].replace(/\\s+/g, ' ') + ' ‖ ' + (т.match(/[0-9]+-ма седмица[^\\n]*/) || [''])[0] + ' ‖ см: ' + (т.match(/[0-9]+[,.][0-9] см/g) || []).slice(0, 4).join(', '); })()`, wait: 1200 },
  { ime: '2_chanta', expr: скрол('Чанта за родилния дом'), wait: 1200 }
] });
