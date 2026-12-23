// 24.12 ББ ЛЕНД · „Захранване“ при второ дете: докосване не записва на първото; „Покажи за …“ сменя възрастта. --seed v32/dete2.json
(async () => { const п = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 80 && !(window.MamaHelper && window.BL_BEBE && window.BL_CHAS); i++) await п(300); document.getElementById('blDostap')?.remove();
  const р = {}, бр = () => Object.keys(JSON.parse(localStorage.bl_tried || '{}')).length; localStorage.removeItem('bl_tried'); localStorage.bl_chas_dete = '2';
  MamaHelper.open('Захранване'); await п(1900); MamaHelper.showTab('room'); await п(1300);
  const к = [...document.querySelectorAll('#roomOverlay .jr-card')].find(x => /Календар на храните/.test(x.textContent) && x.querySelector('.fd-agenote')); к.classList.remove('folded');
  const виж = () => ({ възраст: к.querySelector('.fd-agenote').innerText, чии: к.querySelector('.fd-agenote + .jr-hint').hidden ? '-' : к.querySelector('.fd-agenote + .jr-hint').innerText, храни: к.querySelectorAll('.fd-card,.fd-food,[class*="fd-c"]').length, записани: бр() });
  р.мия = виж(); const храна = [...к.querySelectorAll('button,div')].filter(e => /опитахме\?/.test(e.textContent)).pop(); храна.click(); await п(500); р.следДокосване = виж();
  к.querySelector('.fd-agenote + .jr-hint button').click(); await п(700); р.алекс = виж(); [...к.querySelectorAll('button,div')].filter(e => /опитахме\?/.test(e.textContent)).pop().click(); await п(700); р.алексСлед = виж(); return р; })()
