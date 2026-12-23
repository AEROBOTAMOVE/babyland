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
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearInterval(снТик); снТик = 0; } else if (сн) пускайТик();
  });

  window.BL_V32C_ZVUK = {
    закачи,                                                     // резервен път (ако обвивката се провали): закачи(поток, бутон) → спри()
    остава: () => (сн ? Math.max(0, 1 - (Date.now() - сн.от) / сн.общо) : null),
    _тик: () => снТик,                                          // за пробата: 0 = броячът спрян
    _ак: () => (АК ? АК.state : 'няма')                         // за пробата: състоянието на аудиоконтекста
  };
})();
