// 24.12 ББ ЛЕНД · УРЕДЪТ ЗА ПРИМИГВАНЕТО: истински допир на забавен телефон → запис кадър по кадър на всяка смяна на страница.
//   node dev/proba/skok.js --port 8920 --out ime [--cpu 4] [--put osnova|stai|sait] [--lenti 1]
//   За всяка смяна: първи кадър (ms) · кога екранът се успокоява (ms) · „назад“ = колко пъти картината се отдалечава от крайната
//   (това е примигването) · местене (layout shift, и след допир) · най-дълъг кадър · какво се е добавило късно.
//   Кадрите се сравняват с последния: разлика = дял на пикселите с промяна > 24/255, смалени до 90 px ширина.
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const арг = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) арг[a[i].slice(2)] = (a[i + 1] && !a[i + 1].startsWith('--')) ? a[++i] : '1'; }
const САЙТ = 'http://localhost:' + (арг.port || 8920) + '/', ИМЕ = арг.out || 'skok', CPU = Number(арг.cpu || 4);
const ПАПКА = path.join(__dirname, 'snimki'); fs.mkdirSync(ПАПКА, { recursive: true });
const { нов, махни } = require('./profil.js'); const ПРОФИЛ = нов(); const ПОРТ = 9950 + Math.floor(Math.random() * 700);
const п = ms => new Promise(r => setTimeout(r, ms));
const бн = т => `document.querySelectorAll('.bottom-nav .bn-item')[${{ 'Начало': 0, 'Бебето': 1, 'Дневник': 2, 'SOS': 3 }[т]}]`;
const таб = т => `document.querySelector('#roTabs [data-tab="${т}"]')`;
const карта = с => `[...document.querySelectorAll('[data-room="${с}"]')].filter(x => x.offsetWidth && !x.closest('.bottom-nav,#roomOverlay')).sort((a, b) => b.offsetWidth - a.offsetWidth)[0]`;
const затв = `document.getElementById('roClose')`;
const ПЪТИЩА = {
  osnova: [['Начало→Бебето', бн('Бебето')], ['Бебето: Статии', таб('articles')], ['Бебето: Питай', таб('chat')], ['Бебето: Стаята', таб('room')], ['Бебето→Начало', затв],
    ['Начало→Дневник', бн('Дневник')], ['Дневник→Начало', затв], ['Начало→Бебето (2)', бн('Бебето')], ['Бебето→Начало (2)', затв], ['Начало→Профил', `document.getElementById('bnProfile')`], ['Профил→Начало', `document.querySelector('.prof-overlay .prof-close')`]],
  dnevnik: [['Начало→Дневник', бн('Дневник')], ['Дневник→Начало', затв], ['Начало→Дневник (2)', бн('Дневник')]],
  bebe: [['Начало→Бебето', бн('Бебето')], ['Бебето: Статии', таб('articles')], ['Бебето: Питай', таб('chat')], ['Бебето: Стаята', таб('room')], ['Бебето→Начало', затв]],
  // 24.12 bl-info: статия отвори/затвори (първата още без тяло, втората от същия рафт) и SOS + търсенето от Начало
  statii: [['Начало→Бебето', бн('Бебето')], ['Бебето: Статии', таб('articles')], ['Отвори статия', `document.querySelectorAll('#roArticles .art-card')[0]`], ['Затвори статия', `document.getElementById('artClose')`], ['Отвори статия (2)', `document.querySelectorAll('#roArticles .art-card')[1]`], ['Затвори статия (2)', `document.getElementById('artClose')`]],
  tarsene: [['Отвори търсенето', `[...document.querySelectorAll('[data-pl="find"], #searchTrigger')].find(x => x.offsetWidth)`], ['Затвори търсенето', `document.getElementById('searchClose')`]],
  sosts: [['Начало→SOS', бн('SOS')], ['SOS затвори', `document.querySelector('#sosOverlay .sos-x')`], ['Отвори търсенето', `[...document.querySelectorAll('[data-pl="find"], #searchTrigger')].find(x => x.offsetWidth)`], ['Затвори търсенето', `document.getElementById('searchClose')`], ['Начало→SOS (2)', бн('SOS')], ['SOS затвори (2)', `document.querySelector('#sosOverlay .sos-x')`]],
  stai: ['Захранване', 'Здраве и SOS', 'Развитие и игри', 'Инструменти', 'Жената в мен', 'Лабораторията', 'Бременност'].flatMap(с => [['Начало→' + с, карта(с)], [с + '→Начало', затв]]),
};
const УРЕД = `(() => { const Р = window.__skok = { мест: [], дълги: [], доб: [], t0: 0 };
  const име = n => !n || n.nodeType !== 1 ? '#' : n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className ? '.' + n.className.trim().split(/\\s+/).slice(0, 2).join('.') : '');
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) Р.мест.push([Math.round(e.startTime - Р.t0), +e.value.toFixed(3), (e.sources || []).slice(0, 3).map(s => име(s.node)).join(' ')]); }).observe({ type: 'layout-shift' }); } catch (e) {}
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) Р.дълги.push([Math.round(e.startTime - Р.t0), Math.round(e.duration), e.scripts.slice().sort((a, b) => b.duration - a.duration).slice(0, 3).map(s => (s.sourceURL || '').split('/').pop().split('?')[0] + ':' + (s.sourceFunctionName || s.invoker || '').slice(0, 40) + ' ' + Math.round(s.duration) + '/' + Math.round(s.forcedStyleAndLayoutDuration)).join(' · ')]); }).observe({ type: 'long-animation-frame' }); } catch (e) {}
  addEventListener('DOMContentLoaded', () => new MutationObserver(м => { const t = Math.round(performance.now() - Р.t0); if (!Р.t0 || t < 60) return; const д = {}; for (const x of м) { for (const n of x.addedNodes) if (n.nodeType === 1) { const к = '+' + име(n) + ' в ' + име(x.target); д[к] = (д[к] || 0) + 1; } for (const n of x.removedNodes) if (n.nodeType === 1) { const к = '−' + име(n); д[к] = (д[к] || 0) + 1; } } const к = Object.keys(д); if (к.length) Р.доб.push([t, к.length, к.slice(0, 5).join(' | ')]); }).observe(document.body, { childList: true, subtree: true }));
  addEventListener('pointerdown', () => { Р.t0 = performance.now(); Р.е0 = Date.now(); Р.мест = []; Р.дълги = []; Р.доб = []; }, true); })()`;
(async () => {
  // AERO мери скорост на същия компютър → чакаме ключалката, до 10 мин
  const КЛЮЧ = path.resolve(__dirname, '../../../../ИНСТРУМЕНТИ/PROBA_A.lock'); for (let i = 0; fs.existsSync(КЛЮЧ); i++) { if (!i) console.log('⏳ AERO мери — чакам'); if (i > 120) { console.log('🔴 ключалката на AERO стои'); process.exit(4); } await п(5000); }
  await require('./slot.js')('chrome');
  const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--remote-debugging-port=' + ПОРТ, '--user-data-dir=' + ПРОФИЛ, '--no-first-run', '--window-size=390,844', 'about:blank'], { stdio: 'ignore' });
  setTimeout(() => { console.log('🔴 пробата заседна над 170 s — спирам я'); край(6); }, 170e3);
  const край = к => { try { ch.kill(); } catch (e) {} махни(ПРОФИЛ); process.exit(к); };
  let цели; for (let i = 0; i < 80 && !цели; i++) { await п(250); try { цели = (await (await fetch('http://127.0.0.1:' + ПОРТ + '/json/list')).json()).filter(t => t.type === 'page'); if (!цели.length) цели = null; } catch (e) {} }
  if (!цели) { console.log('🔴 Chrome не тръгна'); край(3); }
  const връзка = async url => { const ws = new WebSocket(url); await new Promise(r => { ws.onopen = r; }); let n = 0; const ч = new Map(), сл = []; ws.onmessage = e => { const м = JSON.parse(e.data); if (м.id) { const f = ч.get(м.id); ч.delete(м.id); f && f(м); } else сл.forEach(f => f(м)); };
    const send = (m, q) => new Promise(r => { const i = ++n; ч.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: q || {} })); });
    const ev = async x => { const р = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return р.result && р.result.exceptionDetails ? { ГРЕШКА: (р.result.exceptionDetails.exception || {}).description } : р.result && р.result.result.value; }; return { send, ev, сл }; };
  const с = await връзка(цели[0].webSocketDebuggerUrl); const { send, ev } = с; const грешки = [];
  с.сл.push(м => { if (м.method === 'Runtime.exceptionThrown') грешки.push(((м.params.exceptionDetails.exception || {}).description || '').slice(0, 160)); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Performance.enable');
  const мет = async () => Object.fromEntries((await send('Performance.getMetrics')).result.metrics.map(x => [x.name, x.value]));
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: УРЕД });
  const зареди = async () => { for (let i = 0; i < 150; i++) { await п(200); if (await ev("document.readyState === 'complete' && !!window.MamaHelper") === true) break; } await п(3500); };
  await send('Page.navigate', { url: САЙТ }); await зареди();
  await ev(`(async () => { const влез = к => fetch('/api/' + к, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'skok@primer.test', password: 'proba-mestna' }) }); if (!(await влез('login')).ok) await влез('register'); localStorage.clear(); const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bl_onboarded', true); localStorage.setItem('bl_tour_done', '1'); s('bl_hero_toured', true); s('bl_day1', '2026-08-01'); s('bl_mama', { name: 'Мария' }); s('bl_baby', { name: 'Алекс', birth: '2026-03-20', sex: 'boy' }); localStorage.setItem('bl_theme', '${арг.theme || 'light'}'); return 1; })()`);
  await send('Page.reload'); await зареди();
  await ev(`document.querySelectorAll('button').forEach(b => { if (/Благодаря/.test(b.innerText)) b.click(); }); 1`); await п(500);
  if (await ev("document.documentElement.classList.contains('bl-dg-on')")) { console.log('🔴 вратата стои отпред — пробният профил не влезе; мярката не важи'); край(5); }
  await send('Emulation.setCPUThrottlingRate', { rate: CPU });
  let кадри = null; с.сл.push(м => { if (м.method === 'Page.screencastFrame') { send('Page.screencastFrameAck', { sessionId: м.params.sessionId }); if (кадри) кадри.push([м.params.metadata.timestamp * 1000, м.params.data]); } });
  const ново = await (await fetch('http://127.0.0.1:' + ПОРТ + '/json/new?about:blank', { method: 'PUT' })).json(); const м2 = await връзка(ново.webSocketDebuggerUrl);
  await send('Page.bringToFront');
  await м2.ev(`window.мери = async (кадри, лента) => { const Ш = 90, В = 195; const к = document.createElement('canvas'); к.width = Ш; к.height = В; const x = к.getContext('2d', { willReadFrequently: true }); const д = [], сн = [];
    for (const [t, b] of кадри) { const i = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + b)).blob()); /* не Image.decode(): в скрит раздел понякога не се връща никога */ x.drawImage(i, 0, 0, Ш, В); д.push(x.getImageData(0, 0, Ш, В).data); сн.push(i); }
    const разл = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 24 || Math.abs(a[i + 1] - b[i + 1]) > 24 || Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return +(100 * n / (Ш * В)).toFixed(1); };
    const кр = д[д.length - 1]; const доКрая = д.map(a => разл(a, кр)); const стъпка = д.map((a, i) => i ? разл(a, д[i - 1]) : 0);
    let лентаB = ''; if (лента) { const из = []; let пр = null; for (let i = 0; i < кадри.length; i++) if (!i || стъпка[i] > 2 || (пр && разл(д[i], пр) > 4)) { из.push(i); пр = д[i]; } const l = из.slice(0, 14); const C = document.createElement('canvas'); C.width = l.length * 200; C.height = 452; const g = C.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, C.width, C.height); g.fillStyle = '#000'; g.font = '14px sans-serif'; l.forEach((i, j) => { g.drawImage(сн[i], j * 200, 20, 195, 422); g.fillText(Math.round(кадри[i][0]) + ' ms', j * 200 + 6, 15); }); лентаB = C.toDataURL('image/jpeg', .7).split(',')[1]; }
    return { доКрая, стъпка, лентаB }; }; 1`);
  const план = ПЪТИЩА[арг.put || 'osnova'].slice(+арг.ot || 0, арг.samo ? (+арг.ot || 0) + +арг.samo : undefined);
  const изход = [];   // --ot N прескача първите N
  for (let и = 0; и < план.length; и++) {
    const [име, цел] = план[и];
    const к = await ev(`(async () => { const e = ${цел}; if (!e) return null; const r0 = e.getBoundingClientRect(); if (r0.top < 60 || r0.bottom > innerHeight - 90 || r0.left < 0 || r0.right > innerWidth) {   /* 26.12: и встрани — картата в плъзгащия ред се цъкаше извън екрана */ if (!e.closest('.bottom-nav')) { document.documentElement.style.scrollBehavior = 'auto'; e.scrollIntoView({ block: 'center', inline: 'center' }); await new Promise(r => setTimeout(r, 900)); } } const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 60)]; })()`);
    if (!Array.isArray(к)) { console.log('⚪ няма къде да цъкна: ' + име + ' ' + JSON.stringify(к)); continue; }
    const М0 = await мет();
    const след = []; if (арг.stil) { след.л = м => { if (м.method === 'Tracing.dataCollected') след.push(...м.params.value); if (м.method === 'Tracing.tracingComplete') след.край(); }; с.сл.push(след.л); await send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-blink.debug', 'disabled-by-default-devtools.timeline'] } }); }
    if (арг.profil) { await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 500 }); await send('Profiler.start'); }
    кадри = []; await send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 390, maxHeight: 844, everyNthFrame: 1 }); await п(250);
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: к[0], y: к[1] }] }); await п(40); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await п(Number(арг.vreme || 2600)); await send('Page.stopScreencast'); const вс = кадри.sort((x, y) => x[0] - y[0]); кадри = null; /* 24.12: Chrome праща кадри и в разбъркан ред → лъжливо „назад“ */ const М1 = await мет(); const мс = k => Math.round((М1[k] - М0[k]) * 1000);
    if (арг.stil) {
      await new Promise(r => { след.край = r; send('Tracing.end'); setTimeout(r, 20000); }); с.сл.splice(с.сл.indexOf(след.л), 1);
      const ул = след.filter(e => e.name === 'UpdateLayoutTree' && e.dur).sort((a, b) => b.dur - a.dur); const н0 = Math.min(...след.filter(e => e.ts).map(e => e.ts));
      console.log('   стил: ' + ул.length + ' пъти, елементи общо ' + ул.reduce((a, e) => a + ((e.args || {}).elementCount || 0), 0));
      for (const e of ул.slice(0, 12)) { const ст = ((e.args.beginData || {}).stackTrace || []).slice(0, 3).map(f => (f.url || '').split('/').pop().split('?')[0] + ':' + f.functionName + ':' + (f.lineNumber)).join(' < '); console.log('     ' + Math.round((e.ts - н0) / 1000) + ' ms · ' + (e.dur / 1000).toFixed(0) + ' ms · ' + e.args.elementCount + ' ел. · ' + (ст || 'кадър')); }
      const сб = {}; for (const e of след) if (e.name === 'SelectorStats') for (const t of ((e.args.selector_stats || {}).selector_timings || [])) { const к = t.selector; const о = сб[к] = сб[к] || [0, 0, 0]; о[0] += t['elapsed (us)'] || 0; о[1] += t.match_attempts || 0; о[2] += t.match_count || 0; }
      const ред = Object.entries(сб).sort((a, b) => b[1][0] - a[1][0]); console.log('   правила: ' + ред.length + ', общо ' + Math.round(ред.reduce((a, x) => a + x[1][0], 0) / 1000) + ' ms');
      for (const [к, о] of ред.slice(0, 45)) console.log('     ' + (о[0] / 1000).toFixed(1) + ' ms · опити ' + о[1] + ' · улучени ' + о[2] + ' · ' + к.slice(0, 170));
    }
    const раз = 'код ' + мс('ScriptDuration') + ' · стил ' + мс('RecalcStyleDuration') + ' (' + (М1.RecalcStyleCount - М0.RecalcStyleCount) + ') · подредба ' + мс('LayoutDuration') + ' (' + (М1.LayoutCount - М0.LayoutCount) + ')';
    if (арг.profil) { const пр = (await send('Profiler.stop')).result.profile; const въз = new Map(пр.nodes.map(x => [x.id, x])); const род = new Map(); пр.nodes.forEach(x => (x.children || []).forEach(d => род.set(d, x.id))); const фс = {}, фн = {}; const ф = x => (x.callFrame.url || '').split('/').pop().split('?')[0]; пр.samples.forEach((id, i) => { const т = (пр.timeDeltas[i] || 0) / 1000; let x = въз.get(id); if (/^\((idle|program)\)$/.test(x.callFrame.functionName)) return; const имаФ = new Set(), имаN = new Set(); for (let y = x; y; y = въз.get(род.get(y.id))) { const f = ф(y); if (!f) continue; if (!имаФ.size) фс[f] = (фс[f] || 0) + т; имаФ.add(f); const k = f + ':' + (y.callFrame.functionName || '?') + ':' + (y.callFrame.lineNumber + 1); if (!имаN.has(k)) { имаN.add(k); фн[k] = (фн[k] || 0) + т; } } }); const топ = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0] + ' ' + Math.round(x[1])).join(' · '); console.log('   файлове: ' + топ(фс, 16)); console.log('   функции (с вложеното): ' + топ(фн, 34)); }
    const Р = await ev(`JSON.stringify(window.__skok)`).then(x => JSON.parse(x)).catch(() => ({})); const е0 = Р.е0 || 0;
    const пр = вс.filter(x => x[0] <= е0).slice(-1), сл = вс.filter(x => x[0] > е0); const ред = [...пр, ...сл].map(x => [x[0] - е0, x[1]]);
    if (ред.length < 2) { console.log('⚪ без кадри: ' + име); continue; }
    const м = JSON.parse(await м2.ev(`(async () => JSON.stringify(await мери(${JSON.stringify(ред)}, ${!!арг.lenti})))()`));
    const първи = ред.find((x, i) => i && м.стъпка[i] > 3), уталожен = [...ред.keys()].reverse().find(i => м.доКрая[i] > 3);
    let назад = 0, най = 0; for (let i = 1, мин = м.доКрая[0]; i < ред.length; i++) { const r = м.доКрая[i] - мин; if (r > 3) { назад++; най = Math.max(най, r); мин = м.доКрая[i]; } else мин = Math.min(мин, м.доКрая[i]); }
    const скокове = м.стъпка.map((v, i) => [Math.round(ред[i][0]), v]).filter(x => x[1] > 6 && x[0] > 0);
    const о = { име, първи: първи ? Math.round(първи[0]) : null, спокоен: уталожен === undefined ? 0 : Math.round((ред[уталожен + 1] || ред[уталожен])[0]), назад, най: +най.toFixed(1), скокове, местене: +(Р.мест || []).reduce((a, x) => a + x[1], 0).toFixed(3), кадри: ред.length, дълъг: Math.max(0, ...(Р.дълги || []).map(x => x[1])), Р };
    изход.push(о); if (м.лентаB) fs.writeFileSync(path.join(ПАПКА, ИМЕ + '_' + String(и).padStart(2, '0') + '.jpg'), Buffer.from(м.лентаB, 'base64'));
    console.log((име + ' '.repeat(26)).slice(0, 26) + ' първи ' + о.първи + ' · спокоен ' + о.спокоен + ' · назад ' + назад + ' (' + о.най + '%) · скокове ' + скокове.length + ' · местене ' + о.местене + ' · дълъг кадър ' + о.дълъг + ' ‖ ' + раз);
    await п(300);
  }
  fs.writeFileSync(path.join(ПАПКА, ИМЕ + '.json'), JSON.stringify(изход, null, 1)); console.log('грешки: ' + грешки.length + (грешки.length ? ' ' + грешки.slice(0, 3).join(' | ') : '')); край(0);
})().catch(e => { console.log('🔴 ' + e.stack); try { махни(ПРОФИЛ); } catch (x) {} process.exit(3); });
