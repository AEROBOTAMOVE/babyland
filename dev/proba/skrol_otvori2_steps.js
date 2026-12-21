const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
module.exports = () => ({ steps: [
  { ime: 'b', expr: `(async () => { ${п} const сл = []; const ст = (n) => (new Error().stack.split('\\n').slice(2, 5).map(x => x.trim().replace(/http:\\/\\/localhost:8912\\//, '')).join(' < ')).slice(0, 200);
     for (const [о, и] of [[Element.prototype, 'scrollIntoView'], [HTMLElement.prototype, 'focus'], [Element.prototype, 'scrollTo'], [Element.prototype, 'scrollBy']]) { const ор = о[и]; о[и] = function (...a) { if (this.closest && this.closest('#roomOverlay')) сл.push(и + ' ' + (this.id || this.className.toString().slice(0, 25)) + ' @ ' + ст()); return ор.apply(this, a); }; }
     MamaHelper.open('Инструменти'); const р = document.getElementById('roRoom'); const с0 = р.scrollTop; await п(2500);
     return 'веднага ' + с0 + ' → ' + р.scrollTop + ' | ' + сл.slice(0, 6).join(' ;; '); })()`, wait: 300 }
] });
