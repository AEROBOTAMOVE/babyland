// 23.12 ББ ЛЕНД (v1048): всеки чип и всяка дума след „искам да избягам“ дава човешки отговор, не „не знам“
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_DEN); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const р = {}; MamaHelper.open('Дневник на мама'); await п(1600); MamaHelper.showTab('chat');
  const пит = async т => { const бр = document.querySelectorAll('#roChat .msg.bot').length; MamaHelper.ask(т); await п(2300);
    return { б: [...document.querySelectorAll('#roChat .msg.bot')].slice(бр).map(x => x.innerText.trim().slice(0, 420)), ч: [...document.querySelectorAll('#roChips button')].map(b => b.textContent.trim()).slice(0, 6) }; };
  for (const т of ['искам да избягам', 'умората', 'От умора', 'самотата', 'нещо вкъщи', 'как да поискам помощ', 'къде да изляза с бебето', 'скарахме се с мъжа ми', 'мъжът ми не ми помага', 'свекърва ми се меси', 'страх ме е от мъжа ми', 'нямам време за себе си', 'много съм уморена и не искам да живея']) р[т] = await пит(т);
  return р;
})()
