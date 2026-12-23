// 23.12 ББ ЛЕНД (v1049): второто дете навсякъде — часовникът, нощта, лентата „Болен ден/Нощта“, плочките. Очаквано: Мия (активна) вижда СВОИТЕ числа.
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_CHAS && window.BL_DK); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const L = (k, d) => JSON.parse(localStorage.getItem(k) || 'null') || d, S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), р = {};
  const смени = v => { localStorage.setItem('bl_chas_dete', String(v)); document.dispatchEvent(new CustomEvent('bl:dete', { detail: v })); };
  const сега = Date.now(), дн = new Date(), кл = дн.getFullYear() + '-' + String(дн.getMonth() + 1).padStart(2, '0') + '-' + String(дн.getDate()).padStart(2, '0');
  ['bl_feed', 'bl_feedlog', 'bl_nursing', 'bl_chas'].forEach(k => ['', '@2'].forEach(х => localStorage.removeItem(k + х)));
  S('bl_feedlog', [сега - 40 * 6e4, сега - 20 * 6e4]); S('bl_feed', { t: сега - 20 * 6e4, s: 'left' });
  S('bl_feedlog@2', [сега - 10 * 6e4]); S('bl_feed@2', { t: сега - 10 * 6e4, s: 'right' });
  S('bl_diapers', { [кл]: { wet: 5, dirty: 1 } }); S('bl_diapers@2', { [кл]: { wet: 2, dirty: 0 } });
  S('bl_sleep@2', { d: кл, segs: [], open: сега - 5 * 6e4 });
  смени(2); MamaHelper.close(); await п(300);
  const з = await window.BL_CHAS.живОтговор('кога яде Мия за последно'); р.питаноЗаМия = typeof з === 'string' ? з : з && з.html;
  const з1 = await window.BL_CHAS.живОтговор('кога яде Алекс за последно'); р.питаноЗаАлекс = typeof з1 === 'string' ? з1 : з1 && з1.html;
  const стъпка = document.querySelector('#todaySection .ch-card'); р.картаЧасовник = стъпка ? (стъпка.innerText.match(/Хранене[^]{0,40}/) || [''])[0].replace(/\s+/g, ' ') : 'няма';
  р.кръг = window.BL_PL_BEBE ? (() => { const x = BL_PL_BEBE.денят(); const b = BL_PL_BEBE.бебето(); return { име: b.име, ред: b.ред, хр: x.хранения && (x.хранения.length || x.хранения), мокри: x.мокри }; })() : 'няма';
  const сн = document.querySelector('#plSan'); р.сънСега = сн ? (сн.hidden ? 'скрит' : сн.innerText.replace(/\s+/g, ' ').slice(0, 80)) : 'няма карта';
  MamaHelper.open('Моето бебе'); await п(2400); MamaHelper.showTab('room'); await п(800);
  const т = document.querySelector('#roRoom').textContent.replace(/\s+/g, ' ');
  ['Седмицата в картинка', 'Спрямо вчера', 'Типичният ви ден', 'Денят като часовник'].forEach(н => { const i = т.indexOf(н); р[н] = i < 0 ? 'няма' : т.slice(i, i + 170); });
  р.лента = typeof BL_CHAS.следващи; return р;
})()
