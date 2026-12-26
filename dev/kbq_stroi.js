// 26.12 (v1066) · СМИЛА истинските въпроси (dev/kb_vaprosi.json: { "id-на-карта": ["въпрос", …] }) до корени → js/kbq.js.
//   node dev/kbq_stroi.js            → пише js/kbq.js
//   node dev/kbq_stroi.js --proveri  → само сверява (изход 1, ако файлът е остарял: сменен корен, стоп-дума, въпрос или изтрита карта)
//   Корените ги дава самият двигател (смДуми в js/helper.js) → няма втори речник, който да се разминава.
const fs = require('fs'), path = require('path'); const КОРЕН = path.resolve(__dirname, '..'), ФАЙЛ = path.join(КОРЕН, 'js/kbq.js');
const W = require('./pyasachnik.js').zaredi(s => { const к = "  window.BL_MATCH = (текст, стая) =>"; if (s.split(к).length !== 2) throw new Error('няма котвата BL_MATCH'); return s.replace(к, () => '  window.__СМД = смДуми;\n' + к); }, { памет: {}, безВъпроси: true });
const В = JSON.parse(fs.readFileSync(path.join(__dirname, 'kb_vaprosi.json'), 'utf8')), има = new Set(W.KB.entries.map(e => e.id));
const броя = new Map(), карти = {}; let въпроси = 0, без = 0;
for (const id of Object.keys(В).sort()) { if (!има.has(id)) { без++; continue; } const л = В[id].map(q => [...new Set(W.__СМД(q))]).filter(x => x.length); if (!л.length) continue; карти[id] = л; въпроси += л.length; for (const x of л.flat()) броя.set(x, (броя.get(x) || 0) + 1); }
const речник = [...броя.keys()].sort((a, b) => броя.get(b) - броя.get(a) || (a < b ? -1 : 1)), номер = new Map(речник.map((x, i) => [x, i.toString(36)]));
const к = {}; for (const id in карти) к[id] = карти[id].map(л => л.map(x => номер.get(x)).join(' ')).join('|');
const текст = '// Прави се от dev/kbq_stroi.js — не се пипа на ръка.\nwindow.KBQ = JSON.parse(' + JSON.stringify(JSON.stringify({ r: речник.join(' '), k: к })) + ');\n';
if (process.argv.includes('--proveri')) { const стар = fs.existsSync(ФАЙЛ) ? fs.readFileSync(ФАЙЛ, 'utf8').replace(/\r\n/g, '\n') : ''; if (стар !== текст) { console.log('🔴 js/kbq.js е остарял → node dev/kbq_stroi.js'); process.exit(1); } console.log('✅ js/kbq.js е пресен: ' + Object.keys(к).length + ' карти, ' + въпроси + ' въпроса'); }
else { fs.writeFileSync(ФАЙЛ, текст); const z = require('zlib'); console.log('карти ' + Object.keys(к).length + ' от ' + има.size + ' · въпроси ' + въпроси + ' · корени ' + речник.length + ' · непознати id ' + без + ' · ' + Math.round(текст.length / 1024) + ' KB, свито ' + Math.round(z.brotliCompressSync(текст).length / 1024) + ' KB'); }
