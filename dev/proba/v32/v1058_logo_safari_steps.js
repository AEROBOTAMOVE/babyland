// 24.12 · Safari дава 0×0 от IntersectionObserver за възли вътре в <svg>: логото и денонощният кръг не бива да замръзват (js/izvan_ekrana.js); KONTROLA=1 = без поправката → трябва да има замръзнали
module.exports = () => ({ steps: [ { ime: 'logo', snimka: false, expr: `(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms)); const О = window.IntersectionObserver;
  window.IntersectionObserver = function (cb, o) { return new О((зап, наб) => { const п0 = Element.prototype.getBoundingClientRect; if (${!!process.env.KONTROLA}) Element.prototype.getBoundingClientRect = function () { return this.ownerSVGElement ? { width: 0, height: 0, top: 0, bottom: 0, left: 0, right: 0 } : п0.call(this); }; try { cb(зап.map(z => z.target.ownerSVGElement ? { target: z.target, isIntersecting: z.isIntersecting, intersectionRatio: z.intersectionRatio, boundingClientRect: { width: 0, height: 0, top: 0, bottom: 0, left: 0, right: 0 } } : z), наб); } finally { Element.prototype.getBoundingClientRect = п0; } }, o); };
  window.scrollTo(0, 600); await п(700); window.scrollTo(0, 0); await п(1500);
  const в = [...document.querySelectorAll('svg *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0 && e.checkVisibility() && getComputedStyle(e).animationIterationCount === 'infinite' && getComputedStyle(e).animationName !== 'none'; });
  const спрени = в.filter(e => e.classList.contains('bl-vun')); window.IntersectionObserver = О;
  return { видимиВътреВSvg: в.length, замръзнали: спрени.length, кои: спрени.slice(0, 5).map(e => e.getAttribute('class')) };
})()` } ] });
