(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.BL_SOUNDS && window.MamaHelper); i++) await p(300);
  const рез = { ширина: innerWidth };
  try { MamaHelper.open('Моето бебе'); } catch (e) {} await p(2200);
  BL_SOUNDS.start('white'); await p(500);
  try { MamaHelper.close(); } catch (e) {} await p(600); try { MamaHelper.open('Дневник на мама'); } catch (e) {} await p(2200);
  рез.стаяОтворена = document.documentElement.classList.contains('ro-otvorena');
  рез.свири = BL_SOUNDS.playing();
  { const d = document.getElementById('blDostap'); рез.вратаВПробата = !!d; if (d) d.remove(); } await p(200);
  const л = document.querySelector('.v32d-snd-pill');
  if (л && !л.hidden) {
    const cs = getComputedStyle(л), r = л.getBoundingClientRect();
    рез.opacity = cs.opacity; рез.анимации = л.getAnimations().map(a => a.playState + ':' + (a.currentTime|0));
    const е = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    рез.вТочката = !!(е && л.contains(е)); рез.отгоре = е ? (е.id || '') + '.' + String(е.className).slice(0,60) + ' ← ' + (е.closest('[id]')||{}).id : null; рез.родител = л.parentElement.id || л.parentElement.tagName; const ro = document.getElementById('roomOverlay'); рез.zСтая = ro ? getComputedStyle(ro).zIndex : null; рез.zЛента = cs.zIndex; рез.текст = л.innerText.replace(/\s+/g, ' ').trim();
    рез.вЕкрана = r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
  } else рез.лента = 'няма';
  BL_SOUNDS.stop(); await p(300);
  рез.следСпри = { свири: BL_SOUNDS.playing(), лента: !!(document.querySelector('.v32d-snd-pill') && !document.querySelector('.v32d-snd-pill').hidden) };
  return рез;
})()
