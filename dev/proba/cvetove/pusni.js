const fs = require('fs'), { execFileSync } = require('child_process'); const C = __dirname;
let s = fs.readFileSync(C + '/cveten.js', 'utf8'); const a = "!тъмно.test(сел)"; if (s.includes(a)) s = s.replace(a, "!тъмно.test(сел.replace(/:not\\((?:[^()]|\\([^()]*\\))*\\)/g, ''))"); fs.writeFileSync(C + '/cveten.js', s);
const { файл, В } = require('./cveten.js'); const гол = x => x.replace(/#[0-9a-f]{3,8}\b|%23[0-9a-f]{3,8}\b|\d+/gi, ''); let n = 0, пр = 0;
for (const f of fs.readdirSync('css').filter(f => /\.css$/.test(f) && !/^(dark|fonts)\.css$/.test(f))) { let o; try { o = execFileSync('git', ['show', 'HEAD:css/' + f], { maxBuffer: 1e8 }).toString('utf8'); } catch (e) { continue; } const b = файл(o, В.A); if (гол(o) !== гол(b)) throw new Error('структура ' + f); fs.writeFileSync('css/' + f, b); n++; if (b !== o) пр++; }
fs.appendFileSync('css/anim.css', `
/* ═══ 26.12 · ПРЕЛИВАНЕТО между началото и стаите (js/helper.js · прелей) ═══
   Двете готови снимки преливат за 0,2 s, без изместване. Слоят не спира допира — SOS се натиска и насред прехода.
   ПЪТ НАЗАД: махни блока (преходът става със стандартните 0,25 s на браузъра). */
html.bl-preliva::view-transition { pointer-events: none; }
html.bl-preliva::view-transition-old(root),
html.bl-preliva::view-transition-new(root) { animation-duration: .2s; animation-timing-function: cubic-bezier(.3, 0, .3, 1); }
html.bl-preliva::view-transition-group(root) { animation-duration: .2s; }
`);
let p = fs.readFileSync('css/pl-start.css', 'utf8'); const re = /html\.pl-on:not\(\[data-theme="dark"\]\) \{ background: linear-gradient\(180deg,[^\n]*\}/; if (!re.test(p)) throw new Error('фон');
p = p.replace(re, `/* 26.12 · цветовете на логото по цялата страница: розово → небе → лилаво → мента (вместо бежовото дъно) */
html.pl-on:not([data-theme="dark"]) { background: linear-gradient(180deg, #fdeef7 0, #eaf2ff 420px, #fdeaf4 1000px, #e6f1ff 1700px, #f0e9ff 2500px, #e6f7f0 3300px, #fdebf4 4100px, #e8f1ff 5000px) #e8f1ff; }`) + `
/* ═══════════════════════════════════════════════════════════════════════════════
   🎨 26.12 · ЦВЕТОВЕТЕ НА БЕЙБИ ЛЕНД (собственикът: „повече в Бейби Ленд цветовете, по-приветливо и по-готино“)
   Всички дневни цветове в css/*.css минаха през dev/proba/cvetove/cveten.js: бежовото → облачно бяло и розов кант,
   тъмномалиненото → розовото на „Бейби“, тъмносиньото → синьото на „Ленд“. Сцените, картинките на стаите и феите —
   dev/proba/cvetove/fon.py, stena.py, meko.py. Нощта и червеното на SOS не са пипани.
   Тук: ВСЯКА СТАЯ СЪС СВОЙ ЦВЯТ — заглавията на разделите и избраната плочка носят цвета ѝ от началото.
   ПЪТ НАЗАД: git revert на комита.
   ═══════════════════════════════════════════════════════════════════════════════ */
#roomOverlay .ro-panel { --st-1: #fde3ef; --st-2: #f6b3d2; --st-3: #8f2460; }
#roomOverlay .ro-panel.ro-sky { --st-1: #d9e9ff; --st-2: #a3c9f5; --st-3: #1f4a8c; }
#roomOverlay .ro-panel.ro-carrot { --st-1: #d3f3e2; --st-2: #93d8b8; --st-3: #17573d; }
#roomOverlay .ro-panel.ro-green { --st-1: #cdf0ea; --st-2: #8bd3c8; --st-3: #12554e; }
#roomOverlay .ro-panel.ro-sun { --st-1: #fff0c2; --st-2: #f3cd6c; --st-3: #6b4a08; }
#roomOverlay .ro-panel.ro-mint { --st-1: #e6dcff; --st-2: #bea9ee; --st-3: #4b3290; }
#roomOverlay .ro-panel.ro-lav { --st-1: #ecdfff; --st-2: #c9aef0; --st-3: #573191; }
#roomOverlay .ro-panel.ro-cork { --st-1: #d3ebfe; --st-2: #97cdf3; --st-3: #18517f; }
#roomOverlay .ro-panel.ro-peach { --st-1: #ffe1e4; --st-2: #f8b2bd; --st-3: #8d2742; }
html:not([data-theme="dark"]) body #roomOverlay .ro-panel.ro-panel.ro-panel #roRoom.ro-room > .sec-head {
  background: linear-gradient(90deg, var(--st-1), #fffdff 88%) !important; border-radius: 16px;
  box-shadow: inset 0 0 0 1.5px var(--st-2), 0 3px 10px rgba(90, 90, 150, .13) !important;
}
html:not([data-theme="dark"]) body #roomOverlay .ro-panel.ro-panel.ro-panel #roRoom.ro-room > .sec-head .sec-n { background: var(--st-2) !important; color: var(--st-3) !important; }
/* феите на началото: картичката в тона на феята */
html:not([data-theme="dark"]).pl-gl20 #plHome .pl-pers .pl-per[data-pl-fei] { background: #fffdff; }
`; fs.writeFileSync('css/pl-start.css', p); console.log('файлове', n, 'променени', пр);
