// 20.12: слънцето над облака — върти ли се, кръгло ли е (ако по това време няма слънце, слагаме едно за пробата)
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
module.exports = () => ({ steps: [
  { ime: 'nebe', expr: `(async () => { ${п} window.scrollTo(0, 0); let с = document.querySelector('header.hero .sky-layer .sk-sun');
     const имаше = !!с; if (!с) { const н = document.querySelector('header.hero .sky-layer'); if (!н) return 'няма небе'; н.insertAdjacentHTML('beforeend', '<span class="sk-sun day">☀️</span>'); await п(1500); с = н.querySelector('.sk-sun'); }
     await п(1200); const cs = getComputedStyle(с); const р1 = getComputedStyle(с).transform; await п(1500);
     return 'имаше=' + имаше + ' клас=' + с.className + ' анимация=' + cs.animationName + ' radius=' + cs.borderRadius + ' mask=' + (cs.maskImage || cs.webkitMaskImage).slice(0, 40) + ' rotate=' + cs.rotate; })()`, wait: 600 }
] });
