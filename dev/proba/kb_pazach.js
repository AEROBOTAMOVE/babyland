#!/usr/bin/env node
// 23.12 ББ ЛЕНД (план 32 · 8.27) — ПАЗАЧЪТ НА ПОМОЩНИЧКИТЕ: същите правила като lib_pazach.js (забранени думи, дози, марки,
//   „Обновено“), но върху ЗНАНИЕТО на помощничките — всяка карта в kb.js (title, core, tip, follow) и текстовете на
//   wisdom.js / v32a-zhivi.js / helper.js (низовете, които мама вижда). Ключовете (keys) НЕ се гледат — там думите за търсене са позволени.
// Употреба: node dev/proba/kb_pazach.js [--samo-otchet]   · изход 1 = нарушение (build.js спира).
// ПЪТ НАЗАД: изтрий файла и реда в build.js.
'use strict';
const fs = require('fs'), path = require('path');
const КОРЕН = path.resolve(__dirname, '..', '..');
const { провериТекст } = require('./lib_pazach.js');
const { zaredi } = require('../pyasachnik.js');
const грешки = [];
// „кака“ като обръщение към по-голямо момиче/жена („кака“ при бабата) — позволено, както сестрата в lib_pazach
const ОБРЪЩЕНИЕ = /[„"]кака[“"]\s+(при|на|за|от)\s/i;
const W = zaredi(null);
const KB = (W.KB && W.KB.entries) || [];
for (const е of KB) {
  if (!е || !е.id) continue;
  for (const п of ['title', 'core', 'tip', 'follow']) {
    for (const [име, откъс] of провериТекст(е[п] || '')) { if (име === 'забранена дума' && ОБРЪЩЕНИЕ.test(откъс)) continue; грешки.push([е.id, име + ' (' + п + ')', откъс]); }
  }
}
// низовете във файловете на помощничките: само литерали в кавички, без коментарите и без регулярните изрази/ключовете
const ФАЙЛОВЕ = ['js/v32a-zhivi.js', 'js/wisdom.js', 'js/smalltalk.js'];
let низове = 0;
for (const ф of ФАЙЛОВЕ) {
  const п = path.join(КОРЕН, ф); if (!fs.existsSync(п)) continue;
  const код = fs.readFileSync(п, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(р => р.replace(/(^|[^:'"\\])\/\/.*$/, '$1')).join('\n');
  const re = /'((?:[^'\\\n]|\\.){12,})'|"((?:[^"\\\n]|\\.){12,})"|`((?:[^`\\]|\\.){12,})`/g; let м;
  while ((м = re.exec(код))) {
    const т = м[1] || м[2] || м[3] || ''; if (!/[а-я]{3}/i.test(т)) continue; низове++;
    const ред = код.slice(0, м.index).split('\n').length;
    for (const [име, откъс] of провериТекст(т)) грешки.push([ф + ':' + ред, име, откъс]);
  }
}
for (const [id, какво, къде] of грешки) console.log('✗', id, '·', какво, къде ? '· „' + къде + '“' : '');
console.log('пазач на помощничките: ' + KB.length + ' карти · ' + низове + ' низа · нарушения: ' + грешки.length);
process.exitCode = грешки.length && !process.argv.includes('--samo-otchet') ? 1 : 0;
