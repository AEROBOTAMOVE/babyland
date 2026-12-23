// 23.12 (одит С4/С5): „на какво да си играем“ и подобни → една игра + „▶ Да поиграем“; редСедмица с „утре пробвай“
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_DATA); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const out = {};
  const фрази = ['на какво да си играем', 'какво да играем?', 'скучно му е', 'с какво да го занимавам', 'Скучно ли му е', 'скучно ми е', 'какво да играем с него'];
  MamaHelper.open('Развитие и игри'); await п(3000); MamaHelper.showTab('chat');
  for (const ф of фрази) {
    const пр = document.querySelectorAll('#roChat .msg.bot').length;
    MamaHelper.ask(ф); await п(3500);
    const нови = [...document.querySelectorAll('#roChat .msg.bot')].slice(пр).map(x => x.innerText.trim().slice(0, 260));
    const чипове = [...document.querySelectorAll('#roChips button, .ro-chips button')].map(b => b.textContent.trim()).slice(0, 6);
    out[ф] = { отговор: нови, чипове };
  }
  // чипът ▶ Да поиграем отваря ли листа
  const бт = [...document.querySelectorAll("#roChips button, .ro-chips button")].find(b => /Да поиграем/.test(b.textContent));
  if (бт) { бт.click(); await п(1500); const с = document.querySelector(".pl-ig-sheet"); out.лист = !!(с && !с.closest("[hidden]")); out.листИгра = с ? (с.querySelector("#plIgT") || {}).textContent : null; out.чипСлед = бт.textContent; }
  out.редСедмица = window.BL_PLAY_LOG ? BL_PLAY_LOG.седмица() : null;
  return out;
})()
