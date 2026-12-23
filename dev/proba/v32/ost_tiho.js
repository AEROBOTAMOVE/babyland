// 23.12 (одит 8.2): общият гейт BL_TIHO — старият BL_VAZHEN_FAKT (копието отпреди) срещу новия, по сценарии
(async () => {
  const п = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 80 && !(window.KB && window.MamaHelper && window.BL_VAZHEN_FAKT && window.BL_V32A); i++) await п(300);
  const д0 = document.getElementById('blDostap'); if (д0) д0.remove();
  const нов = window.BL_VAZHEN_FAKT;   // с обвивката на v32d-vita
  // старият v32a (копие PREDI_ost) — зареден настрана, после всичко върнато
  const сав = { f: window.BL_VAZHEN_FAKT, v: window.BL_V32A, t: window.BL_TIHO, z: BL_ZHIVI_OTGOVORI.length, p: BL_PREDI_OTGOVORA.length, d: BL_DOP_CHIPOVE.length };
  const txt = await (await fetch('/dev/proba/v32/ost_old_v32a.txt')).text();
  (0, eval)(txt);
  const стар = window.BL_VAZHEN_FAKT;
  window.BL_VAZHEN_FAKT = сав.f; window.BL_V32A = сав.v; window.BL_TIHO = сав.t;
  BL_ZHIVI_OTGOVORI.length = сав.z; BL_PREDI_OTGOVORA.length = сав.p; BL_DOP_CHIPOVE.length = сав.d;
  const дв = н => String(н).padStart(2, '0'); const д = new Date();
  const днес = д.getFullYear() + '-' + дв(д.getMonth() + 1) + '-' + дв(д.getDate());
  const у = new Date(Date.now() + 864e5); const утре = у.getFullYear() + '-' + дв(у.getMonth() + 1) + '-' + дв(у.getDate());
  const чисто = () => { ['bl_v32_vazhen', 'bl_tiho_trevoga', 'bl_day_tone', 'bl_checkins', 'bl_expect_paused', 'bl_events'].forEach(к => localStorage.removeItem(к)); };
  const текст = р => р == null ? null : (typeof р === 'object' ? р.html : р);
  const сцена = (име, нагласи, стая) => { чисто(); нагласи(); const о = текст(стар(стая)); localStorage.removeItem('bl_v32_vazhen'); const н = текст(нов(стая)); return { име, стая, преди: о, след: н, защо: BL_TIHO.защо(), защоПрактично: BL_TIHO.защо('praktichno') }; };
  const out = { BL_TIHO: typeof window.BL_TIHO, стария_има_TIHO: /BL_TIHO/.test(txt), сцени: [] };
  out.сцени.push(сцена('обикновено', () => {}, 'Моето бебе'));
  out.сцени.push(сцена('тревога преди 5 мин (след презареждане)', () => localStorage.setItem('bl_tiho_trevoga', String(Date.now() - 5 * 60000)), 'Моето бебе'));
  out.сцени.push(сцена('тревога преди 31 мин', () => localStorage.setItem('bl_tiho_trevoga', String(Date.now() - 31 * 60000)), 'Моето бебе'));
  out.сцени.push(сцена('„на ръба“ днес', () => localStorage.setItem('bl_day_tone', JSON.stringify({ d: днес, v: 'на ръба' })), 'Моето бебе'));
  out.сцени.push(сцена('тъжен чекин m=1', () => localStorage.setItem('bl_checkins', JSON.stringify({ [new Date().toLocaleDateString('sv-SE')]: { m: 1 } })), 'Моето бебе'));
  out.сцени.push(сцена('пауза (нов месец)', () => localStorage.setItem('bl_expect_paused', '1'), 'Моето бебе'));
  out.сцени.push(сцена('пауза + ваксина утре', () => { localStorage.setItem('bl_expect_paused', '1'); localStorage.setItem('bl_events', JSON.stringify([{ id: 'p1', d: утре, t: 'Ваксина', e: '💉' }])); }, 'Моето бебе'));
  out.сцени.push(сцена('ръб + ваксина утре', () => { localStorage.setItem('bl_day_tone', JSON.stringify({ d: днес, v: 'на ръба' })); localStorage.setItem('bl_events', JSON.stringify([{ id: 'p1', d: утре, t: 'Ваксина', e: '💉' }])); }, 'Моето бебе'));
  // събитието bl:alarm пише ключа
  чисто(); document.dispatchEvent(new CustomEvent('bl:alarm'));
  out.alarmКлюч = !!localStorage.getItem('bl_tiho_trevoga'); out.следAlarm = BL_TIHO.защо();
  // през истинската стая: след тревога (ключ отпреди 5 мин) — помощничката не казва важния факт
  чисто(); localStorage.setItem('bl_tiho_trevoga', String(Date.now() - 5 * 60000));
  MamaHelper.open('Моето бебе'); await п(3500); MamaHelper.showTab('chat');
  out.стаяСледТревога = [...document.querySelectorAll('#roChat .msg.bot')].map(x => x.innerText.trim().slice(0, 120));
  // спешното минава: „не диша“
  MamaHelper.ask('бебето не диша'); await п(4000);
  out.спешно = [...document.querySelectorAll('#roChat .msg.bot')].slice(-2).map(x => x.innerText.trim().slice(0, 160));
  return out;
})()
