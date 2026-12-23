(async () => {
  const p = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper); i++) await p(300);
  MamaHelper.open('Развитие и игри'); await p(2500);
  const к = document.querySelector('.ask-card');
  return { бебе: localStorage.getItem('bl_baby'), чипове: к ? [...к.querySelectorAll('button')].map(б => б.textContent.trim()).filter(Boolean) : 'няма карта' };
})()
