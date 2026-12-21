// 20.12: коя стая наследява скрола на предишната и кой го пише
const п = 'const п = ms => new Promise(r => setTimeout(r, ms));';
const вериги = `[...(function*(){ for (let е = document.getElementById('roRoom'); е && е !== document.documentElement; е = е.parentElement) yield е; })()].filter(е => е.scrollTop).map(е => (е.id || е.className.toString().slice(0, 30)) + '=' + Math.round(е.scrollTop)).join(', ') || 'всички 0'`;
module.exports = () => ({ steps: [
  { ime: 'a', expr: `(async () => { ${п} MamaHelper.open('Здраве и SOS'); await п(2200); let е = document.getElementById('roRoom'); while (е && !(е.scrollHeight > е.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(е).overflowY))) е = е.parentElement; е.scrollTop = 2500; await п(400);
     const сл = []; const стар = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
     window.__сл = сл; Object.defineProperty(е, 'scrollTop', { get() { return стар.get.call(this); }, set(v) { сл.push(Math.round(v) + ' ← ' + (new Error().stack.split('\\n')[2] || '').trim().slice(0, 90)); стар.set.call(this, v); }, configurable: true });
     const х = document.querySelector('#roomOverlay .ro-close, #roClose'); const хн = х ? (х.id || х.className) + ' видим=' + !!х.getClientRects().length : 'няма бутон';
     if (х) х.click(); await п(700); const сл1 = ${вериги};
     MamaHelper.open('Инструменти'); const сл2 = ${вериги}; await п(2500);
     return 'скролер=' + (е.id || е.className) + ' | затвори: ' + хн + ' | след затваряне: ' + сл1 + ' | веднага след open: ' + сл2 + ' | след 2,5 s: ' + ${вериги} + ' | записи: ' + сл.slice(-6).join(' ;; '); })()`, wait: 300 }
] });
