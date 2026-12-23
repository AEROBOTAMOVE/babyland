(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.BL_SOUNDS && window.MamaHelper); i++) await p(300);
  const рез = { истинскиBL_ZVUK: !!(window.BL_ZVUK && BL_ZVUK.истински) };
  // броячи: машинен глас (всяко изречение, дори ако speak е заглушен) и всеки play()
  let изречения = 0; const ОУ = window.SpeechSynthesisUtterance;
  if (ОУ) { window.SpeechSynthesisUtterance = function (...а) { изречения++; return new ОУ(...а); }; window.SpeechSynthesisUtterance.prototype = ОУ.prototype; }
  const plays = []; const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { plays.push(this); return pl.apply(this, arguments); };
  // положителна контрола на брояча за глас
  try { new SpeechSynthesisUtterance('контрола'); } catch (e) {} рез.контролаГлас = изречения; изречения = 0;
  // 1 · отваряне на стаята не пуска нищо
  MamaHelper.open('Развитие и игри'); await p(2500);
  рез.самПриОтваряне = plays.length;
  const чип = [...document.querySelectorAll('.jr-chip')].find(б => /Звуци/.test(б.textContent));
  рез.имаЧип = !!чип; if (!чип) { рез.стая = document.querySelector('#roRoom') ? document.querySelector('#roRoom').innerText.slice(0, 200) : '-'; return рез; }
  чип.scrollIntoView(); чип.click(); await p(600);
  рез.самСлед3вука = plays.length;
  const ов = document.querySelector('.bg-overlay.bg-sounds');
  рез.автори = ов && ов.querySelector('.bl-zv-avtori') ? ов.querySelector('.bl-zv-avtori').textContent.slice(0, 80) : 'НЯМА';
  // 2 · всяка плочка → истински файл, свири, без глас
  рез.плочки = [];
  for (const б of ов.querySelectorAll('.bg-sbtn')) {
    const пр = plays.length; б.click(); await p(400);
    const a = plays[plays.length - 1];
    рез.плочки.push((б.dataset.z) + '→' + (plays.length > пр ? (a.src.split('/').pop() + (a.paused ? ' ПАУЗА' : ' свири') + ' ' + (a.duration ? a.duration.toFixed(1) + 's' : '?')) : 'НИЩО'));
    await p(300);
  }
  рез.глас = изречения; if (!plays.length) return рез;
  // 3 · ново животно спира предишното
  const бт = ов.querySelectorAll('.bg-sbtn'); бт[0].click(); await p(200); const пръв = plays[plays.length - 1]; бт[1].click(); await p(300);
  рез.предишнотоСпря = пръв.paused;
  // 4 · един звук наведнъж: бял шум → животно
  await p(2500); BL_SOUNDS.start('white'); await p(600); рез.шумПреди = BL_SOUNDS.playing();
  бт[2].click(); await p(400); рез.шумСледЖивотно = BL_SOUNDS.playing(); рез.животноСвири = !plays[plays.length - 1].paused;
  // 5 · скрит екран: свирещото спира, новото не тръгва
  const скрий = v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); };
  бт[0].click(); await p(150); const в = plays[plays.length - 1]; скрий(true); await p(200); рез.скритСпира = в.paused;
  const пр2 = plays.length; бт[3].click(); await p(200); рез.скритНеТръгва = plays.length === пр2; скрий(false);
  рез.глас2 = изречения;
  // 6 · друг play() (като семейния запис) спира животното
  бт[0].click(); await p(150); const ж = plays[plays.length - 1]; const друг = new Audio('img/zvuci/zvanche.mp3'); try { await друг.play(); } catch (e) {} await p(150); рез.другЗвукСпираЖивотното = ж.paused; друг.pause();
  // 7 · микрофонът спира животното (без устройство — важи самата заявка)
  бт[1].click(); await p(150); const ж2 = plays[plays.length - 1]; try { await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) {} await p(100); рез.микрофонСпира = ж2.paused;
  // 8 · iPhone: свири от blob: адрес; авторите с връзки
  бт[2].click(); await p(200); рез.отBlob = String(plays[plays.length - 1].src).slice(0, 5) === 'blob:';
  рез.връзкиАвтори = ов.querySelectorAll('.bl-zv-avtori a[href^="https://"]').length;
  // 9 · sw.js: Range за mp3 → 206 от кеша
  рез.swКонтрол = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
  try { const r = await fetch('img/zvuci/krava.mp3', { headers: { Range: 'bytes=0-1' } }); const b = await r.arrayBuffer(); рез.range = r.status + ' ' + r.headers.get('Content-Range') + ' ' + b.byteLength + 'B'; } catch (e) { рез.range = 'ГРЕШКА ' + e.message; }
  try { const r = await fetch('img/zvuci/krava.mp3'); const b = await r.arrayBuffer(); рез.безRange = r.status + ' ' + b.byteLength + 'B'; } catch (e) { рез.безRange = 'ГРЕШКА'; }
  // за снимката: прозорецът със звуците отворен, без вратата на местната проба
  { const x = document.querySelector('.bg-overlay.bg-sounds #bgX'); if (x) x.click(); } await p(400);
  { const ч = [...document.querySelectorAll('.jr-chip')].find(б => /Звуци/.test(б.textContent)); if (ч) ч.click(); } await p(700);
  { const d = document.getElementById('blDostap'); if (d) d.remove(); } await p(300);
  return рез;
})()
