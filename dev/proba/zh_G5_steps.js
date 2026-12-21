// 20.12: проверка на G5 (Инструменти + Жената в мен) след поправките — по един кадър на карта (бебе на 9 м., светла тема).
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const затвори = `(async () => { ${п} const х = document.querySelector('#roomOverlay .ro-close, #roClose'); if (х && х.getClientRects().length) { х.click(); await п(700); } })()`;
const стая = име => `(async () => { ${п} await ${затвори}; MamaHelper.open(${JSON.stringify(име)}); await п(2400); const s = document.querySelector('#roTabs .st-seg[data-tab="room"]'); if (s) s.click(); await п(800); return 'отворена ' + ${JSON.stringify(име)}; })()`;
// карта по заглавие (regex като низ) → превърта я горе и връща текста ѝ
const карта = (re, разгъни) => `(async () => { ${п} document.querySelectorAll('#roRoom .jr-card').forEach(к => к.style.contentVisibility = 'visible'); await п(200);
  const к = [...document.querySelectorAll('#roRoom .jr-card, #roRoom .pl-zm, #roRoom section, #roRoom .sec-head')].find(x => new RegExp(${JSON.stringify(re)}).test((x.querySelector('.jr-title, h2, h3') || x).textContent)); if (!к) return 'НЯМА ' + ${JSON.stringify(re)};
  ${разгъни ? "if (к.classList.contains('folded')) { const h = к.querySelector('.jr-head, .jr-title'); if (h) h.click(); await п(500); }" : ''}
  let ск = к.parentElement; while (ск && !(ск.scrollHeight > ск.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(ск).overflowY))) ск = ск.parentElement;
  for (let i = 0; i < 4; i++) { if (ск) { ск.style.scrollBehavior = 'auto'; ск.scrollTop += к.getBoundingClientRect().top - 150; } await п(300); }
  return к.innerText.replace(/\\s+/g, ' ').slice(0, 260); })()`;
const и = [
  ['i_vrah', null], ['i_rechnik', 'Речник'], ['i_spisatsi', 'Моите списъци'], ['i_konvertori', 'Конвертори'], ['i_razhodi', 'Разходите'],
  ['i_kola', 'Кола и път'], ['i_chanta', 'Чанта за разходка'], ['i_cheklisti', 'Чеклисти'], ['i_pechat', 'печат|Печатаем'], ['i_kopie', 'Резервно копие'],
  ['i_iztrii', 'Изтрий всичко'], ['i_nastroiki', 'Настройки'], ['i_babata', 'бабата'], ['i_predstoi', 'Какво предстои'],
];
const ж = [
  ['z_vrah', null], ['z_nuzhda', 'От какво имаш нужда'], ['z_karta', 'Картата на деня'], ['z_mechti', 'Мечтите'], ['z_koga', 'Кога последно'],
  ['z_vie', 'Вие дв|Ти и бебето'], ['z_kadar', 'Влез в кадъра'], ['z_garderob', 'Гардеробът'], ['z_komplimenti', 'Комплиментите'], ['z_listat', 'прегледа|И още нещо'],
  ['z_zvezdi', 'Звездите и числата'],
];
module.exports = () => ({ steps: [
  { ime: 'i_otvori', snimka: false, expr: стая('Инструменти') },
  ...и.map(([ime, re]) => ({ ime, expr: re ? карта(re, true) : `'горе'`, wait: 700 })),
  { ime: 'i_tarsi_vaksin', expr: `(async () => { ${п} const в = document.querySelector('#roRoom .pl-in input, #roRoom input[type=search]'); if (!в) return 'няма полето'; let ск = в.parentElement; while (ск && !(ск.scrollHeight > ск.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(ск).overflowY))) ск = ск.parentElement; if (ск) ск.scrollTop = 0; await п(300);
      в.value = 'ваксин'; в.dispatchEvent(new Event('input', { bubbles: true })); await п(1200); const пр = в.getBoundingClientRect().bottom; const к = [...document.querySelectorAll('#roRoom .jr-card')].filter(x => x.getClientRects().length && x.offsetParent);
      return 'карти видими: ' + к.length + ' · първата на ' + (к[0] ? Math.round(к[0].getBoundingClientRect().top - пр) + ' px под полето: ' + (к[0].querySelector('.jr-title') || к[0]).textContent.trim().slice(0, 40) : '-'); })()`, wait: 700 },
  { ime: 'i_tarsi_chisti', snimka: false, expr: `(async () => { ${п} const в = document.querySelector('#roRoom .pl-in input, #roRoom input[type=search]'); if (в) { в.value = ''; в.dispatchEvent(new Event('input', { bubbles: true })); } await п(500); return 1; })()` },
  { ime: 'z_otvori', snimka: false, expr: стая('Жената в мен') },
  ...ж.map(([ime, re]) => ({ ime, expr: re ? карта(re, true) : `'горе'`, wait: 700 })),
  { ime: 'zatvori', snimka: false, expr: затвори },
] });
