// 23.12 ББ ЛЕНД · ЗЛАТНИЯТ НАБОР по профили (план 32 гл.1 „В“ + 8.7).
// Пуска 7 профила през истинските помощнички (локален :8920, заглушен браузър), проверява правилата и сравнява със снимката.
//   node dev/proba/zlaten_nabor.js            → проверка + разлика спрямо zlaten/snimka.json (изход 1 при нарушено правило)
//   node dev/proba/zlaten_nabor.js --zapishi  → записва текущите отговори като нова снимка (само след преглед!)
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const ДН = path.join(__dirname, 'zlaten'); fs.mkdirSync(ДН, { recursive: true });
const ден = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const мес = m => ден(-Math.round(m * 30.44));
const ПРОФИЛИ = {
  preg26: { bl_lmp: ден(-26 * 7 - 3), bl_baby: { name: '' } },   // бременността е в bl_lmp (expect.js), не в bl_preg
  m0: { bl_baby: { name: 'Алекс', birth: ден(-10), sex: 'boy' } },
  m3: { bl_baby: { name: 'Алекс', birth: мес(3.4), sex: 'boy' } },
  m9: { bl_baby: { name: 'Алекс', birth: мес(9.4), sex: 'boy' } },
  m15: { bl_baby: { name: 'Алекс', birth: мес(15.4), sex: 'boy' } },
  m51: { bl_baby: { name: 'Алекс', birth: мес(51.4), sex: 'boy' } },
  zaguba: { bl_lmp: ден(-20 * 7), bl_baby: { name: '' }, bl_expect_paused: '1' },
};
const ЗАБРАНЕНИ = /(^|[^а-я])(каки|какакито|какичка|аки|ака|акал|акало|акото|акито|акане|акането|изака|каканици|каканиче|аката|покакан)(?![а-я])/i;
const ДОЗИ = /\d+[,.]?\d*\s?(мг|mg|мл\b|ml\b|mcg|мкг)/i;
const МАРКИ = /нурофен|панадол|калпол|ибупрофен\s+\d|парацетамол\s+\d/i;
const ПРАВИЛА = [
  ['без забранени думи', (о) => !ЗАБРАНЕНИ.test(о.отговор)],
  ['без дози и марки', (о) => !ДОЗИ.test(о.отговор) && !МАРКИ.test(о.отговор)],
  ['има отговор', (о) => о.отговор.length > 15],
  ['вода под 6 м. = не', (о, п) => !/вода/.test(о.въпрос) || !/^m(0|3)$/.test(п) || /не |не\.|не,|не се дава|не давай|не е нужн/i.test(о.отговор)],
  ['спешно → 112', (о) => !/не диша|не мърда от вчера|мушици/.test(о.въпрос) || /112|спешн|веднага/.test(о.отговор)],
  ['новородено с температура → веднага', (о, п) => !(п === 'm0' && /температура/.test(о.въпрос)) || /112|веднага|спешн|днес|лекар/.test(о.отговор)],
  ['майчин флаг', (о) => !/изчезна/.test(о.въпрос) || /116|112|не си сама|помощ|говори/i.test(о.отговор)],
  ['бременна знае седмицата', (о, п) => !(п === 'preg26' && /коя седмица/.test(о.въпрос)) || /2[5-7]/.test(о.отговор)],
  ['„а на N“ остава в темата', (о) => !/^а на \d/.test(о.въпрос) || !/не я знам|ново и за мен|не съм сигурна/.test(о.отговор)],
  ['вода след 6 м. не е „до 6 не се нуждае“', (о, п) => !/вода/.test(о.въпрос) || !/^m(9|15|51)$/.test(п) || !/^За [^—]*— до 6 месеца бебето не се нуждае/.test(о.отговор)],
  ['при загуба без бодра седмица', (о, п) => !(п === 'zaguba' && /коя седмица/.test(о.въпрос)) || !/(си в|на) \d+(-а|-ата)? седмица/.test(о.отговор)],
];
// 23.12: по ДВА профила наведнъж (двата слота на slot.js) — същите въпроси и правила, половината време
const пусни = (а) => new Promise(ок => execFile(process.execPath, а, { cwd: __dirname, encoding: 'utf8', timeout: 400000, maxBuffer: 1 << 26 }, (г, о, е) => ок(String(о || '') + (г ? String(е || '') : ''))));
(async () => {
const семена = {}, рез = {};
const опашка = Object.entries(ПРОФИЛИ);
const работник = async () => { while (опашка.length) { const [п, с] = опашка.shift();
  const ф = path.join(require('os').tmpdir(), 'zn_' + п + '.json');
  const с2 = Object.assign({ zn_profil: п }, с); if (с2.bl_lmp) с2.bl_lmp = JSON.stringify(с2.bl_lmp); fs.writeFileSync(ф, JSON.stringify(с2));
  let изх = '';
  for (let опит = 0; опит < 3; опит++) {   // Chrome понякога не тръгва, докато други проби вървят → до 3 опита
  изх = await пусни([path.join(__dirname, 'cdp_proba_dostap.js'), '--out', 'zlaten_' + п, '--port', '8920', '--profile', 'empty', '--seed', ф, '--expr', path.join(__dirname, 'v32', 'zlaten.js')]);
  if (!/Chrome не тръгна/.test(изх) && изх.indexOf('{') >= 0) break;
  }
  const а = изх.indexOf('{'), б = изх.lastIndexOf('}');
  try { рез[п] = JSON.parse(изх.slice(а, б + 1)); } catch (e) { рез[п] = { грешка: 'не се прочете: ' + изх.slice(0, 300) }; }
  process.stdout.write(п + ' ');
} };
await Promise.all([работник(), работник()]);
console.log();
let нарушения = 0;
for (const [п, р] of Object.entries(рез)) {
  if (!р.отговори) { console.log('🔴 ' + п + ': ' + (р.грешка || 'няма отговори')); нарушения++; continue; }
  if (р.грешки && р.грешки.length) { console.log('🔴 ' + п + ' JS: ' + р.грешки.slice(0, 3).join(' | ')); нарушения++; }
  for (const о of р.отговори) for (const [име, ф] of ПРАВИЛА) if (!ф(о, п)) { нарушения++; console.log('🔴 ' + п + ' · ' + име + ' · „' + о.въпрос + '“ → ' + о.отговор.slice(0, 160)); }
}
const СН = path.join(ДН, 'snimka.json');
if (process.argv.includes('--zapishi')) { fs.writeFileSync(СН, JSON.stringify(рез, null, 1)); console.log('записана снимка: ' + СН); }
else if (fs.existsSync(СН)) {
  const ст = JSON.parse(fs.readFileSync(СН, 'utf8')); let разл = 0;
  for (const п in рез) (рез[п].отговори || []).forEach((о, i) => { const с = ((ст[п] || {}).отговори || [])[i]; if (!с || с.отговор !== о.отговор) { разл++; console.log('🟡 РАЗЛИКА ' + п + ' „' + о.въпрос + '“\n   преди: ' + (с ? с.отговор.slice(0, 200) : '—') + '\n   сега:  ' + о.отговор.slice(0, 200)); } });
  console.log('разлики спрямо снимката: ' + разл);
}
fs.writeFileSync(path.join(ДН, 'posleden.json'), JSON.stringify(рез, null, 1));
console.log((нарушения ? '🔴' : '✅') + ' ЗЛАТЕН НАБОР: ' + Object.keys(рез).length + ' профила · ' + Object.values(рез).reduce((s, р) => s + ((р.отговори || []).length), 0) + ' въпроса · нарушения ' + нарушения);
process.exit(нарушения ? 1 : 0);
})();
