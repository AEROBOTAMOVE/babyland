// ═══ ПАЗАЧ: ДВЕ ДЕЦА И ТЕМПЕРАТУРАТА (23.12.2026, v1049) ═══
// Чатът без браузър (dev/pyasachnik.js) + истинските store.js (BL_DK, BL_BEBE) и v32a-zhivi.js. Само чете.
// Пази: треската се съди по детето, за което се говори; голямото не заглушава новороденото; 40° не е „не е спешна“;
//   неизвестна възраст не се успокоява. Пускане: node dev/dve_deca.js → „✅ … 0“ или изход 1.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { zaredi } = require('./pyasachnik.js'); const R = path.resolve(__dirname, '..');
const д = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toLocaleDateString('sv-SE'); };
function направи(мем) {
  const W = zaredi(null, { памет: мем, домБогат: true });
  const st = fs.readFileSync(R + '/js/store.js', 'utf8'); vm.runInContext(st.slice(st.indexOf('window.BL_DK = function'), st.indexOf('window.BL_STORE = {')), W);
  const L = k => { try { return JSON.parse(W.localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const има = () => { const v = L('bl_baby2'); return !!((v.name || '').trim() || v.birth || v.d); }, дете = () => (има() && L('bl_chas_dete') === 2 ? 2 : 1);
  W.BL_BABY2 = { get: () => L('bl_baby2'), has: има, 'име': п => ((L('bl_baby2').name || '').trim() || п) };
  W.BL_CHAS = { 'има2': има, 'дете': дете, 'имеДете': n => (n || дете()) === 2 ? (W.BL_BABY2['име']('') || 'второто') : ((L('bl_baby').name || '').trim() || 'първото') };
  vm.runInContext(fs.readFileSync(R + '/js/v32a-zhivi.js', 'utf8'), W); return W;
}
const гол = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
function пит(мем, q, стая) {
  const W = направи(мем); if (W.BL_REDFLAG(q)) return '🚨';
  for (const f of W.BL_ZHIVI_OTGOVORI) { const r = f(q, стая); if (r) return гол(r.html || r); }
  const е = W.BL_MATCH(q, стая);
  return W.BL_PREDI_OTGOVORA.map(f => гол(f(q, стая, е))).filter(Boolean).join(' ') + ' ⟦' + W.BL_DOP_CHIPOVE.flatMap(f => (f(q, стая, е) || []).map(x => x.label)).join(' | ') + '⟧';
}
const Ана = { name: 'Ана', birth: д(1100), sex: 'girl' }, Боби = n => ({ name: 'Боби', birth: д(n), sex: 'boy' }), безДата = { name: 'Боби', birth: '', sex: 'boy', d: д(10) };
const З = 'Здраве и SOS';
const СЛУЧАИ = [
  ['новородено първо, голямото назовано', { bl_baby: Боби(40), bl_baby2: Ана }, 'Ана кашля, а бебето има 38,5', /^🚨/],
  ['малката с треска след голямото', { bl_baby: Боби(30), bl_baby2: Ана }, 'Ана донесе вирус от градината и малката има 38.5', /^🚨/],
  ['братчето на Ана', { bl_baby: Ана, bl_baby2: { name: '', birth: д(30) } }, 'братчето на Ана има 38,5', /^🚨/],
  ['новородено второ, без име', { bl_baby: Ана, bl_baby2: Боби(30) }, 'има 38,5', /^🚨/],
  ['голямото назовано само', { bl_baby: Ана, bl_baby2: Боби(30) }, 'Ана има температура 38,5', /Ана е на .*не е спешна.*за Ана/],
  ['второ без дата, назовано', { bl_baby: Ана, bl_baby2: безДата }, 'Боби има температура 38,5', /Не знам на колко е Боби.*Под 3 месеца.*за Боби/],
  ['второ без дата, активно', { bl_baby: Ана, bl_baby2: безДата, bl_chas_dete: 2 }, 'има температура 38,5', /Не знам на колко/],
  ['40,5 при едно дете', { bl_baby: Ана }, 'има температура 40,5', /много висока.*лекар сега/],
  ['двете назовани → по-малкото', { bl_baby: Ана, bl_baby2: Боби(125) }, 'Боби и Ана имат температура 39', /Боби е на 4 месеца.*лекар днес.*за Боби/],
  ['недоносеността не е на второто', { bl_baby: Ана, bl_baby2: Боби(140), bl_preterm: 28, bl_chas_dete: 2 }, 'има температура 38', /Боби е на 4 месеца/],
  ['едно дете, както преди', { bl_baby: Ана }, 'има температура 38,5', /Ана е на .*не е спешна.*38,5° сега/],
  ['едно новородено, както преди', { bl_baby: Боби(40) }, 'има 38,5', /^🚨/],
  ['теглото на Ана не се дава за Боби', { bl_baby: Ана, bl_baby2: Боби(50), bl_chas_dete: 2, bl_growth: [{ d: д(5), m: 36, w: 14, p: 50 }] }, 'колко трябва да тежи', /^(?!.*14 кг)/, 'Моето бебе'],
  ['теглото на Ана за Ана', { bl_baby: Ана, bl_baby2: Боби(50), bl_growth: [{ d: д(5), m: 36, w: 14, p: 50 }] }, 'колко трябва да тежи', /мерене на Ана: 14 кг/, 'Моето бебе'],
  ['чипът не предлага същото дете', { bl_baby: Ана, bl_baby2: безДата }, 'кога да започна захранване', /^(?!.*А за )/, 'Моето бебе']
];
const чакай = ms => new Promise(r => setTimeout(r, ms));
async function цял(мем, q, стая) { const W = направи(мем); W.MamaHelper.open(стая); await чакай(1200); W.MamaHelper.ask(q);
  for (let i = 0; i < 100; i++) { await чакай(300); const т = Object.values(W.document._поId).map(n => n['всичкиятТекст']).join(' || '), о = т.slice(т.lastIndexOf(q), т.lastIndexOf(q) + 900); if (/\d+[–-]\d+ часа/.test(о)) return о; } return 'няма отговор за 30 s'; }
(async () => {
  let лоши = 0;
  for (const [име, м, q, очаквам, стая] of СЛУЧАИ) { let о; try { о = пит(м, q, стая || З); } catch (e) { о = 'ГРЕШКА ' + e.message; } if (!очаквам.test(о)) { лоши++; console.log('✗ ' + име + ' · „' + q + '“ → ' + о.slice(0, 260)); } }
  const с = await Promise.all([цял({ bl_baby: Боби(20), bl_baby2: Ана, bl_chas_dete: 2 }, 'колко трябва да спи Боби', 'Моето бебе'), цял({ bl_baby: Ана, bl_baby2: Боби(20) }, 'колко трябва да спи Боби', 'Моето бебе')]);
  с.forEach((т, i) => { if (/За Ана|11-14/.test(т) || !/14|16|17/.test(т)) { лоши++; console.log('✗ сън за Боби ' + (i + 1) + ' → ' + т.slice(0, 300)); } });
  // ⏳ часовникът (24.12): истинският chasovnik.js. Под 3 месеца или без възраст — без наши часове между дозите; въпрос за съвет не е въпрос за час.
  const доза = { nurofen: { t: Date.now() - 6e5, hist: [Date.now() - 6e5] } }, храна = { hrana: { t: Date.now() - 6e5, hist: [Date.now() - 6e5] } };
  const ЧАС = [
    ['доза, второ на 40 дни', { bl_baby: Ана, bl_baby2: Боби(40), bl_chas_dete: 2, 'bl_chas@2': доза }, 'кога му дадох ибупрофен', /^(?!.*начални)(?=.*преди 10 мин)/i],
    ['доза, второ без дата', { bl_baby: Ана, bl_baby2: безДата, bl_chas_dete: 2, 'bl_chas@2': доза }, 'кога му дадох ибупрофен', /^(?!.*начални)(?=.*преди 10 мин)/i],
    ['доза, едно на 40 дни', { bl_baby: Боби(40), bl_chas: доза }, 'кога му дадох ибупрофен', /^(?!.*начални)(?=.*преди 10 мин)/i],
    ['доза, второ на 10 месеца', { bl_baby: Ана, bl_baby2: Боби(300), bl_chas_dete: 2, 'bl_chas@2': доза }, 'кога му дадох ибупрофен', /началните 6/],
    ['„кога да яде“ е съвет', { bl_baby: Ана, bl_chas: храна }, 'Кога да яде за последно вечер преди сън?', /^null$/],
    ['„кога яде“ е час', { bl_baby: Ана, bl_chas: храна }, 'кога яде за последно', /преди 10 мин/]
  ];
  for (const [име, м, q, очаквам] of ЧАС) { let о; try { const W = направи(м); vm.runInContext(fs.readFileSync(R + '/js/chasovnik.js', 'utf8'), W); const r = W.BL_CHAS['живОтговор'](q); о = r ? гол(r.html || r) : 'null'; } catch (e) { о = 'ГРЕШКА ' + e.message; }
    if (!очаквам.test(о)) { лоши++; console.log('✗ ' + име + ' → ' + о.slice(0, 300)); } }
  console.log((лоши ? '🔴' : '✅') + ' две деца: ' + (СЛУЧАИ.length + 2 + ЧАС.length) + ' случая · грешни ' + лоши); process.exit(лоши ? 1 : 0);
})();
