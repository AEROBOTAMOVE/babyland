(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.BL_SOUNDS && window.BL_SVIRI); i++) await p(300);
  const рез = { иматеБЛ_SVIRI: !!window.BL_SVIRI };
  const wav = 'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAGAAA' + 'gICAgICAgICAgICAgICAgICA'.repeat(66);
  const a = new Audio(wav); a.loop = true;
  try { await BL_SVIRI.пусни(a, {}); } catch (e) { рез.пусниГрешка = String(e.message || e); }
  await p(600); рез.песенСвириПреди = !a.paused;   // положителна контрола
  BL_SOUNDS.start('white'); await p(700);
  рез.следБялШумПесента = a.paused ? 'спряна' : 'свири'; рез.шумът = BL_SOUNDS.playing();
  BL_SOUNDS.stop(); await p(300);
  // обратното: песен спира шума
  BL_SOUNDS.start('rain'); await p(500); const b = new Audio(wav); b.loop = true;
  try { await BL_SVIRI.пусни(b, {}); } catch (e) {} await p(500);
  рез.следПесенШумът = BL_SOUNDS.playing(); рез.песен2 = !b.paused; try { BL_SVIRI.спри(b); } catch (e) {}
  рез.машиненГлас = !!(window.speechSynthesis && speechSynthesis.speaking);
  return рез;
})()
