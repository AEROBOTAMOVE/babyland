// Пребоядисва CSS по правило (само светлата тема). node cveten.js ВАРИАНТ ИЗХОД_ПАПКА   (cwd = проекта)
const fs = require('fs'), path = require('path'), { към, от, хекс } = require('./ok.js');
const В = { A: { повърхност: 345, ръб: 350, сянка: 300, сила: 1 }, B: { повърхност: 255, ръб: 262, сянка: 268, сила: 1 }, C: { повърхност: 330, ръб: 340, сянка: 305, сила: 1.28 } };
const преб = (rgb, prop, v) => { let [L, C, h] = към(...rgb); const т = /^(color|fill|-webkit-text-fill-color|caret-color)$|^--.*(ink|text|navy|txt)/.test(prop), с = v.сила;
  if (C < .0035 && L > .985) return rgb; if (C < .012 && !(h > 30 && h < 115)) return rgb;
  if (h > 28 && h < 118 && C < .078) {                                  // бежово-кафяво
    if (L > .955 && C < .02) return от(L, Math.min(.012, C * .9) * с, v.повърхност);
    if (L > .92) { if (C >= .03) return от(L, C * 1.25 * с, h); return от(Math.min(.97, L + .015), .024 * с, v.повърхност); }   // масло/праскова си остават, по-сочни
    if (L > .7) return h > 69 && C > .055 && !т ? от(Math.min(.88, L + .03), .105 * с, 84) : от(Math.min(.91, L + .03), .058 * с, v.ръб);   // златен кант : ръб и шев
    return т ? от(L, Math.max(C, .06), 345) : от(L + .1, .1 * с, v.сянка);
  }
  if (h >= 28 && h < 118) return L > .7 ? от(L, C * 1.1 * с, h) : !т && C < .1 ? от(L + .1, .1 * с, v.сянка) : rgb;     // злато
  if (h > 12 && h < 28 && C > .1) return rgb;                             // червеното на SOS не се пипа
  if (h > 332 || h <= 28) { if (L > .72) return от(L, C * 1.18 * с, h > 332 ? Math.max(348, h - 3) : h); if (C < .08) return т ? rgb : от(L, .1, v.сянка);
    if (!т && L > .43) return от(L > .66 ? Math.min(.74, L + .02) : (L > .56 ? Math.min(.625, L + .003) : .592), Math.min(.215, C * 1.22 * с), 354); return от(L, Math.min(.2, C * 1.22 * с), 355); }
  if (h > 240 && h < 300 && L < .45) return C >= .07 && h < 282 ? от(L + .055, C * 1.5, 267) : от(L + .01, C * 1.35, 275);  // нейви → синьото на „Ленд“
  if (L > .88) return от(Math.max(L - .012, .9), C * 1.45 * с, h);      // пастели
  return от(L, C * 1.14 * с, h); };
exports.преб = преб; exports.В = В;
const тъмно = /data-theme=["']?dark|bl-night|sky-night|prefers-color-scheme:\s*dark/;
const стойност = (т, prop, v) => т.replace(/(%23|#)([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b|(rgba?\(\s*)(\d+)([,\s]+)(\d+)([,\s]+)(\d+)/gi, (м, д, х, р, r, s1, g, s2, b) => { if (х) { const к = х.length === 3 ? [...х].map(x => parseInt(x + x, 16)) : [0, 2, 4].map(i => parseInt(х.substr(i, 2), 16)); return д + хекс(преб(к, prop, v)).slice(1) + (х.length === 8 ? х.slice(6) : ''); } const n = преб([+r, +g, +b], prop, v); return р + n[0] + s1 + n[1] + s2 + n[2]; });
const файл = (s, v) => { // ходи по скобите; коментарите и низовете не се режат
  let изх = '', i = 0, стек = [], буф = ''; const б = []; const пусни = край => { if (!буф) return; const сел = стек.join(' '); const в = стек.length && !тъмно.test(сел.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')) && !/^\s*@(media|supports|keyframes|layer|container)/.test(стек[стек.length - 1]); if (в && буф.includes(':')) { const k = буф.indexOf(':'), pr = буф.slice(0, k).replace(/\/\*[\s\S]*?\*\//g, '').trim().toLowerCase(); изх += буф.slice(0, k + 1) + стойност(буф.slice(k + 1), pr, v); } else изх += буф; буф = ''; };
  while (i < s.length) { if (s.startsWith('/*', i)) { const e = s.indexOf('*/', i + 2), к = s.slice(i, e < 0 ? s.length : e + 2); if (буф.trim()) буф += к; else { изх += буф + к; буф = ''; } i += к.length; continue; }
    const c = s[i]; if (c === '"' || c === "'") { let j = i + 1; while (j < s.length && s[j] !== c) j += s[j] === '\\' ? 2 : 1; буф += s.slice(i, j + 1); i = j + 1; continue; }
    if (c === '(' && /url$/i.test(буф)) { let j = i + 1; const q = s[j]; if (q === '"' || q === "'") { j++; while (s[j] !== q) j++; } j = s.indexOf(')', j); буф += s.slice(i, j + 1); i = j + 1; continue; }
    if (c === '{') { стек.push(буф.replace(/\/\*[\s\S]*?\*\//g, '')); изх += буф + c; буф = ''; i++; continue; }
    if (c === '}') { пусни(); стек.pop(); изх += c; i++; continue; } if (c === ';') { пусни(); изх += c; i++; continue; } буф += c; i++; }
  return изх + буф; };
exports.файл = файл;
if (require.main === module) { const v = В[process.argv[2]], и = process.argv[3]; fs.mkdirSync(path.join(и, 'css'), { recursive: true }); let n = 0; for (const f of fs.readdirSync('css').filter(f => /\.css$/.test(f) && !/^(dark|fonts)\.css$/.test(f))) { const a = fs.readFileSync('css/' + f, 'utf8'), b = файл(a, v); if (a.replace(/#[0-9a-f]{3,8}\b|%23[0-9a-f]{3,8}\b|\d+/gi, '') !== b.replace(/#[0-9a-f]{3,8}\b|%23[0-9a-f]{3,8}\b|\d+/gi, '')) console.log('⚠ структура', f); if (a !== b) { n++; fs.writeFileSync(path.join(и, 'css', f), b); } } console.log(process.argv[2], 'файлове', n); }
