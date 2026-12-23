// 24.12 ББ ЛЕНД · луничката (тъмна тема) не бива да покрива „Сподели“ на статия, отворена от Начало/търсачката
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const вид = `(() => { const л = document.querySelector('#themeToggle,.theme-toggle,[class*="theme-t"]'); const к = e => e && (e.tagName + '#' + e.id + '.' + e.className); const x = [...document.querySelectorAll('button')].filter(b => b.offsetHeight && b.getBoundingClientRect().right > innerWidth - 40 && b.getBoundingClientRect().top < 40); return { горе: к(document.elementFromPoint(innerWidth - 36, 36)), всички: x.map(b => к(b) + ' z' + getComputedStyle(b).zIndex + ' ' + (b.getAttribute('aria-label') || b.textContent)), html: document.documentElement.className, body: document.body.className }; })()`;
module.exports = () => ({ steps: [
  { ime: 'nachalo', expr: `(async () => { ${п} const с = document.createElement('style'); с.textContent = '#blDostap{display:none!important}'; document.head.appendChild(с); for (let i = 0; i < 60 && !window.BL_ARTICLES; i++) await п(300); await п(2000); return ${вид}; })()` },
  { ime: 'tarsene', expr: `(async () => { ${п} BL_SEARCH.open(); await п(1800); return ${вид}; })()` },
  { ime: 'statia', expr: `(async () => { ${п} document.querySelector('#searchOverlay [data-art]').click(); await п(3000); return ${вид}; })()` }
] });
