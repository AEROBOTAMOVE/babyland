// 23.12 (одит 8.1 / 8.18) — проба ЗАПИС → КОПИЕ → ИЗТРИЙ ВСИЧКО → ВЪЗСТАНОВИ → СРАВНИ, по истинските пътища:
//   копието: Профил → „⬇️ Свали резервно копие“ (profile.js свали) — файлът се хваща в URL.createObjectURL;
//   триенето: точно двата реда на „Изтрий всичко“ (rooms7.js:409-410) + презареждане, както там;
//   връщането: Профил → „⬆️ Качи копие от друг телефон“ (profile.js качванеНаКопие) с File през DataTransfer.
//   Между стъпките данните на пробата пътуват в sessionStorage (не е bl_*, триенето не го пипа).
// ПУСКАНЕ (cwd = dev/proba): timeout 300 node cdp_proba_dostap.js --out ost_kopie --port 8920 --profile empty --steps v32/ost_kopie.js
// ПЪТ НАЗАД: изтрий файла (нищо не го вика).
const ИМГ = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
const сега = Date.now();
const СЕМЕ = {
  bl_baby: { name: 'Алекс', birth: '2026-03-10', sex: 'boy' },
  bl_mama: { name: 'Мария' },
  bl_feedlog: [{ t: сега - 3600e3, side: 'L', min: 12 }],
  bl_diapers_log: [{ t: сега - 1800e3, k: 'wet' }],
  bl_chat_saved: [{ id: 'proba-1', q: 'колко спи бебе на 9 месеца', t: сега }],
  bl_helper_saved: [{ q: 'проба' }],           // такъв ключ в js/ НЯМА (grep = 0) — слага се, за да се види, че и непознат bl_ пътува
  bl_ritual: { s: ['banya', 'pizhama', 'zabki', 'knizhka'] },
  bl_preg_sled_zaguba: '1',
  bl_lmp: '2026-06-01',
  bl_art_favs: { 'lib-1': 1 },
  bl_art_read: { 'lib-1': сега },
  bl_art_chk: { 'lib-2': [0, 2] },
  'bl_chk_Чанта_за_болницата': [0, 1, 3],
  bl_words: [{ w: 'мама', d: '2026-12-01' }],
  bl_vax_d: { '0': '2026-03-11' },
  bl_v32x_otvoreni: { 'Моето бебе': ['x'] },
  bl_v32_vazhen: { proba: сега },
  bl_photos: [{ src: ИМГ, d: '2026-12-01', t: 'проба' }],   // медия → IndexedDB „babyland“ (store.js прехваща)
  bl_voice_rod: [{ a: 'data:audio/webm;base64,AAAA', кой: 'баба', ts: 1 }]
};
const ЧАКАЙ = `const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.MamaHelper && window.BL_STORE && window.BL_PROFILE && BL_STORE.isReady()); i++) await p(300);
  try { await BL_STORE.init; } catch (e) {}
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const печатни = async () => { try { return window.BL_PECHAT ? (await BL_PECHAT.ключове()).length : 'няма BL_PECHAT'; } catch (e) { return 'грешка'; } };
  const всички = () => { const о = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('bl_') === 0) о[k] = localStorage.getItem(k); } Object.assign(о, BL_STORE.mediaDump()); return о; };`;
module.exports = () => ({
  steps: [
    // (а) запис: текстовете в localStorage, медията през прехващача, един печатен оригинал в bl_pechat
    { ime: 'zapis', snimka: false, expr: `(async () => { ${ЧАКАЙ}
      const СЕМЕ = ${JSON.stringify(СЕМЕ)};
      Object.keys(СЕМЕ).forEach(k => localStorage.setItem(k, typeof СЕМЕ[k] === 'string' ? СЕМЕ[k] : JSON.stringify(СЕМЕ[k])));
      const печ = await new Promise(ok => { const р = indexedDB.open('bl_pechat', 1);
        р.onupgradeneeded = () => { if (!р.result.objectStoreNames.contains('snimki')) р.result.createObjectStore('snimki'); };
        р.onsuccess = () => { const т = р.result.transaction('snimki', 'readwrite'); т.objectStore('snimki').put(new Blob(['проба-оригинал'], { type: 'image/jpeg' }), 'bl_photos:0#proba'); т.oncomplete = () => { р.result.close(); ok('ok'); }; т.onerror = () => ok('грешка'); };
        р.onerror = () => ok('грешка'); });
      await BL_STORE.flush();
      return { записани: Object.keys(СЕМЕ).length, печатен: печ, mediaOK: BL_STORE.mediaOK() };
    })()` },
    { ime: 'reload1', reload: true, snimka: false },
    // (б) копието по истинския път на Профила
    { ime: 'kopie', snimka: false, expr: `(async () => { ${ЧАКАЙ}
      await p(600);
      let хванат = null; const оригURL = URL.createObjectURL; const оригКлик = HTMLAnchorElement.prototype.click;
      URL.createObjectURL = function (b) { if (b instanceof Blob && b.type === 'application/json') хванат = b; return оригURL.call(URL, b); };
      HTMLAnchorElement.prototype.click = function () { if (this.download) return; return оригКлик.call(this); };   // без файл в Изтегляния
      BL_PROFILE.open(); await p(1500);
      const бутон = [...document.querySelectorAll('button')].find(b => /^\W*Свали резервно копие/.test(b.textContent.trim()));
      if (!бутон) return { ГРЕШКА: 'няма бутона „Свали резервно копие“' };
      const преди = всички();                     // какво има на телефона в мига на копието
      бутон.scrollIntoView({ block: 'center' }); бутон.click();
      for (let i = 0; i < 50 && !хванат; i++) await p(200);
      URL.createObjectURL = оригURL; HTMLAnchorElement.prototype.click = оригКлик;
      if (!хванат) return { ГРЕШКА: 'файлът не тръгна', надпис: бутон.textContent };
      const текст = await хванат.text(); const ф = JSON.parse(текст);
      sessionStorage.setItem('ost_predi', JSON.stringify(преди)); sessionStorage.setItem('ost_fail', текст);
      const вФайла = Object.keys(ф.data || {});
      const СЕМЕ = ${JSON.stringify(Object.keys(СЕМЕ))};
      return { файлKB: Math.round(текст.length / 1024), ключовеВФайла: вФайла.length, ключовеНаТелефона: Object.keys(преди).length,
               семеНеВлезе: СЕМЕ.filter(k => !(k in ф.data)), наТелефонаНоНеВФайла: Object.keys(преди).filter(k => !(k in ф.data)),
               печатниНаТелефона: await печатни(), печатниВФайла: вФайла.filter(k => /pechat/.test(k)).length, надпис: бутон.textContent };
    })()` },
    // (в) „Изтрий всичко“ — двата реда от rooms7.js:409-410, после презареждане (там е след 1200 ms)
    { ime: 'iztrii', snimka: false, expr: `(async () => { ${ЧАКАЙ}
      Object.keys(localStorage).filter(k => k.startsWith('bl_')).forEach(k => localStorage.removeItem(k));
      let в = null; if (window.BL_STORE && BL_STORE.wipe) { try { в = BL_STORE.wipe(); } catch (e) { в = String(e); } }
      return { wipe: в, blСлед: Object.keys(localStorage).filter(k => k.startsWith('bl_')).length };
    })()` },
    { ime: 'reload2', reload: true, snimka: false },
    { ime: 'sled_iztrii', snimka: false, expr: `(async () => { ${ЧАКАЙ}
      await p(600);
      const о = всички(); const СЕМЕ = ${JSON.stringify(Object.keys(СЕМЕ))};
      return { семеОстанало: СЕМЕ.filter(k => k in о), медия: Object.keys(BL_STORE.mediaDump()), печатни: await печатни(),
               самиЗаписани: Object.keys(о).map(k => k + '=' + String(о[k]).slice(0, 30)), броиНейни: BL_STORE.броиНейни() };
    })()` },
    // (г) връщане по истинския път: Профил → „Качи копие“
    { ime: 'vrashtane', snimka: false, expr: `(async () => { ${ЧАКАЙ}
      await p(600);
      const текст = sessionStorage.getItem('ost_fail'); if (!текст) return { ГРЕШКА: 'няма файл от стъпката копие' };
      let питано = null;
      if (window.BL_UI && BL_UI.confirm) { const ор = BL_UI.confirm; BL_UI.confirm = async (а, о) => { питано = (о && о.text || '').slice(0, 160); return true; }; setTimeout(() => { BL_UI.confirm = ор; }, 20000); }
      BL_PROFILE.open(); await p(1500);
      const лейбъл = [...document.querySelectorAll('label')].find(l => /Качи (копие|файла-копие)/.test(l.textContent) && l.querySelector('input[type=file]'));
      if (!лейбъл) return { ГРЕШКА: 'няма „Качи копие“' };
      const вход = лейбъл.querySelector('input[type=file]');
      const дт = new DataTransfer(); дт.items.add(new File([текст], 'baby-land-копие.json', { type: 'application/json' }));
      вход.files = дт.files; вход.dispatchEvent(new Event('change', { bubbles: true }));
      const н0 = лейбъл.textContent;
      let н = ''; for (let i = 0; i < 60; i++) { await p(150); н = лейбъл.textContent; if (н !== н0 && !/Записвам|Отключвам/.test(н)) break; }
      return { път: лейбъл.textContent.slice(0, 40) + ' → ' + н, питано, mediaOK: BL_STORE.mediaOK() };
    })()` },
    { ime: 'reload3', reload: true, snimka: false },
    // (д) сравнение: какво имаше в мига на копието ↔ какво има сега
    { ime: 'sravni', snimka: false, expr: `(async () => { ${ЧАКАЙ}
      await p(800);
      const преди = JSON.parse(sessionStorage.getItem('ost_predi') || '{}'); const сега = всички();
      const СЕМЕ = ${JSON.stringify(Object.keys(СЕМЕ))};
      const липсват = Object.keys(преди).filter(k => !(k in сега));
      const различни = Object.keys(преди).filter(k => k in сега && сега[k] !== преди[k]);
      return { семе: СЕМЕ.map(k => k + ':' + (!(k in преди) ? 'НЯМАШЕ' : !(k in сега) ? 'ИЗГУБЕН' : сега[k] === преди[k] ? 'същият' : 'РАЗЛИЧЕН')),
               липсватОтВсички: липсват, различниОтВсички: различни, общоПреди: Object.keys(преди).length, общоСега: Object.keys(сега).length,
               печатниСега: await печатни() };
    })()` }
  ]
});
