// 23.12 (одит 7·Съкр4): тегли ли се css/scenes.css в плюшения вид (html.pl-on), губи ли се нещо видимо без него,
//   и тръгва ли той в неплюшения (авариен) вид. Мярката: performance resource + подпис на изчислените стилове на
//   видимите елементи със и без листа (начало + 3 стаи). Накрая: махам pl-on и пускам 'load' → аварийният път.
// ПУСКАНЕ (cwd = dev/proba): timeout 300 node cdp_proba_dostap.js --out ost_scenes --port 8920 --seed v32/seed9m.json --expr v32/ost_scenes.js
// ПЪТ НАЗАД: изтрий файла.
(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.MamaHelper && document.documentElement.classList.contains('pl-on')); i++) await p(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  await p(2500);
  const рес = () => performance.getEntriesByType('resource').filter(e => /scenes\.css/.test(e.name))
    .map(e => ({ декодирани: e.decodedBodySize, по_мрежата: e.transferSize, мс: Math.round(e.duration) }));
  const лист = () => [...document.styleSheets].find(s => s.href && /scenes\.css/.test(s.href));
  const ПР = ['display', 'visibility', 'opacity', 'transform', 'animation-name', 'color', 'background-color', 'background-image', 'font-size', 'fill', 'stroke', 'width', 'height', 'margin-top', 'padding-top', 'box-shadow', 'filter'];
  const подпис = () => {
    const о = new Map();
    document.querySelectorAll('body *').forEach((е, i) => {
      const р = е.getBoundingClientRect(); if (!р.width || !р.height) return;
      const с = getComputedStyle(е); if (с.visibility === 'hidden') return;
      о.set(е, ПР.map(п => с.getPropertyValue(п)).join('|'));
    });
    return о;
  };
  const разлика = async () => {
    const л = лист(); if (!л) return 'листът не е зареден';
    document.getAnimations().forEach(x => { try { x.pause(); } catch (e) {} }); await p(80);
    const а = подпис(); await p(120); const а2 = подпис(); л.disabled = true; await p(120); const б = подпис(); л.disabled = false; await p(80);
    document.getAnimations().forEach(x => { try { x.play(); } catch (e) {} });
    let шум = 0; а.forEach((v, е) => { if (а2.get(е) !== v) шум++; });
    let н = 0; const примери = [];
    а.forEach((v, е) => { if (б.get(е) !== v) { н++; if (примери.length < 4) примери.push((е.tagName + '.' + String(е.className && е.className.baseVal != null ? е.className.baseVal : е.className)).slice(0, 50)); } });
    return { видими: а.size, шумAA: шум, различни: н, примери };
  };
  // безшумната мярка: кои правила на листа хващат елемент ИЗВЪН svg.scene (и извън банера на стаята)
  const извън = () => { const л = лист(); if (!л) return 'листът не е зареден'; const сел = new Set(); let ел = 0;
    const обходи = пр => [...пр].forEach(r => { if (r.cssRules && !r.selectorText) return обходи(r.cssRules); if (!r.selectorText) return;
      let м = []; try { м = [...document.querySelectorAll(r.selectorText)]; } catch (e) { return; }
      м = м.filter(е => !е.closest('svg.scene') && !е.closest('#roBanner')); if (м.length) { ел += м.length; if (сел.size < 6) сел.add(r.selectorText.slice(0, 60)); } });
    обходи(л.cssRules); return { елементи: ел, правила: [...сел] }; };
  const изход = { pl_on: document.documentElement.classList.contains('pl-on'), ресурс: рес(), листЗареден: !!лист(),
    линк: (document.querySelector('link[href*="scenes.css"]') || {}).rel || 'няма', svgScene: document.querySelectorAll('svg.scene').length,
    видимиSvgScene: [...document.querySelectorAll('svg.scene')].filter(s => s.getBoundingClientRect().width > 0).length,
    анимацииОбщо: document.getAnimations().length, начало: await разлика(), началоИзвън: извън(), стаи: {} };
  for (const стая of ['Моето бебе', 'Здраве и SOS', 'Инструменти']) {
    MamaHelper.open(стая); await p(2200);
    const бн = document.getElementById('roBanner');
    изход.стаи[стая] = { банерSvg: бн ? бн.querySelectorAll('svg').length : 'няма', банерВидим: бн ? бн.getBoundingClientRect().height > 0 && getComputedStyle(бн).display !== 'none' : false, стил: await разлика(), извън: извън() };
    try { MamaHelper.close && MamaHelper.close(); } catch (e) {}
    await p(600);
  }
  // аварийният (неплюшен) вид: без pl-on, след 'load' листът трябва да тръгне
  const л0 = document.querySelector('link[data-bez-plyush]');
  if (л0) {
    document.documentElement.classList.remove('pl-on');
    dispatchEvent(new Event('load')); await p(1500);
    изход.аварийно = { rel: л0.rel, листЗареден: !!лист(), ресурс: рес() };
    document.documentElement.classList.add('pl-on');
  } else изход.аварийно = 'няма link[data-bez-plyush] (старият ред)';
  return изход;
})()
