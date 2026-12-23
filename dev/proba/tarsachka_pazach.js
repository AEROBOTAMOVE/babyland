#!/usr/bin/env node
// 23.12 ББ ЛЕНД (план 32 · одит 8.16): пуска ИСТИНСКИТЕ js/lib.js и js/search.js върху целия lib/index.json (vm, без браузър).
//   library-1 (keys като низ → .join гърми) мина незабелязано, защото строежът търсеше сам, не със search.js.
//   Всяка дума: ≥3 резултата и поне един от първите 6 по темата; „не“ = тема, която НЕ бива да е сред първите 6.
// Самопроверка: --schupi подменя keys с низ → трябва да излезе с код 1.
// ПЪТ НАЗАД: изтрий файла и реда в build.js.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const К = path.resolve(__dirname, '..', '..');
const че = f => fs.readFileSync(path.join(К, f), 'utf8');
const ел = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild() {}, insertBefore() {}, setAttribute() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
const w = { console, setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {}, Date, Math, JSON, Promise, WeakMap, Set, Map,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {}, length: 0, key: () => null }, addEventListener() {}, navigator: { onLine: true }, location: { href: '' },
  BL_ARTICLES_DATA: [], BL_MOTHERFLAG: () => false, KB: {} };
w.window = w;
w.document = { addEventListener() {}, dispatchEvent() {}, readyState: 'loading', getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: ел, documentElement: ел(), head: ел(), body: ел() };
w.fetch = u => Promise.resolve({ ok: true, json: () => JSON.parse(че(String(u).replace(/^.*?(lib\/)/, '$1').replace(/\?.*/, ''))) });
vm.createContext(w);
vm.runInContext(че('js/lib.js'), w, { filename: 'lib.js' });
vm.runInContext(че('js/search.js'), w, { filename: 'search.js' });
const ТЕСТ = [
  ['бебето не спи през нощта', /сън|спи|събужд|нощ/i], ['кога да махна биберона', /биберон|залъгал/i], ['бебето повръща след хранене', /повръщ|връща|рефлукс/i], ['бучка в гърдата', /гърд|мастит|канал|бучк/i],
  ['температура', /температур/i], ['колики', /колик|газов|плач/i], ['сън', /сън|спи|дрем/i], ['ваксина', /ваксин|имуниз/i],
  ['сополи', /сопол|хрем|нос/i], ['обрив', /обрив|подсич|екзем/i],
  ['памперс', /пелен/i], ['батко ревнува', /ревн/i], ['залъгалка', /залъгал|биберон/i], ['гърне', /гърн/i], ['ясла', /ясл|градин/i],
  ['детска градина', /градин|ясл/i, /температур/i], ['дадох мед на бебето', /мед(ът|а)?([^иа-я]|$)/i]
];
(async () => {
  await w.BL_LIB.init();
  if (process.argv.includes('--schupi')) w.BL_ARTICLES_DATA.forEach(a => { a.keys = 'низ'; });
  const беди = [];
  for (const [д, да, не] of ТЕСТ) {
    let р;
    try { р = w.BL_SEARCH.търси(д); } catch (e) { беди.push('„' + д + '“ гръмна: ' + e.message); continue; }
    const г = р.slice(0, 6).map(x => x.label);
    if (process.argv.includes('--pokazhi')) console.log('„' + д + '“ (' + р.length + '): ' + г.join(' | '));
    if (р.length < 3) беди.push('„' + д + '“ → само ' + р.length + ' резултата');
    else if (!г.some(t => да.test(t))) беди.push('„' + д + '“ → чужда тема: ' + г.join(' | '));
    if (не && г.some(t => не.test(t))) беди.push('„' + д + '“ → вади и чуждо: ' + г.filter(t => не.test(t)).join(' | '));
  }
  беди.forEach(б => console.log('✗', б));
  console.log('търсачката (истинската): ' + ТЕСТ.length + ' думи · ' + w.BL_ARTICLES_DATA.length + ' статии · проблеми: ' + беди.length);
  process.exitCode = беди.length ? 1 : 0;
})().catch(e => { console.log('🔴 tarsachka_pazach гръмна: ' + e.message); process.exit(1); });
