(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.BL_SOUNDS); i++) await p(300);
  const рез = {};
  const ctxs = []; const O = window.AudioContext; window.AudioContext = function (...a) { const c = new O(...a); ctxs.push(c); return c; }; window.AudioContext.prototype = O.prototype;
  const plays = []; const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { plays.push(this.src.slice(0, 40)); return pl.call(this); };
  // 1 · отваряне на стаите не пуска звук
  for (const с of ['Сън', 'Дневник на мама', 'Развитие и игри']) { try { MamaHelper.open(с); } catch (e) {} await p(1500); try { MamaHelper.close(); } catch (e) {} await p(400); }
  рез.самПриОтваряне = { playing: BL_SOUNDS.playing(), audioPlay: plays.length };
  try { if (window.closeRoom) closeRoom(); } catch (e) {}
  // 2 · ∞ + скрит таб + смяна на стая
  BL_SOUNDS.start('white'); BL_SOUNDS.timer(0); await p(600);
  const скрий = v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); };
  скрий(true); await p(800); рез.безкрайСкрит = BL_SOUNDS.playing(); скрий(false);
  try { MamaHelper.open('Дневник на мама'); } catch (e) {} await p(1800); рез.безкрайДругаСтая = BL_SOUNDS.playing();
  рез.лента = !!document.querySelector('.v32d-snd-pill') && getComputedStyle(document.querySelector('.v32d-snd-pill')).display !== 'none';
  BL_SOUNDS.stop(); await p(400); рез.следСпри = BL_SOUNDS.playing();
  try { closeRoom(); } catch (e) {}
  // 3 · кратък звук спира при скрит таб
  const a = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='); a.loop = false; const б = document.createElement('button'); document.body.appendChild(б);
  BL_SOUNDS.kratak(a, б); try { await a.play(); } catch (e) {} скрий(true); await p(500); рез.краткиятПауза = a.paused; скрий(false); б.remove();
  рез.машиненГлас = !!(window.speechSynthesis && speechSynthesis.speaking);
  return рез;
})()
