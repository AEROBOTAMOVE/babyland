// 23.12 (одит 6·Стер.9): датата на прегледа в реда на Мила
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_V32A); i++) await п(300);
  const д0 = document.getElementById('blDostap'); if (д0) д0.remove();
  const сл = new Date(); сл.setDate(сл.getDate() + 10);
  localStorage.setItem('bl_lmp', '"2026-06-20"');
  localStorage.setItem('bl_qdoc_my', JSON.stringify('• киселини\n• кръст\n• сън'));
  localStorage.setItem('bl_events', JSON.stringify([{ id: 'e1', t: 'Преглед при акушер-гинеколога', d: сл.toLocaleDateString('sv-SE'), e: '🩺' }]));
  const р = [];
  for (let i = 0; i < 5; i++) {
    try { MamaHelper.close(); } catch (e) {} await п(400);
    MamaHelper.open('Бременност'); await п(2600);
    р.push([...document.querySelectorAll('#roChat .msg.bot')].map(x => x.innerText.trim()).slice(1).join(' ‖ '));
  }
  return { чакано: сл.toLocaleDateString('bg-BG'), рафт: р };
})()
