(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.MamaHelper && window.BL_ROOMMAP); i++) await p(300);
  { const d = document.getElementById('blDostap'); if (d) d.remove(); }
  MamaHelper.open('Развитие и игри'); await p(2500);
  BL_ROOMMAP.отвориКарта('Развитие и игри'); await p(500);
  const сл = document.getElementById('roomMap'); const б = сл && сл.querySelector('.rm-sos');
  const рез = { карта: !!сл, sos: !!б };
  if (!б) return рез;
  const r = б.getBoundingClientRect(); const е = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  рез.вТочката = е === б || б.contains(е); рез.размер = Math.round(r.width) + '×' + Math.round(r.height); рез.вЕкрана = r.top >= 0 && r.right <= innerWidth;
  б.click(); await p(1500);
  рез.картатаИзчезна = !document.getElementById('roomMap');
  рез.стая = (document.querySelector('#roomOverlay:not([hidden]) .ro-title, #roomOverlay:not([hidden]) h1, #roomOverlay:not([hidden]) h2') || {}).textContent || document.documentElement.getAttribute('data-room') || '?';
  рез.здравеОтворена = /Здраве|SOS/.test(document.getElementById('roomOverlay') ? document.getElementById('roomOverlay').innerText.slice(0, 400) : '');
  return рез;
})()
