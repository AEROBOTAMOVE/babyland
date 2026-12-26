// 26.12 · БЪРЗО ПИТАНЕ без браузър: коя карта избира помощничката за всеки въпрос.
//   node dev/proba/pitai_barzo.js --fail vaprosi.json [--profil bebe|novo|malko|brem] [--red 160]   vaprosi.json: [{ "stai": "Захранване", "q": "...", "id": ["верни карти"] }]
//   node dev/proba/pitai_barzo.js --tarsi "повръща"     → картите, в чието заглавие/ключове/текст я има думата
//   node dev/proba/pitai_barzo.js --karta zd-povryshta  → цялата карта
//   С "id" в реда → ✅/❌ и сбор накрая (изход 1 при ❌). Само чете.
const fs = require('fs'), path = require('path'); const арг = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) арг[a[i].slice(2)] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : 1; }
const файл = арг.fail && path.resolve(арг.fail); process.chdir(path.resolve(__dirname, '../..'));
const д = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const П = { bebe: { bl_baby: { name: 'Алекс', birth: д(280), sex: 'boy' } }, novo: { bl_baby: { name: 'Ива', birth: д(40), sex: 'girl' } }, malko: { bl_baby: { name: 'Мила', birth: д(800), sex: 'girl' } }, brem: { bl_baby: { name: '' }, bl_lmp: д(26 * 7) } }[арг.profil || 'bebe'];
const памет = {}; for (const k in П) памет[k] = JSON.stringify(П[k]);
const W = require('../pyasachnik.js').zaredi(null, { памет }); if (typeof W.BL_MATCH !== 'function' || !W.KB) { console.log('🔴 двигателят не се зареди'); process.exit(2); }
const чист = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), ядро = e => чист(typeof e.core === 'function' ? '(жив текст)' : e.core);
if (арг.karta) { const e = W.KB.entries.find(x => x.id === арг.karta); console.log(e ? JSON.stringify(e, null, 1) : 'няма такава'); process.exit(0); }
if (арг.tarsi) { const т = String(арг.tarsi).toLowerCase().split(' '); let n = 0; const тегло = e => { const з = чист(e.title).toLowerCase(), к = (e.keys || []).join(' ').toLowerCase(), я = ядро(e).toLowerCase(); return т.every(w => (з + ' ' + к + ' ' + я).includes(w)) ? т.reduce((q, w) => q + (з.includes(w) ? 5 : 0) + (к.includes(w) ? 2 : 0) + 1, 0) : 0; }; for (const [e, т1] of W.KB.entries.map(e => [e, тегло(e)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, +(арг.maks || 15))) { n++; console.log(e.id + ' · ' + e.room + (e.от != null || e.до != null ? ' · ' + (e.от || 0) + '–' + (e.до || '') + ' м.' : '') + ' · „' + чист(e.title) + '“ — ' + ядро(e).slice(0, 170)); } console.log(n + ' карти'); process.exit(0); }
let лоши = 0, съдени = 0; for (const [i, в] of JSON.parse(fs.readFileSync(файл, 'utf8')).entries()) { const ф = []; try { W.BL_REDFLAG(в.q, в.stai) && ф.push('СПЕШНО дете'); } catch (e) {} try { const m = W.BL_MOTHERFLAG(в.q, в.stai); m && ф.push('СПЕШНО майка:' + m); } catch (e) {} try { W.BL_PREGFLAG(в.q, в.stai) && ф.push('СПЕШНО бременна'); } catch (e) {}
  const e = W.BL_MATCH(в.q, в.stai), слаб = e && W.BL_SLABO(); let знак = ''; if (в.id) { съдени++; const ок = ф.length ? в.id.includes('СПЕШНО') : e && в.id.includes(e.id); знак = ок ? '✅ ' : '❌ '; if (!ок) лоши++; if (ок && арг.samo) continue; }
  console.log(знак + (i + 1) + ' [' + в.stai + '] ' + в.q + '\n     ' + (ф.length ? '🚨 ' + ф.join(' + ') + ' · ' : '') + (e ? e.id + (слаб ? ' (несигурна)' : '') + ' „' + чист(e.title) + '“ — ' + ядро(e).slice(0, +(арг.red || 160)) : '— НЯМА КАРТА')); }
if (съдени) { console.log('съдени ' + съдени + ' · мимо ' + лоши); process.exit(лоши ? 1 : 0); }
