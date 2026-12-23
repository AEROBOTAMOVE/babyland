// 23.12 (глава 6 · помощничките): една проба за 6·Стер.1/4/5/6/10/11/12/7, 6·Ново 7, 1·Надгр.11 — ПРЕДИ и СЛЕД
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_V32A); i++) await п(300);
  const д0 = document.getElementById('blDostap'); if (д0) д0.remove();
  const L = (к, в) => localStorage.setItem(к, typeof в === 'string' ? в : JSON.stringify(в));
  const ден = н => { const д = new Date(); д.setDate(д.getDate() - н); return д.toLocaleDateString('sv-SE'); };
  const бот = () => [...document.querySelectorAll('#roChat .msg.bot')].map(x => x.innerText.trim().replace(/\s+/g, ' '));
  const чипове = () => [...document.querySelectorAll('#roChips .ro-chip')].map(x => x.textContent.trim());
  const затвори = async () => { try { MamaHelper.close(); } catch (e) {} await п(400); };
  const отвори = async (стая, чакай) => { await затвори(); const пр = бот().length; MamaHelper.open(стая); await п(чакай || 2600); MamaHelper.showTab('chat'); return { мехури: бот().slice(0), чипове: чипове() }; };
  const питай = async (т, чакай) => { const пр = бот().length; MamaHelper.ask(т); await п(чакай || 2600); return { нови: бот().slice(пр), чипове: чипове() }; };
  const р = {};
  localStorage.removeItem('bl_lmp'); localStorage.removeItem('bl_expect_paused'); localStorage.removeItem('bl_tiho_trevoga');
  L('bl_baby', { name: 'Алекс', birth: '2026-03-10', sex: 'boy' });

  // 6·Стер.1 — „Днес мога“
  L('bl_day_tone', { d: ден(0), v: 'мога' });
  р.стер1_мога = await отвори('Жената в мен');
  localStorage.removeItem('bl_day_tone');

  // 6·Стер.4 — тялото и нощите преди зодията
  L('bl_me', { birth: '1994-05-02' });
  L('bl_body', { [ден(1)]: { v: 'тежко', n: '' }, [ден(2)]: { v: 'средно', n: '' } });
  L('bl_wm_night', { [ден(0)]: 2, [ден(1)]: 4, [ден(2)]: 5 });
  р.стер4_рафт = [];
  for (let i = 0; i < 3; i++) { const о = await отвори('Жената в мен'); р.стер4_рафт.push(о.мехури.slice(1).join(' ‖ ')); }

  // 6·Стер.5 — сама (bl_partner = 'не'), Ния
  L('bl_partner', '"не"');
  await отвори('Жената в мен');
  р.стер5_сама = await питай('искам повече от това да съм майка');
  localStorage.removeItem('bl_partner');
  await отвори('Жената в мен');
  р.стер5_с_партньор = await питай('искам повече от това да съм майка');

  // 6·Стер.6 — Луна и седмицата
  L('bl_checkins', { [ден(0)]: { m: 3 }, [ден(1)]: { m: 0 }, [ден(2)]: { m: 4 }, [ден(3)]: { m: 1 }, [ден(4)]: { m: 3 } });
  L('bl_wins', { [ден(2)]: ['🌳 Излязох навън'] });
  р.стер6_луна = [(await отвори('Дневник на мама')).мехури.slice(1).join(' ‖ '), (await отвори('Дневник на мама')).мехури.slice(1).join(' ‖ ')];
  localStorage.removeItem('bl_checkins'); localStorage.removeItem('bl_wins');

  // 6·Стер.10 / 11 — Ема
  await отвори('Лабораторията');
  р.стер10_как = await питай('как да направя опит');
  р.стер11_рано = await питай('по-рано лягане по-добре ли спи');
  р.стер11_шум = await питай('помага ли белият шум');
  р.стер11_знание = await питай('какво е белият шум?');
  р.стер10_ема_как2 = await питай('как работи един опит');

  // 1·Надгр.11 — „Заведи ме“ носи показания отговор
  р.н11_опити = [];
  for (const [ст, в] of [['Моето бебе', 'искам повече от това да съм майка'], ['Здраве и SOS', 'кога да започна захранване'], ['Моето бебе', 'мисля да се разделим'], ['Захранване', 'имам мастит'], ['Здраве и SOS', 'искам 20 минути за себе си'], ['Моето бебе', 'кога мога да тичам след раждане']]) {
    await отвори(ст); р.н11_тук = await питай(в); р.н11_опити.push(ст + ': ' + в + ' → ' + р.н11_тук.чипове.join(' | '));
    if ([...document.querySelectorAll('#roChips .ro-chip')].some(x => /Заведи ме/.test(x.textContent))) break;
  }
  const з = [...document.querySelectorAll('#roChips .ro-chip')].find(x => /Заведи ме/.test(x.textContent));
  р.н11_има_врата = !!з;
  if (з) { const пр = бот().length; з.click(); await п(4500); р.н11_там = { стая: MamaHelper.стая(), нови: бот().slice(-3) }; }

  // 6·Ново 7 — бременна след загуба
  L('bl_lmp', '"2026-06-20"'); L('bl_preg_sled_zaguba', '"1"'); L('bl_v32_vazhen', {});
  р.ново7 = await отвори('Бременност', 3200);
  localStorage.removeItem('bl_preg_sled_zaguba'); L('bl_v32_vazhen', {});
  р.ново7_без = await отвори('Бременност', 3200);

  // 6·Стер.7 — сърбеж по дланите / движения (бременна 26 седм.)
  L('bl_lmp', '"2026-06-20"');
  await отвори('Бременност');
  р.стер7_длани = await питай('сърбят ме дланите', 2600);
  await отвори('Бременност');
  р.стер7_движения = await питай('бебето рита по-малко от вчера', 2600);
  await отвори('Бременност');
  р.стер7_длани_и_болка = await питай('сърбят ме дланите и ме боли под ребрата', 2600);
  localStorage.removeItem('bl_tiho_trevoga');

  // 6·Стер.12 — загуба → „Спри тихо броенето“
  await отвори('Бременност');
  р.стер12_загуба = await питай('загубих бебето', 2800);
  const сп = [...document.querySelectorAll('#roChips .ro-chip')].find(x => /Спри тихо/.test(x.textContent));
  if (сп) { const пр = бот().length; сп.click(); await п(1200); р.стер12_след = { нови: бот().slice(пр), чипове: чипове() }; }
  try { BL_EXPECT.resume(); } catch (e) {}
  localStorage.removeItem('bl_lmp'); localStorage.removeItem('bl_tiho_trevoga');
  await затвори();
  return р;
})()
