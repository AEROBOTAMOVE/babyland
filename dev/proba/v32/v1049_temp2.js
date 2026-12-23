// 23.12 ББ ЛЕНД (v1049): две деца (Ана 2 г., Боби под 2 мес.) — температурата се съди и записва за правилното дете; картата „Преди колко време?“ следва смяната
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_CHAS && window.BL_BEBE); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const р = {}; let стая = ''; const чат = async с => { if (с !== стая) { MamaHelper.open(с); await п(1900); стая = с; } MamaHelper.showTab('chat'); await п(300); };
  const пит = async (с, т) => { await чат(с); const бр = document.querySelectorAll('#roChat .msg.bot').length; MamaHelper.ask(т); await п(2300); return [...document.querySelectorAll('#roChat .msg.bot')].slice(бр).map(x => x.innerText.trim().slice(0, 330)).join(' ⏎ ') + ' ⟦' + [...document.querySelectorAll('#roChips button')].map(b => b.textContent.trim()).slice(0, 5).join(' | ') + '⟧'; };
  const чип = async re => { const b = [...document.querySelectorAll('#roChips button')].find(b => re.test(b.textContent)); if (!b) return 'няма чип'; b.click(); await п(700); return b.textContent; };
  const брой = () => ['bl_temps', 'bl_temps@2'].map(k => (JSON.parse(localStorage.getItem(k) || '[]')).length).join('/');
  const смени = v => { localStorage.setItem('bl_chas_dete', String(v)); document.dispatchEvent(new CustomEvent('bl:dete', { detail: v })); };
  смени(1); р['Ана активна · Ана има 38,5'] = await пит('Здраве и SOS', 'Ана има температура 38,5');
  р.чип = await чип(/Запиши 38/); р.следЗапис = брой(); смени(2); р.отмяна = await чип(/Отмени/); р.следОтмяна = брой();
  смени(1); р['Ана активна · Боби има 38,2'] = await пит('Здраве и SOS', 'Боби има температура 38,2');
  р['Ана активна · има 38,5 (без име)'] = await пит('Здраве и SOS', 'има 38,5');
  смени(2); р['Боби активен · има 37,8'] = await пит('Моето бебе', 'температурата е 37,8');
  р['Боби активен · колко да спи'] = await пит('Моето бебе', 'колко трябва да спи');
  р['Боби активен · колко тежи'] = await пит('Моето бебе', 'колко трябва да тежи');
  р['Боби активен · колко зъбчета'] = await пит('Моето бебе', 'колко зъбчета има');
  MamaHelper.showTab('room'); await п(900); const т1 = document.querySelector('.pl-bb-t1'); р.плочкаТегло = т1 ? т1.innerText.replace(/\s+/g, ' ') : 'няма';
  MamaHelper.close(); await п(700);
  const избран = () => { const б = document.querySelector('#todaySection .ch-deca [aria-pressed="true"]'); return (б ? б.textContent : 'няма') + ' ×' + document.querySelectorAll('.ch-card').length; };
  р.часовникБоби = избран(); смени(1); await п(300); р.часовникАна = избран();
  const дн = new Date(), кл = дн.getFullYear() + '-' + String(дн.getMonth() + 1).padStart(2, '0') + '-' + String(дн.getDate()).padStart(2, '0');
  const час0 = Date.prototype.getHours; Date.prototype.getHours = function () { return 15; }; localStorage.setItem('bl_diapers', JSON.stringify({ [кл]: { wet: 0, dirty: 2 } })); смени(2); BL_HOME.render(document.getElementById('todaySection')); await п(900);
  р.пелена = [...document.querySelectorAll('.td-guard')].map(x => x.textContent.slice(0, 80));
  р.статии = window.BL_BEBE().name; return р;
})()
