// 23.12 ББ ЛЕНД (1·Надгр.2): нейната възраст първо в „Будното време“ и „Какво да играем“
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_AGE); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const к = id => KB.entries.find(e => e.id === id), р = {};
  const б = JSON.parse(localStorage.getItem('bl_baby'));
  const с = JSON.stringify(б);
  [0, 1, 5, 9, 12, 14, 30].forEach(м => { const х = new Date(); х.setMonth(х.getMonth() - м); х.setDate(х.getDate() - 2); localStorage.setItem('bl_baby', JSON.stringify({ name: 'Алекс', birth: х.toISOString().slice(0, 10) })); р[м] = [к('nm-budnoto-vreme').core.slice(56, 175), к('rz-igri').core.slice(60, 170)]; });
  localStorage.removeItem('bl_baby'); р.без = к('nm-budnoto-vreme').core.slice(56, 130); localStorage.setItem('bl_baby', с);
  MamaHelper.open('Моето бебе'); await п(2500); MamaHelper.showTab('chat'); MamaHelper.ask('колко да е будно между дремките'); await п(4000);
  р.чат = [...document.querySelectorAll('#roChat .msg.bot')].slice(-3).map(x => x.innerText.trim());
  return р;
})()
