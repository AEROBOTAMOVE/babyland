// 24.12: нощем (часовата зона дава нощ) отговор с нейните числа не бива да има „Кажи.“/„Тихо е“ пред втория балон; друг въпрос пази тихия поздрав
(async () => { const п = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 80 && !(window.MamaHelper && window.BL_ZHIVI_OTGOVORI); i++) await п(300); document.getElementById('blDostap')?.remove();
 localStorage.setItem('bl_baby', JSON.stringify({ name: 'Ана', birth: new Date(Date.now() - 280 * 864e5).toLocaleDateString('sv-SE') })); MamaHelper.open('Здраве и SOS'); await п(1800); const р = { час: new Date().getHours() };
 for (const q of ['температура 39,1', 'температура 38.5', 'много съм уморена']) { const n = document.querySelectorAll('#roomOverlay .mh-msg, #roomOverlay [class*=msg]').length; MamaHelper.ask(q); await п(4200); р[q] = [...document.querySelectorAll('#roomOverlay .mh-msg, #roomOverlay [class*=msg]')].slice(n).map(x => x.innerText.replace(/\s+/g, ' ').slice(0, 110)); }
 return р; })()
