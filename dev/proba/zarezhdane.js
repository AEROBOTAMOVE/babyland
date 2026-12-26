// 26.12 · УРЕДЪТ ЗА ОТВАРЯНЕТО: зарежда страницата N пъти в ЕДИН профил (както телефонът на мама) и записва всеки кадър.
//   node dev/proba/zarezhdane.js --url http://localhost:8920/ --n 3 --sek 14 --cpu 4 --out ime [--vlez 1] [--sw ПАПКА]
//   --vlez 1: пробен вход (само местно) + готов профил; --vlez vrata: профил без вход. --sw ПАПКА: преди всяко следващо отваряне сменя името на кеша в ПАПКА/sw.js (= ново качване).
//   Казва: навигации (над 1 = презарежда се само) · местене · смени на картината след показването · скокове назад · най-дълъг кадър.
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const арг = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) арг[a[i].slice(2)] = (a[i + 1] && !a[i + 1].startsWith('--')) ? a[++i] : '1'; }
const АДРЕС = арг.url || 'http://localhost:8920/', N = +(арг.n || 3), СЕК = +(арг.sek || 14), ИМЕ = арг.out || 'zar', W = +(арг.shir || 390), H = W > 900 ? 800 : 844;
const ПАПКА = арг.papka || path.join(__dirname, 'snimki'); fs.mkdirSync(ПАПКА, { recursive: true });
const { нов, махни } = require('./profil.js'); const ПРОФИЛ = нов(), ПОРТ = 11200 + Math.floor(Math.random() * 900), п = ms => new Promise(r => setTimeout(r, ms));
const д = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toLocaleDateString('sv-SE'); };
const УРЕД = `(() => { const Р = window.__з = { мест: [], дълги: [] }; const им = n => !n || n.nodeType !== 1 ? '#' : n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className ? '.' + n.className.trim().split(/\\s+/).slice(0, 2).join('.') : '');
 try { new PerformanceObserver(l => { for (const e of l.getEntries()) Р.мест.push([Math.round(e.startTime), +e.value.toFixed(3), (e.sources || []).slice(0, 3).map(s => им(s.node)).join(' ')]); }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
 try { new PerformanceObserver(l => { for (const e of l.getEntries()) Р.дълги.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) {} })()`;
(async () => {
  await require('./slot.js')('chrome');
  const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--remote-debugging-port=' + ПОРТ, '--user-data-dir=' + ПРОФИЛ, '--no-first-run', '--window-size=' + W + ',' + H, 'about:blank'], { stdio: 'ignore' });
  const край = к => { try { ch.kill(); } catch (e) {} setTimeout(() => { махни(ПРОФИЛ); process.exit(к); }, 500); }; setTimeout(() => { console.log('🔴 заседна'); край(6); }, 220e3);
  let ц; for (let i = 0; i < 120 && !(ц && ц.length); i++) { await п(250); try { ц = (await (await fetch('http://127.0.0.1:' + ПОРТ + '/json/list')).json()).filter(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(ц[0].webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let n = 0; const ч = new Map(); let кадри = [], нав = [], t0 = 0;
  const send = (m, q) => new Promise(r => { const i = ++n; ч.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: q || {} })); }); const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return r.result && r.result.result && r.result.result.value; };
  ws.onmessage = e => { const м = JSON.parse(e.data); if (м.id) { const f = ч.get(м.id); ч.delete(м.id); f && f(м); return; }
    if (м.method === 'Page.screencastFrame') { кадри.push([Date.now() - t0, м.params.data]); send('Page.screencastFrameAck', { sessionId: м.params.sessionId }); }
    if (м.method === 'Page.frameNavigated' && !м.params.frame.parentId) нав.push([Date.now() - t0, м.params.frame.url]); };
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 }); await send('Page.addScriptToEvaluateOnNewDocument', { source: УРЕД });
  if (арг.vlez) { if (!/^http:\/\/localhost/.test(АДРЕС)) throw new Error('вход само местно'); await send('Page.navigate', { url: АДРЕС + 'robots.txt' }); await п(900); await ev(`(async () => { const в = к => fetch('/api/' + к, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'skok@primer.test', password: 'proba-mestna' }) }); if ('${арг.vlez}' !== 'vrata' && !(await в('login')).ok) await в('register'); const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bl_onboarded', true); localStorage.setItem('bl_tour_done', '1'); s('bl_hero_toured', true); s('bl_day1', '${д(40)}'); s('bl_mama', { name: 'Мария' }); s('bl_baby', { name: 'Алекс', birth: '${д(280)}', sex: 'boy' }); localStorage.setItem('bl_theme', '${арг.tema || 'light'}'); })()`); }
  if (+(арг.cpu || 1) > 1) await send('Emulation.setCPUThrottlingRate', { rate: +арг.cpu });
  let лошо = 0;
  for (let k = 1; k <= N; k++) {
    if (арг.sw && k > 1) { const f = path.join(арг.sw, 'sw.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(const CACHE\s*=\s*['"][^'"]*?)(_z\d+)?(['"])/, '$1_z' + k + '$3')); }
    await send('Page.navigate', { url: 'about:blank' }); await п(400); кадри = []; нав = []; t0 = Date.now(); await send('Page.startScreencast', { format: 'jpeg', quality: 55, maxWidth: 260, maxHeight: 563, everyNthFrame: 1 });
    await send('Page.navigate', { url: АДРЕС }); await п(СЕК * 1000); await send('Page.stopScreencast'); const з = await ev('JSON.stringify(window.__з)'); const Р = з ? JSON.parse(з) : { мест: [], дълги: [] };
    const к0 = кадри.slice(); const дан = JSON.stringify(к0.map(x => x[1]));
    const раз = await ev(`(async () => { const Д = ${дан}; const c = document.createElement('canvas'); c.width = 65; c.height = 140; const g = c.getContext('2d', { willReadFrequently: true }); const П = []; for (const b of Д) { const i = new Image(); i.src = 'data:image/jpeg;base64,' + b; await i.decode(); g.drawImage(i, 0, 0, 65, 140); П.push(g.getImageData(0, 0, 65, 140).data); } const рз = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 24) n++; return +(100 * n / (a.length / 4)).toFixed(1); }; const к = П[П.length - 1]; return П.map((x, i) => [i ? рз(x, П[i - 1]) : 0, рз(x, к)]); })()`) || [];
    const ред = к0.map((x, i) => [x[0], (раз[i] || [])[0], (раз[i] || [])[1]]); let назад = 0; for (let i = 1; i < ред.length; i++) if (ред[i][2] - ред[i - 1][2] > 3) назад++; const нх = нав.filter(x => x[1] !== 'about:blank'); if (нх.length > 1) лошо++;
    console.log(`#${k} навигации ${нх.length}${нх.length > 1 ? ' 🔴 ПРЕЗАРЕЖДА СЕ (' + нх.map(x => x[0]).join(', ') + ' ms)' : ''} · кадри ${к0.length} · назад ${назад} · местене ${Р.мест.reduce((s, x) => s + x[1], 0).toFixed(3)} · най-дълъг ${Math.max(0, ...Р.дълги.map(x => x[1]))} ms`);
    console.log('   смени над 2 %: ' + ред.filter(x => x[1] > 2).map(x => x[0] + 'ms:' + x[1] + '%→' + x[2]).join(' · ').slice(0, 900)); if (Р.мест.length) console.log('   местене: ' + Р.мест.slice(0, 8).map(x => x.join(' ')).join(' | '));
    // листът с кадрите: само онези с видима промяна
    const из = []; let пос = -1; ред.forEach((x, i) => { if (i === 0 || i === ред.length - 1 || x[1] > 1.2) из.push(i); }); const изб = из.length > 18 ? из.filter((_, i) => i % Math.ceil(из.length / 18) === 0 || i === из.length - 1) : из;
    await send('Page.navigate', { url: 'about:blank' }); await п(200); await send('Emulation.setDeviceMetricsOverride', { width: 9 * 176, height: Math.ceil(изб.length / 9) * 392, deviceScaleFactor: 1, mobile: false }); await ev(`document.body.style.cssText='margin:0;background:#333;color:#fff;font:12px sans-serif'; document.body.innerHTML = ${JSON.stringify(изб.map(i => `<div style="float:left;width:172px;margin:2px;height:388px">${к0[i][0]} ms<br><img style="width:170px" src="data:image/jpeg;base64,${к0[i][1]}"></div>`).join(''))}; Promise.all([...document.images].map(i => i.decode()))`);
    const сн = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(path.join(ПАПКА, ИМЕ + '_' + k + '.jpg'), Buffer.from(сн.result.data, 'base64')); await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 900 });
  }
  край(лошо ? 1 : 0);
})();
