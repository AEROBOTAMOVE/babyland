(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  const рез = {};
  if (!navigator.serviceWorker) return { sw: 'няма' };
  let рег = await navigator.serviceWorker.getRegistration();
  if (!рег) { try { рег = await navigator.serviceWorker.register('sw.js'); } catch (e) { return { рег: 'ГРЕШКА ' + e.message }; } }
  await navigator.serviceWorker.ready; рез.активен = !!(рег.active);
  for (let i = 0; i < 60; i++) { const к = await caches.keys(); if (к.length) { const c = await caches.open(к[0]); if (await c.match('img/zvuci/krava.mp3', { ignoreSearch: true })) { рез.вКеша = к[0]; break; } } await p(500); }
  const fr = document.createElement('iframe'); fr.src = 'sw.js?iframe=' + Date.now(); fr.style.display = 'none'; document.body.appendChild(fr);
  await new Promise(r => fr.onload = r); await p(300);
  const w = fr.contentWindow; рез.iframeКонтрол = !!(w.navigator.serviceWorker && w.navigator.serviceWorker.controller);
  const т = async (h) => { try { const r = await w.fetch('img/zvuci/krava.mp3', h ? { headers: { Range: h } } : {}); const b = await r.arrayBuffer(); return r.status + ' ' + (r.headers.get('Content-Range') || '-') + ' ' + b.byteLength + 'B ' + (r.headers.get('Content-Type') || ''); } catch (e) { return 'ГРЕШКА ' + e.message; } };
  рез.r01 = await т('bytes=0-1'); рез.r100 = await т('bytes=100-'); рез.rКрай = await т('bytes=-500'); рез.rИзвън = await т('bytes=99999-'); рез.безRange = await т(null);
  // контрола: не-mp3 с Range минава както преди (не през новия клон)
  try { const r = await w.fetch('manifest.webmanifest', { headers: { Range: 'bytes=0-1' } }); рез.контролaНеMp3 = r.status; } catch (e) { рез.контролaНеMp3 = 'ГРЕШКА'; }
  return рез;
})()
