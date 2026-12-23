#!/usr/bin/env node
// 23.12 ББ ЛЕНД (план 32 · 8.17, молба на bl-info): всяка цел в ПРЕНАСОЧИ (articles.js) и всяко lib- в kb.js
//   трябва да съществува в lib/index.json (пряко или през пренасочване към съществуваща статия). Изход 1 = счупена връзка.
//   Пренасочванията се взимат, като се изпълни истинският блок от articles.js (редовете с ПРЕНАСОЧИ), не с регекс по стойности.
// ПЪТ НАЗАД: изтрий файла и реда в build.js.
'use strict';
const fs = require('fs'), path = require('path');
const КОРЕН = path.resolve(__dirname, '..', '..');
const ix = new Set(JSON.parse(fs.readFileSync(path.join(КОРЕН, 'lib', 'index.json'), 'utf8')).items.map(i => i.id));
const ред = fs.readFileSync(path.join(КОРЕН, 'js', 'articles.js'), 'utf8').split('\n');
const начало = ред.findIndex(л => /const ПРЕНАСОЧИ\s*=/.test(л));
const край = ред.findIndex((л, i) => i > начало && /window\.BL_LIB_PRENASOCHI\s*=/.test(л));
if (начало < 0 || край < 0) { console.log('🔴 lib_vrazki: не намирам блока ПРЕНАСОЧИ в articles.js'); process.exit(1); }
const ПРЕНАСОЧИ = new Function(ред.slice(начало, край).join('\n') + '\nreturn ПРЕНАСОЧИ;')();
const грешки = [];
for (const [от, към] of Object.entries(ПРЕНАСОЧИ)) if (!ix.has(към)) грешки.push('пренасочване ' + от + ' → ' + към + ' (няма я)');
const kb = fs.readFileSync(path.join(КОРЕН, 'js', 'kb.js'), 'utf8');
const kbId = new Set([...kb.matchAll(/'(lib-[0-9a-z-]+)'/g)].map(м => м[1]));
for (const id of kbId) if (!ix.has(id) && !(ПРЕНАСОЧИ[id] && ix.has(ПРЕНАСОЧИ[id]))) грешки.push('kb.js → ' + id + ' (няма я и не е пренасочена)');
for (const г of грешки) console.log('✗', г);
console.log('връзки към библиотеката: ' + Object.keys(ПРЕНАСОЧИ).length + ' пренасочвания · ' + kbId.size + ' от kb.js · счупени: ' + грешки.length);
process.exitCode = грешки.length && !process.argv.includes('--samo-otchet') ? 1 : 0;
