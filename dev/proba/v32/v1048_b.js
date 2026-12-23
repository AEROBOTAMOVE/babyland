// 23.12 ББ ЛЕНД (v1048): поправките от прегледа „като майка“ — сърбеж+знак, повиване по възраст, Ема, служебните ключове
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_LAB && window.BL_STORE); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const р = {}; const преди = Object.keys(localStorage).filter(k => /^bl_/.test(k)).length;
  let стая = ''; const пит = async (с, т, ms) => { if (с !== стая) { MamaHelper.open(с); await п(1600); MamaHelper.showTab('chat'); стая = с; } const бр = document.querySelectorAll('#roChat .msg.bot').length; MamaHelper.ask(т); await п(ms || 2300);
    return [...document.querySelectorAll('#roChat .msg.bot')].slice(бр).map(x => x.innerText.trim().slice(0, 300)).concat(['чипове: ' + [...document.querySelectorAll('#roChips button')].map(b => b.textContent.trim()).slice(0, 5).join(' | ')]); };
  if (localStorage.getItem('bl_lmp') || localStorage.getItem('bl_preg')) {
    for (const т of ['сърбят ме дланите много', 'сърбят ме дланите и имам кръв', 'сърбят ме стъпалата и ми изтече течност', 'сърбят ме дланите и ми се подуха ръцете', 'сърбят ме дланите и бебето е по-кротко', 'сърбеж по дланите нощем нормално ли е']) р[т] = await пит('Бременност', т, 3200);
  } else {
    for (const т of ['спи ли по-добре повито', 'как да направя опит', 'помага ли белият шум']) р[т] = await пит('Лабораторията', т);
    MamaHelper.showTab('room'); await п(900); р.повиванеВСтаята = /повито/.test(document.getElementById('roRoom').innerText);
    р['колко пелени'] = await пит('Моето бебе', 'колко мокри пелени днес');
    р['колко хранения'] = await пит('Моето бебе', 'колко пъти яде днес');
  }
  р.нейни = window.BL_STORE.броиНейни ? BL_STORE.броиНейни() : 'няма'; р.ключове = [преди, Object.keys(localStorage).filter(k => /^bl_/.test(k))];
  return р;
})()
