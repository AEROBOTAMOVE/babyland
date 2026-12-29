// 29.12 (v1093) · СЛЕДВАЩИТЕ ВЪПРОСИ: dev/kb_sledvasht.json { "id-на-карта": [ { q: ["колко дни трае", …], t: "готов отговор" | id: "карта" }, … ] } → js/kbs.js
//   node dev/kbs_stroi.js            → пише js/kbs.js
//   node dev/kbs_stroi.js --proveri  → само сверява (изход 1: остарял файл, липсваща карта, дълъг отговор, празен въпрос)
//   ПЪТ НАЗАД: махни <script src="js/kbs.js"> от index.html — разговорът върви както преди.
const fs = require('fs'), path = require('path'); const КОРЕН = path.resolve(__dirname, '..'), ФАЙЛ = path.join(КОРЕН, 'js/kbs.js');
const { провериТекст } = require('./proba/lib_pazach.js');
const W = require('./pyasachnik.js').zaredi(s => { const к = '  window.BL_SLED ='; if (s.split(к).length !== 2) throw new Error('няма котвата BL_SLED'); return s.replace(к, () => '  window.__СЛД = слДуми;\n' + к); }, { памет: {}, безВъпроси: true }), има = new Set(W.KB.entries.map(e => e.id));
const В = JSON.parse(fs.readFileSync(path.join(__dirname, 'kb_sledvasht.json'), 'utf8')); const лоши = [], изх = {}; let н = 0, вар = 0, към = 0;
for (const id of Object.keys(В).sort()) {
  if (!има.has(id)) { лоши.push(id + ' · няма такава карта'); continue; }
  изх[id] = В[id].map(x => {
    н++; вар += x.q.length; if (!x.q.length || x.q.some(q => !String(q).trim())) лоши.push(id + ' · празен въпрос');
    if (x.id) { към++; if (!има.has(x.id) || x.id === id) лоши.push(id + ' → ' + x.id + ' · няма такава карта или сочи себе си'); return { q: x.q, id: x.id }; }
    if (!x.t || x.t.length > 300) лоши.push(id + ' · „' + x.q[0] + '“ · отговорът липсва или е над 300 знака');
    for (const [име, откъс] of провериТекст((x.t || '') + ' · ' + x.q[0])) лоши.push(id + ' · „' + x.q[0] + '“ · ' + име + ' · ' + откъс);
    return { q: x.q, t: x.t };
  });
}
if (лоши.length) { console.log('🔴 следващите въпроси: ' + лоши.length + ' нарушения\n' + лоши.slice(0, 40).join('\n')); process.exit(1); }
// надписът на бутона: „по добре“ → „по-добре“, „най често“ → „най-често“, „витамин д“ → „витамин Д“
const бутон = s => s.replace(/(^|\s)най (?=[а-я])/g, "$1най-").replace(/(^|\s)по (?=(добр|рано|ранн|късн|лек|лесн|бърз|долн|горн|чест|рядк|малк|малъ|голям|голем|дълг|спокой|топл|хладн|силн|слаб|мног|едр|безопас|висок|ниск|нисък|зле|приятн|кротк|тих|гъст|евтин)[а-яѝ]*)/g, "$1по-").replace(/витамин ([бвгдк])(?![а-я])/g, (м, б) => "витамин " + б.toUpperCase());
const броя = new Map(), смл = {}; for (const id in изх) смл[id] = изх[id].map(x => [бутон(x.q[0]), [...new Set(x.q.map(q => [...W.__СЛД(q).keys()].join(' ')).filter(Boolean))], x.id ? '@' + x.id : x.t]);
for (const id in смл) for (const x of смл[id]) for (const л of x[1]) for (const д of л.split(' ')) броя.set(д, (броя.get(д) || 0) + 1);
const речник = [...броя.keys()].sort((a, b) => броя.get(b) - броя.get(a) || (a < b ? -1 : 1)), номер = new Map(речник.map((x, i) => [x, i.toString(36)]));
for (const id in смл) for (const x of смл[id]) x[1] = x[1].map(л => л.split(' ').map(д => номер.get(д)).join(' ')).join('|');
const текст = '// Прави се от dev/kbs_stroi.js — не се пипа на ръка.\nwindow.KBS = JSON.parse(' + JSON.stringify(JSON.stringify({ r: речник.join(' '), t: смл })) + ');\n';
if (process.argv.includes('--proveri')) { const стар = fs.existsSync(ФАЙЛ) ? fs.readFileSync(ФАЙЛ, 'utf8').replace(/\r\n/g, '\n') : ''; if (стар !== текст) { console.log('🔴 js/kbs.js е остарял → node dev/kbs_stroi.js'); process.exit(1); } console.log('✅ js/kbs.js е пресен: ' + Object.keys(изх).length + ' теми, ' + н + ' следващи въпроса'); }
else { fs.writeFileSync(ФАЙЛ, текст); console.log('теми ' + Object.keys(изх).length + ' · следващи въпроси ' + н + ' (към карти ' + към + ') · начини на казване ' + вар + ' · ' + Math.round(текст.length / 1024) + ' KB, свито ' + Math.round(require('zlib').brotliCompressSync(текст).length / 1024) + ' KB'); }
