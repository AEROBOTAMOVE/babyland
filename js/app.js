// ═══════════════════════════════════════════
// BABY LAND — интерактивните магии (v3)
// ═══════════════════════════════════════════

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── „Днес“ — умен начален екран (ако има профил на бебе) ──
// ⚡ 24.12 (СКОРОСТ, skok.js ×4: Дневник→Начало първи кадър 560 ms, div.td-inner махнат и сложен наново, после
//   5 допълнения до 1,06 s): helper.js вика refreshToday() при ВСЯКО затваряне на стая, а и при всяко връщане в
//   приложението — и началото се строеше цяло, дори нищо да не се е сменило. Сега:
//   (1) ПОДПИС: брояч на ИСТИНСКИТЕ промени в bl_ ключовете (нова стойност ≠ старата; еднаквият запис не брои) +
//       ден + час + готовност на медията (BL_STORE) и библиотеката (BL_LIB) + подканата за инсталиране + темата.
//       Същият подпис и живо начало → нищо не се строи; само минутите „🍼 Хранене преди …“ и „Сега“ се сменят на място.
//   (2) При строеж: показаното вече начало НЕ влиза наново от .4 и 36 px (.reveal → .shown веднага); подредбата на
//       картите (premium-home) и плюшените иконки (pl-ui, pl-plyush) стават в същата задача, преди първия кадър.
//   refreshToday(true) строи винаги. ПЪТ НАЗАД: app_predi.js (scratchpad p32/skok) — старата refreshToday е 8 реда.
const ДНЕС_ПОДПИС = (() => {
  let промени = 0;
  // служебните ключове, които се пишат при ВСЯКО влизане в стая / връщане и началото НЕ чете (мерено 24.12, втори кръг
  //   на 6 стаи + профил + видимост: само bl_room_visits, bl_room_vliz — helper.js; bl_dostap — pl-dostap.js; и при
  //   първо влизане bl_room_asked, bl_temi_vrata — helper.js; bl_tabs_seen — iface.js). Всеки друг bl_ ключ брои.
  const ШУМ = /^bl_(room_visits|room_vliz|dostap|room_asked|temi_vrata|tabs_seen)$/;
  const брой = (k, нова) => {
    if (k !== null && (typeof k !== 'string' || k.indexOf('bl_') !== 0)) return;
    if (k !== null && нова !== undefined && ШУМ.test(k)) { let ст = null; try { ст = localStorage.getItem(k); } catch (e) {} if (ст !== null) return; }   // шумът брои само раждане/изтриване (polish.js брои ключовете)
    if (k !== null && нова !== undefined) { let ст = null; try { ст = localStorage.getItem(k); } catch (e) {} if (ст === нова) return; }
    промени++;
  };
  try {
    const P = Storage.prototype, s = P.setItem, r = P.removeItem, c = P.clear;
    P.setItem = function (k, v) { if (this === window.localStorage) брой(String(k), String(v)); return s.apply(this, arguments); };
    P.removeItem = function (k) { if (this === window.localStorage && localStorage.getItem(k) !== null) брой(String(k)); return r.apply(this, arguments); };
    P.clear = function () { if (this === window.localStorage) брой(null); return c.apply(this, arguments); };
  } catch (e) {}
  addEventListener('storage', e => { промени++; });
  document.addEventListener('bl:dete', () => { промени++; });
  return () => {
    const d = new Date();
    return [промени, d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(),
      !!(window.BL_STORE && BL_STORE.isReady && BL_STORE.isReady()),
      (window.BL_LIB && BL_LIB.count) ? (BL_LIB.count() || 0) : 0,
      !!window.BL_INSTALL, document.documentElement.getAttribute('data-theme')].join('|');
  };
})();
let последенПодпис = '';
// само минутите на чипа за храненето (rooms2.js renderToday) — текстът след „Хранене преди “, без да пипа иконката
function минутиНаМясто(sec) {
  sec.querySelectorAll('.td-chip[data-bl-feed]').forEach(ч => {
    const mm = Math.floor((Date.now() - (+ч.getAttribute('data-bl-feed') || 0)) / 60000);
    const нов = 'Хранене преди ' + (Math.floor(mm / 60) ? Math.floor(mm / 60) + 'ч ' : '') + (mm % 60) + 'м';
    const w = document.createTreeWalker(ч, NodeFilter.SHOW_TEXT);
    for (let н = w.nextNode(); н; н = w.nextNode()) {
      const i = н.nodeValue.indexOf('Хранене преди');
      if (i < 0) continue;
      const т = н.nodeValue.slice(0, i) + нов;
      if (н.nodeValue !== т) н.nodeValue = т;
      break;
    }
  });
}
function refreshToday(сила) {
  const sec = document.getElementById('todaySection');
  if (!sec || !window.BL_HOME) return;
  const подпис = ДНЕС_ПОДПИС();
  if (сила !== true && подпис === последенПодпис && !sec.hidden && sec.querySelector(':scope > .td-inner')) {
    try { минутиНаМясто(sec); } catch (e) {}
    try { if (window.BL_HOME2_SEGA) BL_HOME2_SEGA(); } catch (e) {}
    return;
  }
  const бешеПоказано = !!sec.querySelector(':scope > .reveal.shown');
  const ok = BL_HOME.render(sec);
  sec.hidden = !ok;
  if (ok) {
    const р = sec.querySelector('.reveal');
    if (бешеПоказано) { if (р) р.classList.add('shown'); }   // вече видяното начало не влиза наново
    else requestAnimationFrame(() => sec.querySelector('.reveal')?.classList.add('shown'));
    // подредбата и иконките — сега, не 16/60/80 ms след първия кадър (техните таймери после не намират нищо ново)
    try { if (window.BL_PL_GL20 && BL_PL_GL20.подредиДнес) BL_PL_GL20.подредиДнес(); } catch (e) {}
    try { if (window.BL_PL_UI && BL_PL_UI.мини) BL_PL_UI.мини(sec); } catch (e) {}
    try { if (window.BL_PL_PLYUSH && BL_PL_PLYUSH.мини) BL_PL_PLYUSH.мини(sec); } catch (e) {}
  }
  if (window.BL_BADGES) BL_BADGES.sweep();
  последенПодпис = подпис;   // отпреди строежа: отметките „показан“ от самия строеж дават ЕДИН следващ строеж — еднократните чипове изчезват както преди
}
window.refreshToday = refreshToday;

// ── Инсталационна подкана (Добави ме на екрана) ──
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.BL_INSTALL = e;
  refreshToday(true);
});
// 25.11 (одит, вълна 2): чипът „Добави ме на екрана си“ е махнат → на Android едното докосване
//   за инсталиране минава през бутона „📱 Добави ме на телефона“ (#инсталирай). Без подкана — към указанията.
//   ПЪТ НАЗАД: махни този блок.
document.addEventListener('click', (e) => {
  const а = e.target && e.target.closest && e.target.closest('a[href="#инсталирай"]');
  if (а && window.BL_INSTALL) { e.preventDefault(); try { BL_INSTALL.prompt(); } catch (x) {} window.BL_INSTALL = null; }
});
window.refreshToday = refreshToday;
document.addEventListener('DOMContentLoaded', () => refreshToday(true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });

// ── Тъмен режим (за нощните хранения) + авто по залез ──
(function () {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const apply = (dark, persist) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    btn.textContent = dark ? '☀️' : '🌙';
    if (persist) { try { localStorage.setItem('bl_theme', dark ? 'dark' : 'light'); } catch (e) {} }
  };
  let stored = null;
  try { stored = localStorage.getItem('bl_theme'); } catch (e) {}
  const h = new Date().getHours();
  // 🌙 08.09, ИЗМЕРЕНО В БРАУЗЪРА: телефонът беше на ТЪМНА тема
  //   (prefers-color-scheme: dark), а приложението се отвори СВЕТЛО —
  //   защото системната настройка не се питаше НИКЪДЕ. Нито в js, нито
  //   в css (dark.css работи само по data-theme).
  //
  //   ЗАЩО Е ВАЖНО ИМЕННО ТУК: тъмният режим често не е вкус, а нужда —
  //   светлочувствителност, мигрена, зрение. Това е сигнал, който жената
  //   ИЗРИЧНО е дала на устройството си; приложението няма право да го
  //   презаписва мълчаливо. А и главният час на това приложение е 3 през
  //   нощта, с бебе на ръце.
  //
  //   ⚠️ РЕДЪТ НА ПРЕДИМСТВОТО остава непокътнат:
  //     1. изборът на мама (bl_theme) бие всичко — както и досега
  //     2. иначе: нощен час (21–07) ИЛИ системна тъмна
  //   Тоест светлата, весела самоличност на Бейби Ленд остава по
  //   подразбиране за всяка, която НЕ е поискала тъмно.
  // ПЪТ НАЗАД: махни СИСТЕМНА_ТЪМНА и слушателя долу.
  const СИСТЕМНА_ТЪМНА = (function () {
    try { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches; }
    catch (e) { return false; }
  })();
  const dark = stored ? stored === "dark" : ((h >= 21 || h < 7) || СИСТЕМНА_ТЪМНА);
  apply(dark, false);
  // 32 · 7.Надгр.3 (bl-ekrani, 23.12): смяната ден/нощ прелива за 280 ms (View Transitions — css/dark.css блок 32 · 7.Надгр.3),
  //   иконата се завърта веднъж. Без поддръжка, при „по-малко движение“/„Спокоен екран“ (BL_TIER) или скрит таб — мигновено, както досега.
  //   ПЪТ НАЗАД: върни „btn.addEventListener('click', () => apply(document.documentElement.getAttribute('data-theme') !== 'dark', true));“
  let темаН = 0;
  btn.addEventListener('click', () => {
    const към = document.documentElement.getAttribute('data-theme') !== 'dark';
    let тихо = reducedMotion;
    try { if (window.BL_TIER && BL_TIER.reduced) тихо = BL_TIER.reduced(); } catch (e) {}
    if (document.documentElement.getAttribute('data-motion') === 'reduce') тихо = true;
    if (тихо || document.hidden || typeof document.startViewTransition !== 'function') { apply(към, true); return; }
    const к = document.documentElement.classList, н = ++темаН;
    к.add('v32c-tema');
    btn.classList.remove('v32c-zavarti'); void btn.offsetWidth; btn.classList.add('v32c-zavarti');
    setTimeout(() => btn.classList.remove('v32c-zavarti'), 450);
    const край = () => { if (н === темаН) к.remove('v32c-tema'); };   // двоен допир: вторият преход прескача първия
    // 🪤 проба l2f_tema: двоен допир прескача първия преход → неговото .ready отхвърля (AbortError) — хваща се тихо
    try { const vt = document.startViewTransition(() => apply(към, true)); vt.ready.catch(() => {}); vt.finished.then(край, край); }
    catch (e) { край(); apply(към, true); }
  });
  // следва системата НА ЖИВО, но само докато мама не е избрала сама
  try {
    const мq = matchMedia("(prefers-color-scheme: dark)");
    const слуша = (e) => { let s2 = null; try { s2 = localStorage.getItem("bl_theme"); } catch (x) {} if (!s2) apply(e.matches || h >= 21 || h < 7, false); };
    if (мq.addEventListener) мq.addEventListener("change", слуша);
    else if (мq.addListener) мq.addListener(слуша);
  } catch (e) {}
})();

// ── Появяване на елементите при скрол (стъпаловидно) ──
// Наблюдателят вече е вдигнат в js/store.js — скрипт №2 от 93, не №91 — за да
// не чака целият екран 3.2 MB JavaScript (измерено: 102 ms срещу 451 ms на
// localhost). Тук само досбираме .reveal-ите, появили се между двата скрипта.
// Резервата не е „нищо": ако store.js липсва, показваме всичко, вместо мама да
// гледа празна страница.
if (window.BL_REVEAL) BL_REVEAL.sweep();
else document.querySelectorAll('.reveal').forEach(el => el.classList.add('shown'));

// ── Диригент на сцените: играят само когато се виждат ──
// (SMIL пътечките тръгват с beginElement, за да са в синхрон с CSS цикъла)
function startSmil(el) {
  el.querySelectorAll('animateMotion').forEach((a, i) => {
    setTimeout(() => { try { a.beginElement(); } catch (e) {} }, i * 140);
  });
}
const sceneIO = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const el = entry.target;
    if (entry.isIntersecting) {
      el.classList.add('play');
      el.querySelectorAll('svg').forEach(s => { try { s.unpauseAnimations(); } catch (e) {} });
      if (!reducedMotion) startSmil(el);
    } else {
      el.classList.remove('play');
      el.querySelectorAll('svg').forEach(s => { try { s.pauseAnimations(); } catch (e) {} });
    }
  });
}, { threshold: 0.25 });
document.querySelectorAll('.room-card').forEach(c => sceneIO.observe(c));
const phoneStage = document.getElementById('phoneStage');
if (phoneStage) sceneIO.observe(phoneStage);
// Диригентът е отворен и за сцени, РОДЕНИ ПО-КЪСНО (банерът в стаята се клонира
// чак когато мама отвори стаята — по времето на този ред него още го няма).
// Който се запише, играе само докато се вижда; който не се запише, играе вечно.
// ПЪТ НАЗАД: махни тези три реда и повикванията на BL_SCENES в helper.js —
// зашитият клас `play` в mountBanner върши същото, но без гасене.
window.BL_SCENES = {
  дай: (el) => { if (el) sceneIO.observe(el); },
  вземи: (el) => { if (el) sceneIO.unobserve(el); }
};
if (reducedMotion) {
  document.querySelectorAll('svg').forEach(s => { try { s.pauseAnimations(); } catch (e) {} });
}

// ── 3D наклон + паралакс на слоевете (мишка/стилус; на пръст остава живият свят) ──
if (!reducedMotion) {
  document.querySelectorAll('.room-card').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--rx', `${(-ny * 6).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${(nx * 8).toFixed(2)}deg`);
      card.style.setProperty('--px', nx.toFixed(3));
      card.style.setProperty('--py', ny.toFixed(3));
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--px', '0');
      card.style.setProperty('--py', '0');
    });
  });
}

// ── Частици при докосване на стая ──
const burstEmoji = {
  'Бременност':      ['💕', '💗', '✨', '💖', '⭐', '💞', '🩷', '✦'],
  'Моето бебе':      ['📏', '⭐', '💙', '✨', '🍼', '💫', '📈', '✦'],
  'Захранване':      ['🍓', '🍌', '🥕', '✨', '🍎', '🥄', '💛', '✦'],
  'Здраве и SOS':    ['💚', '🌿', '✨', '🫧', '💙', '🍀', '🌸', '✦'],
  'Дневник на мама': ['💜', '👑', '✨', '💌', '🦋', '💟', '🌙', '✦'],
  'Развитие и игри': ['🧸', '⭐', '🎈', '✨', '🎲', '💛', '🪁', '✦'],
  'Инструменти':     ['🧦', '✅', '✨', '👟', '🎀', '💚', '🧮', '✦']
};

function makeBurst(card) {
  const old = card.querySelector('.burst-layer');
  if (old) old.remove();
  const layer = document.createElement('div');
  layer.className = 'burst-layer';
  const set = burstEmoji[card.dataset.room] || ['✨', '⭐', '💖', '✦', '✨', '⭐', '💖', '✦'];
  set.forEach(e => {
    const s = document.createElement('span');
    s.textContent = e;
    layer.appendChild(s);
  });
  card.appendChild(layer);
  card.classList.add('burst');
  setTimeout(() => { layer.remove(); card.classList.remove('burst'); }, 950);
}

// ── Стаите → взрив + отваряне на стаята с Помощника на мама ──
// ⏱️ 24.10 (собственикът: „лаг като се натискат стаите“): стаята чакаше 380 ms, докато искрите се изиграят, и чак
//   тогава започваше да се строи. Сега панелът се показва веднага (helper.js · BL_OTVORI_BARZO), искрите тръгват
//   под него. ПЪТ НАЗАД: върни setTimeout(…, reducedMotion ? 0 : 380) около отварянето.
document.querySelectorAll('.room-card').forEach(card => {
  card.addEventListener('click', () => {
    if (!reducedMotion) makeBurst(card);
    if (window.BL_OTVORI_BARZO) BL_OTVORI_BARZO(card.dataset.room);
    else if (window.MamaHelper) MamaHelper.open(card.dataset.room);
  });
});

// ── Демо на дневника — личицата отговарят ──
const moodReply = document.getElementById('moodReply');
document.querySelectorAll('.mood').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mood').forEach(b => b.classList.remove('picked'));
    btn.classList.add('picked');
    moodReply.textContent = btn.dataset.msg;
    moodReply.classList.remove('pop');
    void moodReply.offsetWidth;
    moodReply.classList.add('pop');
  });
});

// ── Телефонът-филмче: Android / iPhone + превъртане по стъпки ──
const phoneMovie = document.getElementById('phoneMovie');
const btnAndroid = document.getElementById('btnAndroid');
const btnIos = document.getElementById('btnIos');

function restartMovie(seekSeconds) {
  if (!phoneMovie || !phoneStage) return;
  phoneMovie.style.setProperty('--seek', `${-seekSeconds}s`);
  phoneStage.classList.remove('play');
  void phoneStage.offsetWidth; // рестарт на всички keyframes
  phoneStage.classList.add('play');
}

if (btnAndroid && btnIos) {
  btnAndroid.addEventListener('click', () => {
    phoneStage.classList.remove('ios');
    btnAndroid.classList.add('active');
    btnIos.classList.remove('active');
    restartMovie(0);
  });
  btnIos.addEventListener('click', () => {
    phoneStage.classList.add('ios');
    btnIos.classList.add('active');
    btnAndroid.classList.remove('active');
    restartMovie(0);
  });
}

const seekTimes = [0, 3.6, 7.44]; // старт на акт 1 / 2 / 3 (12s филм)
document.querySelectorAll('.mdot').forEach(dot => {
  dot.addEventListener('click', () => restartMovie(seekTimes[+dot.dataset.seek] || 0));
});

// ── Активна точка в долната навигация ──
const navMap = new Map();
document.querySelectorAll('.bn-item').forEach(item => {
  const id = decodeURIComponent(item.getAttribute('href')).slice(1);
  const section = document.getElementById(id);
  if (section) navMap.set(section, item);
});
const navIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && navMap.has(entry.target)) {
      // 21.10 · финалният одит (fa21 начало): в новото начало (html.pl-on) старите секции #дневник и #стаите стоят
      //   прибрани под „Още за Бейби Ленд“ — щом мама превърти дотам, светваше „Дневник“, а бутонът отваря стаята.
      //   В новото начало лентата остава на „Начало“. ПЪТ НАЗАД: махни следващия ред.
      if (document.documentElement.classList.contains('pl-on') && decodeURIComponent(navMap.get(entry.target).getAttribute('href') || '').slice(1) !== 'начало') return;
      document.querySelectorAll('.bn-item').forEach(i => i.classList.remove('bn-active'));
      navMap.get(entry.target).classList.add('bn-active');
    }
  });
}, { threshold: 0.4 });
navMap.forEach((_, section) => navIO.observe(section));

// ── Долната навигация + бутоните отварят реалните стаи ──
document.querySelectorAll('[data-room]').forEach(item => {
  if (item.classList.contains('room-card') || item.classList.contains('td-chip')) return; // те имат собствена логика
  item.addEventListener('click', (e) => {
    if (window.MamaHelper) { e.preventDefault(); if (window.BL_OTVORI_BARZO) BL_OTVORI_BARZO(item.dataset.room); else MamaHelper.open(item.dataset.room); }
  });
});

// ── „🏠 Начало“ води при мама, не при логото ──
//    Котвата #начало сочи героя — 100svh лого, слоган и покана да разгледа
//    стаите. За майка, която вече има профил, „начало“ е нейното „Днес“,
//    а то стои точно под героя. Досега бутонът я връщаше на рекламния екран
//    и трябваше да бута цял екран нагоре с палец в 3:40 през нощта.
//    Ако „Днес“ е скрито (още няма профил), героят си остава начало.
(function () {
  let дом = null;   // същият прочит на href като горе — котвата е на кирилица
  document.querySelectorAll('.bn-item').forEach(i => {
    const h = i.getAttribute('href') || '';
    if (decodeURIComponent(h).slice(1) === 'начало') дом = i;
  });
  const днес = document.getElementById('todaySection');
  if (!дом || !днес) return;
  navMap.set(днес, дом);          // и точката в лентата да свети вярно
  navIO.observe(днес);
  дом.addEventListener('click', (e) => {
    if (днес.hidden || !днес.offsetParent) return;   // 21.12: скрита с CSS → обикновеният скок до #начало
    e.preventDefault();
    днес.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    document.querySelectorAll('.bn-item').forEach(i => i.classList.remove('bn-active'));
    дом.classList.add('bn-active');
  });
})();

// ── Годината във футъра ──
document.getElementById('year').textContent = new Date().getFullYear();

// ── PWA service worker (само на http/https) ──
// П5: авто-обновяване — щом нова версия поеме управлението, страницата се
// презарежда ВЕДНЪЖ сама (край на „не виждам промените"). Не се презарежда
// при първата инсталация (нямаше предишен контрольор — няма какво да обновяваме).
// 🔴 11.08 (ОС „инсталация и офлайн", ИЗМЕРЕНО, не предположено): това
//    презареждане беше СЛЯПО. Пуснат тест-деплой (смяна на CACHE в sw.js),
//    докато в „Дневник на мама" стоеше започнат ред „Днес се чувствам...":
//    след controllerchange полето беше ПРАЗНО, стаята — затворена, и на мама
//    никой нищо не ѝ каза. Тоест обновяването изяждаше точно това, което тя
//    пише, и то без дума. Сега: пише ли или чете — не я дърпаме изпод краката,
//    а ѝ оставяме лентичка и ТЯ решава кога. Празен екран → както си беше.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const имашеКонтрольор = !!navigator.serviceWorker.controller;
  let презаредено = false;

  // започнала ли е нещо, което презареждането би изтрило
  const мамаЕЗаета = () => {
    const полета = document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea');
    for (let i = 0; i < полета.length; i++) {
      if (полета[i].value && полета[i].value.trim()) return true;   // пише
    }
    // отворена стая, статия, търсене, въведение или диалог — чете в момента
    return !!document.querySelector('#roomOverlay:not([hidden]), #artOverlay:not([hidden]), #searchOverlay:not([hidden]), #onbOverlay:not([hidden]), .md-veil');
  };

  const лентаЗаНоваВерсия = () => {
    if (document.getElementById('blNewVer')) return;    // казва се ВЕДНЪЖ, без опяване
    const л = document.createElement('div');
    л.id = 'blNewVer';
    л.setAttribute('role', 'status');
    л.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:9999;max-width:520px;margin:0 auto;display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:18px;background:var(--card,#fff);color:var(--ink,#5a5470);border:1px solid var(--line,#f0dbe8);box-shadow:0 12px 32px rgba(150,130,180,.3);line-height:1.35';
    const т = document.createElement('span');
    т.style.cssText = 'flex:1';
    т.textContent = '💜 Има нова версия. Ще я пусна, щом ти си готова — не бързам.';
    const бутон = document.createElement('button');
    бутон.type = 'button';
    бутон.textContent = 'Обнови';
    бутон.style.cssText = 'flex:0 0 auto;border:0;border-radius:14px;padding:9px 16px;background:var(--pink-deep,#e56ba4);color:#fff;font:inherit;font-weight:700;cursor:pointer';
    бутон.addEventListener('click', () => location.reload());
    const скрий = document.createElement('button');
    скрий.type = 'button';
    скрий.setAttribute('aria-label', 'Скрий съобщението');
    скрий.textContent = '✕';
    скрий.style.cssText = 'flex:0 0 auto;border:0;background:transparent;color:var(--ink-soft,#6f6980);font:inherit;cursor:pointer;padding:6px';
    скрий.addEventListener('click', () => л.remove());
    л.appendChild(т); л.appendChild(бутон); л.appendChild(скрий);
    document.body.appendChild(л);
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (презаредено || !имашеКонтрольор) return;
    презаредено = true;
    if (мамаЕЗаета()) лентаЗаНоваВерсия();
    else location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(reg => {
    // провери за нова версия още сега
    // 🔴 15.09 (снимки в истински Chrome): update() връща promise — try/catch не
    //   хваща отказа му и „InvalidStateError: Failed to update a ServiceWorker"
    //   излизаше необработен в конзолата при първото отваряне. Сега се хваща.
    if (reg.update) { try { const п = reg.update(); if (п && п.catch) п.catch(() => {}); } catch (e) {} }
  }).catch(() => {});
}

// ── проход 3 S1: трайно съхранение — без него браузърът има право да изтрие
//    целия дневник на мама при натиск за място (а Safari чисти след 7 дни).
//    Питаме веднъж, тихо; ако вече е трайно или бъде отказано — просто мълчим.
if (navigator.storage && navigator.storage.persist && navigator.storage.persisted) {
  navigator.storage.persisted().then(вече => { if (!вече) navigator.storage.persist().catch(() => {}); }).catch(() => {});
}
