// 20.12: проверка на жълтите/полиш поправки от обиколката, участък G1 — Моето бебе (профил baby, 9 м.).
//   Пуск: node dev/proba/cdp_proba_dostap.js --out zh_G1b --port 8912 --profile baby --steps dev/proba/zh_G1b_steps.js
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const скр = `(() => { let e = document.querySelector('#roRoom'); while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e || document.scrollingElement; })()`;
const до = txt => `(async () => { ${п} const к = [...document.querySelectorAll('#roRoom .jr-card, #roRoom section')].find(e => e.getClientRects().length && e.textContent.includes(${JSON.stringify(txt)})); if (!к) return null;
  if (к.classList.contains('folded')) { const ф = к.querySelector('.fold-btn'); if (ф) ф.click(); else к.classList.remove('folded'); await п(400); }
  const ск = ${скр}; for (let i = 0; i < 4; i++) { ск.style.scrollBehavior = 'auto'; ск.scrollTop += к.getBoundingClientRect().top - 150; await п(300); } return к; })()`;
const контраст = `((е) => { const rgb = s => (s.match(/[0-9.]+/g) || []).slice(0, 3).map(Number); const L = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  const ц = rgb(getComputedStyle(е).color), ф = [253, 248, 240]; const a = L(ц), b = L(ф); return ((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2) + ' (opacity ' + getComputedStyle(е).opacity + ', ' + getComputedStyle(е).color + ')'; })`;
module.exports = () => ({ steps: [
  { ime: '1_sega', expr: `(async () => { ${п} MamaHelper.open('Моето бебе'); await п(2600); const к = await ${до('Сега при')}; if (!к) return 'няма'; const т = к.querySelector('.pg20-size'); return 'контраст ' + ${контраст}(т); })()`, wait: 1000 },
  { ime: '2_rastezh', expr: `(async () => { ${п} const к = await ${до('Калкулатор на растежа')}; if (!к) return 'няма'; return [...к.querySelectorAll('.pl-fld')].map(л => л.querySelector('.pl-fld-t').textContent + '=' + л.querySelector('input').value).join(' · '); })()`, wait: 1000 },
  { ime: '3_rast_glavichka', expr: `(async () => { ${п} const к = await ${до('Ръст и главичка')}; if (!к) return 'няма'; return [...к.querySelectorAll('.pl-fld')].map(л => л.querySelector('.pl-fld-t').textContent + '=' + л.querySelector('input').value).join(' · '); })()`, wait: 1000 },
  { ime: '4_pregledi', expr: `(async () => { ${п} const к = await ${до('Профилактичните прегледи')}; if (!к) return 'няма'; const ред = [...к.querySelectorAll('.pg20-calrow')].find(р => /15–18/.test(р.textContent)); if (ред) { const ск = ${скр}; ск.scrollTop += ред.getBoundingClientRect().top - 300; await п(500); }
      const w = ред && ред.querySelector('.pg20-calw'); return '15–18 м.: височина ' + (w ? Math.round(w.getBoundingClientRect().height) + 'px, ширина ' + Math.round(w.getBoundingClientRect().width) : '-') + ' | годинка: ' + ([...к.querySelectorAll('.pg20-calrow')].map(р => р.innerText.replace(/\\s+/g, ' ')).find(т => /годинка/.test(т)) || '-'); })()`, wait: 1000 },
  { ime: '5_san', expr: `(async () => { ${п} const к = await ${до('Сънят днес')}; return к ? к.innerText.replace(/\\s+/g, ' ').slice(0, 260) : 'няма'; })()`, wait: 1000 },
  { ime: '6_leksikon', expr: `(async () => { ${п} const к = await ${до('Лексиконът на бебето')}; if (!к) return 'няма'; const ф = [...к.querySelectorAll('.lx-inp')]; const тати = ф.find(x => /според тати/.test((x.previousElementSibling || {}).textContent || ''));
      return ф.length + ' полета · първо: ' + (ф[0] || {}).placeholder + ' · „според тати“: ' + (тати ? тати.placeholder : 'няма (сама?)'); })()`, wait: 1000 }
] });
