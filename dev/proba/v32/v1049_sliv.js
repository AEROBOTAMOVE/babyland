// 23.12 ББ ЛЕНД · слятата карта няма втора рамка; нощният панел само при бебе. --seed pm_36.json / pm_9.json
(async () => { const ч = ms => new Promise(r => setTimeout(r, ms)); await ч(1500);
  const О = { нощенПанел: !!document.querySelector('.v32d-nk'), дете: JSON.parse(localStorage.bl_baby || '{}').birth };
  for (const стая of ['Захранване', 'Моето бебе', 'Здраве и SOS', 'Инструменти']) { MamaHelper.open(стая); await ч(1800); MamaHelper.showTab('room'); await ч(1200);
    О[стая] = [...document.querySelectorAll('#roomOverlay .v32d-sliv')].map(н => { const п = [...н.querySelectorAll('.v32d-sliv-pan')].find(x => x.offsetHeight > 0), к = п && п.querySelector('.v32d-sliv-vatr'); if (!к) return н.dataset.sliv + ' ?'; const c = getComputedStyle(к), т = к.querySelector(':scope > .jr-title'); return н.dataset.sliv + ' фон:' + c.backgroundColor + '/' + (c.backgroundImage === 'none' ? '-' : 'картинка') + ' рамка:' + c.borderTopWidth + ' сянка:' + (c.boxShadow === 'none' ? '-' : 'има') + ' шев:' + getComputedStyle(к, '::after').display + ' заглавие:' + (т ? getComputedStyle(т).display : '-'); });
    if (стая === 'Захранване') { document.querySelector('#roomOverlay .v32d-sliv')?.scrollIntoView({ block: 'center' }); await ч(500); О.снимка = 1; break; } }
  return О; })()
