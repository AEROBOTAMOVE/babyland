// 23.12 (одит С5): ред „Тази седмица играхте…“ + „утре пробвай“ на любимата (seed: 30 м., Стоп-танц ×2)
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_DATA && window.BL_V32A); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const out = { сУтре: BL_V32A.редСедмица ? BL_V32A.редСедмица(true) : 'няма редСедмица', безУтре: BL_V32A.редСедмица ? BL_V32A.редСедмица(false) : null, лог: BL_PLAY_LOG.седмица() };
  MamaHelper.open('Развитие и игри'); await п(3000); MamaHelper.showTab('chat');
  const к = KB.entries.find(e => e && e.room === 'Развитие и игри' && /игр|играч|заниман/i.test((e.title || '') + ' ' + e.id) && !/скуч|какво да|с какво/i.test(e.title || '') && /играчк/i.test(e.title || '')); out.карта = к ? [к.id, к.title] : null;
  for (const ф of [к ? к.title : 'игри', 'скучно ѝ е']) {
    const пр = document.querySelectorAll('#roChat .msg.bot').length;
    MamaHelper.ask(ф); await п(3500);
    out[ф] = [...document.querySelectorAll('#roChat .msg.bot')].slice(пр).map(x => x.innerText.trim().slice(0, 300));
  }
  return out;
})()
