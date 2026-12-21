// 20.12 · анимациите на 9-те стаи (одит A3, A4, A7, A8, A9): брой ВИДИМИ безкрайни анимации горе в стаята,
//   какво носи балончето (#roFab) и точката му, пръстените на „+“ в Моето бебе по фази. Само чете.
const П = `window.__A = { п: ms => new Promise(r => setTimeout(r, ms)),
  async стая(и) { try { MamaHelper.close(); } catch (e) {} await __A.п(500); MamaHelper.open(и); await __A.п(3000);
    const т = document.querySelector('#roTabs [data-tab="room"]'); if (т && !т.classList.contains('on')) { т.click(); await __A.п(1200); }
    const ск = document.querySelector('#roomOverlay .ro-body, #roomOverlay .ro-scroll, #roRoom'); [...document.querySelectorAll('#roomOverlay *')].filter(e => e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)).forEach(e => { e.style.scrollBehavior = 'auto'; e.scrollTop = 0; });
    await __A.п(1800); },
  видими() { const В = innerHeight, Ш = innerWidth; return document.getAnimations().filter(a => { try { const т = a.effect.getComputedTiming(); if (т.iterations !== Infinity || a.playState !== 'running') return false;
      const е = a.effect.target; if (!е || !е.isConnected || !е.getClientRects().length) return false; const р = е.getBoundingClientRect(); if (р.bottom < 0 || р.top > В || р.right < 0 || р.left > Ш) return false;
      const ст = getComputedStyle(е); return ст.visibility !== 'hidden' && ст.display !== 'none'; } catch (x) { return false; } })
    .map(a => (a.animationName || a.id || '?') + '@' + (a.effect.target.id ? '#' + a.effect.target.id : '.' + String(a.effect.target.className || a.effect.target.tagName).split(' ')[0]) + (a.effect.pseudoElement || '') + ' ' + Math.round(a.effect.getComputedTiming().duration) + 'ms'); },
  фаб() { const ф = document.getElementById('roFab'); if (!ф) return 'НЯМА #roFab'; const т = ф.querySelector('.ro-fab-dot');
    return { фаб: ф.getAnimations().map(a => a.animationName + ' ' + Math.round(a.effect.getComputedTiming().duration)), точка: т ? (т.getClientRects().length ? т.getAnimations().map(a => a.animationName) : 'скрита') : 'няма' }; } };`;
const e = s => `(async () => { ${П} const A = __A; try { ${s} } catch (x) { return { ок: false, грешка: x.message }; } })()`;
const СТАИ = ['Бременност', 'Моето бебе', 'Захранване', 'Здраве и SOS', 'Дневник на мама', 'Развитие и игри', 'Инструменти', 'Жената в мен', 'Лабораторията'];
const ЗА_КАДЪР = { 'Моето бебе': 'bebe', 'Захранване': 'hranene', 'Здраве и SOS': 'zdrave', 'Дневник на мама': 'dnevnik' };
module.exports = () => ({ steps: [
  ...СТАИ.map((с, i) => ({ ime: 'st' + i + '_' + (ЗА_КАДЪР[с] || 'st' + i), snimka: !!ЗА_КАДЪР[с], expr: e(`await A.стая(${JSON.stringify(с)}); const в = A.видими();
      const бр = {}; в.forEach(x => { const к = x.split('@')[0]; бр[к] = (бр[к] || 0) + 1; });
      return { ок: true, стая: ${JSON.stringify(с)}, видимиБезкрайни: в.length, поИме: бр, ...A.фаб() };`) })),
  { ime: 'tochka', snimka: false, expr: e(`await A.стая('Захранване'); const ф = document.getElementById('roFab'); let т = ф.querySelector('.ro-fab-dot'), сложена = false; if (!т) { т = document.createElement('span'); т.className = 'ro-fab-dot'; ф.appendChild(т); сложена = true; } await A.п(400);
      const r = { ок: true, сложенаОтПробата: сложена, анимации: т.getAnimations().map(a => a.animationName), фаб: ф.getAnimations().map(a => a.animationName + ' ' + Math.round(a.effect.getComputedTiming().duration)) }; if (сложена) т.remove(); return r;`) },
  { ime: 'pr_prasteni', snimka: false, expr: e(`await A.стая('Моето бебе'); const а = [...document.querySelectorAll('.pl-bb-a')].filter(x => x.getClientRects().length);
      if (!document.querySelector('.pl-bb-empty')) return { ок: true, бележка: 'няма празно състояние — пръстените не се показват' };
      const мер = {}; for (const ф of [0.78, 0.93, 0.99]) { мер[ф] = а.map(x => { const ан = x.getAnimations({ subtree: true }).find(z => z.animationName === 'plBbInviteR'); if (!ан) return 'няма'; ан.pause(); ан.currentTime = ф * ан.effect.getComputedTiming().duration + (ан.effect.getComputedTiming().delay || 0); const s = getComputedStyle(x, '::after'); return 'op ' + (+s.opacity).toFixed(2) + ' ' + s.transform; }); }
      а.forEach(x => x.getAnimations({ subtree: true }).forEach(z => z.play())); return { ок: true, мер };`) },
]});
