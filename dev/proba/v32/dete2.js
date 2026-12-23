// 23.12 ББ ЛЕНД (8.6): плочките на Начало са на активното дете; смяна → веднага
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.BL_CHAS && document.getElementById('plDayDiaper')); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const т = () => ['plDayFeed', 'plDaySleep', 'plDayDiaper'].map(i => { const е = document.getElementById(i); return е ? е.textContent.trim() + ' ' + ((е.parentElement.querySelector('small') || {}).textContent || '') : null; });
  const дн = new Date(), ключ = дн.getFullYear() + '-' + String(дн.getMonth() + 1).padStart(2, '0') + '-' + String(дн.getDate()).padStart(2, '0');
  localStorage.setItem('bl_diapers', JSON.stringify({ [ключ]: { wet: 4, dirty: 1 } }));
  localStorage.setItem('bl_diapers@2', JSON.stringify({ [ключ]: { wet: 2, dirty: 0 } }));
  localStorage.setItem('bl_feedlog', JSON.stringify([Date.now() - 6e5]));
  const смени = v => { localStorage.setItem('bl_chas_dete', String(v)); document.dispatchEvent(new CustomEvent('bl:dete', { detail: v })); };
  const р = { има2: BL_CHAS.има2() };
  смени(1); await п(300); р.първо = т();
  смени(2); await п(300); р.второ = т();
  смени(1); await п(300); р.пакПърво = т();
  // 8.10: запетаята — поле type=number, написано „38,5“
  const x = document.createElement('input'); x.type = 'number'; document.body.appendChild(x); await п(100);
  x.value = '38,5'; x.dispatchEvent(new Event('input', { bubbles: true })); р.запетая = parseFloat(x.value); x.remove();
  // голямото търсене в истинската страница
  await BL_LIB.init(); р.мед = BL_SEARCH.търси('дадох мед на бебето').slice(0, 4).map(r => r.label); р.памперс = BL_SEARCH.търси('памперс').slice(0, 3).map(r => r.label);
  return р;
})()
