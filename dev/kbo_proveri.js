// пази js/kbo.js: карта има ли я · текстът минава ли пазача · до 260 знака · не съвпада ли с началото на картата · колко записани въпроса хваща
//   node dev/kbo_proveri.js [--spisak]
const fs = require('fs'), path = require('path'), К = path.resolve(__dirname, '..'); const { провериТекст } = require('./proba/lib_pazach.js');
const W = require('./pyasachnik.js').zaredi(null, { памет: {}, безВъпроси: true }), Q = JSON.parse(fs.readFileSync(path.join(__dirname, 'kb_vaprosi.json'), 'utf8'));
global.window = {}; eval(fs.readFileSync(path.join(К, 'js/kbo.js'), 'utf8')); const О = window.BL_PURVO_VSICHKI, лоши = []; let хв = 0, вид = 0;
for (const id in О) { const e = W.KB.entries.find(x => x.id === id); if (!e) { лоши.push(id + ' · няма такава карта'); continue; }
  const в = [...new Set((Q[id] || []).concat(e.keys || [], e.q || []))]; О[id].forEach(([re, t], i) => { вид++; const н = в.filter(q => window.BL_PURVO(id, q) === t); хв += н.length;
    if (!н.length) console.log('бележка: ' + id + ' #' + i + ' няма записан въпрос, само за свободно питане'); if (!t || t.length > 260) лоши.push(id + ' #' + i + ' · дължина ' + (t || '').length);
    for (const [име, откъс] of провериТекст(t)) лоши.push(id + ' · ' + име + ' · ' + откъс); if (process.argv[2] === '--spisak') console.log(id + '#' + i + ' → ' + t.slice(0, 60) + ' || ' + н.join(' | ')); }); }
console.log(лоши.length ? '🔴 ' + лоши.join('\n') : `✅ първи отговори: ${Object.keys(О).length} карти, ${вид} вида питане, ${хв} записани въпроса`); process.exit(лоши.length ? 1 : 0);
