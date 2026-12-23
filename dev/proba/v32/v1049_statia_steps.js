// 24.12 ББ ЛЕНД · нова статия и „Откъде е“ на 360 px (--seed v32/pm_9.json --steps)
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const корен = `(() => { const w = document.createTreeWalker(document.body, 4); let н, к = null; while ((н = w.nextNode())) if (/Откъде е/.test(н.data) && н.parentElement.offsetHeight) к = н.parentElement; return к; })()`;
module.exports = () => ({ steps: [
  { ime: 'gore', expr: `(async () => { ${п} document.getElementById('blDostap')?.remove(); for (let i = 0; i < 60 && !window.BL_ARTICLES; i++) await п(300); await п(1500); document.getElementById('blDostap')?.remove(); BL_ARTICLES.open('lib-n32-skarah-se'); await п(3000); return 1; })()` },
  { ime: 'dolu', expr: `(async () => { ${п} const х = ${корен}; if (!х) return 'няма: ' + document.body.innerText.includes('Откъде е'); if (х.tagName === 'SUMMARY') х.click(); х.scrollIntoView({ block: 'center' }); await п(900); return х.tagName + '.' + х.className + ' | ' + х.parentElement.innerText.slice(0, 300); })()` }
] });
