(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_ZVUK); i++) await p(300);
  const plays = []; const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { plays.push(this); return pl.apply(this, arguments); };
  let източници = 0; const OC = window.AudioContext; if (OC) { const ор = OC.prototype.createMediaElementSource; OC.prototype.createMediaElementSource = function (e) { източници++; return ор.call(this, e); }; }
  MamaHelper.open('Развитие и игри'); await p(2500);
  const чип = [...document.querySelectorAll('.jr-chip')].find(б => /Звуци/.test(б.textContent)); чип.click(); await p(800);
  const рез = {};
  for (const з of ['Мууу', 'Бау-бау', 'Мяу', 'Бау-бау']) {
    const б = document.querySelector('.bg-sbtn[data-z="' + з + '"]'); б.click();
    const a = plays[plays.length - 1]; const сила = [];
    const t0 = performance.now(); for (const t of [0, 50, 150, 300, 500, 800]) { while (performance.now() - t0 < t) await p(10); сила.push(t + 'ms:' + 'r' + a.readyState + 'n' + a.networkState + (a.error ? 'E' + a.error.code : '') + (a.paused ? 'P' : '') + '@' + a.currentTime.toFixed(2)); }
    рез[з + Object.keys(рез).length] = (a.src.slice(0, 5)) + ' ' + сила.join(' '); await p(1500);
  }
  рез.GainNode = източници;
  return рез;
})()
