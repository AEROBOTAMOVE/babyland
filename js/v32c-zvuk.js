/* ═══════════════════════════════════════════════════════════════════════════════
   32 · гл.7 (bl-ekrani, 23.12) — НОВО 4 и НОВО 7, без да се пипат чужди файлове
   Ново 4 · Живо ниво на гласа: window.MediaRecorder се обвива. Щом запис тръгне (start), до бутона,
            с който е пуснат, пет плюшени чертички растат по силата на гласа (Web Audio, на телефона,
            до 30 кадъра в секунда). След 3 s тишина: „Не те чувам — провери микрофона.“ Важи за всички
            записвачки (expr.js ×2, extras.js, games2.js ×2, rooms.js, rooms2.js, rooms10.js). Видеото на
            филмчето (filmche.js — поток с картина) НЕ се пипа. Нищо не се записва допълнително и нищо не излиза.
   Ново 7 · Звуците за сън: в пуснатия бутон тънка лента изтънява от пълна към нула за оставащите минути.
            JS я обновява на 10 s (без анимация — нощем не рисува кадри); при скрит таб броячът спира.
   Нови ключове в localStorage: НЯМА (всичко е в паметта на страницата).
   ПЪТ НАЗАД: махни <script src="js/v32c-zvuk.js"> и <link href="css/v32c-zvuk.css"> от index.html (и от sw.js).
   ═══════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.BL_V32C_ZVUK) return;
  const тихо = () => document.documentElement.getAttribute('data-motion') === 'reduce' ||
    !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ═══ Ново 4 · живо ниво на гласа ═══
  let АК = null, активни = 0, текущСпри = null;
  let последен = { б: null, к: null, t: 0 };   // последният натиснат бутон (= бутонът на записа) и картата му
  function контекст() {
    try { if (!АК) АК = new (window.AudioContext || window.webkitAudioContext)(); } catch (x) { АК = null; }
    if (АК && АК.state === 'suspended') АК.resume().catch(() => {});
    return АК;
  }
  function заспи() { if (АК && !активни && АК.state === 'running') АК.suspend().catch(() => {}); }
  // къде да стоят чертичките: до натиснатия бутон; ако записвачката е прерисувала реда (rooms10.js: л.innerHTML = ''),
  // до бутона за спиране в същата карта.
  const СПИРА = /⏹|Спри|Готово/u;
  function мястото() {
    if (Date.now() - последен.t > 120000) return null;
    if (последен.б && последен.б.isConnected) return последен.б;
    const к = последен.к;
    if (!к || !к.isConnected) return null;
    const б = [...к.querySelectorAll('button')].find(x => !x.hidden && (/stop|(^|\s)rec(\s|$)/.test(x.className) || СПИРА.test(x.textContent || '')));
    return б || null;
  }
  function закачи(поток, бутон) {
    if (!поток || !поток.getAudioTracks || !поток.getAudioTracks().length) return () => {};
    if (поток.getVideoTracks && поток.getVideoTracks().length) return () => {};   // филмчето: картина, не глас
    const ак = контекст();
    if (!ак) return () => {};
    let изт, ан, нула;
    try {
      изт = ак.createMediaStreamSource(поток);
      ан = ак.createAnalyser(); ан.fftSize = 512; ан.smoothingTimeConstant = 0;
      нула = ак.createGain(); нула.gain.value = 0;   // някои браузъри четат анализатора само ако веригата стига до изхода; звук не излиза
      изт.connect(ан); ан.connect(нула); нула.connect(ак.destination);
    } catch (x) { return () => {}; }
    активни++;
    const кут = document.createElement('span');
    кут.className = 'v32c-nivo' + (тихо() ? ' v32c-nivo-t' : '');
    кут.setAttribute('aria-hidden', 'true');
    кут.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    const ред = document.createElement('span');
    ред.className = 'v32c-nivo-red';
    ред.setAttribute('role', 'status');
    ред.hidden = true;
    ред.textContent = 'Не те чувам — провери микрофона.';
    if (бутон && бутон.isConnected) { бутон.after(кут); кут.after(ред); }
    const черти = кут.children, ТЕГЛА = [0.55, 0.8, 1, 0.8, 0.55];
    const буф = new Uint8Array(ан.fftSize);
    let ниво = 0, пред = -1, тихоОт = 0, от = 0, рАФ = 0, край = false;
    function кадър(t) {
      if (край) return;
      рАФ = requestAnimationFrame(кадър);              // скрит таб → rAF спира сам
      if (пред < 0) { пред = t; тихоОт = t; от = t; return; }
      const дт = t - пред;
      if (дт < 33) return;                               // до 30 кадъра в секунда
      пред = t;
      if (дт > 500) тихоОт = t;                          // връщане от скрит таб → тишината се брои наново
      if (!кут.isConnected) { спри(); return; }
      if (ак.state !== 'running') { тихоОт = t; if (t - от > 1000 && !кут.hidden) кут.hidden = true; return; }   // не твърдим „не те чувам“, щом не слушаме
      if (кут.hidden) кут.hidden = false;
      ан.getByteTimeDomainData(буф);
      let с = 0;
      for (let i = 0; i < буф.length; i++) { const v = (буф[i] - 128) / 128; с += v * v; }
      const дб = 20 * Math.log10(Math.sqrt(с / буф.length) + 1e-9);
      const н = Math.max(0, Math.min(1, (дб + 55) / 45));   // −55 dBFS → 0 · −10 dBFS → 1
      ниво = н > ниво ? н : ниво * 0.85;                    // бързо нагоре, меко надолу
      if (кут.classList.contains('v32c-nivo-t')) { const да = ниво > 0.15; if (кут.classList.contains('on') !== да) кут.classList.toggle('on', да); }
      else for (let i = 0; i < 5; i++) черти[i].style.transform = 'scaleY(' + (0.15 + 0.85 * ниво * ТЕГЛА[i]).toFixed(3) + ')';
      if (дб > -50) тихоОт = t;
      const мълчи = t - тихоОт > 3000;
      if (ред.hidden === мълчи) ред.hidden = !мълчи;
    }
    рАФ = requestAnimationFrame(кадър);
    function спри() {
      if (край) return;
      край = true; активни = Math.max(0, активни - 1);
      cancelAnimationFrame(рАФ);
      try { изт.disconnect(); ан.disconnect(); нула.disconnect(); } catch (x) {}
      кут.remove(); ред.remove();
      setTimeout(заспи, 300);
    }
    return спри;
  }
  // обвивката: всеки запис в приложението минава оттук; поведението на самия запис не се мени
  const Ориг = window.MediaRecorder;
  if (typeof Ориг === 'function') {
    try {
      class Записвач extends Ориг {
        start(...а) {
          const р = super.start(...а);
          try {
            if (текущСпри) текущСпри();
            const сп = закачи(this.stream, мястото());
            текущСпри = сп;
            const кр = () => { сп(); if (текущСпри === сп) текущСпри = null; };
            this.addEventListener('stop', кр, { once: true });
            this.addEventListener('error', кр, { once: true });
          } catch (x) {}
          return р;
        }
      }
      window.MediaRecorder = Записвач;
    } catch (x) {}
  }
  const ЗАПИС = /🎙|🎤|запиш/iu;
  document.addEventListener('click', е => {
    const цел = е.target && е.target.closest ? е.target : null;
    if (!цел) return;
    const б = цел.closest('button');
    if (б) {
      последен = { б, к: б.closest('.jr-card') || б.parentElement, t: Date.now() };
      // контекстът се събужда в самото докосване (иначе някои телефони го държат спрян); заспива след 2 мин без запис
      const тб = б.textContent || '', кк = б.closest('.jr-card');   // 32 преглед: „+ запиши“ на плочките/брояча не е микрофон
      if (/🎙|🎤|⏺/u.test(тб) || (ЗАПИС.test(тб) && кк && /🎙|🎤/u.test(кк.textContent || ''))) { контекст(); setTimeout(заспи, 120000); }
    }
    звуциКлик(цел);          // Ново 7
  }, true);

  // ═══ Ново 7 · звуците за сън: колко остава ═══
  //   extras.js пази края само в setTimeout (SND.offAt не се пише). Броим от клика, точно като sndTimer():
  //   отначало при всеки нов звук (sndStart/пусниГлас) и при всеки избран „Спри след“. Само в паметта.
  let сн = null, снТик = 0;     // { от, общо } в ms; null = тихо или без таймер (∞)
  const свири = () => (window.BL_SOUNDS && BL_SOUNDS.playing && BL_SOUNDS.playing()) || null;
  function минути(карта) {
    const ч = карта && карта.querySelector('.snd-t.on');
    const м = ч ? parseInt(ч.textContent, 10) : 0;    // „30 мин“ → 30 · „∞“ → NaN → 0
    return м > 0 ? м : 0;
  }
  // Променливата стои на <html> и се наследява: стаята, отворена наново, строи нов .snd-btn.on — той я има веднага.
  const КОРЕН = document.documentElement;
  function рисувайОст() {
    if (!сн || !свири()) {
      сн = null; clearInterval(снТик); снТик = 0;
      if (КОРЕН.style.getPropertyValue('--v32c-ost')) КОРЕН.style.removeProperty('--v32c-ost');
      return;
    }
    const ост = Math.max(0, 1 - (Date.now() - сн.от) / сн.общо).toFixed(4);
    if (КОРЕН.style.getPropertyValue('--v32c-ost') !== ост) КОРЕН.style.setProperty('--v32c-ost', ост);
  }
  function пускайТик() {
    clearInterval(снТик); снТик = 0;
    if (сн && !document.hidden) снТик = setInterval(рисувайОст, 10000);
    рисувайОст();
  }
  function звуциКлик(цел) {
    const ц = цел.closest('.snd-btn, .snd-t, .v32d-shh-row .jr-chip');
    if (!ц) return;
    const преди = свири(), бешеОн = ц.classList.contains('on'), карта = ц.closest('.jr-card');
    setTimeout(() => {         // sndStart() пуска таймера в setTimeout(…, 0) (extras.js:253) — гледаме след него
      const сега = свири(), м = минути(карта);
      const наново = ц.matches('.snd-t') || ц.matches('.v32d-shh-row .jr-chip') ||
        (сега && сега !== преди) || (!бешеОн && ц.classList.contains('on'));
      if (!сега || !м) сн = null;
      else if (наново || !сн) сн = { от: Date.now(), общо: м * 60000 };
      пускайТик();
    }, 30);
  }
  // ═══ 23.12 · СТРОГИЯТ ЗВУК — правилото на собственика: „внимавай … много със звуците … прави хубавото и стриктно“ ═══
  //   window.BL_SVIRI (не BL_ZVUK — това име е на звуците на животните в glas.js):
  //     пусни(audio, { заСън, медия, наСпиране }) → Promise · спри(audio) · сила(audio, 0..1) · до(audio, краятMs, наКрай)
  //   1) тръгва само от бутон (викат го слушателите на клик; тук нищо не тръгва само; в скрит таб пусни() отказва)
  //   2) тихо начало: силата 0 → 1 за 700 ms. iPhone държи audio.volume = 1 (само за четене) → кратките записи
  //      минават през Web Audio (GainNode, linearRamp); записите „в кръг“ на iPhone тръгват направо, защото
  //      Web Audio заглъхва при заключен екран, а те трябва да вървят до таймера.
  //   3) спри = веднага: pause + currentTime 0, рампата се прекъсва, контролите на заключения екран се махат.
  //   4) скрит таб: всичко управлявано спира (наСпиране → бутонът се връща на „▶“) и НЕ тръгва само наново.
  //      Изключение: заСън — запис „в кръг“ с активен таймер (до()); той върви до таймера, с пауза/пусни/спри на заключения екран.
  //      Таймерът се следи и по timeupdate на самото аудио: setInterval в скрит таб се забавя до веднъж в минута.
  //   5) машинен глас тук няма (speechSynthesis не се вика).
  //   Сайтовете зареждат преди този файл → викат window.BL_SVIRI в момента на клика, с резервен път a.play().
  //   ПЪТ НАЗАД: копието v32c-zvuk.js.zvuk.bak; сайтовете минават на резервния път сами, щом BL_SVIRI го няма.
  const РАМПА = 700;
  const звуци = new Map();                         // audio → { a, о, ниво, рампа, таймер, възел, изт, до, наКрай }
  const МС = ('mediaSession' in navigator) ? navigator.mediaSession : null;
  let силаСеМени = null, ЗК = null, ЗКсън = 0, медияНа = null, лентаНа = null;
  // 23.12 (ББ ЛЕНД): звукът за сън (заСън — в кръг с таймер) продължава и в друга стая; показва го ЛЕНТАТА на session
  //   (extras.js BL_SOUNDS.vanshen — „🌙 Свири: … ⏹ Спри“), видима, щом бутонът му (о.котва) не е на екрана. Няма ли лентата —
  //   вън() е false и сайтовете спират звука при излизане както преди (никога звук без видим „Спри“).
  const вън = () => !!(window.BL_SOUNDS && typeof BL_SOUNDS.vanshen === 'function');
  function лента(з) {
    if (!вън()) return;
    const пауза = !!(з && з.мсПауза);              // пауза от заключения екран → лентата не лъже „Свири“
    try { BL_SOUNDS.vanshen(з ? { име: (з.о.име || (з.о.медия && з.о.медия.title) || 'Приспивна') + (пауза ? ' · на пауза' : ''), offAt: пауза ? 0 : (з.до || 0), котва: з.о.котва || null, спри: () => сприОтвън(з) } : null); } catch (x) {}
  }
  function меняСеСилата() {                        // iPhone/iPad: volume е само за четене (винаги 1)
    if (силаСеМени === null) { try { const т = new Audio(); т.volume = 0.5; силаСеМени = Math.abs(т.volume - 0.5) < 0.01; } catch (x) { силаСеМени = false; } }
    return силаСеМени;
  }
  function зк() {                                  // отделен контекст за свиренето (АК горе заспива без запис)
    try { if (!ЗК) ЗК = new (window.AudioContext || window.webkitAudioContext)(); } catch (x) { ЗК = null; }
    if (ЗК && ЗК.state === 'suspended') ЗК.resume().catch(() => {});
    clearTimeout(ЗКсън);
    return ЗК;
  }
  function зкЗаспи() {
    clearTimeout(ЗКсън);
    ЗКсън = setTimeout(() => { if (ЗК && ЗК.state === 'running' && ![...звуци.values()].some(з => з.възел)) ЗК.suspend().catch(() => {}); }, 30000);
  }
  function приложи(з) {
    const v = Math.max(0, Math.min(1, з.рампа * з.ниво));
    if (з.възел) { try { const t = ЗК.currentTime, g = з.възел.gain; g.cancelScheduledValues(t); g.setValueAtTime(v, t); } catch (x) {} }
    else try { з.a.volume = v; } catch (x) {}
  }
  function подеми(з) {                             // 2) тихото начало — пуска се, щом звукът наистина тръгне
    clearInterval(з.таймер); з.таймер = 0;
    // 23.12 (ББ ЛЕНД): о.рампа (ms) — кратките думи/звуци (~1 s) с 30–80 ms само против пукане; 700 ms изяждаше първата половина
    const РМ = з.о.рампа > 0 ? Math.min(РАМПА, +з.о.рампа) : РАМПА;
    if (з.възел) {
      try { const t = ЗК.currentTime, g = з.възел.gain; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(з.ниво, t + РМ / 1000); } catch (x) {}
      з.рампа = 1; return;
    }
    if (!меняСеСилата()) { з.рампа = 1; return; }  // iPhone, „в кръг“: силата не се мени от страница → направо
    const от = performance.now();
    з.рампа = 0; приложи(з);
    з.таймер = setInterval(() => {
      const к = Math.min(1, (performance.now() - от) / РМ);
      з.рампа = к; приложи(з);
      if (к >= 1) { clearInterval(з.таймер); з.таймер = 0; }
    }, РМ < 100 ? 10 : 25);
  }
  function пустиМедия() {
    if (!МС) return;
    ['play', 'pause', 'stop'].forEach(д => { try { МС.setActionHandler(д, null); } catch (x) {} });
    try { МС.metadata = null; } catch (x) {}
    try { МС.playbackState = 'none'; } catch (x) {}
    медияНа = null;
  }
  function медия(з) {
    if (!МС) return;
    пустиМедия();                                  // стари контроли (друг звук) не бива да пускат нищо
    const м = з.о.медия;
    if (!м) return;
    медияНа = з;
    try { if (window.MediaMetadata) МС.metadata = new MediaMetadata(м); } catch (x) {}
    if (з.о.заСън) {                               // контроли на заключения екран — само за приспиването
      try { МС.setActionHandler('pause', () => { if (звуци.get(з.a) !== з) return; clearInterval(з.таймер); з.таймер = 0; try { з.a.pause(); МС.playbackState = 'paused'; } catch (x) {} з.мсПауза = true; if (лентаНа === з) лента(з); }); } catch (x) {}
      try {
        МС.setActionHandler('play', () => {        // мама натисна „пусни“ на заключения екран → пак меко
          if (звуци.get(з.a) !== з) return;
          з.рампа = 0; приложи(з);
          let п; try { п = з.a.play(); } catch (x) { п = Promise.reject(x); }
          Promise.resolve(п).then(() => { if (звуци.get(з.a) === з) { з.мсПауза = false; подеми(з); if (лентаНа === з) лента(з); } try { МС.playbackState = 'playing'; } catch (x) {} }, () => {});
        });
      } catch (x) {}
      try { МС.setActionHandler('stop', () => сприОтвън(з)); } catch (x) {}
    }
    try { МС.playbackState = 'playing'; } catch (x) {}
  }
  function чисти(з) {
    clearInterval(з.таймер); з.таймер = 0;
    try { з.a.removeEventListener('ended', з.край); з.a.removeEventListener('timeupdate', з.часът); } catch (x) {}
    if (з.възел) { try { з.изт.disconnect(); з.възел.disconnect(); } catch (x) {} }
    if (звуци.get(з.a) === з) звуци.delete(з.a);
    if (медияНа === з) пустиМедия();
    if (лентаНа === з) { лентаНа = null; лента(null); }
    clearTimeout(з.крайТ);
    const доп = з.доп; з.доп = null;                 // картите, които са поели звука (котва()), връщат бутона си на „▶“
    if (доп) доп.forEach(ф => { try { ф(); } catch (x) {} });
    if (з.възел) зкЗаспи();
  }
  function спри(a) {                               // 3) веднага
    if (!a) return;
    const з = звуци.get(a);
    try { a.pause(); a.currentTime = 0; } catch (x) {}
    if (з) чисти(з);
  }
  function сприОтвън(з) {                          // спира и казва на сайта (бутонът се връща на „▶“)
    const н = з.о.наСпиране;
    if (н) try { н(); } catch (x) {}
    if (звуци.get(з.a) === з) спри(з.a);
  }
  function сила(a, v) {                            // утихването в последната минута на таймера
    v = Math.max(0, Math.min(1, +v || 0));
    const з = a ? звуци.get(a) : null;
    if (!з) { try { if (a) a.volume = v; } catch (x) {} return; }
    з.ниво = v;
    if (!з.таймер) приложи(з);                      // рампата в ход сама стига новото ниво
  }
  function часът(з) {                              // таймерът и при скрит таб: timeupdate идва, докато аудиото свири
    if (!з.до) return;
    const ост = з.до - Date.now();
    if (ост <= 0) { const н = з.наКрай; з.до = 0; з.наКрай = null; if (н) try { н(); } catch (x) {} if (звуци.get(з.a) === з) спри(з.a); return; }
    if (ост < 60000) сила(з.a, ост / 60000);
  }
  function до(a, краят, наКрай) {
    const з = a ? звуци.get(a) : null;
    if (!з) return;
    з.до = +краят || 0; з.наКрай = наКрай || null;
    if (з.до) часът(з);
    clearTimeout(з.крайТ); з.крайТ = 0;
    if (з.до) з.крайТ = setTimeout(() => { if (звуци.get(a) === з) часът(з); }, Math.max(0, з.до - Date.now()) + 80);   // краят и при пауза от заключения екран
    if (лентаНа === з) лента(з);                   // новото „затихва след N мин“
  }
  function пусни(a, о) {
    о = о || {};
    if (!a) return Promise.reject(new Error('няма звук'));
    if (document.hidden) return Promise.reject(new Error('скрит екран'));   // 4) в скрит таб нищо не тръгва
    let з = звуци.get(a);
    if (!з) {
      з = { a, о, ниво: 1, рампа: 0, таймер: 0, възел: null, изт: null, до: 0, наКрай: null };
      з.край = () => { if (!a.loop) чисти(з); };
      з.часът = () => часът(з);
      a.addEventListener('ended', з.край);
      a.addEventListener('timeupdate', з.часът);
      звуци.set(a, з);
    } else з.о = о;
    [...звуци.values()].forEach(д => { if (д.a !== a) сприОтвън(д); });   // преглед 23.12: един звук наведнъж — другият спира и бутонът му се връща
    if (!a.loop && !меняСеСилата() && !з.възел) {   // iPhone, кратък запис → през GainNode
      const к = зк();
      if (к) try { const изт = к.createMediaElementSource(a), г = к.createGain(); г.gain.value = 0; изт.connect(г); г.connect(к.destination); з.изт = изт; з.възел = г; } catch (x) { з.изт = null; з.възел = null; }
    }
    if (з.възел) зк();
    з.рампа = 0; приложи(з);                        // силата е 0, преди да тръгне
    медия(з);
    if (о.заСън) { лентаНа = з; лента(з); }
    let п; try { п = a.play(); } catch (x) { п = Promise.reject(x); }
    return Promise.resolve(п).then(() => { if (звуци.get(a) === з && !a.paused) подеми(з); }, е => { if (звуци.get(a) === з) чисти(з); throw е; });
  }
  // 23.12: за звуците за сън от extras.js (бял шум, дъжд, сърце — WebAudio, минават покрай play()): един звук наведнъж и в обратната посока
  const сприВсички = () => { [...звуци.values()].forEach(сприОтвън); };
  // един звук наведнъж, и за звуци извън BL_SVIRI (реката, писмото, филмчето…): друг play() спира звука за сън — както в extras.js
  try {
    const плей = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      try { if (!(this instanceof HTMLVideoElement) && !звуци.has(this)) [...звуци.values()].forEach(з => { if (з.о.заСън) сприОтвън(з); }); } catch (x) {}
      return плей.apply(this, arguments);
    };
  } catch (x) {}
  // родният плейър (<audio controls>, напр. „Звукови мигове“) не минава през play() на страницата → и събитието „play“ (capture)
  // 32 · УЛТРА-53 RD-5 (bl-ekrani, 24.12): защо — родният плейър (audio[controls]: „Звукови мигове“, „Гласът ти“) не минава през play() на
  //   страницата, затова белият шум/дъждът/сърцето (BL_SOUNDS) и другите плейъри свиреха отгоре (проба u53_zvuk_rd5: 2 плейъра + „white“).
  //   Сега ▶ на един плейър спира звука за сън и слага на пауза другите плейъри — един звук наведнъж. Нищо не тръгва само.
  //   ПЪТ НАЗАД: махни блока `if (а.controls) {…}` — остава само спирането на песните за сън, както преди.
  document.addEventListener('play', е => { const а = е.target; if (!(а instanceof HTMLAudioElement) || звуци.has(а)) return; [...звуци.values()].forEach(з => { if (з.о.заСън) сприОтвън(з); });
    if (а.controls) {
      try { if (window.BL_SOUNDS && BL_SOUNDS.playing()) BL_SOUNDS.stop(); } catch (x) {}
      document.querySelectorAll('audio[controls]').forEach(д => { if (д !== а && !д.paused) try { д.pause(); } catch (x) {} });
    }
  }, true);
  // връщане в стаята: новата карта намира своя звук за сън (о.ключ) и го поема — бутонът ⏹, таймерът, лентата се крие
  function сън(ключ) { for (const з of звуци.values()) if (з.о.заСън && (!ключ || з.о.ключ === ключ)) return { a: з.a, до: з.до }; return null; }
  function котва(a, бут, наСп) { const з = a ? звуци.get(a) : null; if (!з) return false; з.о.котва = бут || null; if (наСп) (з.доп = з.доп || []).push(наСп); if (лентаНа === з) лента(з); return true; }
  // преглед 23.12: запис с микрофона, докато свири песен за сън → микрофонът хваща песента. Всеки запис (всички стаи) минава оттук.
  try {
    const md = navigator.mediaDevices;
    // 32 · УЛТРА-53 RD-4 (bl-ekrani, 24.12): защо — белият шум, дъждът и сърцето (BL_SOUNDS, extras.js) не са в BL_SVIRI и продължаваха
    //   по време на записа, микрофонът ги хващаше (проба u53_zvuk_rd4: „⏹ Спри · 59 с“ и playing() = „white“). Сега спират и те; не се връщат сами.
    //   ПЪТ НАЗАД: махни `if (window.BL_SOUNDS …) BL_SOUNDS.stop();` — остава само сприВсички(), както преди.
    if (md && md.getUserMedia) { const гум = md.getUserMedia.bind(md); md.getUserMedia = function (о) { try { if (о && о.audio) { сприВсички(); if (window.BL_SOUNDS && BL_SOUNDS.playing()) BL_SOUNDS.stop(); } } catch (x) {} return гум(о); }; }
  } catch (x) {}
  window.BL_SVIRI = { пусни, спри, сила, до, сприВсички, вън, сън, котва, _брой: () => звуци.size, _силаСеМени: () => меняСеСилата() };

  // ЕДИН слушател за скрития таб: броячът на лентата (Ново 7) + 4) строгият звук
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInterval(снТик); снТик = 0;
      [...звуци.values()].forEach(з => {
        if (з.о.заСън && з.a.loop && з.до > Date.now()) return;   // изключението: „в кръг“ с активен таймер
        сприОтвън(з);                                              // всичко друго спира и НЕ се връща само
      });
    } else if (сн) пускайТик();
  });

  window.BL_V32C_ZVUK = {
    закачи,                                                     // резервен път (ако обвивката се провали): закачи(поток, бутон) → спри()
    остава: () => (сн ? Math.max(0, 1 - (Date.now() - сн.от) / сн.общо) : null),
    _тик: () => снТик,                                          // за пробата: 0 = броячът спрян
    _ак: () => (АК ? АК.state : 'няма')                         // за пробата: състоянието на аудиоконтекста
  };
})();
