// 24.12 · СОБСТВЕНИКЪТ: „14 дни безплатно“ да се махне отвсякъде; вместо него — поддръжка в Instagram, Facebook и на имейл.
//   Пазачът спира строежа, ако думите се върнат в нещо, което мама може да види. Коментарите в кода не се броят.
const fs = require('fs'), path = require('path'); const К = path.resolve(__dirname, '..', '..');
const ЗАБРАНЕНО = /14\s*(-?те\s*)?(дни|дена)\s*(са\s*)?(безплат|пробн|пробен)|дни безплатно|безплатни(те)? дни|първите 14 дни са|безплатн[а-я]*\s+(пробен|пробна|период)|пробн?ият период|пробен период|14[- ]дневен (пробен|безплат)/i;
const безКоментари = s => s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ').replace(/([;,{}()])\s*\/\/[^\n]*$/gm, '$1');
const проверка = s => { const m = ЗАБРАНЕНО.exec(безКоментари(s)); return m ? безКоментари(s).slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ') : ''; };
// самопроверка: без нея нулата долу не значи нищо
if (!проверка("x = '<b>14 дни безплатно</b>'") || !проверка('Пробният период свърши.') || проверка('// 14 дни безплатно\nx = 1;') || проверка('жалба в 14-дневен срок')) { console.log('🔴 пазачът „14 дни“ е сляп'); process.exit(1); }
const файлове = ['index.html', 'manifest.webmanifest', 'sw.js'];
for (const [п, е] of [['js', /\.js$/], ['lib', /^[a-z]+(-\d+)?\.json$/], ['worker', /\.mjs$/], ['worker/lib', /\.mjs$/], ['dev/blog', /\.js$/]]) for (const f of fs.readdirSync(path.join(К, п))) if (е.test(f)) файлове.push(п + '/' + f);
const лоши = []; for (const f of файлове) { const к = проверка(fs.readFileSync(path.join(К, f), 'utf8')); if (к) лоши.push(f + ': …' + к + '…'); }
const д = fs.readFileSync(path.join(К, 'js/pl-dostap.js'), 'utf8'); if (!/Поддръжка в /.test(д) || (д.match(/поддръжка\(\)/g) || []).length < 2) лоши.push('js/pl-dostap.js: липсва поддръжката на входа');
лоши.forEach(x => console.log('🔴 ' + x));
console.log('пазач „14 дни“: ' + файлове.length + ' файла · нарушения: ' + лоши.length);
process.exit(лоши.length ? 1 : 0);
