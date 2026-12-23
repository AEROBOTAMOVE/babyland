// 23.12 (план 32 · гл.4 Надгр.11, bl-info) — „📖 ДНЕШНОТО ЧЕТИВО“ на началото, всеки ден, по възрастта.
//   Сега (rooms5.js:616) четивото е само в неделя: 3 статии от зашита заявка, без да знае кое е прочетено.
//   Тук: ЕДНА статия на ден от библиотеката (поле a = възрастта от заглавието, lib/index.json), за възрастта на
//   бебето (при две деца — през ден за всяко, с името му). Никога прочетена (bl_art_read) и никога вчерашната.
//   Изборът за деня се пази в bl_chetivo {d, id, h:[последните показани], off} — нов ключ, само на телефона.
//   „✕ не днес“ я скрива до утре, с „Отмени“ 10 с. Мълчи на пауза, в тежък ден (чекин m<=1) и при „на ръба съм“.
//   Неделният дайджест на rooms5 НЕ се пипа: той се показва само ако на екрана няма .td-digest — нашата карта
//   (или скритото ѝ място, докато библиотеката се зарежда / докато мама мълчи) носи този клас.
//   ПЪТ НАЗАД: махни <script src="js/v32b-chetivo.js"> от index.html — неделното четиво се връща само.
(function () {
  'use strict';
  const КЛЮЧ = 'bl_chetivo';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } };
  const двуц = n => String(n).padStart(2, '0');
  const днес = () => { const д = new Date(); return д.getFullYear() + '-' + двуц(д.getMonth() + 1) + '-' + двуц(д.getDate()); };
  const БЕБЕШКИ = ['Моето бебе', 'Развитие и игри', 'Захранване', 'Здраве и SOS'];
  const НЕ = /^lib-n32-30s/;                      // картите „30 секунди“ са за паниката, не за четене
  const ЗАГУБА = /загуб|спонтанен аборт|мъртвор|прекъсване на бременн|тихо място/i;

  function тихо() {
    try { if (window.BL_EXPECT && BL_EXPECT.paused && BL_EXPECT.paused()) return true; } catch (e) {}
    const ck = load('bl_checkins', {})[new Date().toLocaleDateString('sv-SE')];
    if (ck && typeof ck.m === 'number' && ck.m <= 1) return true;
    const тон = load('bl_day_tone', {});
    if (тон && тон.d === днес() && /ръб/.test(String(тон.v || ''))) return true;
    return false;
  }

  // 23.12 (вълна 11, преглед): и второто дете — при две родени деца четивото е за едното в четен ден, за другото в нечетен,
  //   с името му в надписа; изборът за деня пази и кое дете е (k).
  function деца() {
    return [['1', load('bl_baby', {})], ['2', load('bl_baby2', {})]]
      .filter(([, б]) => б && б.birth && new Date(б.birth) <= new Date())
      .map(([к, б]) => ({ к, б, име: String(б.name || '').trim() }));
  }
  function месеци(б) {
    if (!б || !б.birth || !window.BL_AGE) return null;
    try { const a = BL_AGE(б.birth); const м = a ? (typeof a.devMonths === 'number' ? a.devMonths : a.months) : null; return typeof м === 'number' ? Math.max(0, Math.floor(м)) : null; } catch (e) { return null; }   // коригираната възраст при недоносено
  }
  const възраст = м => м < 1 ? 'новороденото' : м < 24 ? м + (м === 1 ? ' месец' : ' месеца') : Math.floor(м / 12) + ' години';
  const надпис = (м, име) => м == null ? 'Днешното четиво'
    : име ? 'Днешното четиво · за ' + име + ' (' + (м < 1 ? 'новородено' : възраст(м)) + ')'
    : 'Днешното четиво · за ' + възраст(м);
  const тихЗапис = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };   // автоматичният избор не вика прозореца за пълна памет

  // кандидатите по ред: първо статиите, чиято възраст покрива месеца (най-тесните първи), после по-широките по важност
  function кандидати(index, м) {
    const чет = load('bl_art_read', {});
    const годна = it => it && it.id && !НЕ.test(it.id) && !чет[it.id];
    if (м == null) {
      return index.filter(it => годна(it) && it.r === 'Бременност' && !ЗАГУБА.test(it.t || ''))
        .sort((a, b) => (b.p || 0) - (a.p || 0));
    }
    const точни = index.filter(it => годна(it) && БЕБЕШКИ.includes(it.r) && Array.isArray(it.a) && it.a[0] <= м && м < it.a[1])
      .sort((a, b) => (a.a[1] - a.a[0]) - (b.a[1] - b.a[0]) || (b.p || 0) - (a.p || 0));
    if (точни.length >= 3) return точни;
    // малко точни → добави от заявката по възраст (същите думи като неделното четиво), без статии с чужда възраст
    const q = м < 4 ? 'новородено сън плач' : м < 9 ? 'захранване сън зъби' : 'прохождане говор хранене';
    let още = [];
    try { още = (window.BL_LIB && BL_LIB.search) ? BL_LIB.search(q, 'Моето бебе', 30) : []; } catch (e) {}
    const вече = new Set(точни.map(x => x.id));
    const поИд = new Map(index.map(x => [x.id, x]));
    още = още.map(h => поИд.get(h.id)).filter(it => годна(it) && !вече.has(it.id) && !(Array.isArray(it.a) && !(it.a[0] <= м && м < it.a[1])));
    return точни.concat(още);
  }

  function изборЗаДнес(index, м, к) {
    const st = load(КЛЮЧ, {});
    const д = днес();
    if (st.d === д && st.id && (st.k || '1') === (к || '1') && index.some(x => x.id === st.id)) return { st, id: st.id };
    const сп = кандидати(index, м);
    if (!сп.length) return { st, id: null };
    const h = Array.isArray(st.h) ? st.h : [];
    const вчера = st.id || h[h.length - 1];
    let избран = сп.find(x => x.id !== вчера && !h.includes(x.id));
    if (!избран) {                                  // всички вече показвани: най-отдавна показаната, но не вчерашната
      const ред = сп.filter(x => x.id !== вчера).sort((a, b) => h.indexOf(a.id) - h.indexOf(b.id));
      избран = ред[0];
    }
    if (!избран) return { st, id: null };
    const нов = { d: д, id: избран.id, k: к || '1', h: h.filter(x => x !== избран.id).concat(избран.id).slice(-40) };
    тихЗапис(КЛЮЧ, нов);
    return { st: нов, id: избран.id };
  }

  // „Скрито до утре · Отмени“ — 10 с, и оцелява при прерисуване на началото (offT е мигът на скриването)
  function скрито(място, остава, върни) {
    място.innerHTML = ''; място.hidden = false;
    const р = document.createElement('span'); р.className = 'v32b-chet-off'; р.textContent = 'Скрито до утре. ';
    const о = document.createElement('button'); о.type = 'button'; о.className = 'v32b-chet-x'; о.textContent = 'Отмени';
    const таймер = setTimeout(() => { място.hidden = true; място.innerHTML = ''; }, Math.max(0, остава));
    о.addEventListener('click', () => { clearTimeout(таймер); const s2 = load(КЛЮЧ, {}); delete s2.off; delete s2.offT; save(КЛЮЧ, s2); върни(); });
    място.append(р, о);
  }

  function рисувай(място, it, м, име) {
    място.innerHTML = '';
    място.hidden = false;
    const з = document.createElement('strong'); з.textContent = '📖 ' + надпис(м, име) + ': ';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'td-chip';
    const бЕ = document.createElement('span'); бЕ.className = 'td-dg-e'; бЕ.textContent = it.e || '📖';
    const бТ = document.createElement('span'); бТ.className = 'td-dg-t'; бТ.textContent = it.t;
    b.append(бЕ, бТ);
    b.addEventListener('click', () => { if (window.BL_ARTICLES) BL_ARTICLES.open(it.id); });
    const x = document.createElement('button'); x.type = 'button'; x.className = 'v32b-chet-x'; x.textContent = '✕ не днес';
    x.setAttribute('aria-label', 'Скрий днешното четиво до утре');
    x.addEventListener('click', () => {
      const st = load(КЛЮЧ, {}); st.off = днес(); st.offT = Date.now(); save(КЛЮЧ, st);
      скрито(място, 10000, () => рисувай(място, it, м, име));
    });
    място.append(з, b, x);
  }

  function сложи(container) {
    const inner = container && container.querySelector && container.querySelector('.td-inner');
    if (!inner || inner.classList.contains('td-welcome')) return null;
    inner.querySelectorAll('.v32b-chet').forEach(n => n.remove());
    const място = document.createElement('div');
    място.className = 'td-digest v32b-chet';   // .td-digest пази и от неделния дайджест (rooms5.js:620)
    място.hidden = true;
    inner.appendChild(място);
    if (тихо()) return място;
    if (!window.BL_LIB || !BL_LIB.init) return място;
    const дц = деца();
    if (!дц.length) return място;
    const ден = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
    const дете = дц[ден % дц.length];
    const м = месеци(дете.б);
    const име = дц.length > 1 ? (дете.име || (дете.к === '1' ? 'първото дете' : 'второто дете')) : '';
    const покажи = () => Promise.resolve(BL_LIB.init()).then(index => {
      if (!място.isConnected || !Array.isArray(index) || !index.length) return;
      const { id } = изборЗаДнес(index, м, дете.к);
      const it = id && index.find(x => x.id === id);
      if (it) рисувай(място, it, м, име);
    }).catch(() => {});
    const st = load(КЛЮЧ, {});
    if (st.off === днес()) {
      const остава = 10000 - (Date.now() - (st.offT || 0));
      if (остава > 0) скрито(място, остава, покажи);
      return място;
    }
    покажи();
    return място;
  }

  const стил = document.createElement('style');
  стил.textContent = '.v32b-chet .v32b-chet-x{border:0;background:none;font:inherit;font-size:12.5px;color:#7a7490;padding:8px 6px;min-height:44px;cursor:pointer}' +
    '.v32b-chet .v32b-chet-off{font-size:13px;color:#5d596f}' +
    'html[data-theme="dark"] .v32b-chet .v32b-chet-x,html[data-theme="dark"] .v32b-chet .v32b-chet-off{color:#c9cbe3}';
  (document.head || document.documentElement).appendChild(стил);

  const пред = window.BL_TODAY_BIND;
  window.BL_TODAY_BIND = function (container, baby, a) {
    let моя = null;
    try { моя = сложи(container); } catch (e) {}
    if (пред) пред(container, baby, a);
    // останалите модули добавят своите чипове след нас — местим четивото най-долу, където стоеше неделното
    try { if (моя && моя.isConnected && моя.parentNode) моя.parentNode.appendChild(моя); } catch (e) {}
  };
  window.BL_CHETIVO = { кандидати, изборЗаДнес };
})();
