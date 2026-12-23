(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper); i++) await p(300);
  for (const с of ['Моето бебе', 'Развитие и игри', 'Дневник на мама']) {
    MamaHelper.open(с); await p(2600);
    const к = [...document.querySelectorAll('#roRoom .jr-card')].find(x => /Първите пъти/.test(x.textContent));
    if (к) {
      const свито = к.querySelector('details');

      const текст = к.innerText.replace(/\s+/g, ' ');
      return { стая: с, подзаглавие: (к.querySelector('.jr-sub') || {}).textContent, горе: [...к.querySelectorAll('*')].filter(x => !x.closest('details') && /^.{0,4}Първ/.test((x.textContent||'').trim()) && x.children.length < 3).map(x => x.textContent.trim().slice(0, 28)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 8), свито: свито ? (свито.querySelector('summary') || {}).textContent : 'няма', стъпка: (JSON.parse(localStorage.getItem('bl_firsts') || '{}'))['Първа стъпка'] || 'ИЗГУБЕНА' };
    }
    MamaHelper.close(); await p(400);
  }
  return 'няма карта';
})()
