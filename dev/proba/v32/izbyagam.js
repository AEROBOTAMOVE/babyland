// 23.12 ББ ЛЕНД: „искам да избягам“ → пита и утешава; „…от всичко“ → старият тежък отговор
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const рез = {};
  for (const [кл, въпрос] of [['просто', 'искам да избягам'], ['тежко', 'искам да избягам от всичко']]) {
    MamaHelper.open('Дневник на мама'); await п(3000); MamaHelper.showTab('chat');
    const преди = document.querySelectorAll('#roChat .msg.bot').length;
    MamaHelper.ask(въпрос); await п(3200);
    const бот = [...document.querySelectorAll('#roChat .msg.bot')].slice(преди).map(x => x.innerText.trim());
    const чипове = [...document.querySelectorAll('#roChips button')].map(b => b.innerText.trim());
    рез[кл] = { въпрос, бот, чипове, номер116: бот.some(т => /116 111/.test(т)) };
    MamaHelper.close(); await п(800);
  }
  return рез;
})()
