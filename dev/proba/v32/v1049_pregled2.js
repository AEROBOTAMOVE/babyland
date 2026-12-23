// 24.12 ББ ЛЕНД · трите поправки, които не бяха видени на екран. --seed v32/dete2.json --tz America/New_York
(async () => { const п = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 80 && !(window.MamaHelper && window.BL_CHAS && window.BL_BOLEN_DEN); i++) await п(300); document.getElementById('blDostap')?.remove();
  const р = {}, S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), L = k => JSON.parse(localStorage.getItem(k) || 'null'), д = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv-SE'), t = Date.now(), гол = x => String(x && (x.html || x) || 'null').replace(/<[^>]+>/g, ' ').slice(0, 420);
  S('bl_baby', { name: 'Ана', birth: д(1000) }); S('bl_baby2', { name: '', birth: д(200) }); S('bl_chas_dete', 2); document.dispatchEvent(new CustomEvent('bl:dete', { detail: 2 }));
  S('bl_temps@2', [{ v: 38.6, ts: t - 36e5 }]); S('bl_diapers_log@2', [{ k: 'wet', t: t - 2 * 36e5 }]);
  р.екранноИме = [BL_CHAS.имеЗаЕкран(1), BL_CHAS.имеЗаЕкран(2)];
  S('bl_baby2', { name: 'Боби', birth: '' }); for (const f of window.BL_ZHIVI_OTGOVORI || []) { try { const o = f('💧 Мокри пелени?', 'Здраве и SOS'); if (o) { р.вита = гол(o); break; } } catch (e) { р.витаГрешка = String(e); } }
  S('bl_baby2', { name: '', birth: д(200) }); document.dispatchEvent(new CustomEvent('bl:dete', { detail: 2 }));
  const карта = re => [...document.querySelectorAll('#roomOverlay .jr-card')].find(x => re.test(x.querySelector('.jr-title')?.textContent || ''));
  MamaHelper.open('Здраве и SOS'); await п(1900); MamaHelper.showTab('room'); await п(1500);
  const б = карта(/Болен ден/); const бут = re => [...б.querySelectorAll('button')].find(x => re.test(x.textContent));
  бут(/Включи/)?.click(); await п(300); бут(/Не иска/)?.click(); await п(300); р.бележки = L('bl_notes_health');
  бут(/Оздравя/)?.click(); await п(250); р.съобщение = (document.body.innerText.match(/Епизодът е пазен[^\n]*/) || [])[0];
  р.след = б.innerText.replace(/\s+/g, ' ').slice(0, 330); const см = б.querySelector('summary'); if (см) { см.click(); await п(300); р.лента = б.querySelector('details').innerText.replace(/\s+/g, ' ').slice(0, 260); б.scrollIntoView({ block: 'center' }); await п(500); }
  р.заглавия = [...document.querySelectorAll('.jr-title')].map(x => x.textContent.replace(/\s+/g, ' ')).filter(x => /(^|[^а-я])(второто|първото)(?! дете)/i.test(x)).slice(0, 5);
  return р; })()
