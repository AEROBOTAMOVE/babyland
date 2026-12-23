// 23.12 (одит 8.18): „Какво пазя“ (storage.js) — новите ключове влизат ли в категория, или падат в „Друго“.
//   Мярката: „Друго“ с ключа и без него; разлика 0 = ключът е в категория. ПЪТ НАЗАД: изтрий файла.
(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.MamaHelper && window.BL_STORAGE && window.BL_STORE); i++) await p(300);
  try { await BL_STORE.init; } catch (e) {}
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const К = ['bl_preg_sled_zaguba', 'bl_chat_saved', 'bl_ritual', 'bl_diapers_log', 'bl_art_favs', 'bl_art_read', 'bl_art_chk', 'bl_v32x_otvoreni', 'bl_v32_vazhen'];
  const рез = {};
  for (const k of К) {
    const стар = localStorage.getItem(k);
    localStorage.removeItem(k); const без = BL_STORAGE.чети().друго;
    localStorage.setItem(k, '"' + 'x'.repeat(500) + '"'); const с = BL_STORAGE.чети().друго;
    if (стар == null) localStorage.removeItem(k); else localStorage.setItem(k, стар);
    рез[k] = (с - без) === 0 ? 'в категория' : '„Друго“ +' + (с - без);
  }
  // и самата карта в Инструменти: има ли ред за настройките с отметката
  MamaHelper.open('Инструменти'); await p(2500);
  const карта = [...document.querySelectorAll('.jr-card')].find(c => /Какво пази приложението/.test(c.textContent));
  return { рез, картаРедове: карта ? [...карта.querySelectorAll('.st-name')].map(x => x.textContent) : 'няма картата' };
})()
