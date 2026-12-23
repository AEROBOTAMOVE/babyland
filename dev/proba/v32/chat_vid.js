// 23.12 ББ ЛЕНД: как изглежда отговорът в чата (снимката е на края — чатът остава отворен)
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  MamaHelper.open('Здраве и SOS'); await п(3000); MamaHelper.showTab('chat');
  MamaHelper.ask('бебето е настинало'); await п(4000);
  const бот = [...document.querySelectorAll('#roChat .msg.bot')].map(x => x.innerText.trim());
  const посл = document.querySelector('#roChat .msg.bot:last-child'); if (посл) посл.scrollIntoView({ block: 'end' });
  return { мехури: бот.length, текст: бот.slice(-4), знаци: бот.slice(-4).join('').length };
})()
