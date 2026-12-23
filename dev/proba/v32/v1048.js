// 23.12 ББ ЛЕНД (v1048): второ дете в чата, чиповете при „искам да избягам“, сърбежът при бременна
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_CHAS && window.BL_DEN); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const р = {};
  const пит = async (стая, т, ms) => { MamaHelper.open(стая); await п(1600); MamaHelper.showTab('chat'); const пр = document.querySelectorAll('#roChat .msg.bot').length; MamaHelper.ask(т); await п(ms || 2600); return [...document.querySelectorAll('#roChat .msg.bot')].slice(пр).map(x => x.innerText.trim().slice(0, 330)); };
  const чип = () => [...document.querySelectorAll('#roChips button')].map(b => b.textContent.trim()).slice(0, 6);
  const смени = v => { localStorage.setItem('bl_chas_dete', String(v)); document.dispatchEvent(new CustomEvent('bl:dete', { detail: v })); };
  if (BL_CHAS.има2()) {
    localStorage.setItem('bl_feedlog', JSON.stringify([Date.now() - 36e5, Date.now() - 18e5]));
    смени(1); р.алекс = await пит('Моето бебе', 'колко пъти яде днес');
    смени(2); р.мияПреди = await пит('Моето бебе', 'колко пъти яде днес');
    р.запис = await пит('Моето бебе', 'запиши хранене');
    р.складове = { алекс: JSON.parse(localStorage.getItem('bl_feedlog')).length, мия: (JSON.parse(localStorage.getItem('bl_feedlog@2')) || []).length };
    р.мияСлед = await пит('Моето бебе', 'колко пъти яде днес'); смени(1);
    for (const т of ['Умората', 'Самотата', 'Нямам време за себе си', 'Нещо вкъщи']) р['избягам→' + т] = (await пит('Дневник на мама', т)).slice(0, 2).map(x => x.slice(0, 170));
  } else {
    р.сърбеж = await пит('Бременност', 'сърбят ме дланите много', 3500); р.чипове = чип();
    р.сърбежИБолка = await пит('Бременност', 'сърбят ме дланите и не го усещам', 3500);
    р.движения = await пит('Бременност', 'бебето не мърда от сутринта', 3500);
  }
  return р;
})()
