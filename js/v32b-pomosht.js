// 23.12 (план 32 · гл.6 Надгр.8, bl-info) — „🤝 СПИСЪКЪТ НА ПОМОЩТА“ в Бременност, трети триместър.
//   Сега: „Има ли кой да ти помага?“ (rooms9.js:633) пита веднъж и после показва „За партньора“ с едно изречение.
//   Тук: щом мама е казала „да“ (bl_partner = 'да') и е в 28.–42. седмица — карта с конкретни молби за първите
//   2 седмици след раждането: храна, пране, по-голямото дете (само ако вече има родено дете), пазар, една нощ,
//   разходка с бебето. До всяка — поле за име и „📤 Прати“ (share → копиране → текстът за маркиране).
//   Нов ключ bl_pomosht {imena:{ключ:име}, prateno:{ключ:{d:'ГГГГ-ММ-ДД', how:'share'|'copy'}}} — само на телефона.
//   Мълчи на пауза и в тежък ден. При „Сама съм“ (bl_partner = 'не') картата я няма — изборът ѝ се уважава (rooms9.js).
//   rooms9.js НЕ е пипан. Мястото в index.html: след rooms9.js и preg.js, ПРЕДИ polish.js (тогава подредбата я поема);
//   иначе картата сама влиза в кътчето „🧳 За раждането“ (preg.js) след подредбата.
//   ПЪТ НАЗАД: махни <script src="js/v32b-pomosht.js"> от index.html.
(function () {
  'use strict';
  const СТАЯ = 'Бременност';
  const КЛЮЧ = 'bl_pomosht';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } };
  const двуц = n => String(n).padStart(2, '0');
  const днес = () => { const д = new Date(); return д.getFullYear() + '-' + двуц(д.getMonth() + 1) + '-' + двуц(д.getDate()); };
  const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt !== undefined) n.textContent = txt; return n; };
  const fx = () => window.BL_FX || { buzz() {} };

  const МОЛБИ = [
    { к: 'hrana', е: '🍲', т: 'Храна', м: 'Ще ми донесеш ли топла храна за един ден в първите две седмици след раждането?' },
    { к: 'prane', е: '🧺', т: 'Пране', м: 'Ще поемеш ли едно пране в първите две седмици след раждането — да го пуснеш, простреш и сгънеш?' },
    { к: 'dete', е: '🧒', т: 'По-голямото дете', м: 'Ще вземеш ли по-голямото дете за няколко часа в първите две седмици след раждането?', само: 'дете' },
    { к: 'pazar', е: '🛒', т: 'Пазар', м: 'Ще напазаруваш ли веднъж по моя списък в първите две седмици след раждането?' },
    { к: 'nosht', е: '🌙', т: 'Една нощ', м: 'Ще поемеш ли една нощ в първите две седмици — бебето между храненията, за да поспя?' },
    { к: 'razhodka', е: '🚶', т: 'Разходка с бебето', м: 'Ще изведеш ли бебето на една разходка в първите две седмици, докато аз почивам?' }
  ];

  function седмица() {
    try {
      const lmp = window.BL_EXPECT ? BL_EXPECT.lmp() : load('bl_lmp', '');
      if (!lmp) return null;
      const w = window.BL_PREG && BL_PREG.седмица ? BL_PREG.седмица(lmp) : Math.floor((Date.now() - new Date(lmp)) / 604800000);
      return (w >= 1 && w <= 45) ? w : null;
    } catch (e) { return null; }
  }
  const наПауза = () => { try { return !!(window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()); } catch (e) { return false; } };
  // 23.12 (вълна 11, преглед): мълчи и в тежък ден — чекин m<=1 или „на ръба съм“ днес (същото като v32b-chetivo.js)
  function тихо() {
    const ck = load('bl_checkins', {})[new Date().toLocaleDateString('sv-SE')];
    if (ck && typeof ck.m === 'number' && ck.m <= 1) return true;
    const тон = load('bl_day_tone', {});
    return !!(тон && тон.d === днес() && /ръб/.test(String(тон.v || '')));
  }
  // знакът казва точно какво е станало: „споделено“ (отворено е приложение за пращане) или „копирано“ — не „пратено“
  const знакЗа = п => { if (!п) return ''; const о = typeof п === 'string' ? { d: п, how: 'share' } : п; const д = String(о.d || '');
    const дт = д.length === 10 ? д.slice(8, 10) + '.' + д.slice(5, 7) + '.' : ''; return (о.how === 'copy' ? '✔ копирано ' : '✔ споделено ') + дт; };
  const имаДете = () => { const б = load('bl_baby', {}); return !!(б && б.birth && new Date(б.birth) <= new Date()); };

  async function прати(текст) {
    if (navigator.share) {
      try { await navigator.share({ text: текст }); return 'ok'; }
      catch (e) { if (e && e.name === 'AbortError') return 'отказ'; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(текст); return 'копирано'; } catch (e) {}
    }
    return 'ръчно';
  }

  function карта() {
    const c = el('section', 'jr-card v32b-pom');
    const з = el('h4', 'jr-title', 'Списъкът на помощта 🤝 ');
    з.appendChild(el('span', 'jr-sub', 'за първите 2 седмици след раждането · кой какво поема'));
    c.appendChild(з);
    c.appendChild(el('p', 'pn-txt', 'Близките често питат „с какво да помогна?“. Тук отговорът е готов: сложи име до молба и я прати.'));
    const st = load(КЛЮЧ, {}); st.imena = st.imena || {}; st.prateno = st.prateno || {};
    const резерв = el('p', 'pn-txt v32b-pom-rez'); резерв.hidden = true;
    МОЛБИ.filter(м => !м.само || имаДете()).forEach(м => {
      const ред = el('div', 'v32b-pom-red');
      ред.appendChild(el('span', 'v32b-pom-t', м.е + ' ' + м.т));
      const име = el('input', 'jr-word v32b-pom-ime'); име.type = 'text'; име.maxLength = 30; име.placeholder = 'кой? (име)';
      име.value = st.imena[м.к] || '';
      име.setAttribute('aria-label', 'Кой поема: ' + м.т);
      let ч = null;
      име.addEventListener('input', () => {
        clearTimeout(ч);
        ч = setTimeout(() => { const s = load(КЛЮЧ, {}); s.imena = s.imena || {}; const v = име.value.trim(); if (v) s.imena[м.к] = v; else delete s.imena[м.к]; save(КЛЮЧ, s); }, 400);
      });
      const б = el('button', 'jr-chip v32b-pom-b', '📤 Прати'); б.type = 'button';
      б.setAttribute('aria-label', 'Прати молбата: ' + м.т);
      const знак = el('small', 'v32b-pom-ok', знакЗа(st.prateno[м.к]));
      знак.setAttribute('role', 'status'); знак.setAttribute('aria-live', 'polite');
      б.addEventListener('click', async () => {
        const и = име.value.trim();
        const текст = (и ? и + ', ' + м.м.charAt(0).toLowerCase() + м.м.slice(1) : м.м) + '\nБлагодаря ти! 💜\n\n(от Бейби Ленд — списъкът на помощта)';
        fx().buzz(8);
        const р = await прати(текст);
        if (р === 'ok' || р === 'копирано') {
          const s = load(КЛЮЧ, {}); s.imena = s.imena || {}; s.prateno = s.prateno || {};
          if (и) s.imena[м.к] = и; s.prateno[м.к] = { d: днес(), how: р === 'ok' ? 'share' : 'copy' };
          знак.textContent = р === 'ok' ? '✔ споделено' : '✔ копирано — постави го в чата';
          if (save(КЛЮЧ, s)) резерв.hidden = true;
        } else if (р === 'ръчно') {
          резерв.textContent = текст; резерв.style.whiteSpace = 'pre-wrap'; резерв.style.userSelect = 'text'; резерв.hidden = false;
          знак.textContent = 'ето текста — маркирай и копирай';
        }
      });
      ред.append(име, б, знак);
      c.appendChild(ред);
    });
    c.appendChild(резерв);
    c.appendChild(el('p', 'v32b-pom-mal', 'Имената стоят само на този телефон.'));
    return c;
  }

  function сложи(root) {
    if (!root || root.querySelector('.v32b-pom')) return;
    if (load('bl_partner', '') !== 'да' || наПауза() || тихо()) return;
    const w = седмица(); if (!w || w < 28 || w > 42) return;
    const к = карта();
    // стаята вече е подредена по кътчета (polish.js organize) — слагаме картата в нейното („🧳 За раждането“, preg.js)
    if (вКътчето(root, к)) return;
    const заПартньора = [...root.querySelectorAll('.jr-card')].find(x => /За партньора/.test((x.querySelector('.jr-title') || {}).textContent || ''));
    if (заПартньора && заПартньора.parentNode) заПартньора.after(к); else root.appendChild(к);
  }
  function вКътчето(root, к) {
    const own = window.BL_ROOM_SECTIONS && window.BL_ROOM_SECTIONS[СТАЯ];
    if (!own || !own.match || !root.querySelector(':scope > .sec-head')) return false;
    const h = root.querySelector(':scope > #sec-' + own.match((к.querySelector('.jr-title') || {}).textContent || ''));
    if (!h) return false;
    let e = h.nextElementSibling, last = h;
    while (e && !e.classList.contains('sec-head')) { if (e.classList.contains('jr-card')) last = e; e = e.nextElementSibling; }
    last.after(к);
    const n = h.querySelector('.sec-n'); if (n) n.textContent = String((parseInt(n.textContent, 10) || 0) + 1);
    return true;
  }

  const стил = document.createElement('style');
  стил.textContent = '.v32b-pom-red{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:8px 0;border-top:1px dashed rgba(122,47,85,.18)}' +
    '.v32b-pom-t{flex:1 1 100%;font-weight:700}.v32b-pom-ime{flex:1 1 140px;min-height:44px}.v32b-pom-b{min-height:44px}' +
    '.v32b-pom-ok{flex:1 1 100%;color:#2f5a42;font-size:12.5px}.v32b-pom-ok:empty{display:none}.v32b-pom-mal{font-size:12px;color:#7a7490;margin:8px 0 0}' +
    'html[data-theme="dark"] .v32b-pom-ok{color:#bfe5cc}html[data-theme="dark"] .v32b-pom-mal{color:#c9cbe3}html[data-theme="dark"] .v32b-pom-red{border-color:rgba(255,255,255,.14)}';
  (document.head || document.documentElement).appendChild(стил);

  function закачи() {
    window.ROOM_FEATURES = window.ROOM_FEATURES || {};
    const база = window.ROOM_FEATURES[СТАЯ];
    window.ROOM_FEATURES[СТАЯ] = root => { if (база) база(root); try { сложи(root); } catch (e) {} };
  }
  // веднага, ако стаята вече е регистрирана (файлът е след rooms9.js и ПРЕДИ polish.js → картата влиза в подредбата
  // като всички); иначе — при DOMContentLoaded (тогава вКътчето() я слага в кътчето след подредбата)
  if (window.ROOM_FEATURES && window.ROOM_FEATURES[СТАЯ]) закачи();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', закачи); else закачи();
  window.BL_POMOSHT = { МОЛБИ };
})();
