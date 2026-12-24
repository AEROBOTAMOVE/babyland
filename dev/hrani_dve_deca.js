// ═══ ПАЗАЧ: ДВЕ ДЕЦА И АЛЕРГИИТЕ (24.12.2026, v1050 · част А) ═══
// Без браузър: истинските store.js (BL_DK, BL_BEBE, BL_ALERGII) и v32d-kartichka.js във vm, localStorage — от паметта.
// Пази: алергия на едното дете никога под името на другото; празно е „още не е записано“, не „няма известни“;
//   несигурните стари записи (две деца, без отговор „чии са“) излизат и при двете с „провери“; едно дете — както преди.
// Пускане: node dev/hrani_dve_deca.js → „✅ … 0 паднали“ или изход 1.
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.resolve(__dirname, '..');
const д = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toLocaleDateString('sv-SE'); };

function свят(мем) {
  const пам = new Map(Object.entries(мем).map(([к, в]) => [к, typeof в === 'string' ? в : JSON.stringify(в)]));
  const localStorage = { getItem: к => (пам.has(к) ? пам.get(к) : null), setItem: (к, в) => пам.set(к, String(в)), removeItem: к => пам.delete(к), key: i => [...пам.keys()][i], get length() { return пам.size; } };
  const W = { localStorage, console, Date, JSON, Math, Object, Array, String, Number, isNaN, isFinite, setTimeout: () => 0, addEventListener() {} };
  W.window = W; vm.createContext(W);
  const L = к => { try { return JSON.parse(localStorage.getItem(к)) || {}; } catch (e) { return {}; } };
  const има = () => { const v = L('bl_baby2'); return !!((v.name || '').trim() || v.birth); };
  const дете = () => (има() && L('bl_chas_dete') === 2 ? 2 : 1);
  W.BL_BABY2 = { get: () => L('bl_baby2'), has: има, 'име': п => ((L('bl_baby2').name || '').trim() || п) };
  const имеДете = n => (n || дете()) === 2 ? (W.BL_BABY2['име']('') || 'второто') : ((L('bl_baby').name || '').trim() || 'първото');
  W.BL_CHAS = { 'има2': има, 'дете': дете, 'имеДете': имеДете, 'имеЗаЕкран': n => { const и = имеДете(n); return /^(първото|второто)$/.test(и) ? и[0].toUpperCase() + и.slice(1) + ' дете' : и; } };
  const st = fs.readFileSync(R + '/js/store.js', 'utf8');
  vm.runInContext(st.slice(st.indexOf('window.BL_DK = function'), st.indexOf('window.BL_STORE = {')), W);
  vm.runInContext(fs.readFileSync(R + '/js/v32d-kartichka.js', 'utf8'), W);
  return W;
}

const Алекс = { name: 'Алекс', birth: '2026-03-10', sex: 'boy' }, Мия = { name: 'Мия', birth: '2024-05-10', sex: 'girl' };
const яйце = { 'Яйце': '⚠️ реакция' }, фъстък = { 'Фъстък': '⚠️ реакция', 'Банан': '😋 хареса' };
let паднали = 0, общо = 0;
const пров = (име, усл, детайл) => { общо++; if (!усл) паднали++; console.log((усл ? '✅ ' : '🔴 ') + име + (усл ? '' : '  ⟶ ' + JSON.stringify(детайл).slice(0, 400))); };

// 1) BL_DK: седемте ключа минават към @2 само при две деца и второ избрано
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_chas_dete: 2 });
  const ключове = ['bl_tried', 'bl_tried_d', 'bl_allerg', 'bl_allerg_last', 'bl_allergy_manual', 'bl_reakcii', 'bl_ready'];
  пров('BL_DK: 7-те ключа → @2 при Мия', ключове.every(к => W.BL_DK(к) === к + '@2'), ключове.map(к => W.BL_DK(к)));
  пров('BL_DK: изрично дете 1 → без @2', ключове.every(к => W.BL_DK(к, 1) === к), ключове.map(к => W.BL_DK(к, 1)));
  пров('BL_DK: чужд ключ не се пипа', W.BL_DK('bl_baby') === 'bl_baby' && W.BL_DK('bl_growth') === 'bl_growth');
  const W1 = свят({ bl_baby: Алекс });
  пров('BL_DK: едно дете → без @2', ключове.every(к => W1.BL_DK(к) === к));
}
// 2) две деца, мама е казала чии са → всяка алергия само при своето име
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_hrani_chii: { отг: '1' }, bl_tried: яйце, 'bl_tried@2': фъстък, 'bl_allergy_manual@2': ['Киви'],
    'bl_reakcii@2': [{ храна: 'Фъстък', t: Date.now() - 864e5, знаци: ['обрив'], мин: '15 мин' }] });
  const а = W.BL_ALERGII.заДете(1), м = W.BL_ALERGII.заДете(2);
  пров('Алекс: само яйце', а.алергии.map(x => x.храна).join() === 'Яйце' && а.име === 'Алекс', а);
  пров('Мия: фъстък + киви, без яйце', м.алергии.map(x => x.храна).sort().join() === 'Киви,Фъстък' && м.име === 'Мия', м);
  пров('Мия: детайлът на реакцията е нейният', /обрив · след 15 мин/.test(W.BL_ALERGII.ред(м.алергии.find(x => x.храна === 'Фъстък'))), м);
  const к = W.BL_KARTICHKA, кА = к.картичка(к.данни(1)), кМ = к.картичка(к.данни(2));
  пров('Картичка Алекс: име + яйце, без фъстък/киви', /🆘 Алекс/.test(кА) && /Яйце/.test(кА) && !/Фъстък|Киви/.test(кА), кА);
  пров('Картичка Мия: име + фъстък/киви, без яйце', /🆘 Мия/.test(кМ) && /Фъстък/.test(кМ) && /Киви/.test(кМ) && !/Яйце/.test(кМ), кМ);
  пров('Картичка Мия: рождената ѝ дата', /10\.0?5\.2024/.test(кМ), кМ);
}
// 3) празно ≠ „няма известни“
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_hrani_chii: { отг: '1' }, bl_tried: яйце });
  const м = W.BL_ALERGII.заДете(2), кМ = W.BL_KARTICHKA.картичка(W.BL_KARTICHKA.данни(2));
  пров('Мия без записи → „незаписано“', м.състояние === 'незаписано' && м.алергии.length === 0, м);
  пров('Картичка Мия: „още не е записано“, никога „няма известни“', /още не е записано/.test(кМ) && !/няма известни/.test(кМ), кМ);
  const W1 = свят({ bl_baby: Алекс });
  const к1 = W1.BL_KARTICHKA.картичка(W1.BL_KARTICHKA.данни());
  пров('Едно дете без записи: „още не е записано“', /още не е записано/.test(к1) && !/няма известни/.test(к1), к1);
  const W2 = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_hrani_chii: { отг: '1' }, 'bl_allergy_none@2': true });
  пров('„без известни“ само при изрична отметка', W2.BL_ALERGII.заДете(2).състояние === 'без-известни' && /няма известни/.test(W2.BL_KARTICHKA.картичка(W2.BL_KARTICHKA.данни(2))));
}
// 4) стари записи, мама още не е казала чии са → и при двете, с „провери“
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, bl_allergy_manual: ['Мляко'] });
  const а = W.BL_ALERGII.заДете(1), м = W.BL_ALERGII.заДете(2);
  пров('Без отговор: яйце и мляко при Алекс с „провери“', а.алергии.length === 2 && а.алергии.every(x => x.провери), а);
  пров('Без отговор: яйце и мляко и при Мия с „провери“ (не се крият)', м.алергии.length === 2 && м.алергии.every(x => x.провери), м);
  пров('Текстът казва „провери за кое дете е“', /провери за кое дете е/.test(W.BL_KARTICHKA.картичка(W.BL_KARTICHKA.данни(2))));
}
// Г) вторият независим преглед (24.12): групите на алергените и новата реакция при смяна на отговора
{
  const г = (дума, ал) => свят({ bl_baby: Алекс, bl_allergy_manual: [дума] }).BL_ALERGII.заАлерген(ал).length > 0;
  const да = [['жълтък', 'Яйце'], ['белтък, мляко', 'Яйце'], ['белтък на кравето мляко', 'Млечно'], ['кефир', 'Млечно'], ['лактоза', 'Млечно'], ['Овесени ядки', 'Глутен'], ['фъстъци и ядки', 'Ядки'], ['фъстъци и ядки', 'Фъстък'], ['тон', 'Риба'], ['брашно', 'Глутен'], ['соево мляко', 'Соя']];
  const не = [['белтък на кравето мляко', 'Яйце'], ['Овесени ядки', 'Ядки'], ['кокосово мляко', 'Млечно'], ['мускатов орех', 'Ядки'], ['рибизъл', 'Риба'], ['доматена паста', 'Глутен'], ['Фъстъчено масло', 'Млечно'], ['морска риба', 'Морски дарове']];
  пров('Г1 думите за алергия се хващат в своята група', да.every(x => г(...x)), да.filter(x => !г(...x)));
  пров('Г1 чужда дума не обвинява друга храна', не.every(x => !г(...x)), не.filter(x => г(...x)));
  const Wя = свят({ bl_baby: Алекс, bl_allergy_manual: ['ягоди'] });
  пров('Г1 „ягоди“ = „Ягода“, но не „Ябълка“', Wя.BL_ALERGII.засяга('Ягода').length === 1 && Wя.BL_ALERGII.засяга('Ябълка').length === 0);
  const стара = { храна: 'Яйце', t: Date.now() - 40 * 864e5, знаци: ['обрив'] }, нова = { храна: 'Яйце', t: Date.now(), знаци: ['оток'] };
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, bl_reakcii: [стара] });
  W.BL_ALERGII.отговори('двете'); W.localStorage.setItem('bl_reakcii@2', JSON.stringify([стара, нова])); W.BL_ALERGII.отговори('1');
  пров('Г2 „двете“ → своя нова реакция → „1“: алергията на второто остава', W.BL_ALERGII.заДете(2).алергии.some(x => x.храна === 'Яйце'), W.BL_ALERGII.заДете(2));
  const W2 = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, bl_reakcii: [стара] });
  W2.BL_ALERGII.отговори('1'); W2.localStorage.setItem('bl_reakcii', JSON.stringify([стара, нова])); W2.BL_ALERGII.отговори('2');
  пров('Г2 „1“ → своя нова реакция → „2“: алергията остава и при двете', [1, 2].every(д => W2.BL_ALERGII.заДете(д).алергии.some(x => x.храна === 'Яйце')), W2.BL_ALERGII.всички());
  const W3 = свят({ bl_baby: Алекс, bl_baby2: { name: 'Мия', birth: '2099-01-10' }, 'bl_feed@2': { t: 1 } });
  пров('Г3 родено преди датата да е сменена, но със записи → влиза в листа', W3.BL_ALERGII.заДокумент().length === 2);
}
// 5) едно дете — нищо не се пита и нищо не е „провери“
{
  const W = свят({ bl_baby: Алекс, bl_tried: яйце, bl_allergy_manual: ['Мляко'] });
  const а = W.BL_ALERGII.заДете();
  пров('Едно дете: двете алергии, без „провери“', а.алергии.length === 2 && а.алергии.every(x => !x.провери) && !а.две, а);
  пров('Едно дете: всички() е един елемент', W.BL_ALERGII.всички().length === 1);
}
// 6) копието: истинските филтри от rooms2.js (износ НЕ_В_КОПИЕТО, внос НЕ_ВЛИЗА/ПРОПУСНИ) пускат @2 ключовете —
//    износ → изтриване → внос на паметта, по същите изрази (файловият избор и сваляне не се мерят тук).
{
  const r2 = fs.readFileSync(R + '/js/rooms2.js', 'utf8');
  const израз = име => { const м = new RegExp('const ' + име + ' = (/\\^\\(.*?\\)\\$/);').exec(r2); return м ? eval(м[1]) : null; };
  const НЕ_В = израз('НЕ_В_КОПИЕТО'), НЕ_ВЛ = израз('НЕ_ВЛИЗА'), ПР = израз('ПРОПУСНИ');
  пров('копие: трите филтъра са намерени в rooms2.js', !!(НЕ_В && НЕ_ВЛ && ПР), [String(НЕ_В), String(НЕ_ВЛ).slice(0, 60), String(ПР).slice(0, 60)]);
  const мем = { bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, 'bl_tried@2': фъстък, 'bl_tried_d@2': { 'Фъстък': 1 }, 'bl_allerg@2': { 'Фъстък': '2026-12-01' }, 'bl_allerg_last@2': {}, 'bl_allergy_manual@2': ['Киви'], 'bl_reakcii@2': [], 'bl_ready@2': [true], bl_hrani_chii: { отг: '1' } };
  const износ = Object.keys(мем).filter(к => к.startsWith('bl_') && !(НЕ_В && НЕ_В.test(к)));
  const внос = износ.filter(к => !(НЕ_ВЛ && НЕ_ВЛ.test(к)) && !(ПР && ПР.test(к)));
  const сДве = Object.keys(мем).filter(к => /@2$/.test(к));
  пров('копие: всички @2 ключове излизат', сДве.every(к => износ.includes(к)), износ);
  пров('копие: всички @2 ключове се връщат', сДве.every(к => внос.includes(к)), внос);
  const W = свят(Object.fromEntries(внос.map(к => [к, мем[к]])));
  пров('след вноса: Мия пак е с фъстък и киви, Алекс с яйце', W.BL_ALERGII.заДете(2).алергии.map(x => x.храна).sort().join() === 'Киви,Фъстък' && W.BL_ALERGII.заДете(1).алергии.map(x => x.храна).join() === 'Яйце');
}
// ═══ ЧАСТ Б ═══
const имена = з => з.алергии.map(x => x.храна + (x.провери ? '?' : '')).sort().join(',');
const ГЛ = W => k => JSON.parse(W.localStorage.getItem(k));
// 7) въпросът „чии са“ се решава сам (условие 1 на ББ ЛЕНД)
{
  const W = свят({ bl_baby: Алекс, bl_tried: яйце });                       // б) v1050 тръгва с едно дете
  пров('Б1 едно дете при зареждане → „1“ сам', ГЛ(W)('bl_hrani_chii').отг === '1' && ГЛ(W)('bl_hrani_chii').как === 'едно-дете', ГЛ(W)('bl_hrani_chii'));
  W.localStorage.setItem('bl_baby2', JSON.stringify(Мия));                  // второто идва при работещ v1050
  const т = JSON.parse(W.localStorage.getItem('bl_tried')); т['Мляко'] = '⚠️ реакция'; W.localStorage.setItem('bl_tried', JSON.stringify(т));
  пров('Б1 второто дойде след v1050 → без въпрос', W.BL_ALERGII.неясни() === false);
  пров('Б1 нова алергия на първото след v1050 → при второто я няма', имена(W.BL_ALERGII.заДете(2)) === '' && имена(W.BL_ALERGII.заДете(1)) === 'Мляко,Яйце', [имена(W.BL_ALERGII.заДете(1)), имена(W.BL_ALERGII.заДете(2))]);
}
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия });                        // а) две деца, без стари записи
  пров('Б2 без стари записи → „1“ сам', ГЛ(W)('bl_hrani_chii').отг === '1' && ГЛ(W)('bl_hrani_chii').как === 'без-стари', ГЛ(W)('bl_hrani_chii'));
}
{
  const нов = { name: 'Бебо', birth: д(30), sex: 'boy' };                   // в) новородено второ
  const W = свят({ bl_baby: Мия, bl_baby2: нов, bl_tried: фъстък, bl_tried_d: { 'Фъстък': Date.now() - 400 * 864e5 } });
  пров('Б3 новородено второ → без въпрос', W.BL_ALERGII.неясни() === false && ГЛ(W)('bl_hrani_chii').как === 'второто-малко' && имена(W.BL_ALERGII.заДете(2)) === '', ГЛ(W)('bl_hrani_chii'));
  const W2 = свят({ bl_baby: Мия, bl_baby2: { name: 'Бебо', birth: д(200), sex: 'boy' }, bl_tried: фъстък, bl_tried_d: { 'Фъстък': Date.now() - 300 * 864e5 } });
  пров('Б3 второто родено след последната дата в bl_tried_d → без въпрос', W2.BL_ALERGII.неясни() === false, ГЛ(W2)('bl_hrani_chii'));
  const W3 = свят({ bl_baby: Мия, bl_baby2: { name: 'Бебо', birth: д(200), sex: 'boy' }, bl_tried: фъстък, bl_tried_d: { 'Фъстък': Date.now() - 100 * 864e5 } });
  пров('Б3 второто е по-голямо от последната храна → пита', W3.BL_ALERGII.неясни() === true, ГЛ(W3)('bl_hrani_chii'));
}
// 8) пита: снимката — само старото е „провери“; новото е на детето си
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, bl_tried_d: { 'Яйце': Date.now() - 864e5 } });
  пров('Б4 стари записи, по-голямо второ → пита', W.BL_ALERGII.неясни() === true && ГЛ(W)('bl_hrani_chii').отг === null);
  const т = JSON.parse(W.localStorage.getItem('bl_tried')); т['Мляко'] = '⚠️ реакция'; W.localStorage.setItem('bl_tried', JSON.stringify(т));
  W.localStorage.setItem('bl_allergy_manual@2', JSON.stringify(['Киви']));
  пров('Б4 докато пита: Алекс = яйце? + мляко (без провери)', имена(W.BL_ALERGII.заДете(1)) === 'Мляко,Яйце?', имена(W.BL_ALERGII.заДете(1)));
  пров('Б4 докато пита: Мия = киви + яйце? (НЕ мляко)', имена(W.BL_ALERGII.заДете(2)) === 'Киви,Яйце?', имена(W.BL_ALERGII.заДете(2)));
  // „И на двете“ — веднъж, без дубли
  пров('Б5 „И на двете“ се приема', W.BL_ALERGII.отговори('двете') === true);
  пров('Б5 след „И на двете“: Алекс мляко+яйце, Мия киви+яйце, без провери', имена(W.BL_ALERGII.заДете(1)) === 'Мляко,Яйце' && имена(W.BL_ALERGII.заДете(2)) === 'Киви,Яйце', [имена(W.BL_ALERGII.заДете(1)), имена(W.BL_ALERGII.заДете(2))]);
  const преди = W.localStorage.getItem('bl_tried@2') + W.localStorage.getItem('bl_tried_d@2');
  W.BL_ALERGII.отговори('двете'); const W2 = свят(Object.fromEntries([...Array(W.localStorage.length).keys()].map(i => [W.localStorage.key(i), W.localStorage.getItem(i === -1 ? '' : W.localStorage.key(i))])));
  W2.BL_ALERGII.отговори('двете'); W2.BL_ALERGII.заДете(2);
  пров('Б5 повторно отваряне/отговор → без дубли', W2.localStorage.getItem('bl_tried@2') + W2.localStorage.getItem('bl_tried_d@2') === преди && JSON.parse(W2.localStorage.getItem('bl_allergy_manual@2')).length === 1, [преди, W2.localStorage.getItem('bl_tried@2')]);
  // смяна от същия ред: „двете“ → „Мия“ → „Алекс“
  пров('Б6 смяна „двете“ → „2“', W2.BL_ALERGII.отговори('2') === true && имена(W2.BL_ALERGII.заДете(1)) === 'Мляко' && имена(W2.BL_ALERGII.заДете(2)) === 'Киви,Яйце', [имена(W2.BL_ALERGII.заДете(1)), имена(W2.BL_ALERGII.заДете(2))]);
  пров('Б6 смяна „2“ → „1“: яйцето се връща при Алекс, Мия пак само киви', W2.BL_ALERGII.отговори('1') === true && имена(W2.BL_ALERGII.заДете(1)) === 'Мляко,Яйце' && имена(W2.BL_ALERGII.заДете(2)) === 'Киви', [имена(W2.BL_ALERGII.заДете(1)), имена(W2.BL_ALERGII.заДете(2))]);
  пров('Б6 датата се върна с яйцето', !!(JSON.parse(W2.localStorage.getItem('bl_tried_d')) || {})['Яйце'] && !(JSON.parse(W2.localStorage.getItem('bl_tried_d@2') || '{}'))['Яйце']);
}
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия });
  пров('Б7 решеното само не се сменя', W.BL_ALERGII.отговори('2') === false && ГЛ(W)('bl_hrani_chii').отг === '1');
  const W1 = свят({ bl_baby: Алекс, bl_tried: яйце });
  пров('Б7 при едно дете въпрос няма', W1.BL_ALERGII.неясни() === false && W1.BL_ALERGII.отговори('двете') === false);
}
{
  // своето на второто не се трие при връщане
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, 'bl_tried@2': яйце, bl_tried_d: { 'Яйце': 1 } });
  W.BL_ALERGII.отговори('двете'); W.BL_ALERGII.отговори('1');
  пров('Б8 своята алергия на второто остава след „двете“ → „1“', имена(W.BL_ALERGII.заДете(2)) === 'Яйце', имена(W.BL_ALERGII.заДете(2)));
}
// 9) „Няма известни алергии“ (условие 2)
{
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_hrani_chii: { отг: '1', как: 'без-стари' } });
  W.BL_ALERGII.безИзвестни(2, true);
  пров('Б9 отметка → „без известни“ само за Мия', W.BL_ALERGII.заДете(2).състояние === 'без-известни' && W.BL_ALERGII.заДете(1).състояние === 'незаписано');
  W.localStorage.setItem('bl_tried@2', JSON.stringify({ 'Киви': '⚠️ реакция' }));
  пров('Б9 none → алергия → „има“', W.BL_ALERGII.заДете(2).състояние === 'има');
  W.localStorage.setItem('bl_tried@2', '{}');
  пров('Б9 none → алергия → изтриване → „още не е записано“', W.BL_ALERGII.заДете(2).състояние === 'незаписано', W.BL_ALERGII.заДете(2));
  W.BL_ALERGII.безИзвестни(1, true); W.BL_ALERGII.ново(1);
  пров('Б9 „Върни“ / ново() маха отметката', W.BL_ALERGII.заДете(1).състояние === 'незаписано');
}
// 10) независимият преглед на част Б: неродено второ, късна дата, пълна памет, повредени дати, профил за документ
try {
  const W = свят({ bl_baby: Алекс, bl_baby2: { name: 'Мия', sex: 'wait' }, bl_tried: яйце });
  пров('Б10 второто „🤰 чакаме го“ без дата → без въпрос', W.BL_ALERGII.неясни() === false && ГЛ(W)('bl_hrani_chii').как === 'второто-малко', ГЛ(W)('bl_hrani_chii'));
  const п = W.BL_ALERGII.профил ? W.BL_ALERGII.профил(2) : {};
  W.localStorage.setItem('bl_chas_dete', '2');
  пров('Б10 профил на неродено второ за документ → своето име, без датата на първото', п.name === 'Мия' && !п.birth, п);
} catch (e) { пров('Б10 гръмна', false, e.message); }
try {
  const W = свят({ bl_baby: Алекс, bl_baby2: { name: 'Мия', sex: 'girl' }, bl_tried: яйце, bl_tried_d: { 'Яйце': Date.now() - 864e5 } });
  const виси = W.BL_ALERGII.неясни();
  W.localStorage.setItem('bl_baby2', JSON.stringify({ name: 'Мия', birth: д(1), sex: 'girl' }));
  пров('Б11 въпросът виси, после дата „вчера“ → без въпрос, „Яйце“ не е при новороденото', виси === true && W.BL_ALERGII.неясни() === false && имена(W.BL_ALERGII.заДете(2)) === '' && имена(W.BL_ALERGII.заДете(1)) === 'Яйце', [виси, ГЛ(W)('bl_hrani_chii'), имена(W.BL_ALERGII.заДете(2))]);
} catch (e) { пров('Б11 гръмна', false, e.message); }
try {
  const рк = [{ храна: 'Яйце', знаци: ['обрив'], мин: '15 мин', t: Date.now() - 864e5 }];
  const W = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, bl_tried_d: { 'Яйце': Date.now() - 864e5 }, bl_reakcii: рк });
  W.BL_ALERGII.неясни();
  const стар = W.localStorage.setItem; W.localStorage.setItem = (к, в) => { if (к === 'bl_reakcii@2') throw new Error('QuotaExceededError'); return стар(к, в); };
  const ок = W.BL_ALERGII.отговори('2');
  W.localStorage.setItem = стар;
  пров('Б12 пълна памет при „Мия“ → отказ, нищо не е местено, реакцията стои', ок === false && JSON.stringify(ГЛ(W)('bl_reakcii')) === JSON.stringify(рк) && !ГЛ(W)('bl_tried@2') && ГЛ(W)('bl_tried')['Яйце'] && ГЛ(W)('bl_hrani_chii').отг == null, [ок, ГЛ(W)('bl_reakcii'), ГЛ(W)('bl_tried@2'), ГЛ(W)('bl_hrani_chii').отг]);
  пров('Б12 после пак може да се отговори', W.BL_ALERGII.отговори('2') === true && ГЛ(W)('bl_reakcii@2').length === 1 && !(ГЛ(W)('bl_reakcii') || []).length);
} catch (e) { пров('Б12 гръмна', false, e.message); }
try {
  const W = свят({ bl_baby: Алекс, bl_baby2: { name: 'Мия', birth: '2024-05-10' }, bl_tried: яйце, bl_tried_d: { 'Яйце': '2025-11-01', 'y': true } });
  пров('Б13 повредени дати (низ/true) в bl_tried_d не решават сами → пита', W.BL_ALERGII.неясни() === true, ГЛ(W)('bl_hrani_chii'));
} catch (e) { пров('Б13 гръмна', false, e.message); }
// 11) находките на независимия преглед — документите (rooms3, rooms19, lab, v32d-kartichka)
try {
  const пет = { 'Яйце': '⚠️ реакция', 'Мляко': '⚠️ реакция', 'Фъстък': '⚠️ реакция', 'Риба': '⚠️ реакция', 'Киви': '⚠️ реакция' };
  const рк = Object.keys(пет).map((х, i) => ({ храна: х, знаци: ['обрив', 'подуване'], мин: 'след до 10 мин', t: Date.now() - (i + 1) * 864e5 }));
  const W = свят({ bl_baby: Алекс, bl_tried: пет, bl_reakcii: рк });
  const ал = W.BL_KARTICHKA.данни(1).алергии;
  пров('В1 картичка с 5 алергии → само имената, без признаци и дати (както преди v1050)', ал.join(', ') === 'Яйце, Мляко, Фъстък, Риба, Киви', ал);
  const W2 = свят({ bl_baby: Алекс, bl_baby2: Мия, bl_tried: яйце, bl_tried_d: { 'Яйце': Date.now() - 864e5 }, 'bl_tried@2': фъстък });
  W2.BL_ALERGII.неясни();
  const ал2 = W2.BL_KARTICHKA.данни(2).алергии;
  пров('В2 несигурните накрая, с едно „провери за кое дете е: …“', ал2.join(' | ') === 'Фъстък | провери за кое дете е: Яйце', ал2);
  const W3 = свят({ bl_baby: Алекс, bl_baby2: { name: 'Мия', birth: д(-60) }, bl_tried: яйце, bl_hrani_chii: { отг: '1', как: 'второто-малко' } });
  const зд = W3.BL_ALERGII.заДокумент ? W3.BL_ALERGII.заДокумент() : W3.BL_ALERGII.всички();
  пров('В3 неродено второ без записи → документите са само за първото', зд.length === 1 && зд[0].дете === 1, зд.map(з => з.име));
  W3.localStorage.setItem('bl_allergy_manual@2', JSON.stringify(['Киви']));
  const зд2 = W3.BL_ALERGII.заДокумент ? W3.BL_ALERGII.заДокумент() : [];
  пров('В3 неродено второ СЪС записи → влиза (алергия не се крие)', зд2.length === 2, зд2.map(з => з.име));
} catch (e) { пров('В гръмна', false, e.message); }
console.log((паднали ? '🔴 ' : '✅ ') + 'Две деца и алергиите: ' + общо + ' проверки, ' + паднали + ' паднали');
process.exit(паднали ? 1 : 0);
