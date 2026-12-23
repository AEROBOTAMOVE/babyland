// 24.12 ББ ЛЕНД · поправките от независимия преглед на v1049. --seed v32/dete2.json --tz America/New_York
(async () => { const п = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 80 && !(window.MamaHelper && window.BL_CHAS && window.BL_BOLEN_DEN && window.BL_SLIV); i++) await п(300); document.getElementById('blDostap')?.remove();
  const р = {}, S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), L = k => JSON.parse(localStorage.getItem(k) || 'null'), д = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv-SE'), t = Date.now(), гол = x => String(x && (x.html || x) || 'null').replace(/<[^>]+>/g, '').slice(0, 190);
  const смени = v => { S('bl_chas_dete', v); document.dispatchEvent(new CustomEvent('bl:dete', { detail: v })); };
  S('bl_baby', { name: 'Ана', birth: д(1000) }); S('bl_baby2', { name: 'Боби', birth: д(40) }); смени(2);
  S('bl_feedlog@2', [t - 6e5]); S('bl_feed@2', { t: t - 6e5, s: 'left' });
  const ред = BL_CHAS.РЕДОВЕ.find(x => x.id === 'par') || BL_CHAS.РЕДОВЕ.find(x => x.lek); р.лек = ред.ime; S('bl_chas@2', { [ред.id]: { t: t - 6e5, hist: [t - 6e5] } });
  р['под 3 м. без начални часове'] = гол(BL_CHAS.живОтговор('кога му дадох ибупрофен')); S('bl_baby2', { name: 'Боби', birth: '', d: д(3) }); р['без дата'] = гол(BL_CHAS.живОтговор('кога му дадох ибупрофен'));
  S('bl_baby2', { name: 'Боби', birth: д(300) }); р['на 10 м.'] = гол(BL_CHAS.живОтговор('кога му дадох ибупрофен')); S('bl_baby2', { name: 'Боби', birth: д(40) });
  р.съвет = гол(BL_CHAS.живОтговор('Кога да яде за последно вечер преди сън?')); р.кога = гол(BL_CHAS.живОтговор('кога яде за последно Боби'));
  S('bl_notes_health', [{ t: '🚫 Не иска да пие', d: t - 1000 }, { t: 'Боби пие', d: t - 900, dete: 2 }]); р.лентаАна = BL_BOLEN_DEN.лента(0, 1).filter(x => x.e === '📝').map(x => x.t); р.лентаБоби = BL_BOLEN_DEN.лента(0, 2).filter(x => x.e === '📝').map(x => x.t);
  const чип = () => document.querySelector('#plHome')?.innerText.match(/👶[^\n]*|[^\n]*⇄/g); смени(1); await п(300); р.начало1 = чип(); смени(2); await п(300); р.начало2 = чип();
  MamaHelper.open('Здраве и SOS'); await п(1900); MamaHelper.showTab('room'); await п(1400);
  const ор = [...document.querySelectorAll('#roomOverlay .jr-card')].find(x => /Температурен ориентир/.test(x.querySelector('.jr-title')?.textContent || '')); const пиши = () => { const i = [...ор.querySelectorAll('input')].find(x => /Температура/.test(x.placeholder)); if (!i) return 'няма поле: ' + ор.innerText.slice(0, 200) + [...ор.querySelectorAll('input')].map(x => x.type + x.placeholder); i.value = '38.5'; i.dispatchEvent(new Event('input')); [...ор.querySelectorAll('button')].find(b => /Запиши в дневника/.test(b.textContent))?.click(); return ор.innerText.replace(/\s+/g, ' ').slice(-330); };
  р.ор1 = пиши(); [...ор.querySelectorAll('button')].find(b => /Мери /.test(b.textContent))?.click(); await п(300); р.ор2 = пиши(); р.градуси = { ана: (L('bl_temps') || []).length, боби: (L('bl_temps@2') || []).length };
  MamaHelper.open('Инструменти'); await п(1900); MamaHelper.showTab('room'); await п(2200);
  const вл = [...document.querySelectorAll('#roomOverlay .v32d-sliv .v32d-sliv-vatr')]; const сг = вл.find(x => x.closest('.v32d-sliv').classList.contains('folded')) || вл[0]; const об = сг && сг.closest('.v32d-sliv'); if (об) { р.слята = об.dataset.sliv + ' сгъната:' + об.classList.contains('folded'); об.classList.add('folded'); BL_SLIV.покажи(сг); await п(300); р.следПокажи = 'сгъната:' + об.classList.contains('folded') + ' видима:' + (сг.offsetHeight > 0); }
  return р; })()
