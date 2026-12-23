// 23.12 ББ ЛЕНД · ПЪТЯТ НА МАЙКАТА: Начало + всяка стая + чат на 360 px. Мери какво ВИЖДА тя, не какво пише в кода.
// ПУСКАНЕ: node cdp_proba_dostap.js --out pm_9 --port 8920 --w 360 --h 740 --profile empty --seed v32/pm_9.json --steps v32/pat_mayka_steps.js [--theme dark]
const МЕРКИ = корен => `(() => {
  const к = document.querySelector(${JSON.stringify(корен)}) || document.body, W = innerWidth;
  const вид = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && !e.closest('[hidden]'); };
  const всички = [...к.querySelectorAll('*')].filter(вид);
  const карти = всички.filter(e => e.matches('.jr-card'));
  const скр = (() => { let e = к; while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e || document.documentElement; })();
  const име = e => (e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal === undefined ? e.className : '').split(' ').slice(0, 2).join('.') + ' „' + (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ').slice(0, 40) + '“');
  const текст = к.innerText || '';
  return {
    екрани: +(скр.scrollHeight / innerHeight).toFixed(1), карти: карти.length,
    ред: карти.slice(0, 40).map(c => { const h = c.querySelector('h3,h4,.jr-h,summary,.card-h'); return ((h || c).innerText || '').trim().split('\\n')[0].slice(0, 44) + ' ' + Math.round(c.getBoundingClientRect().height); }),
    извънЕкрана: всички.filter(e => { const r = e.getBoundingClientRect(); if (!(r.right > W + 3 || r.left < -3)) return false; for (let p = e.parentElement; p; p = p.parentElement) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX) && p !== document.body && p !== document.documentElement && p.getBoundingClientRect().right <= W + 3) return false; } return true; }).slice(0, 6).map(име),
    дребниБутони: всички.filter(e => e.matches('button,a[href],input:not([type=hidden]),select,[role=button]') && !e.closest('p') && (r => r.height < 36 || r.width < 30)(e.getBoundingClientRect())).slice(0, 8).map(e => име(e) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height)),
    счупенТекст: (текст.match(/.{0,30}(undefined|NaN|\\[object|Infinity|\\bnull\\b).{0,30}/g) || []).slice(0, 5),
    думи: текст.split(/\\s+/).length,
    латиница: [...new Set(текст.match(/[A-Za-z]{5,}/g) || [])].slice(0, 12)
  };
})()`;
const СТАИ = ['Бременност', 'Моето бебе', 'Захранване', 'Здраве и SOS', 'Дневник на мама', 'Развитие и игри', 'Инструменти', 'Жената в мен'];
module.exports = () => ({ steps: [
  { ime: '00_nachalo', expr: МЕРКИ('body'), snimka: true, wait: 900 },
  { ime: '00_nachalo2', expr: `(() => { document.documentElement.style.scrollBehavior='auto'; scrollTo(0, innerHeight * .9); return scrollY; })()`, snimka: true, wait: 700 },
  ...СТАИ.flatMap((с, i) => [
    { ime: '0' + (i + 1) + '_staya', expr: `(async () => { const п = ms => new Promise(r => setTimeout(r, ms)); scrollTo(0,0); MamaHelper.open(${JSON.stringify(с)}); await п(2000); MamaHelper.showTab('room'); await п(1100); return Object.assign({ стая: ${JSON.stringify(с)} }, ${МЕРКИ('#roRoom')}); })()`, snimka: true, wait: 500 },
    { ime: '0' + (i + 1) + '_dolu', expr: `(async () => { const п = ms => new Promise(r => setTimeout(r, ms)); let e = document.querySelector('#roRoom'); while (e && !(e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; e = e || document.documentElement; e.style.scrollBehavior = 'auto'; e.scrollTop = innerHeight * .8; await п(500); return e.scrollTop; })()`, snimka: true, wait: 500 },
    { ime: '0' + (i + 1) + '_x', expr: `(async () => { MamaHelper.close(); await new Promise(r => setTimeout(r, 600)); return 1; })()`, snimka: false }
  ])
] });
