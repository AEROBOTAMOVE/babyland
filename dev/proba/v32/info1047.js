// 23.12 ББ ЛЕНД (v1047): митове/трикове в една карта, старите части пренасочват, „Назад“ затваря само стъпките, тестът на библиотеката
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 100 && !(window.KB && window.MamaHelper && window.BL_ARTICLES_DATA && BL_ARTICLES_DATA._wisdomPoured); i++) await п(300);
  const д = document.getElementById('blDostap'); if (д) д.remove();
  const D = BL_ARTICLES_DATA, р = {};
  р.карти = D.filter(a => /^w[mt]-/.test(a.id)).map(a => a.title);
  р.любима = localStorage.getItem('bl_art_favs');
  MamaHelper.open('Моето бебе'); await п(2500);
  BL_ARTICLES.open('wm-Моето бебе-3'); await п(1200);
  р.стараЧаст = document.getElementById('artHTitle').textContent;
  const т = document.getElementById('artBody');
  р.заглавияВътре = т.querySelectorAll('h2,h3,h4,.art-h').length; р.съдържание = !!т.querySelector('.art-toc');
  р.първи = (т.innerText || '').replace(/\s+/g, ' ').slice(0, 330);
  history.back(); await п(700);
  const ов = document.getElementById('artOverlay');
  р.статияСлед1 = ов.hidden;
  BL_ARTICLES.open('lib-605214aa');
  let б = null; for (let i = 0; i < 40 && !(б = document.querySelector('.art-stepgo')); i++) await п(250);
  if (б) {
    б.click(); await п(400);
    р.стъпки = { отворени: !!document.getElementById('artStepMode'), стек: BL_НАЗАД.отворени() };
    history.back(); await п(700);
    р.назад1 = { стъпки: !!document.getElementById('artStepMode'), статияСкрита: ов.hidden, стек: BL_НАЗАД.отворени() };
    б.click(); await п(400); document.querySelector('.art-sm-back').click(); await п(700);
    р.копчеНазад = { стъпки: !!document.getElementById('artStepMode'), статияСкрита: ов.hidden, стек: BL_НАЗАД.отворени() };
    history.back(); await п(700);
    р.назад2 = { статияСкрита: ов.hidden, стек: BL_НАЗАД.отворени() };
  } else р.стъпки = 'няма копче';
  try {
    await new Promise((да, не) => { const s = document.createElement('script'); s.src = 'dev/test_biblioteka.js'; s.onload = да; s.onerror = не; document.head.appendChild(s); });
    const л = []; const ст = console.log; console.log = (...a) => { л.push(a.join(' ')); };
    const о = await Promise.race([(window.BL_LIBTEST || window.BL_БИБЛИОТЕКА).провери(), п(60000).then(() => 'изтече')]);
    console.log = ст; р.тест = JSON.stringify(о || л.slice(-15)).slice(0, 1800);
  } catch (e) { р.тест = 'грешка ' + (e && e.message); }
  BL_ARTICLES.open('wm-Моето бебе-0'); await п(900);
  return р;
})()
