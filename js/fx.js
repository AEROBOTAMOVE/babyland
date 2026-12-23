// ═══════════════════════════════════════════════════════════
// FX — конфети, вибрация, малки празници (радост в дреболиите)
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const COLORS = ['#f291bd', '#8fc0e8', '#f5d47e', '#9fd8c6', '#cbbcec', '#f7b98d'];
  // 32 · 7.Ново5: питаме всеки път — „Спокоен екран“ може да се включи, без да се презарежда
  const тихоФ = () => document.documentElement.getAttribute('data-motion') === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  let layer = null;
  function ensureLayer() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.className = 'fx-layer';
    layer.setAttribute('aria-hidden', 'true');   // 32 · ПР38 aria: банерът и конфетите са украса — думите отиват в say() (долу)
    document.body.appendChild(layer);
    return layer;
  }

  // 🔗 инвентар: ГЛОБАЛНА политика „никога конфети върху тъга" — ако мама е
  // отбелязала днешния ден като тежък (чекин m<=1), не празнуваме шумно никъде.
  function тъженДен() {
    try {
      const ck = JSON.parse(localStorage.getItem('bl_checkins') || '{}');
      const c = ck[new Date().toLocaleDateString('sv-SE')];
      return !!(c && typeof c.m === 'number' && c.m <= 1);
    } catch (e) { return false; }
  }
  function confetti(origin, count) {
    if (тихоФ() || тъженДен()) return;
    const L = ensureLayer();
    let cx = innerWidth / 2, cy = innerHeight / 2;
    if (origin && origin.getBoundingClientRect) {
      const r = origin.getBoundingClientRect();
      cx = r.left + r.width / 2; cy = r.top + r.height / 2;
    }
    const n = count || 26;
    // 32 · 7.Н5 (22.12): плюшени конфети — сърце, звезда и кръгче (маските на сърчицата от сцената, pl-zhivo.css .pl-zh-h/.pl-zh-s)
    //   в цветовете на отворената стая (--rmx-a/--rmx-b, anim.css:353). Без системни емоджи и плоски квадратчета.
    //   ПЪТ НАЗАД: върни реда с BL_CONF_THEME и клона „fx-emoji“ отдолу (fx_backup).
    const панел = document.querySelector('#roomOverlay:not([hidden]) .ro-panel');
    const пс = панел ? getComputedStyle(панел) : null;
    // 🪤 мерено на кадър (konf_konfeti): --rmx-b и бялото са пастел за фон — върху светлата стая не се виждат. Остават
    //   --rmx-a + златото и розовото на сцената (pl-zhivo.css .pl-zh-s #f3c96a, .pl-zh-h #f59cbb).
    const стая = пс ? [пс.getPropertyValue('--rmx-a').trim()].filter(Boolean) : [];
    const ЦВ = стая.length ? стая.concat(['#f3c96a', '#f59cbb']) : COLORS;
    const ФОРМИ = ['fx-h', 'fx-s', 'fx-o'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      p.className = 'fx-conf';
      const ang = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 120;
      p.style.left = cx + 'px'; p.style.top = cy + 'px';
      p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      p.style.setProperty('--dy', (Math.sin(ang) * dist - 40) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.classList.add(ФОРМИ[i % 3]);
      p.style.background = ЦВ[i % ЦВ.length];
      p.style.animationDelay = (Math.random() * 0.1) + 's';
      L.appendChild(p);
      setTimeout(() => p.remove(), 1300);
    }
    buzz(20);
  }

  // 10.4.3: вибрацията е отделна от звука — мама може да иска само нея
  // (тиха, но осезаема) или пълна тишина. По подразбиране е включена.
  const vibrateOn = () => { try { return localStorage.getItem('bl_vibrate') !== '0'; } catch (e) { return true; } };
  function buzz(ms) {
    // 15.09 (E2E „бременна“, B13): медал след презареждане викаше vibrate преди първото
    //   докосване — Chrome го блокира и пише грешка в конзолата. Без докосване — без вибрация.
    const пипала = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    try { if (vibrateOn() && navigator.vibrate && пипала) navigator.vibrate(ms || 12); } catch (e) {}
    pop();
  }

  // ── милички звуци (по избор на мама, изключени по подразбиране) ──
  const soundsOn = () => { try { return localStorage.getItem('bl_sounds') === '1'; } catch (e) { return false; } };
  let AC = null;
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
    return AC;
  }
  // 23.12 строгият звук: в скрит таб — тишина; начало ~10 ms от нула към vol (без щракване), не направо с пълна сила
  function blip(f0, f1, dur, vol, type) {
    if (document.hidden) return;
    const a = ac(); if (!a) return;
    try {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + dur + 0.03);
    } catch (e) {}
  }
  function pop(force) { if (force || soundsOn()) blip(420, 170, 0.09, 0.1); }        // мек „пльок“
  function chime() { if (!soundsOn()) return; blip(660, 660, 0.18, 0.06, 'triangle'); setTimeout(() => blip(880, 880, 0.22, 0.06, 'triangle'), 130); } // тих звън

  // празничен банер (кратко изникващ надпис)
  // 32 · 7.П17 (22.12): два cheer в рамките на 2,4 s рисуваха два банера на едно място (top 20%) — не се четяха.
  //   Сега идват един след друг: вторият чака първия. ПЪТ НАЗАД: махни „заетДо“ и опашката, cheer = показ.
  let заетДо = 0;
  // 32 · UX2г P2 (bl-ekrani, 23.12): същият текст, който вече се вижда или чака, НЕ се реди втори път. Вижда ли се и след него
  //   няма друго — банерът само се удължава от задържаната точка на fxCheer (12 %), без ново изникване и без втори звън.
  //   3 бързи отметки = един банер ~2,7 s (беше ~7 s над заглавието). При намалено движение банер няма — там нищо не се мени.
  //   ПЪТ НАЗАД: махни „чакащи“, „текущ“, удължи() и двата реда с тях в cheer/показ (scratchpad/v32_backup/impl/fx.js.ux.bak).
  const чакащи = [];
  let текущ = null;   // { b, t, край }
  const норм = text => (text === undefined || text === null || text === '') ? '💜 Браво!' : String(text);
  function удължи() {
    const з = текущ, b = з.b, ОСТ = 2400 - 288;   // 288 ms = 12 % от 2,4 s: оттам fxCheer е в пълен вид
    clearTimeout(з.край);
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; b.style.animationDelay = '-288ms';
    з.от = Date.now() - 288;
    з.край = setTimeout(() => { b.remove(); if (текущ === з) текущ = null; }, ОСТ);
    заетДо = Math.max(заетДо, Date.now() + ОСТ);
  }
  // ═══ 32 · ПР38 aria (bl-ekrani, 23.12): ЕКРАННИЯТ ЧЕТЕЦ ЧУВА ПОТВЪРЖДЕНИЯТА ═══
  //   Мерено (dev/proba/v32c/pr38_js_aria_steps.js, ПРЕДИ): банерът на cheer() не беше в жив регион (0 от 3 обявени), при
  //   „Спокоен екран“ cheer() не показваше нищо; редовете „↩ Отмени“ вмъкваха role=status ЗАЕДНО с текста — четците често
  //   го пропускат. Стаята е aria-modal (.ro-panel) → регион в <body> Chrome го реже, докато стаята е отворена.
  //   Сега: say(текст) пише в скрит регион (role=status, aria-live=polite), който стои в ГОРНИЯ отворен aria-modal (или в
  //   <body>), сложен там предварително; няколко думи в 150 ms стават ЕДНО обявяване; емоджитата не се четат.
  //   ПЪТ НАЗАД: махни този блок, реда „say(норм(text))“ в cheer, aria-hidden на fx-layer и „say“ в window.BL_FX
  //   (scratchpad v32_backup/impl/fx.js.pr38.bak). Другите файлове викат say само през „BL_FX.say &&“.
  function направиРегион() {
    const р = document.createElement('p');
    р.className = 'bl-say';
    р.setAttribute('role', 'status'); р.setAttribute('aria-live', 'polite'); р.setAttribute('aria-atomic', 'true');
    р.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap';
    return р;
  }
  function живРегион() {
    const м = [...document.querySelectorAll('[aria-modal="true"]')].filter(e => e.getClientRects().length && !e.closest('[hidden]'));
    const дом = м[м.length - 1] || document.body;
    let р = дом.querySelector(':scope > .bl-say');
    if (р) return { р, нов: false };
    р = направиРегион(); дом.appendChild(р);
    return { р, нов: true };
  }
  function предварително() {   // стаята (.ro-panel е в index.html) и <body> — регионите са там ПРЕДИ първата дума
    try { [document.body, document.querySelector('#roomOverlay .ro-panel')].forEach(д => { if (д && !д.querySelector(':scope > .bl-say')) д.appendChild(направиРегион()); }); } catch (e) {}
  }
  if (document.body) предварително(); else document.addEventListener('DOMContentLoaded', предварително);
  let сТекст = '', сТ = 0, сР = null, сЧ = 0;
  function say(text) {
    const т = String(text == null ? '' : text).replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/\s+/g, ' ').trim();
    if (!т || !document.body) return;
    const { р, нов } = живРегион();
    if (сТ && сР !== р) { clearTimeout(сТ); сТ = 0; сР.textContent = сТекст; }   // чакащото към друг прозорец — веднага
    if (сТ) { if (сТекст.indexOf(т) < 0) сТекст += ' ' + т; clearTimeout(сТ); }
    else { сТекст = т; сР = р; р.textContent = ''; }
    сТ = setTimeout(() => {
      сТ = 0; if (!сР) return; сР.textContent = сТекст;
      const р2 = сР, т2 = сТекст; clearTimeout(сЧ); сЧ = setTimeout(() => { if (р2.textContent === т2) р2.textContent = ''; }, 7000);   // без стара дума при обхождане
    }, нов ? 200 : 150);
  }
  function cheer(text) {
    if (тъженДен()) return;   // 🔗 не празнуваме шумно в тежък ден
    const сега = Date.now();
    if (!тихоФ()) {   // 32 · UX2г P2
      const т = норм(text);
      if (чакащи.includes(т)) return;
      // удължава се само докато банерът е на плато (12–80 % = до 1 920 ms); в затихването — нов ред, иначе 0,3 → 1 с подскок (преглед 23.12)
      if (текущ && текущ.t === т && текущ.b.isConnected && Date.now() - текущ.от < 1900) { if (!чакащи.length) удължи(); return; }
    }
    say(норм(text));   // 32 · ПР38 aria: и при „Спокоен екран“ (там банер няма)
    if (!тихоФ() && сега < заетДо) { const ч = заетДо - сега; заетДо += 2400; const т = норм(text); чакащи.push(т); setTimeout(() => { const и = чакащи.indexOf(т); if (и >= 0) чакащи.splice(и, 1); показ(text); }, ч); return; }
    if (!тихоФ()) заетДо = сега + 2400;
    показ(text);
  }
  function показ(text) {
    chime();
    if (тихоФ()) { return; }
    const L = ensureLayer();
    const b = document.createElement('div');
    b.className = 'fx-cheer';
    // 22.07 (армия): при извикване БЕЗ аргумент DOM записва низа „undefined“
    //   (само null става празен низ) — и мама виждаше банер с тази дума в
    //   най-хубавите моменти (края на 3-те минути, събраните карти на деня).
    b.textContent = (text === undefined || text === null || text === '') ? '💜 Браво!' : text;
    L.appendChild(b);
    const з = { b, t: норм(text), край: 0, от: Date.now() }; текущ = з;   // 32 · UX2г P2
    з.край = setTimeout(() => { b.remove(); if (текущ === з) текущ = null; }, 2400);
  }

  // числата отброяват до резултата — сложи data-cnt="42" (по избор data-dec="1")
  function countUp(scope) {
    (scope || document).querySelectorAll('[data-cnt]').forEach(s => {
      const n = parseFloat(s.dataset.cnt);
      if (isNaN(n)) return;
      if (тихоФ()) { s.textContent = s.dataset.cnt; return; }
      // 22.07 (армия): картите пускат countUp сами, а helper го пуска втори път
      //   върху цялата стая. Два rAF цикъла пишеха в един и същи span — числото
      //   мигаше и се връщаше назад. Един брояч на число.
      if (s.dataset.counting === '1') return;
      s.dataset.counting = '1';
      const dec = +(s.dataset.dec || 0), dur = 650, t0 = performance.now();
      (function frame(t) {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3); // ease-out
        s.textContent = (n * e).toFixed(dec);
        if (k < 1) requestAnimationFrame(frame);
        else { s.textContent = s.dataset.cnt; delete s.dataset.counting; }   // сяда точно на числото
      })(t0);
      // застраховка: скрит таб спира rAF — финалът винаги пристига
      setTimeout(() => { s.textContent = n.toFixed(dec); }, dur + 80);
    });
  }

  window.BL_FX = { confetti, buzz, cheer, pop, chime, countUp, say };   // 32 · ПР38 aria: + say
})();
