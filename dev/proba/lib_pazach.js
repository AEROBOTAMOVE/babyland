#!/usr/bin/env node
// 22.12 (план 32 · гл.4 Поправка 7) — ПАЗАЧЪТ НА БИБЛИОТЕКАТА (bl-info).
// Проверява lib/index.json (t, s, o) и телата в lib/*.json преди строежа. Ключовете k НЕ се гледат (там думите
// за търсене са разрешени). Изход 1 = има нарушение → build.js да спре. Изход 0 = чисто.
// Употреба: node dev/proba/lib_pazach.js [--samo-otchet]
// ПЪТ НАЗАД: файлът е нов и самостоятелен — изтрий го и реда в build.js, който го вика.
'use strict';
const fs = require('fs');
const path = require('path');
const КОРЕН = path.resolve(__dirname, '..', '..');
const LIB = path.join(КОРЕН, 'lib');

// \b не работи с кирилица в JS → граници „не-буква“.
const Б = '(^|[^а-яА-ЯёЁa-zA-Z])';
const К = '(?=$|[^а-яА-ЯёЁa-zA-Z])';
const ПРАВИЛА = [
  ['забранена дума', new RegExp(Б + '(каки|кака|аки|акото|акане|акаш|акат|акало|ака)' + К, 'i')],
  ['доза в mg/ml', /\d+(?:[.,]\d+)?\s*(?:mg|мг|ml|мл)(?![а-яa-z])/i],
  ['марка лекарство', new RegExp(Б + '(нурофен|панадол|калпол|аналгин|бруфен|ефералган|перфалган|nurofen|panadol|calpol)' + К, 'i')],
  ['„Обновено“', /Обновено/],
];
// „аспирин“ е родово име и в библиотеката стои само като забрана („не на деца“) — не е марка.
// „кака“ = по-голямата сестра („батко или кака“) — позволено, щом до нея има батко/брат/сестра.
const СЕСТРА = /(батко|брат|сестр)[^.\n]{0,25}кака|кака[^.\n]{0,25}(батко|брат|сестр)/i;
// батерията е за 112 (изгаря за часове — RCH), не за Токсикологията → не е в правилото.
const ОТРАВЯНЕ = /отравя|глътна (?:препарат|лекарств|таблет)|погълна|токсиколог/i;
const ТОКС = /02\s?9154\s?233/;

// 23.12 (блогът): същите правила върху произволен текст — dev/blog/stroi_blog.js ги вика за всяка страница.
//   Връща масив [име, откъс]; празен = чисто. Пускането като процес (build.js) е непроменено.
function провериТекст(текст, заглавие) {
  const г = []; текст = String(текст || '');
  for (const [име, re] of ПРАВИЛА) {
    const м = текст.match(re);
    if (м && име === 'забранена дума' && /^кака$/i.test(м[2]) && СЕСТРА.test(текст.slice(Math.max(0, м.index - 30), м.index + 40))) continue;
    if (м) г.push([име, текст.slice(Math.max(0, м.index - 30), м.index + м[0].length + 30).replace(/\s+/g, ' ')]);
  }
  if (заглавие && ОТРАВЯНЕ.test(заглавие) && !ТОКС.test(текст)) г.push(['отравяне без 02 9154 233', заглавие]);
  return г;
}

function main() {
  const само = process.argv.includes('--samo-otchet');
  const ix = JSON.parse(fs.readFileSync(path.join(LIB, 'index.json'), 'utf8'));
  const тела = {};
  for (const f of new Set(ix.items.map(i => i.f))) Object.assign(тела, JSON.parse(fs.readFileSync(path.join(LIB, f), 'utf8')));
  const грешки = [];
  for (const it of ix.items) {
    const полета = { t: it.t || '', s: it.s || '', o: it.o || '', тяло: тела[it.id] || '' };
    if (!тела[it.id]) грешки.push([it.id, 'няма тяло в ' + it.f, '']);
    for (const [име, re] of ПРАВИЛА) {
      for (const [п, текст] of Object.entries(полета)) {
        const м = текст.match(re);
        if (м && име === 'забранена дума' && /^кака$/i.test(м[2]) && СЕСТРА.test(текст.slice(Math.max(0, м.index - 30), м.index + 40))) continue;
        if (м) { const и = Math.max(0, м.index - 30); грешки.push([it.id, име + ' (' + п + ')', текст.slice(и, м.index + м[0].length + 30).replace(/\s+/g, ' ')]); }
      }
    }
    // статия ЗА отравяне (по заглавието) трябва да носи номера на Токсикологията
    if (ОТРАВЯНЕ.test(it.t) && !ТОКС.test(полета.тяло)) грешки.push([it.id, 'отравяне без 02 9154 233', it.t]);
  }
  for (const [id, какво, къде] of грешки) console.log('✗', id, '·', какво, къде ? '· „' + къде + '“' : '');
  console.log('пазач: ' + ix.items.length + ' статии · нарушения: ' + грешки.length);
  process.exitCode = грешки.length && !само ? 1 : 0;
}
if (require.main === module) main();
module.exports = { провериТекст };
