// 23.12 (план 32 · гл.4 Ново 11 + Надгр.9, bl-info) — ИЗБОРЪТ на 120-те статии за публичния блог.
//   Пише dev/blog/izbor.json: [{ id, slug, tema }]. Изборът е по правила, не на ръка, за да се повтаря:
//   · вътре: „Месец по месец“ (веригата МЕСЕЦИ от js/articles.js — възрастовите страници) + най-пълните статии
//     по стая (думи, „Накратко“ o, източници src, раздели h), по квота на стая;
//   · вън: картите „30 секунди“ (те са за момента, не за търсене), „Приложението и онлайн“, Лабораторията,
//     „Инструменти“ с права/помощи/документи (сменят се с наредбите — без дата на проверка не са за Google),
//     статии под 350 думи и всичко, което пазачът (dev/proba/lib_pazach.js) би спрял.
//   Слъгът е българска латиница (обтекаемата система), до 64 знака, уникален.
//   Пускане: node dev/blog/izberi.js   ПЪТ НАЗАД: изтрий dev/blog/.
const fs = require('fs');
const path = require('path');
const КОРЕН = path.resolve(__dirname, '..', '..');
const ix = JSON.parse(fs.readFileSync(path.join(КОРЕН, 'lib', 'index.json'), 'utf8')).items;

const ЛАТ = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sht', ъ: 'a', ь: 'y', ю: 'yu', я: 'ya', ё: 'yo', ѝ: 'i' };
function слъг(т) {
  let s = String(т).toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[„“"]/g, '');
  s = [...s].map(ч => ЛАТ[ч] != null ? ЛАТ[ч] : ч).join('');
  s = s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (s.length > 64) s = s.slice(0, 64).replace(/-[^-]*$/, '');
  return s || 'statia';
}
const ТЕМИ = {
  'Здраве и SOS': ['zdrave', 'Здраве', 22], 'Моето бебе': ['bebeto', 'Бебето', 22], 'Захранване': ['hranene', 'Хранене и захранване', 16],
  'Бременност': ['bremennost', 'Бременност', 18], 'Развитие и игри': ['razvitie', 'Развитие и игри', 13],
  'Дневник на мама': ['mama', 'За мама', 5], 'Жената в мен': ['zhenata', 'Жената след раждането', 5]
};
const ВЪН_РАФТ = /30 секунди|Приложението|Лабораторията|Права и закрила|Помощи и НОИ|Документи|Лекари и НЗОК/;
const a = fs.readFileSync(path.join(КОРЕН, 'js', 'articles.js'), 'utf8');
const мес = (a.match(/const МЕСЕЦИ = \[([\s\S]*?)\]\.map/) || [, ''])[1].match(/'([0-9a-f]+)'/g).map(x => 'lib-' + x.replace(/'/g, ''));
// заглавия с права, закони и агенции — сменят се с наредбите; без дата на проверка не са за Google
const ВЪН_ЗАГЛАВИЕ = /правата ти|закон|НОИ|ИАЛ|БДА|НЗОК/;
const подходяща = i => i && !ВЪН_РАФТ.test(i.c || '') && !ВЪН_РАФТ.test(i.r || '') && !ВЪН_ЗАГЛАВИЕ.test(i.t || '') && (i.w || 0) >= 350 && !/^lib-n32-30s/.test(i.id);
const точки = i => Math.min(i.w || 0, 1400) / 100 + (i.o ? 6 : 0) + (i.src ? 8 : 0) + Math.min((i.h || []).length, 8) * 0.6 + (i.p || 0) / 20;
const избор = [], взети = new Set(), слъгове = new Set();
const сложи = (i, тема) => {
  let с = слъг(i.t); let н = 2; while (слъгове.has(с)) с = слъг(i.t) + '-' + н++;
  слъгове.add(с); взети.add(i.id); избор.push({ id: i.id, slug: с, tema: тема });
};
мес.forEach(id => { const i = ix.find(x => x.id === id); if (i) сложи(i, 'mesec-po-mesec'); });
for (const [стая, [тема, , квота]] of Object.entries(ТЕМИ)) {
  ix.filter(i => i.r === стая && подходяща(i) && !взети.has(i.id)).sort((x, y) => точки(y) - точки(x)).slice(0, квота).forEach(i => сложи(i, тема));
}
const цел = 120;
if (избор.length > цел) избор.length = цел;
fs.writeFileSync(path.join(__dirname, 'izbor.json'), JSON.stringify({ temi: Object.fromEntries([['mesec-po-mesec', 'Месец по месец']].concat(Object.values(ТЕМИ).map(([к, име]) => [к, име]))), statii: избор }, null, 1) + '\n');
const поТема = {}; избор.forEach(x => поТема[x.tema] = (поТема[x.tema] || 0) + 1);
console.log('избрани', избор.length, поТема);
