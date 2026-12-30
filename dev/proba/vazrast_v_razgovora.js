// 30.12 (v1099) · ПАЗАЧ: „има температура 38“ → „на 2 месеца е“ допълва случая и НЕ отваря картата за втория месец. Останалите изпити не го виждат.
//   node dev/proba/vazrast_v_razgovora.js   → изход 1 при смяна на темата. Само чете.
const path = require('path'); process.chdir(path.resolve(__dirname, '../..'));
const v = require('../pyasachnik.js').zaredi(null, { памет: { bl_baby: JSON.stringify({ name: 'Алекс', birth: new Date(Date.now() - 280 * 864e5).toISOString().slice(0, 10), sex: 'boy' }) } });
const Т = ['има температура 38', 'кашля', 'повръща', 'хрема', 'не иска да яде', 'обрив по коремчето', 'запек', 'буди се нощем'], Д = ['на 2 месеца е', 'на 3 седмици е', 'на месец и половина е', 'на 2 годинки е', 'на 5 месеца е бебето', 'бебето е на 40 дни', 'на 8 месеца сме', 'от вчера е така'];
let лоши = [], н = 0; for (const q of Т) { const e = v.BL_MATCH(q, 'Здраве и SOS'); for (const д of Д) { н++; const r = v.BL_HOD(д, 'Здраве и SOS', { q, e, казано: new Set(), минали: [] }); if (!r || (r.вид === 'карта' && r.ръчно)) лоши.push(q + ' + ' + д + ' → ' + (r ? r.id : 'нова тема')); } }
console.log((лоши.length ? '🔴' : '✅') + ' ВЪЗРАСТ В РАЗГОВОРА: ' + (н - лоши.length) + ' от ' + н + (лоши.length ? '\n' + лоши.join('\n') : '')); process.exit(лоши.length ? 1 : 0);
