// 23.12 ББ ЛЕНД (v1048): две деца — чии са записите; Ема не отговаря с опит на въпрос за безопасност
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_CHAS && window.BL_DK); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const р = {}; let стая = ''; const чат = async с => { if (с !== стая) { MamaHelper.open(с); await п(1900); стая = с; } MamaHelper.showTab('chat'); await п(300); };
  const пит = async (с, т) => { await чат(с); const бр = document.querySelectorAll('#roChat .msg.bot').length; MamaHelper.ask(т); await п(2000); return [...document.querySelectorAll('#roChat .msg.bot')].slice(бр).map(x => x.innerText.trim().slice(0, 170)).join(' ⏎ ') + ' ⟦' + [...document.querySelectorAll('#roChips button')].map(b => b.textContent.trim()).slice(0, 3).join(' | ') + '⟧'; };
  const чип = async re => { const b = [...document.querySelectorAll('#roChips button')].find(b => re.test(b.textContent)); if (!b) return 'няма чип'; b.click(); await п(700); return b.textContent; };
  const брой = () => ({ алекс: (JSON.parse(localStorage.getItem('bl_feedlog') || '[]')).length, мия: (JSON.parse(localStorage.getItem('bl_feedlog@2') || '[]')).length });
  const смени = v => { localStorage.setItem('bl_chas_dete', String(v)); document.dispatchEvent(new CustomEvent('bl:dete', { detail: v })); };
  localStorage.setItem('bl_feedlog', JSON.stringify([Date.now() - 36e5, Date.now() - 18e5]));
  смени(2);
  р.активноМия = await пит('Моето бебе', 'колко пъти яде днес');
  р.заАлекс = await пит('Моето бебе', 'колко пъти яде днес Алекс');
  await чип(/Запиши хранене/); р.следЧипАлекс = брой();
  await пит('Моето бебе', 'запиши хранене'); р.следМия = брой();
  смени(1); await чип(/Отмени/); р.отмениСледСмяна = брой();
  // таймерът за кърмене — за второто
  смени(2); localStorage.setItem('bl_nursing_open', JSON.stringify({ side: 'Л', t0: Date.now() - 6e5, de: 2 }));
  MamaHelper.close(); await п(600); MamaHelper.open('Моето бебе'); стая = 'Моето бебе'; await п(1800); MamaHelper.showTab('room'); await п(1200);
  const диспл = document.querySelector('.nr-disp'); р.таймер = диспл ? диспл.textContent : 'няма';
  const ляво = диспл && [...диспл.closest('.jr-card').querySelectorAll('button')].find(b => /Ляво/.test(b.textContent)); if (ляво) ляво.click(); await п(500);
  р.кърмене = { алекс: (JSON.parse(localStorage.getItem('bl_nursing') || '[]')).length, мия: (JSON.parse(localStorage.getItem('bl_nursing@2') || '[]')).length }; смени(1);
  for (const т of ['безопасно ли е столчето за кола?', 'може ли разходка при минус 5?', 'да го повивам ли като се обръща?', 'по-добре ли спи след баня', 'помага ли белият шум']) р[т] = await пит('Лабораторията', т);
  return р;
})()
