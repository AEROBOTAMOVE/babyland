// 23.12 (одит 8.2): контрола — същата стая БЕЗ тревога казва важния факт (за да не е „нищо“ от тайминга)
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_VAZHEN_FAKT); i++) await п(300);
  const д0 = document.getElementById('blDostap'); if (д0) д0.remove();
  MamaHelper.open('Моето бебе'); await п(3500); MamaHelper.showTab('chat');
  return { тихо: BL_TIHO.защо(), стая: [...document.querySelectorAll('#roChat .msg.bot')].map(x => x.innerText.trim().slice(0, 120)) };
})()
