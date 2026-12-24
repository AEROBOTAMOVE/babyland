// ═══════════════════════════════════════════════════════════
// EXTRAS — вълната от идеи (10-МЕГА-ИДЕИ): картички за споделяне,
// звуци за сън, SOS дъх, писма-капсули, постижения, благодарности,
// банка за разпускане, приказки, ПИН, глас, ръст/главичка криви,
// рожден-ден режим, именни дни, инсталиране.
// ═══════════════════════════════════════════════════════════

(function () {
  'use strict';

  const D = window.BL_DATA;
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => localDate(new Date());
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const card = t => { const c = el('section', 'jr-card'); c.appendChild(el('h4', 'jr-title', t)); return c; };
  const сложи = (r, к) => { if (к) r.appendChild(к); };  // 04.08: карта, пазена от паузата след загуба, връща null
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const fx = () => window.BL_FX || { confetti: () => {}, cheer: () => {}, buzz: () => {} };
  // 25.11 (одит G-16 · двойниците → по една карта): ЕДНО знаме за трите двойки —
  //    сън×настроение (rooms14), дъх 4-7-8 (тук, „Здраве и SOS“), витрината в „Първите пъти“ (rooms4).
  //    Чете се при отваряне на стаята, не при зареждане — редът на скриптовете не пречи. Ключове не се пипат.
  //    ПЪТ НАЗАД: window.BL_DVOYNICI_EDNO = false — и четирите карти се рисуват точно както преди.
  if (window.BL_DVOYNICI_EDNO === undefined) window.BL_DVOYNICI_EDNO = true;
  const getBaby = () => load('bl_baby', { name: '', sex: '', birth: '' });

  // ═══════════ 📤 КАРТИЧКИ ЗА СПОДЕЛЯНЕ (canvas) ═══════════

  function drawBalloon(x, y, s, ctx) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#f5b1d1'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fbd3e6'; ctx.beginPath(); ctx.ellipse(0, 0, 19, 34, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#70a8db'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 33, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ee8fbe'; ctx.beginPath(); ctx.moveTo(-11, 33); ctx.lineTo(11, 33); ctx.lineTo(7, 43); ctx.lineTo(-7, 43); ctx.fill();
    ctx.strokeStyle = '#b78957'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-7, 43); ctx.lineTo(-5, 55); ctx.moveTo(7, 43); ctx.lineTo(5, 55); ctx.stroke();
    ctx.fillStyle = '#c99a63';
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(-9, 54, 18, 15, 4); ctx.fill(); } else ctx.fillRect(-9, 54, 18, 15);
    ctx.restore();
  }

  function makeCardCanvas(o) {
    const W = 1080, H = 1080;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#fdeef6'); g.addColorStop(0.55, '#f3f2fc'); g.addColorStop(1, '#eaf7f2');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // меки петна
    [['#f9cde2', 180, 170], ['#cfe4f7', 900, 260], ['#d2efe4', 220, 900], ['#e3d9f5', 880, 880]].forEach(([c, cx, cy]) => {
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, 260);
      rg.addColorStop(0, c + 'cc'); rg.addColorStop(1, c + '00');
      x.fillStyle = rg; x.fillRect(cx - 260, cy - 260, 520, 520);
    });
    // облак
    x.fillStyle = '#ffffff';
    x.beginPath(); x.ellipse(W / 2, 520, 430, 300, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(W / 2 - 260, 430, 160, 130, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(W / 2 + 250, 420, 180, 140, 0, 0, 7); x.fill();
    // емоджи
    x.textAlign = 'center';
    x.font = '230px "Segoe UI Emoji", sans-serif';
    x.fillText(o.emoji || '🎈', W / 2, 480);
    // заглавие
    // 🔴 11.08 (обиколка, ИЗМЕРЕНО): полето за собствен надпис пуска 60 знака.
    //    60 знака = 4 реда по 88 px от y=620 → последният ред пада на y=884,
    //    тоест ВЪРХУ подзаглавието (760), датата (880) и логото. А една дълга
    //    дума без интервали мереше 2631 px в картичка, широка 1080 — изтичаше
    //    извън двата ръба. Мама праща това във Вайбър и то излиза с текст
    //    върху текст. Сега шрифтът се свива, докато се побере, а прекалено
    //    дълга дума се реже насила.
    x.fillStyle = '#e5559a';
    wrapFit(x, o.title || '', W / 2, 620, 820, 2, 76, 42, '700 {s}px Comfortaa, sans-serif', 88);
    // подзаглавие
    x.fillStyle = '#5a5470';
    wrapFit(x, o.sub || '', W / 2, 760, 860, 2, 44, 30, '600 {s}px Nunito, sans-serif', 58);
    // дата
    x.fillStyle = '#8b84a3';
    x.font = '700 34px Nunito, sans-serif';
    x.fillText(o.date || new Date().toLocaleDateString('bg-BG'), W / 2, 880);
    // бранд
    drawBalloon(W / 2 - 130, 975, 0.85, x);
    x.textAlign = 'left';
    x.fillStyle = '#e5559a'; x.font = '700 46px Comfortaa, sans-serif';
    x.fillText('Baby', W / 2 - 84, 1000);
    x.fillStyle = '#4f8fc4'; x.fillText('Land', W / 2 + 34, 1000);
    return cv;
  }
  // Реже текста на редове за ШРИФТА, който вече е сложен в x.font.
  // Дума, по-дълга от целия ред, се реже насила — иначе изтича извън картичката.
  function lineBreak(x, text, maxW) {
    const думи = String(text == null ? '' : text).split(/\s+/).filter(Boolean);
    const редове = []; let ред = '';
    думи.forEach(дума => {
      let w = дума;
      while (x.measureText(w).width > maxW) {
        if (ред) { редове.push(ред); ред = ''; }
        let i = 1;
        while (i < w.length && x.measureText(w.slice(0, i + 1)).width <= maxW) i++;
        редове.push(w.slice(0, i)); w = w.slice(i);
        if (!w) return;
      }
      const t = ред ? ред + ' ' + w : w;
      if (x.measureText(t).width > maxW && ред) { редове.push(ред); ред = w; }
      else ред = t;
    });
    if (ред) редове.push(ред);
    return редове;
  }
  // Центриран блок, който СЕ СВИВА, докато влезе в отпуснатите редове, и се
  // подрежда около `cy` — един ред стои точно на cy, два се разтварят нагоре
  // и надолу. Така фиксираните котви на картичката не се разместват.
  function wrapFit(x, text, cx, cy, maxW, maxLines, size, minSize, tpl, lh) {
    let s = size, редове;
    for (;;) {
      x.font = tpl.replace('{s}', s);
      редове = lineBreak(x, text, maxW);
      if (редове.length <= maxLines || s <= minSize) break;
      s -= 3;
    }
    редове = редове.slice(0, maxLines);
    const стъпка = Math.round(lh * s / size);
    const y0 = cy - (редове.length - 1) * стъпка / 2;
    редове.forEach((л, i) => x.fillText(л, cx, y0 + i * стъпка));
  }
  // 11.08: връща какво СТАНА — иначе бутонът няма как да каже на мама дали
  // картичката е тръгнала, свалила се е, или тя самата е отказала.
  async function shareCard(o) {
    const cv = makeCardCanvas(o);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const file = new File([blob], 'baby-land-kartichka.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Бейби Ленд' }); return 'споделена'; }
      catch (e) { if (e.name === 'AbortError') return 'отказана'; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'baby-land-картичка.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 800);
    return 'свалена';
  }
  // 🟠 11.08 (обиколка): рисуването на 1080×1080 + toBlob трае няколко
  //    десети от секундата. През това време бутонът стоеше все същият —
  //    мама натискаше пак и получаваше втора картичка. Сега бутонът казва
  //    какво прави и накрая какво е станало.
  async function shareFrom(btn, дай) {
    if (btn.disabled) return;
    const стар = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Правя картичката…';
    let какво = '';
    try { какво = await shareCard(typeof дай === 'function' ? дай() : дай); } catch (e) { какво = 'грешка'; }
    btn.disabled = false; btn.innerHTML = стар;
    if (какво === 'свалена') fx().cheer('Картичката е свалена при снимките ти 💜');
    else if (какво === 'грешка') fx().cheer('Нещо не се получи с картичката. Опитай пак 💜');
  }
  window.BL_SHARE = { shareCard, makeCardCanvas };

  // Карта „Сподели споменче“ (Развитие + Дневник)
  function shareMemCard() {
    const c = card('Сподели споменче 📤 <span class="jr-sub">красива картичка за секунди — за Viber, Facebook…</span>');
    const baby = getBaby();
    const nm = baby.name || 'Бебето';
    const firsts = load('bl_firsts', {});
    const opts = [];
    const a = window.BL_AGE ? BL_AGE(baby.birth) : null;
    if (a && a.ym > 0) opts.push({ emoji: '🎂', title: nm + ' на ' + a.ym + (a.ym === 1 ? ' месец!' : ' месеца!'), sub: 'Расте с любов и Бейби Ленд' });
    // 🔴 25.08 (обход „Игри и Лаборатория", ИЗМЕРЕНО): датата се вземаше без
    //    нито една проверка. Празна или крива стойност в bl_firsts → картичката
    //    излизаше с надпис „Invalid Date" — и мама я праща във Вайбър така.
    //    Останалите четци на СЪЩИТЕ данни отдавна пазят: river.js:76 (`if (d)`)
    //    и yearbook.js:38 (`.filter(([, d]) => d)`). Тук пазачът липсваше.
    //    Няма дата → просто няма ред с дата (makeCardCanvas слага днешната).
    //    ПЪТ НАЗАД: върни `date: new Date(firsts[f]).toLocaleDateString('bg-BG')`.
    const дата = с => {
      const t = new Date(с);
      return (с && !isNaN(t.getTime())) ? t.toLocaleDateString('bg-BG') : '';
    };
    Object.keys(firsts).forEach(f => {
      const emoji = f.split(' ')[0];
      const д = дата(firsts[f]);
      const о = { emoji, title: f.replace(/^\S+\s/, ''), sub: nm + ' го направи! Гордост!' };
      if (д) о.date = д;
      opts.push(о);
    });
    opts.push({ emoji: '💜', title: 'Обичаме те, ' + nm + '!', sub: 'От мама, с цялото ѝ сърце' });
    const grid = el('div', 'shm-grid');
    opts.slice(0, 6).forEach(o => {
      const b = el('button', 'shm-btn', `<span>${o.emoji}</span>${esc(o.title)}`); b.type = 'button';
      // 🟠 11.08 (известният клас дефекти, т.6): името и възрастта се четяха
      //    ВЕДНЪЖ, при строежа на картата. Кръсти ли мама бебето (или мине ли
      //    полунощ на месечнината), надписът на бутона е стар, но и картинката
      //    излизаше стара. Надписът не можем да сменим без пречертаване —
      //    затова поне САМАТА картичка се сглобява ПРЯСНО при натискане.
      b.addEventListener('click', () => {
        fx().buzz(12);
        // 32 · 2.Н18: снимка на бебето → картичка през BL_FIZ (месечната за месеца, снимката на първия път, иначе последната любима/снимка);
        //    няма снимка → старата картичка. ПЪТ НАЗАД: махни този блок до „return;“.
        {
          const св = getBaby(), име = св.name || 'Бебето', въз = window.BL_AGE ? BL_AGE(св.birth) : null;
          const пп = (load('bl_firsts_img', {}) || {}), мес = (load('bl_photos', {}) || {});
          const ключПП = Object.keys(firsts).find(f => f.replace(/^\S+\s/, '') === o.title);
          const img = o.emoji === '🎂' && въз && мес[въз.ym] ? мес[въз.ym] : ключПП && пп[ключПП] ? пп[ключПП] : последнаСнимка();
          const заг = o.emoji === '🎂' && въз && въз.ym > 0 ? име + ' на ' + въз.ym + (въз.ym === 1 ? ' месец!' : ' месеца!') : o.emoji === '💜' ? 'Обичаме те, ' + име + '!' : o.title;
          const под = o.emoji === '🎂' ? 'Расте с любов' : o.emoji === '💜' ? 'От мама, с цялото ѝ сърце' : (име + (o.date ? ' · ' + o.date : ''));
          if (img && window.BL_FIZ) { картичкаСъсСнимка(b, img, заг, под, заг.replace(/!$/, ''), Object.assign({}, o, { title: заг })); return; }
        }
        shareFrom(b, () => {
          const св = getBaby(), име = св.name || 'Бебето';
          const въз = window.BL_AGE ? BL_AGE(св.birth) : null;
          if (o.emoji === '🎂' && въз && въз.ym > 0) {
            return { emoji: '🎂', title: име + ' на ' + въз.ym + (въз.ym === 1 ? ' месец!' : ' месеца!'), sub: 'Расте с любов и Бейби Ленд' };
          }
          if (o.emoji === '💜') return { emoji: '💜', title: 'Обичаме те, ' + име + '!', sub: 'От мама, с цялото ѝ сърце' };
          return o;
        });
      });
      grid.appendChild(b);
    });
    c.appendChild(grid);
    // собствена картичка
    const ti = el('input', 'jr-word'); ti.placeholder = 'Или напиши своя надпис…'; ti.maxLength = 60;
    ti.style.minHeight = '44px';                       // мишена за пръст (измерено: 41 px)
    const bb = el('button', 'jr-btn', 'Направи моя картичка 🎨'); bb.type = 'button';
    // на телефон клавиатурата има „Готово“ — то трябва да прави същото
    ti.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); bb.click(); } });
    // 🟠 11.08 (обиколка): при празно поле бутонът не правеше НИЩО — без звук,
    //    без съобщение, без курсор в полето. Мама натиска, нищо не се случва и
    //    решава, че картичките са счупени. Мълчалив бутон няма.
    bb.addEventListener('click', () => {
      const t = ti.value.trim();
      if (!t) { ti.focus(); fx().buzz(8); fx().cheer('Напиши надписа в полето — или избери готов отгоре 💜'); return; }
      shareFrom(bb, { emoji: '🎈', title: t, sub: 'Бейби Ленд моменти' });
    });
    c.appendChild(ti); c.appendChild(bb);
    return c;
  }

  // ═══════════ 🌙 ЗВУЦИ ЗА СЪН (Web Audio, офлайн) ═══════════

  const SND = { ctx: null, nodes: [], hb: null, offAt: 0, offTimer: null, type: null, master: null, цел: 0, au: null, auT: null, от: 0, пад: 0, страж: null };
  // 23.12 · звуците строго (правилото на собственика, проба на поведението): тръгва ТИХО и се засилва за 3 s; с „Спри след“
  //   затихва плавно последната минута (по часовника на звука — върви и при заключен екран) и свири до таймера;
  //   и с таймер, и на ∞ свири при заключен екран и в друга стая (звукът за сън е пуснат за цялата нощ); извън стаята се вижда
  //   лентата „🌙 Свири: … ⏹ Спри“. Спира само при „спри“, таймера (плавно) или нов звук. ПЪТ НАЗАД: scratchpad p32/extras_predi_v22.js
  const ВХОД_S = 3, ПАД_МАКС = 60000;
  const ИМЕ_ЗВ = { white: 'Бял шум', rain: 'Дъжд', heart: 'Сърце', glas: 'Моят глас' };
  // 23.12 (искане bl-ekrani, решение ББ ЛЕНД): външен звук за сън (песничка в кръг, песента от ритуала, „в кръг“ от Гласовете вкъщи)
  //   ползва СЪЩАТА лента: BL_SOUNDS.vanshen({ име, offAt, котва, спри }) при пускане/смяна на таймера, vanshen(null) при спиране.
  //   Нашият звук за сън има предимство; външният се вижда, когато котвата му не е на екрана.
  let ВЪН = null;
  function vanshen(о) {
    ВЪН = о && typeof о.спри === 'function' ? { име: String(о.име || 'песен'), offAt: +о.offAt || 0, котва: о.котва || null, спри: о.спри } : null;
    if (ВЪН) пазиЛента();
    else if (!SND.type && SND.страж) { SND.страж.disconnect(); SND.страж = null; }
    лента();
  }
  function лента() {
    let л = document.getElementById('v32dSndPill');
    const мой = !!SND.type && !document.querySelector('#roomOverlay:not([hidden]) .snd-btn');
    const к = ВЪН && ВЪН.котва;
    const негов = !SND.type && !!ВЪН && (!к || !к.isConnected || !!к.closest('[hidden]'));
    if (!мой && !негов) { if (л) л.hidden = true; return; }
    if (!л) {
      л = el('div', 'v32d-snd-pill'); л.id = 'v32dSndPill'; л.setAttribute('role', 'status');
      л.innerHTML = '<span class="v32d-snd-pill-t"><b class="v32d-snd-pill-n"></b><small class="v32d-snd-pill-d"></small></span><button type="button" class="jr-chip v32d-snd-pill-s" aria-label="Спри звука за сън">⏹ Спри</button>';
      л.querySelector('button').addEventListener('click', () => {
        if (SND.type) { sndStop(); return; }
        const в = ВЪН; ВЪН = null; if (в) try { в.спри(); } catch (e) {}
        vanshen(null);
      });
      document.body.appendChild(л);
    }
    const име = мой ? (ИМЕ_ЗВ[SND.type] || SND.type) : ВЪН.име, до = мой ? SND.offAt : ВЪН.offAt;
    // 23.12 (ББ ЛЕНД, снимка 390 px): един ред режеше „затих…“ → два реда: името горе, колко остава отдолу
    л.querySelector('.v32d-snd-pill-n').textContent = '🌙 Свири: ' + име;
    const д = л.querySelector('.v32d-snd-pill-d');
    д.textContent = до ? 'затихва след ' + Math.max(1, Math.round((до - Date.now()) / 60000)) + ' мин' : 'докато го спреш';
    л.hidden = false;
  }
  function пазиЛента() {
    if (SND.страж) return;
    let чака = 0;
    const пров = () => { чака = 0; лента(); };
    SND.страж = new MutationObserver(() => { if (!чака) чака = setTimeout(пров, 400); });
    SND.страж.observe(document.body, { childList: true, subtree: true });
    const ов = document.getElementById('roomOverlay'); if (ов) SND.страж.observe(ов, { attributes: true, attributeFilter: ['hidden'] });
  }
  // кратките гласове (записи от 2 с до 2 мин): спират при скрит таб и щом бутонът им изчезне/стаята се скрие.
  //   Спирането пуска „ended“, за да върнат бутоните си в „▶“ сами. Песните в кръг с таймер (games2, Гласовете вкъщи) НЕ се пипат.
  const КРАТКИ = new Map();   // аудио → котва (бутонът му)
  let кратСтраж = null;
  function сприКратко(a) { КРАТКИ.delete(a); if (!a.paused) { try { a.pause(); } catch (e) {} try { a.dispatchEvent(new Event('ended')); } catch (e) {} } }
  function kratak(a, котва) {
    if (!a) return a;
    КРАТКИ.set(a, котва || null);
    a.addEventListener('ended', () => КРАТКИ.delete(a), { once: true });
    if (!кратСтраж) {
      let чака = 0;
      кратСтраж = new MutationObserver(() => { if (чака) return; чака = setTimeout(() => { чака = 0;
        const ов = document.getElementById('roomOverlay');
        КРАТКИ.forEach((к, a) => { if (a.paused || (к && (!к.isConnected || (ов && ов.hidden && ов.contains(к))))) сприКратко(a); });
        if (!КРАТКИ.size && кратСтраж) { кратСтраж.disconnect(); кратСтраж = null; } }, 300); });
      кратСтраж.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    }
    return a;
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    КРАТКИ.forEach((к, a) => сприКратко(a));
    document.querySelectorAll('audio').forEach(a => { if (!a.paused && !a.loop) try { a.pause(); } catch (e) {} });   // записите с плейър (expr.js „Гласът ти“)
  });
  // един звук наведнъж: друг звук (песничка, запис, книжка) спира звука за сън — не свирят два едновременно
  const оригПлей = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    try { if (SND.type && this !== SND.au && !(this instanceof HTMLVideoElement)) sndStop(); } catch (e) {}
    return оригПлей.apply(this, arguments);
  };
  // един звук наведнъж и в обратната посока (искане bl-ekrani 23.12): звукът за сън спира приспивните/книжките на BL_SVIRI
  //   (v32c-zvuk.js — бутоните им се връщат на ▶) и кратките гласове (kratak). Вика се преди новия звук за сън.
  function сприДругите() {
    try { if (window.BL_SVIRI && BL_SVIRI.сприВсички) BL_SVIRI.сприВсички(); } catch (e) {}
    try { КРАТКИ.forEach((к, a) => сприКратко(a)); } catch (e) {}
  }
  function sndStop() {
    // изборът „спри след N мин“ се пази в SND.wanted и се прилага пак при нов звук
    SND.nodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) {} });
    SND.nodes = [];
    if (SND.hb) { clearInterval(SND.hb); SND.hb = null; }
    if (SND.offTimer) { clearTimeout(SND.offTimer); SND.offTimer = null; }
    if (SND.auT) { clearInterval(SND.auT); SND.auT = null; }
    if (SND.страж && !ВЪН) { SND.страж.disconnect(); SND.страж = null; }
    SND.type = null; SND.master = null; SND.au = null; SND.offAt = 0;
    лента();   // скрива лентата, освен ако външен звук за сън още свири
    document.querySelectorAll('.snd-state').forEach(p => { p.textContent = 'Сега е тихо.'; });
    document.querySelectorAll('.snd-btn.on').forEach(b => b.classList.remove('on'));
  }
  function sndStart(type) {
    const желан = SND.wanted;          // изборът на мама надживява смяната на звука
    sndStop();
    сприДругите();
    if (желан) setTimeout(() => sndTimer(желан), 0);
    if (!SND.ctx) SND.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = SND.ctx; ctx.resume();
    const master = ctx.createGain(); master.connect(ctx.destination);
    SND.цел = type === 'heart' ? 0.9 : 0.5;
    master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.linearRampToValueAtTime(SND.цел, ctx.currentTime + ВХОД_S);
    SND.nodes.push(master); SND.master = master; SND.от = Date.now();
    if (type === 'white' || type === 'rain') {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      if (type === 'rain') {
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
        const f2 = ctx.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 300;
        src.connect(f); f.connect(f2); f2.connect(master);
        SND.nodes.push(f, f2);
      } else {
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400;
        src.connect(f); f.connect(master); SND.nodes.push(f);
      }
      src.start(); SND.nodes.push(src);
    }
    if (type === 'heart') {
      const thump = (t) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(58, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.9, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.25);
      };
      const beat = () => { const t = ctx.currentTime + 0.05; thump(t); thump(t + 0.28); };
      beat(); SND.hb = setInterval(beat, 1000);
    }
    SND.type = type;
    пазиЛента(); лента();   // лентата веднага, не чак при следваща промяна в страницата
  }
  function sndTimer(min) {
    if (SND.offTimer) clearTimeout(SND.offTimer);
    SND.offAt = min ? Date.now() + min * 60000 : 0;   // 32 · гл.7 Ново7 (искане bl-ekrani): точният край за „колко остава“
    if (min) SND.offTimer = setTimeout(sndStop, min * 60000);
    // плавното затихване: последната минута (при кратък таймер — втората половина)
    const мс = min ? min * 60000 : 0; SND.пад = мс ? Math.min(ПАД_МАКС, мс / 2) : 0;
    if (SND.master && SND.ctx) {
      const g = SND.master.gain, t0 = SND.ctx.currentTime, вход = Math.max(0, ВХОД_S - (Date.now() - SND.от) / 1000);
      try {
        g.cancelScheduledValues(t0); g.setValueAtTime(Math.max(0.0001, g.value), t0); g.linearRampToValueAtTime(SND.цел, t0 + Math.max(0.05, вход));
        if (мс) { const нач = t0 + Math.max(вход, (мс - SND.пад) / 1000); g.setValueAtTime(SND.цел, нач); g.linearRampToValueAtTime(0.0001, t0 + мс / 1000); }
      } catch (e) {}
    }
    if (SND.type) лента();   // „затихва след N мин“ в лентата веднага
  }
  window.BL_SOUNDS = { start: sndStart, stop: sndStop, timer: sndTimer, playing: () => SND.type, offAt: () => (SND.type && SND.offAt) || 0, kratak, vanshen };

  const ИМЕНА = { white: 'Бял шум', rain: 'Дъжд', heart: 'Сърце' };

  function soundsCard() {
    const c = card('Звуци за сън 🌙 <span class="jr-sub">бял шум, дъжд, мамино сърце · и без интернет</span>');
    const row = el('div', 'jr-quick');
    // 🟠 11.08 (обиколка, ИЗМЕРЕНО): натиснатият бутон се виждаше САМО по
    //    осветения чип. Ако телефонът е на тих режим или звукът е долу, нищо
    //    не се случва пред очите ѝ. Един ред казва какво свири и докога.
    const състояние = el('p', 'snd-state jr-privacy', '');
    const рисувайСъстояние = () => {
      if (!SND.type) { състояние.textContent = 'Сега е тихо.'; return; }
      const до = SND.wanted ? ' · затихва сам след ' + SND.wanted + ' мин, и при заключен екран' : ' · свири цяла нощ, докато го спреш';
      състояние.textContent = '▶ Свири: ' + (ИМЕНА[SND.type] || SND.type) + до + '. Натисни пак същия бутон, за да спре.';
    };
    [['white', '🌫️ Бял шум'], ['rain', '🌧️ Дъжд'], ['heart', '💗 Сърце']].forEach(([v, l]) => {
      const b = el('button', 'jr-chip snd-btn', l); b.type = 'button';
      b.style.minHeight = '44px';
      // 🔴 11.08 (обиколка, ИЗМЕРЕНО): звукът НЕ спира при излизане от стаята —
      //    нищо в приложението не вика sndStop(). Върнеше ли се, картата се
      //    строеше наново с угасени чипове, докато белият шум още свири. Тогава
      //    първият ѝ натиск не СПИРА, а рестартира. Помним какво свири.
      if (SND.type === v) b.classList.add('on');
      b.addEventListener('click', () => {
        if (b.classList.contains('on')) { sndStop(); рисувайСъстояние(); return; }
        sndStart(v);
        row.querySelectorAll('.snd-btn').forEach(x => x.classList.remove('on'));
        b.classList.add('on');
        рисувайСъстояние();
      });
      row.appendChild(b);
    });
    // 🎙️ 32 · 5.Н9 „Моето шшш“: истински семеен глас, не машинен. Мама (или тати/баба) записва 5–60 с шшш или
    //    песничка; пази се САМО на телефона (bl_voice_shh = [{ a: dataURL, кой, ts }], до 3); свири в кръг със
    //    същия таймер 15/30/60. ПЪТ НАЗАД: махни блока до „// /5.Н9“ — другите три звука не са пипани.
    ИМЕНА.glas = 'Моят глас';
    const ШШ = 'bl_voice_shh';
    const шшИзбран = () => { const л = load(ШШ, []); return Array.isArray(л) ? л.filter(x => x && x.a) : []; };
    let шшИнд = 0;
    const пусниГлас = з => {
      const желан = SND.wanted;
      sndStop();
      сприДругите();
      if (желан) setTimeout(() => sndTimer(желан), 0);
      const au = new Audio(з.a); au.loop = true; au.volume = 0;   // 23.12: тръгва тихо (0 → 0,85 за 3 s), затихва с таймера
      au.play().catch(() => {});
      SND.nodes.push({ stop() { try { au.pause(); au.removeAttribute('src'); au.load(); } catch (e) {} } });
      SND.type = 'glas'; SND.au = au; SND.от = Date.now();
      SND.auT = setInterval(() => {
        if (SND.au !== au) return;
        let в = Math.min(1, (Date.now() - SND.от) / (ВХОД_S * 1000));
        if (SND.offAt && SND.пад) в = Math.min(в, Math.max(0, (SND.offAt - Date.now()) / SND.пад));
        try { au.volume = +(0.85 * в).toFixed(3); } catch (e) {}
      }, 100);
      пазиЛента();
    };
    const глБ = el('button', 'jr-chip snd-btn v32d-glas', '🎙️ Моят глас'); глБ.type = 'button'; глБ.style.minHeight = '44px';
    if (SND.type === 'glas') глБ.classList.add('on');
    const шшПан = el('div', 'v32d-shh'); шшПан.hidden = true;
    глБ.addEventListener('click', () => {
      if (глБ.classList.contains('on')) { sndStop(); рисувайСъстояние(); return; }
      const л = шшИзбран();
      if (!л.length) { шшПан.hidden = !шшПан.hidden; рисувайШш(); return; }
      пусниГлас(л[Math.min(шшИнд, л.length - 1)]);
      row.querySelectorAll('.snd-btn').forEach(x => x.classList.remove('on'));
      глБ.classList.add('on'); шшПан.hidden = false; рисувайШш();
      рисувайСъстояние();
    });
    row.appendChild(глБ);
    let шшКой = 'мама', шшМр = null, шшТ = 0, шшТик = 0, шшВърни = null, шшВърниТ = 0;
    const шшЗапБ = el('button', 'jr-btn v32d-shh-rec', ''); шшЗапБ.type = 'button';
    const шшКаз = el('p', 'jr-hint'); шшКаз.hidden = true; шшКаз.setAttribute('aria-live', 'polite');
    const шшСписък = el('div', 'v32d-shh-list');
    const шшНадпис = () => { шшЗапБ.textContent = '🎙️ Запиши ' + (шшКой === 'мама' ? 'своето' : 'на ' + шшКой) + ' шшш (до 60 с)'; };
    const кажи = т => { шшКаз.textContent = т; шшКаз.hidden = !т; };
    function рисувайШш() {
      шшНадпис();
      const л = шшИзбран();
      шшСписък.innerHTML = '';
      л.forEach((з, i) => {
        const р = el('div', 'v32d-shh-row' + (i === шшИнд ? ' on' : ''));
        const пусни = el('button', 'jr-chip', (i === шшИнд && SND.type === 'glas' ? '⏸ ' : '▶ ') + 'Гласът на ' + esc(з.кой || 'мама')); пусни.type = 'button';
        пусни.addEventListener('click', () => {
          if (i === шшИнд && SND.type === 'glas') { sndStop(); рисувайСъстояние(); рисувайШш(); return; }
          шшИнд = i; пусниГлас(з);
          row.querySelectorAll('.snd-btn').forEach(x => x.classList.remove('on')); глБ.classList.add('on');
          рисувайСъстояние(); рисувайШш();
        });
        const маха = el('button', 'nt-del', '🗑'); маха.type = 'button'; маха.setAttribute('aria-label', 'Изтрий гласа на ' + (з.кой || 'мама')); маха.style.minWidth = '44px'; маха.style.minHeight = '44px';
        маха.addEventListener('click', () => {
          const цял = load(ШШ, []); const k = цял.findIndex(x => x && x.ts === з.ts); if (k < 0) return;
          const [махнат] = цял.splice(k, 1); if (!save(ШШ, цял)) return;
          if (SND.type === 'glas' && i === шшИнд) sndStop();
          шшИнд = 0; шшВърни = { з: махнат, k };
          рисувайШш(); рисувайСъстояние();
          шшКаз.innerHTML = 'Изтрих гласа на ' + esc(махнат.кой || 'мама') + '. ';
          const в = el('button', 'jr-chip', '↺ Върни'); в.type = 'button';
          в.addEventListener('click', () => { if (!шшВърни) return; const сега = load(ШШ, []); сега.splice(Math.min(шшВърни.k, сега.length), 0, шшВърни.з); if (save(ШШ, сега)) { шшВърни = null; кажи('✔ Върнах го.'); рисувайШш(); } });
          шшКаз.appendChild(в); шшКаз.hidden = false;
          clearTimeout(шшВърниТ); шшВърниТ = setTimeout(() => { шшВърни = null; if (шшКаз.querySelector('button')) кажи(''); }, 10000);
        });
        р.appendChild(пусни); р.appendChild(маха); шшСписък.appendChild(р);
      });
      шшЗапБ.hidden = л.length >= 3;
    }
    const шшКойР = el('div', 'jr-quick');
    шшКойР.appendChild(el('span', 'jr-elabel', 'Кой записва:'));
    ['мама', 'тати', 'баба', 'дядо'].forEach(к => {
      const б = el('button', 'jr-chip' + (к === шшКой ? ' on' : ''), к); б.type = 'button'; б.style.minHeight = '44px';
      б.addEventListener('click', () => { шшКойР.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); б.classList.add('on'); шшКой = к; шшНадпис(); });
      шшКойР.appendChild(б);
    });
    шшЗапБ.addEventListener('click', async () => {
      if (шшМр) { if (шшМр.state !== 'inactive') шшМр.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { кажи('Този телефон не поддържа запис.'); return; }
      let поток;
      try { поток = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { кажи('Нужно е позволение за микрофона 🎙️'); return; }
      const парчета = []; const начало = Date.now();
      try { шшМр = new MediaRecorder(поток, { audioBitsPerSecond: 32000 }); } catch (e) { шшМр = new MediaRecorder(поток); }
      шшМр.ondataavailable = e => { if (e.data && e.data.size) парчета.push(e.data); };
      шшМр.onstop = () => {
        clearTimeout(шшТ); clearInterval(шшТик); поток.getTracks().forEach(t => t.stop());
        const тип = (шшМр && шшМр.mimeType) || 'audio/webm'; шшМр = null; шшЗапБ.classList.remove('rec');
        if (Date.now() - начало < 4000) { кажи('Само няколко секунди — запиши поне 5, по-добре 20–60.'); шшНадпис(); return; }
        const rd = new FileReader();
        rd.onload = () => {
          const л = load(ШШ, []); const цял = Array.isArray(л) ? л : [];
          цял.push({ a: rd.result, кой: шшКой, ts: Date.now() });
          if (!save(ШШ, цял.slice(-3))) { кажи('Паметта на телефона е пълна — не можах да го запазя.'); return; }
          шшИнд = Math.min(цял.length, 3) - 1; кажи('✔ Гласът на ' + шшКой + ' е тук. Пусни го с ▶.'); рисувайШш();
        };
        rd.readAsDataURL(new Blob(парчета, { type: тип }));
      };
      шшМр.start(); шшЗапБ.classList.add('rec');
      let ост = 60; шшЗапБ.textContent = '⏹ Спри · ' + ост + ' с';
      шшТик = setInterval(() => { ост--; if (шшМр && ост >= 0) шшЗапБ.textContent = '⏹ Спри · ' + ост + ' с'; }, 1000);
      шшТ = setTimeout(() => { if (шшМр && шшМр.state !== 'inactive') шшМр.stop(); }, 60000);
    });
    шшПан.appendChild(el('p', 'jr-privacy', 'Шшш, песничка или тихо „ето, мама е тук“ — както го правиш на ръце. Пази се само на този телефон.'));
    шшПан.appendChild(шшКойР); шшПан.appendChild(шшЗапБ); шшПан.appendChild(шшКаз); шшПан.appendChild(шшСписък);
    рисувайШш();
    // /5.Н9
    c.appendChild(row);
    c.appendChild(шшПан);
    const tr = el('div', 'jr-quick');
    tr.appendChild(el('span', 'jr-elabel', '⏲ Спри след:'));
    [[15, '15 мин'], [30, '30 мин'], [60, '60 мин'], [0, '∞']].forEach(([m, l]) => {
      const b = el('button', 'jr-chip snd-t', l); b.type = 'button';
      b.style.minHeight = '44px'; b.style.minWidth = '44px';   // „∞“ мереше 39 px
      // ♿ 11.08 (клавиатура-четец): „∞" се чете като „безкрайност" — знак, не дума.
      if (!m) b.setAttribute('aria-label', 'Без спиране — свири докато го спра');
      if (SND.wanted != null && SND.wanted === m) b.classList.add('on');
      // 22.07 (армия): sndStart() вика sndStop(), който трие offTimer-а, но
      //   НЕ гаси чипа — избереш ли звука СЛЕД таймера, „30 мин“ свети, а
      //   белият шум свири цяла нощ. Пазим избора и го прилагаме наново.
      b.addEventListener('click', () => {
        tr.querySelectorAll('.snd-t').forEach(x => x.classList.remove('on'));
        b.classList.add('on'); SND.wanted = m; sndTimer(m);
        рисувайСъстояние();
        if (!SND.type) състояние.textContent = m
          ? 'Записано: следващият звук ще спре сам след ' + m + ' мин.'
          : 'Записано: следващият звук няма да спира сам.';
      });
      tr.appendChild(b);
    });
    c.appendChild(tr);
    рисувайСъстояние();
    c.appendChild(състояние);
    c.appendChild(el('p', 'jr-privacy', 'Свири и при заключен екран, и докато си в други стаи — долу се вижда „🌙 Свири“ със „Спри“. С „Спри след“ накрая затихва плавно. Дръж звука тих, а телефона далеч от креватчето.'));
    return c;
  }

  // ═══════════ 🌬️ SOS ДЪХ (дишане 4-7-8) ═══════════

  function openBreath() {
    let ov = document.getElementById('breathOverlay');
    if (!ov) {
      ov = el('div', 'br-overlay'); ov.id = 'breathOverlay';
      ov.innerHTML = `<div class="br-box"><div class="br-circle" id="brCircle"><span id="brText">Готова?</span></div>
        <p class="br-count" id="brCount"></p>
        <button class="jr-btn br-close" id="brClose" type="button">Затвори</button></div>`;
      document.body.appendChild(ov);
      // v1054 (OBH-M2): „Назад“ на телефона затваря дишането, а не стаята под него (BL_НАЗАД, store.js). ПЪТ НАЗАД: extras_predi.js (p32/u53).
      ov._затвори = () => { ov.hidden = true; clearTimeout(ov._t); if (window.BL_НАЗАД) BL_НАЗАД.затворен('дишане'); };
      ov.querySelector('#brClose').addEventListener('click', () => ov._затвори());
    }
    // 🔴 11.08 (обиколка като майка, ИЗМЕРЕНО): mega.css дефинира ВТОРИ
    //    `.br-circle` — за „Дишай с формата“ (calm.js), който стои върху БЯЛА
    //    карта — и идва СЛЕД extras.css. Затова тук, върху тъмния слой,
    //    кръгът получаваше почти прозрачен фон, а надписът — тъмносиво
    //    #4A4462. Измерен контраст: 1.79:1 (нужни са 4.5:1). Тоест „Вдишай…
    //    4“ практически не се четеше — точно в картата, която мама отваря,
    //    когато всичко ѝ е много. Стилът на самия елемент бие всеки лист:
    //    плътен градиент + тъмен текст върху него = 8.7:1 и 5.4:1.
    const _к = ov.querySelector('#brCircle'), _т = ov.querySelector('#brText');
    _к.style.width = _к.style.height = '160px';
    _к.style.background = 'radial-gradient(circle at 35% 30%, #fbd3e6, #b9a7e0)';
    _т.style.color = '#3a3450';
    _т.style.textShadow = '0 1px 2px rgba(255,255,255,.55)';
    _т.style.fontSize = '19px';
    ov.querySelector('#brClose').style.minHeight = '44px';
    // 🟠 двойният натиск („не се ли отвори?“) пускаше ВТОРА верига таймери
    //    върху същия кръг. Всяка верига държи точно един чакащ таймер и той е
    //    в ov._t — изгасяме го, преди да почнем наново.
    clearTimeout(ov._t);
    if (window.BL_НАЗАД) BL_НАЗАД.отвори('дишане', () => ov._затвори());   // пак отворено → BL_НАЗАД не слага второ състояние
    ov.hidden = false;
    const circ = ov.querySelector('#brCircle'), txt = ov.querySelector('#brText'), cnt = ov.querySelector('#brCount');
    let round = 0;
    function phase(name, cls, dur, label) {
      txt.textContent = label;
      circ.className = 'br-circle ' + cls;
      circ.style.transitionDuration = dur + 's';
      return dur * 1000;
    }
    function cycle() {
      if (ov.hidden) return;
      round++;
      if (round > 4) { txt.textContent = 'По-добре ли е? 💜'; circ.className = 'br-circle'; cnt.textContent = ''; return; }
      cnt.textContent = 'кръг ' + round + ' от 4';
      let t = phase('in', 'br-in', 4, 'Вдишай… 4');
      ov._t = setTimeout(() => {
        t = phase('hold', 'br-in', 7, 'Задръж… 7');
        ov._t = setTimeout(() => {
          t = phase('out', 'br-out', 8, 'Издишай… 8');
          ov._t = setTimeout(cycle, t);
        }, t);
      }, t);
    }
    round = 0; cycle();
  }
  window.BL_BREATH = { open: openBreath };

  function breathCard() {
    // 11.08: пишеше „60 секунди“, а 4 кръга по 4-7-8 правят 76 секунди —
    // числото не отговаряше на кода. Без число сега, за да не се разминава пак.
    const c = card('Спокоен дъх 🌬️ <span class="jr-sub">малко повече от минута спокойствие, когато всичко е много</span>');
    const b = el('button', 'jr-btn', 'Дишай с мен 🫧'); b.type = 'button';
    b.addEventListener('click', openBreath);
    c.appendChild(b);
    c.appendChild(el('p', 'jr-privacy', 'Дишане 4-7-8 · 4 кръга. Бебето усеща твоето спокойствие.'));
    return c;
  }

  // 🗑️ capsulesCard / gratitudeCard / relaxCard (90 реда) МАХНАТИ — бяха
  // дефинирани, но НИКОГА извиквани (одит-флот П23, проход 1 тема 9). Живеят
  // в базовия дневник (rooms.js): „Писма-капсули", „Три хубави неща",
  // „Имам минутка?". Дублиращите дефиниции тук бяха мъртви от план 12 насам.

  // ═══════════ 🏅 ПОСТИЖЕНИЯ (медальони) ═══════════

  // 24.12 (v1050 · част Б): храните се пазят отделно за всяко дете. Медальоните броят опитаните
  //   храни на ДВЕТЕ деца: bl_tried + bl_tried@2 (литерали, не BL_DK — да не се брои първото два
  //   пъти). Второто се брои само при BL_CHAS.има2(), за да не вдига числата остатъчен bl_tried@2
  //   от махнато второ дете. Взетите медальони стоят в bl_badges и не се губят; ид-тата са същите.
  //   ПЪТ НАЗАД: в трите медальона (foods10, foods25, tried25) върни
  //   `Object.keys(load('bl_tried', {})).length` и махни опитаниХрани.
  const опитаниХрани = () => { const Ч = window.BL_CHAS; return Object.keys(load('bl_tried', {})).length + ((Ч && Ч.има2 && Ч.има2()) ? Object.keys(load('bl_tried@2', {})).length : 0); };
  const BADGES = [
    { id: 'checkin1', e: '🌷', n: 'Първа минутка', t: 'Помисли за себе си днес', ok: () => Object.keys(load('bl_checkins', {})).length >= 1 },
    { id: 'checkin7', e: '🌱', n: '7 дни грижа', t: '7 дни минутка за теб', ok: () => Object.keys(load('bl_checkins', {})).length >= 7 },
    { id: 'metime60', e: '⏰', n: 'Цял час за мен', t: '60 мин „време за мен“ за седмица', ok: () => (load('bl_metime', { minutes: 0 }).minutes || 0) >= 60 },
    // 24.12 (v1050 · част Б): сбор на двете деца. ПЪТ НАЗАД: виж опитаниХрани над BADGES.
    { id: 'foods10', e: '🍎', n: '10 вкусни срещи', t: '10 опитани храни', ok: () => опитаниХрани() >= 10 },
    { id: 'lex12', e: '🌟', n: 'Пълен лексикон', t: 'Всички 12 отговора', ok: () => Object.keys(load('bl_baby_lexicon', {})).length >= 12 },
    { id: 'firsts3', e: '👣', n: 'Колекционер на първи пъти', t: '3 отбелязани „първи пъти“', ok: () => Object.keys(load('bl_firsts', {})).length >= 3 },
    { id: 'capsule1', e: '💌', n: 'Писмо във времето', t: 'Запечатана капсула', ok: () => load('bl_capsules', []).length >= 1 },
    // 🔴 25.08 (обход „Игри и Лаборатория", ИЗМЕРЕНО в пясъчник): това беше
    //    ЕДИНСТВЕНОТО условие в целия каталог без пазач за кривия запис.
    //    `bl_custom_lists = [{name:'х'}]` (списък без `items`) или един `null`
    //    вътре → TypeError В СРЕДАТА на badgesCard() → и понеже sweepBadges()
    //    се вика при СТРОЕЖА на картата, ЦЯЛАТА стая „Дневник на мама" спираше
    //    дотам: без медальончета, без „Сподели споменче", БЕЗ „Ключалка на
    //    дневника". Мама с внесено копие от друга версия оставаше без ключа на
    //    собствения си дневник. Измерено: 3 карти → 0.
    //    Всички съседни условия вече пазят така (`x && x.done`, `(… || [])`).
    //    ПЪТ НАЗАД: върни реда без `l && Array.isArray(l.items) &&`.
    { id: 'list1', e: '✅', n: 'Готов списък', t: 'Завършен твой списък (3+ точки)', ok: () => load('bl_custom_lists', []).some(l => l && Array.isArray(l.items) && l.items.length >= 3 && l.items.every(i => i && i.done)) },
    // ── 12.4.1: +16, вкл. за стаи 8 и 9 ──
    { id: 'checkin30', e: '🌳', n: 'Месец грижа', t: '30 дни минутка за теб', ok: () => Object.keys(load('bl_checkins', {})).length >= 30 },
    // 🔴 05.08 (одит г08, №83): двата медальона се мереха по bl_journal — ключ,
    //    който НИКОЙ ред в приложението не записва. Мама можеше да пише всяка
    //    вечер две години и те да си останат сиви, с изписано отдолу какво
    //    „трябвало“ да направи. Дневникът пише в bl_prompt_log (подканите) и
    //    bl_freepage (свободната страница) — тях и броим.
    { id: 'journal7', e: '📖', n: 'Първа седмица думи', t: '7 записа в дневника', ok: () => (load('bl_prompt_log', []).length + load('bl_freepage', []).length) >= 7 },
    { id: 'journal30', e: '📚', n: 'Разказвачка', t: '30 записа в дневника', ok: () => (load('bl_prompt_log', []).length + load('bl_freepage', []).length) >= 30 },
    // 24.12 (v1050 · част Б): сбор на двете деца. ПЪТ НАЗАД: виж опитаниХрани над BADGES.
    { id: 'foods25', e: '🥗', n: 'Малък гурме', t: '25 опитани храни', ok: () => опитаниХрани() >= 25 },
    { id: 'photos6', e: '📸', n: 'Фото-лента', t: '6 месечни снимки', ok: () => Object.keys(load('bl_photos', {})).length >= 6 },
    { id: 'firsts10', e: '⭐', n: 'Ловец на мигове', t: '10 „първи пъти“', ok: () => Object.keys(load('bl_firsts', {})).length >= 10 },
    // 🔴 05.08 (одит г08, №84): медальонът „3 писма до бебето“ броеше
    //    bl_wm_letters — а това са писмата до СЕБЕ СИ след година (стая
    //    „Жената в мен“). Мама запечатваше три капсули „👶 До бебето“ и не
    //    светваше нищо; пишеше три на себе си и получаваше медальон за бебето.
    //    Истинските писма до бебето са капсулите с to:'baby' (rooms.js).
    { id: 'letters3', e: '💜', n: 'Писма от сърце', t: '3 писма до бебето', ok: () => load('bl_capsules', []).filter(c => c && c.to === 'baby').length >= 3 },
    { id: 'backup1', e: '💾', n: 'Пазителка', t: 'Първо резервно копие', ok: () => !!load('bl_backup_last', '') },
    // стая 8 — Жената в мен
    { id: 'w_card', e: '🃏', n: 'Първа карта', t: 'Изтеглена карта на деня', ok: () => (load('bl_cards', { seen: [] }).seen || []).length >= 1 },
    { id: 'w_cards7', e: '🔮', n: 'Гадателка', t: '7 събрани карти', ok: () => (load('bl_cards', { seen: [] }).seen || []).length >= 7 },
    { id: 'w_secret', e: '🗝️', n: 'Първа тайна', t: 'Записана тайна', ok: () => !!(load('bl_wm_secret', '') || '').trim() },
    { id: 'w_micro', e: '🎈', n: 'Малко приключение', t: 'Отбелязано микро-приключение', ok: () => (load('bl_wm_micro', { done: [] }).done || []).length >= 1 },
    { id: 'w_bucket', e: '🔥', n: 'Мечтателка', t: '1 отметнато от списъка преди 40', ok: () => (load('bl_wm_bucket', []) || []).some(x => x && x.done) },
    // стая 9 — Лабораторията
    // ⚠️ беше `load('bl_lab',{done:[]}).done || …` — празният масив е TRUTHY,
    //    така медальонът се даваше на всяка майка още в първата секунда.
    // проход 3 T18: bl_lab_active не се пише никъде — реалните ЗАПОЧНАТИ опити са
    // в bl_lab.list (lab.js), закритите остават там с closed:true. list.length>0 = започнат.
    { id: 'lab_first', e: '🔬', n: 'Първи опит', t: 'Започнат опит', ok: () => ((load('bl_lab', { done: [] }).done || []).length > 0) || ((load('bl_lab', { list: [] }).list || []).length > 0) },
    { id: 'lab_done', e: '🏆', n: 'Учена майка', t: 'Завършен опит (7 вечери)', ok: () => (load('bl_lab', { done: [] }).done || []).length >= 1 },
    // проход 3 T17: bl_myth_checked не се пише никъде — проверените митове са в
    // bl_lab.done с e:'👵' (lab.js), точно както ги брои profile.js.
    { id: 'lab_myth', e: '🧿', n: 'Разобличител', t: 'Проверен бабин мит', ok: () => ((load('bl_lab', { done: [] }).done) || []).some(x => x && x.e === '👵') },
    // ── план 23 Б1: рафтът пораства 24 → 40 ──
    { id: 'walk7', e: '🚶‍♀️', n: 'Седем разходки', t: '7 дни с разходка', ok: () => Object.keys(load('bl_walk_days', {})).length >= 7 },
    { id: 'walk30', e: '🏞️', n: 'Месец на крак', t: '30 дни с разходка', ok: () => Object.keys(load('bl_walk_days', {})).length >= 30 },
    // 🔴 19.08 (dev/broyachi.js, ИЗМЕРЕНО живо): този медальон и `foods25`
    //    имаха ДУМА ПО ДУМА едно и също условие и един и същ надпис —
    //    „25 опитани храни“. При 25-ата храна светваха ЕДНОВРЕМЕННО: два
    //    празника един след друг и после два еднакви реда на рафта. Мама е
    //    направила ЕДНО нещо, а приложението ѝ казва, че е направила две —
    //    и на рафта „40 медальончета“ едно място беше копие.
    //    Стълбата, която каталогът вече ползва другаде (7/30 разходки,
    //    3/5 опита, 7/30 записа), тук беше 10 → 25 → 25. Третото стъпало
    //    става 40.
    //    ⚠️ Ид-то НЕ се сменя и медальонът НЕ се маха от каталога — иначе
    //    майка, която вече го има, щеше да го загуби от рафта, а правилото
    //    на къщата е „веднъж взето — завинаги“ (badges2.js). Който го е
    //    взел, си го задържа; надписът под него става следващата ѝ цел.
    //    ПЪТ НАЗАД: върни `t: '25 опитани храни'` и `>= 25`.
    // 24.12 (v1050 · част Б): сбор на двете деца; ид-то tried25 НЕ се сменя. ПЪТ НАЗАД: виж опитаниХрани над BADGES.
    { id: 'tried25', e: '🍽️', n: 'Гурме двойка', t: '40 опитани храни', ok: () => опитаниХрани() >= 40 },
    { id: 'lab3', e: '🧪', n: 'Три открития', t: '3 завършени опита', ok: () => ((load('bl_lab', { done: [] }).done) || []).length >= 3 },
    { id: 'lab5', e: '🔭', n: 'Изследователка', t: '5 завършени опита', ok: () => ((load('bl_lab', { done: [] }).done) || []).length >= 5 },
    { id: 'compl5', e: '💌', n: 'Кутия с добри думи', t: '5 записани комплимента', ok: () => load('bl_wm_compl', []).length >= 5 },
    { id: 'mirror7', e: '🪞', n: 'Седем добри огледала', t: '7 дни „днес се харесах“', ok: () => load('bl_wm_mirror', []).length >= 7 },
    { id: 'places5', e: '🗺️', n: 'Пет места', t: '5 места на картата ти', ok: () => load('bl_wm_places', []).length >= 5 },
    { id: 'ritual7', e: '🕯️', n: 'Седмица ритуали', t: 'Ритуалът 7 дни подред', ok: () => (load('bl_wm_ritual_streak', { n: 0 }).n || 0) >= 7 },
    { id: 'goals3', e: '🎯', n: 'Три постигнати цели', t: '3 седмични награди', ok: () => load('bl_goal_stickers', []).length >= 3 },
    { id: 'goals10', e: '🏹', n: 'Десет цели', t: '10 седмични награди', ok: () => load('bl_goal_stickers', []).length >= 10 },
    { id: 'trace5', e: '🕵️', n: 'Детективка', t: '5 следи „какво се смени“', ok: () => load('bl_lab_timeline', []).length >= 5 },
    { id: 'flip3', e: '🔄', n: 'Търпеливата', t: '3 записани „работеше и спря“', ok: () => load('bl_lab_flipped', []).length >= 3 },
    // името може още да го няма (некръстено / още го чакате) — важи самият запис
    { id: 'baby22', e: '🍼', n: 'Двойна прегръдка', t: 'Добавено второ съкровище', ok: () => { const в = load('bl_baby2', {}); return !!((в.name || '').trim() || в.birth || в.d); } },
    { id: 'soul1', e: '🤍', n: 'Подсигурена душа', t: 'Записан номер „За душата“', ok: () => !!(load('bl_sos', {}).soulPhone || '').trim() },
    { id: 'hello1', e: '🌸', n: 'Представи се', t: 'Създаден профил', ok: () => !!(load('bl_mama', {}).name || '').trim() }
  ];
  function sweepBadges() {
    const got = load('bl_badges', {});
    let fresh = null;
    // 🔴 25.08: БЛИЗНАКЪТ на поправката в `list1`. Оправих условието, което
    //    гърмеше — но остана вярно, че ЕДНО криво условие сред 40 сваля цялата
    //    стая. Метенето на медальончета е УКРАСА; кривият запис не бива да
    //    струва на мама ключалката на дневника ѝ. Уловката НЕ Е празна: тя
    //    връща „не е взет" и се обажда, за да не пада тихо.
    //    ПЪТ НАЗАД: върни `if (!got[b.id] && b.ok())`.
    BADGES.forEach(b => {
      let взет = false;
      try { взет = !got[b.id] && b.ok(); }
      catch (e) { взет = false; if (window.console && console.warn) console.warn('медальонче „' + b.id + '“ не можа да се провери:', e.message); }
      if (взет) { got[b.id] = Date.now(); fresh = b; }
    });
    if (fresh) { save('bl_badges', got); fx().cheer(fresh.e + ' Ново медальонче: „' + fresh.n + '“!'); }
    return got;
  }
  // ═══ ЕДИН ИЗТОЧНИК НА ИСТИНАТА: „кои са НЕЙНИТЕ медальончета“ ═══
  // 🔴 19.08 (dev/broyachi.js, ИЗМЕРЕНО): три места смятаха това поотделно —
  //    рафтът тук, страницата в Годишника (badges2.js) и надписът „N от 40“
  //    в профила. Първите две пресичат паметта с КАТАЛОГА; третото брои голите
  //    ключове в bl_badges. Щом в паметта попадне ид, което го няма в каталога
  //    (внесено резервно копие от друга версия), профилът пише „2 от 40“, а
  //    светнал е ЕДИН. ИЗМЕРЕНО в пясъчник: 2 срещу 1.
  //    Формулата живее ТУК, на едно място. Рафтът отдолу и Годишникът
  //    (badges2.js) вече питат нея. profile.js:686 още брои сам — там лекът е
  //    един ред: `Object.keys(взети).length` → `BL_BADGES.броени()`. Файлът е
  //    чужд, затова не го пипам, но вратата е отворена и не иска нищо ново.
  //    Връща [{ b, кога }] в реда на каталога — подреждането е на викащия,
  //    защото Годишникът иска най-старото първо, а рафтът — най-новото.
  function моитеМедальони() {
    const got = load('bl_badges', {});
    return BADGES.filter(b => got[b.id]).map(b => ({ b: b, кога: Number(got[b.id]) || 0 }));
  }
  // профилът показва рафта; `мои`/`броени` са за всеки, който иска ЧИСЛОТО
  window.BL_BADGES = { sweep: sweepBadges, list: BADGES, мои: моитеМедальони,
                       броени: () => моитеМедальони().length };

  function badgesCard() {
    const c = card('Медальончета 🏅 <span class="jr-sub">малките победи, събрани завинаги</span>');
    sweepBadges();                      // първо метенето, после четенето
    const grid = el('div', 'bg-grid');
    // 🔴 05.08 (одит г08, №270): тук се рисуваше ЦЕЛИЯТ каталог — четирийсет
    //    записа, от които нейните са две-три. Заключените остават с четимо име
    //    и условие („30 дни минутка за теб“, „25 опитани храни“) — тоест стена
    //    от домашно, невзето, в стаята, за която ѝ е обещано, че няма да я мери.
    //    Годишникът вече прави точно обратното (badges2.js: „Само ВЗЕТИТЕ.
    //    Книгата е за спомени, не за домашни.“). Тук — същото.
    // най-новото отпред — то е онова, което мама още помни как е спечелила
    // 19.08: списъкът идва от моитеМедальони() — същата формула, която ползват
    // Годишникът и профилът. Тук само подреждаме.
    const мои = моитеМедальони().sort((x, y) => y.кога - x.кога);
    мои.forEach(({ b, кога: печат }) => {
      const d = el('div', 'bg-badge got');
      // Кога е ДОШЪЛ медальонът — не кога е свършено делото. Печатът се слага
      // при първото „оглеждане", а то може да е дни след самото нещо, затова
      // и думата е „дойде", а не „направено на".
      let кога = '';
      try { if (печат > 0) кога = ' · дойде ' + new Date(печат).toLocaleDateString('bg-BG'); } catch (e) {}
      d.innerHTML = `<span class="bg-e">${b.e}</span><strong>${b.n}</strong><small>${b.t}${esc(кога)}</small>`;
      grid.appendChild(d);
    });
    c.appendChild(grid);
    c.appendChild(el('p', 'jr-privacy', мои.length
      ? 'Има и още — те се появяват сами, когато им дойде времето. 💜'
      : 'Още е празно, и това е нормално. Медальончетата идват сами, без да ги гониш. 💜'));
    return c;
  }

  // ═══════════ 📖✨ ПРИКАЗКА-ГЕНЕРАТОР ═══════════

  function storyCard() {
    // 23.12 (UX преглед 2 г., S12): с името на детето, не „твоето бебе“ (картата стои и на 2–3 г.)
    const имеП = String((load('bl_baby', {}) || {}).name || '').trim();
    const c = card('Приказка за лека нощ 📖 <span class="jr-sub">с името на ' + (имеП ? esc(имеП) : 'детето') + ' — сглобява се сега</span>');
    let hero = Object.keys(D.story.heroes)[0], mood = D.story.moods[0];
    const r1 = el('div', 'jr-quick');
    Object.keys(D.story.heroes).forEach((h, i) => {
      const b = el('button', 'jr-chip' + (i === 0 ? ' on' : ''), D.story.heroes[h] + ' ' + h.split(' ')[1]); b.type = 'button';
      b.style.minHeight = '44px';
      b.addEventListener('click', () => { r1.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); hero = h; });
      r1.appendChild(b);
    });
    const r2 = el('div', 'jr-quick');
    D.story.moods.forEach((m, i) => {
      const b = el('button', 'jr-chip' + (i === 0 ? ' on' : ''), m); b.type = 'button';
      b.style.minHeight = '44px';
      b.addEventListener('click', () => { r2.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); mood = m; });
      r2.appendChild(b);
    });
    const gen = el('button', 'jr-btn', '✨ Разкажи ми приказка'); gen.type = 'button';
    const out = el('div', 'st-out');
    let lastTxt = '';
    gen.addEventListener('click', () => {
      const nm = getBaby().name || 'слънчице';
      const mids = D.story.mid.slice().sort(() => Math.random() - 0.5).slice(0, 2);
      const parts = [D.story.intro[mood], ...mids, D.story.end[mood]]
        .map(s => s.replace(/{hero}/g, () => hero).replace(/{name}/g, () => nm));   // функция: име с $& не се разширява
      lastTxt = parts.join(' ');
      // 🔒 22.07 (армия, RED): името на бебето (писано от мама, пазено сурово)
      //   влизаше направо в innerHTML. Екранираме ТУК, а не в parts —
      //   lastTxt отива в четенето на глас и трябва да остане чист текст.
      out.innerHTML = `<div class="st-story pop">${parts.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;   // 25.11: без четене на глас
    });
    c.appendChild(r1); c.appendChild(r2); c.appendChild(gen); c.appendChild(out);
    return c;
  }

  // ═══════════ 📏 РЪСТ И ГЛАВИЧКА (СЗО криви P3/P50/P97) ═══════════

  function lenHeadCard() {
    const c = card('Ръст и главичка 📏 <span class="jr-sub">още две криви на СЗО — ориентировъчно</span>');
    let metric = 'len';
    const mrow = el('div', 'jr-quick');
    [['len', '📏 Ръст (см)'], ['head', '⭕ Обиколка на главата (см)']].forEach(([v, l], i) => {
      const b = el('button', 'jr-chip' + (i === 0 ? ' on' : ''), l); b.type = 'button';
      b.style.minHeight = '44px';
      b.addEventListener('click', () => {
        mrow.querySelectorAll('.jr-chip').forEach(x => x.classList.remove('on'));
        b.classList.add('on'); metric = v;
        out.innerHTML = ''; box.innerHTML = ''; действие.innerHTML = '';
        // мълчалив бутон няма: щом старият резултат си отива, да се види ЗАЩО
        vi.placeholder = v === 'len' ? 'Ръст в см…' : 'Обиколка на главата в см…';
        vi.focus();
      });
      mrow.appendChild(b);
    });
    const vi = el('input', 'jr-word'); vi.type = 'number'; vi.step = '0.1'; vi.placeholder = 'Стойност в см…';
    const mi = el('input', 'jr-word'); mi.type = 'number'; mi.min = 0; mi.max = 24; mi.placeholder = 'Възраст (месеци)…';
    const baby = getBaby();
    const a = window.BL_AGE ? BL_AGE(baby.birth) : null;
    // СЗО-кривите при недоносени се четат по КОРИГИРАНАТА възраст (devMonths) —
    // календарната изкривява персентила точно за тях (одит-флот П23, проход 2 №6;
    // калкулаторът на теглото в rooms2 вече прави същото)
    if (a) mi.value = Math.round(a.devMonths != null ? a.devMonths : a.months);
    const btn = el('button', 'jr-btn', 'Изчисли 📊'); btn.type = 'button';
    const box = el('div', 'bb-chartbox'); const out = el('p', 'bb-res', '');
    const действие = el('div', 'bb-undo');          // „записано ✔“ + път назад
    vi.style.minHeight = '44px'; mi.style.minHeight = '44px';
    // на телефон „Готово“ от клавиатурата трябва да смята, не да мълчи
    [vi, mi].forEach(f => f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); btn.click(); } }));
    const M = D.who.months;
    function interp(arr, age) {
      const aa = Math.max(M[0], Math.min(M[M.length - 1], age));
      let i = 0; while (i < M.length - 1 && M[i + 1] < aa) i++;
      const t = (aa - M[i]) / ((M[i + 1] - M[i]) || 1);
      return arr[i] + t * (arr[i + 1] - arr[i]);
    }
    btn.addEventListener('click', () => {
      // 🔴 11.08 (обиколка като майка, „Моето бебе"): полът се четеше ВЕДНЪЖ,
      //    при строежа на картата. Мама натискаше „👧 Момиче" в „Профилът на
      //    бебето" две карти по-горе (rooms2 записва веднага) — и тази карта
      //    пак ѝ казваше „кажи ми първо момче ли е, или момиче", и я пращаше
      //    в стаята, в която вече стои. Оправяше се чак след рестарт.
      //    Калкулаторът на ТЕГЛОТО работеше, защото живее в същия затвор
      //    като профила и вижда промяната. Този — не. Четем при натискане.
      const baby = getBaby();
      const val = parseFloat(vi.value), age = parseFloat(mi.value);
      if (isNaN(val) || isNaN(age) || age < 0 || age > 24) { out.textContent = 'Въведи стойност и възраст 0–24 м. 😊'; vi.focus(); return; }
      // 🔴 11.08 (обиколка като майка, ИЗМЕРЕНО): числото не се проверяваше за
      //    смисъл. „-5" получаваше „под 3-ия перцентил — по-мъничко от повечето
      //    връстници… често е нормално", а „999" — „над 97-ия персентил —
      //    юначище!". И двете се ЗАПИСВАХА в bl_growth_len, откъдето „Ръстът на
      //    стената" (rooms14) чертае линията, а „Какво му става сега" (rooms16)
      //    избира размер дрешки. Един сбъркан клавиш („7" вместо „70", „700"
      //    вместо „70") тровеше три карти наведнъж и се лекуваше само с ръчно
      //    чистене на паметта. Извън тези граници: без присъда и без запис.
      const ГРАНИЦИ = metric === 'len' ? { мин: 30, макс: 120, име: 'Ръстът' } : { мин: 25, макс: 65, име: 'Обиколката на главата' };
      if (val < ГРАНИЦИ.мин || val > ГРАНИЦИ.макс) {
        out.innerHTML = `${esc(ГРАНИЦИ.име)} на бебе до 2 години е между <strong>${ГРАНИЦИ.мин}</strong> и <strong>${ГРАНИЦИ.макс}</strong> см. „${esc(vi.value)}“ е извън тях — сигурно е сбъркан клавиш. Провери числото и опитай пак. 💜`;
        box.innerHTML = '';
        vi.focus(); vi.select();
        return;
      }
      // Същото като при теглото: без пол не смятаме по чужда крива.
      if (!baby.sex || (baby.sex !== 'boy' && baby.sex !== 'girl')) {
        out.innerHTML = 'Кажи ми първо момче ли е, или момиче — кривите на СЗО са различни за двете. Изборът е в картата „Профилът на бебето“ — първата в тази стая. 💜';
        box.innerHTML = '';
        return;
      }
      const tbl = (metric === 'len' ? D.whoLen : D.whoHead)[baby.sex === 'boy' ? 'boys' : 'girls'];
      const p3 = interp(tbl.p3, age), p50 = interp(tbl.p50, age), p97 = interp(tbl.p97, age);
      const ymin = metric === 'len' ? 42 : 29, ymax = metric === 'len' ? 98 : 55;
      // мини графика
      const W = 300, H = 170, pl = 30, pr = 10, pt = 10, pb = 20;
      const X = m => pl + (m / 24) * (W - pl - pr);
      const Y = v => pt + (1 - (v - ymin) / (ymax - ymin)) * (H - pt - pb);
      let svg = `<svg viewBox="0 0 ${W} ${H}" class="bb-chart">`;
      [['p3', '#a8cdec'], ['p50', '#f291bd'], ['p97', '#a8cdec']].forEach(([b2, col]) => {
        const pts = M.map(m => `${X(m)},${Y(tbl[b2][M.indexOf(m)])}`).join(' ');
        svg += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${b2 === 'p50' ? 2.4 : 1.6}" opacity="${b2 === 'p50' ? 1 : 0.75}"/>`;
      });
      [0, 6, 12, 18, 24].forEach(m => svg += `<text x="${X(m)}" y="${H - 5}" class="bb-ax" text-anchor="middle">${m}м</text>`);
      svg += `<circle cx="${X(Math.min(24, age))}" cy="${Y(Math.max(ymin, Math.min(ymax, val)))}" r="7" fill="#fff" stroke="#e56ba4" stroke-width="2.5"/></svg>`;
      box.innerHTML = svg;
      const nm = baby.name || 'Бебето';
      // 🔴 04.08 (обиколка, стая Моето бебе): картата има превключвател между
      //    РЪСТ и ОБИКОЛКА НА ГЛАВАТА, таблицата се сменя вярно — но присъдата
      //    не гледаше `metric` изобщо. Един и същи текст се изричаше и за
      //    двете. За ръста „над 97-ия — юначище!“ е вярно и топло. За главата
      //    е обратното на вярното: и над 97-ия, и под 3-ия са точно двете
      //    числа, които се показват на педиатър, а не се поздравяват.
      //    Приложението го знае другаде — mb-font вдига 🚨 за напрегната
      //    фонтанела. Тук същата анатомия получаваше „юначище“.
      //    Освен това не можем да обещаваме какво „ще потвърди“ лекарят.
      let msg;
      if (metric === 'head') {
        if (val < p3 || val > p97) {
          msg = (val < p3 ? 'под 3-ия' : 'над 97-ия') + ' перцентил. Обиколката на главата се чете само заедно с предишните мерения — покажи това число на педиатъра на следващия преглед. Това е негова работа, не моя.';
        } else if (val < p50) msg = `между 3-ия и 50-ия перцентил — в обичайните граници.`;
        else msg = `между 50-ия и 97-ия перцентил — в обичайните граници.`;
      } else if (val < p3) msg = `под 3-ия перцентил — по-мъничко от повечето връстници. Ако върви по СВОЯТА крива, често е нормално — сподели с педиатъра.`;
      else if (val > p97) msg = `над 97-ия перцентил — юначище! Кажи го и на педиатъра, за да го впише в кривата.`;
      else if (val < p50) msg = `между 3-ия и 50-ия перцентил — напълно в нормата.`;
      else msg = `между 50-ия и 97-ия перцентил — напълно в нормата.`;
      out.innerHTML = `${esc(nm)}: <strong>${esc(val)} см</strong> на ${Math.round(age)} м. — ${msg}<br><span class="bb-note">Ориентир по СЗО. Официалното мерене прави педиатърът.</span>`;
      // 4.2.4: досега картата смяташе и забравяше. Ръстът се пази, за да има
      // от какво да порасне „линията на стената“ (rooms14) и Реката.
      // 🔴 05.08 (одит г08, №14): записът стоеше ЗАД `metric === 'len'` — тоест
      //    обиколката на главата се смяташе, светваше веднъж и изчезваше. А
      //    присъдата отгоре сама казва, че тя „се чете само заедно с предишните
      //    мерения“. Искахме история, а отказвахме да я пазим. Сега и главата
      //    си има ключ.
      const ключ = metric === 'len' ? 'bl_growth_len' : 'bl_growth_head';
      // ПРЯСНО от паметта при всяко натискане — не веднъж при рисуването
      const h = load(ключ, []);
      // 🔴 05.08 (скептик 14): числото вече се ЗАПИСВАШЕ, но никой не го ЧЕТЕШЕ —
      //    ръстът има „Ръстът на стената“ (rooms14), главата нямаше нищо. Тоест
      //    присъдата отгоре обещаваше „чете се само заедно с предишните мерения“,
      //    а предишните бяха невидими: пазени, вместо изхвърляни, но пак безполезни.
      //    Показваме ги ТУК, до самото число — за да има какво да покаже на лекаря.
      //    Четем ПРЕДИ push, затова „предишните“ наистина са предишните.
      // 🟠 11.08 (обиколка, ИЗМЕРЕНО): предишните мерения се показваха САМО за
      //    главата. Ръстът се записваше и мълчеше — а точно той е числото, което
      //    мама изчита пред педиатъра. Сега и двете си показват историята.
      const поДата = {};
      // 21.11 (instrumenti_funkc_proba): днешното се ЗАМЕНЯ долу — поправка 65 → 66 в същия
      //    ден показваше сгрешеното 65 като „предишно мерене“ за педиатъра. Само минали дни.
      const днесП = today();
      h.forEach(x => { if (x && x.d !== днесП) поДата[x.d] = x; });   // едно мерене на ден
      const преди = Object.values(поДата).slice(-4);
      if (преди.length) {
        const ред = преди.map(x => `${esc(x.v)} см (${esc(x.d)})`).join(' · ');
        out.innerHTML += metric === 'head'
          ? `<br><span class="bb-note">Предишните мерения на главата: ${ред} — покажи ги на педиатъра заедно, не поотделно.</span>`
          : `<br><span class="bb-note">Предишните мерения на ръста: ${ред}.</span>`;
      }
      // 🟠 11.08 (обиколка, ИЗМЕРЕНО): всяко натискане БУТАШЕ нов запис. Пет
      //    натискания, докато мама намери верния номер, правеха пет записа за
      //    един ден; „Ръстът на стената" ги чертаеше и петте, а таванът от 24
      //    места изяждаше истинската история за месеци назад. Едно мерене на
      //    ден: днешното се ЗАМЕНЯ, не се трупа.
      const дн = today();
      const нов = { d: дн, m: Math.round(age * 10) / 10, v: Math.round(val * 10) / 10 };
      const предишноДнес = h.filter(x => x && x.d === дн).slice(-1)[0];
      const без = h.filter(x => !x || x.d !== дн);
      без.push(нов);
      // 🔴 25.08 (dev/lazhliv_uspeh.js): отговорът се хвърляше и „✔ Записано за
      //    днес" излизаше и при пълна памет. `save` тук вече вика BL_ZAPIS_PADNA
      //    (extras.js:13) — остава само да НЕ лъжем: без надпис, без бутон „Отмени"
      //    за запис, който го няма. Числото горе (перцентилът) си остава на екрана.
      const записан = save(ключ, без.slice(-24));
      if (!записан) return;
      // Обратна връзка + път назад: записът е тих, но не невидим.
      действие.innerHTML = '';
      действие.appendChild(el('span', 'bb-saved', '✔ Записано за днес — ще го намериш и следващия път.'));
      const отмени = el('button', 'jr-chip', '↩️ Отмени записа'); отмени.type = 'button';
      отмени.style.minHeight = '44px';
      отмени.addEventListener('click', () => {
        const сега = load(ключ, []).filter(x => !x || x.d !== дн);
        if (предишноДнес) сега.push(предишноДнес);            // връщаме каквото е било преди натискането
        // Същото и назад: ако връщането не се запише, не казваме „Върнах го".
        if (!save(ключ, сега.slice(-24))) return;
        действие.innerHTML = '';
        действие.appendChild(el('span', 'bb-saved', предишноДнес
          ? '↩️ Върнах предишното мерене за днес (' + esc(String(предишноДнес.v)) + ' см).'
          : '↩️ Записът е махнат. Числото горе остава само за поглед.'));
      });
      действие.appendChild(отмени);
    });
    // 20.12 (обиколка G1.17): попълнената възраст стоеше като голо „9“ → видим надпис над полето
    const миПоле = el('label', 'pl-fld'); миПоле.appendChild(el('span', 'pl-fld-t', 'Възраст (месеци)')); миПоле.appendChild(mi);
    c.appendChild(mrow); c.appendChild(vi); c.appendChild(миПоле); c.appendChild(btn); c.appendChild(box); c.appendChild(out); c.appendChild(действие);
    return c;
  }

  // ═══════════ 🔒 ПИН ЗА ДНЕВНИКА ═══════════
  //
  // М−2 (одит 6): ПИН-ът се пазеше като ЧИСТ ТЕКСТ в bl_pin. Всеки, който
  // отвори конзолата, го четеше за 2 секунди — и той пътуваше в резервното
  // копие. Сега се пази само отпечатък (PBKDF2 + сол, 150 000 обиколки).
  //
  // ЧЕСТНО ЗА ГРАНИЦИТЕ: 4 цифри са само 10 000 възможности. Отпечатъкът
  // спира ЧЕТЕНЕТО, но човек с телефона и много търпение би ги пробвал.
  // Затова ключалката е ПЕРДЕ, не сейф — и текстът към мама го казва така,
  // вместо да ѝ обещава „никой не го вижда“.

  const b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));

  async function hashPin(pin, saltB64) {
    const enc = new TextEncoder();
    const salt = Uint8Array.from(atob(saltB64), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, key, 256);
    return b64(bits);
  }

  async function setPin(pin) {
    const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
    // 32 · 8.12: изборът „и Жената в мен“ живее в същия запис (bl_pin_h не влиза в копието — като самия ПИН)
    const стар = load('bl_pin_h', null);
    save('bl_pin_h', Object.assign({ s: salt, h: await hashPin(pin, salt) }, стар && стар.wm === false ? { wm: false } : {}));
    localStorage.removeItem('bl_pin');           // старият чист текст си отива
  }

  async function checkPin(pin) {
    const rec = load('bl_pin_h', null);
    if (!rec || !rec.s) return false;
    return (await hashPin(pin, rec.s)) === rec.h;
  }

  function hasPin() { return !!(load('bl_pin_h', null) || load('bl_pin', '')); }

  // Миграция: заварена ключалка от чист текст → отпечатък, тихо, при старта
  (async () => {
    const old = load('bl_pin', '');
    if (old && !load('bl_pin_h', null)) { await setPin(String(old)); }
  })();

  let pinOkThisSession = false;
  // 🔒 15.09 (E2E „родила“, RODILA-2, възпроизведено): „Заключено! Ще пита за ПИН при всяко
  //   влизане“ — а Дневникът оставаше отключен до рестарт (pinOkThisSession живееше цялата
  //   сесия). На телефон приложението почти не се рестартира. Сега ключалката пада обратно,
  //   щом стаята се затвори или приложението отиде във фона — точно както обещава текстът.
  try {
    const ov = document.getElementById('roomOverlay');
    if (ov && window.MutationObserver) new MutationObserver(() => { if (ov.hidden) pinOkThisSession = false; })
      .observe(ov, { attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pinOkThisSession = false; });
  } catch (e) {}
  // 3.1: общият питач — и Дневникът, и Тайните минават през ЕДНА ключалка
  function pinAsk(title, onOk) {
    if (!hasPin() || pinOkThisSession) { onOk(); return false; }
    let ov = document.getElementById('pinOverlay');
    if (!ov) {
      ov = el('div', 'br-overlay'); ov.id = 'pinOverlay';
      ov.innerHTML = `<div class="br-box pin-box"><p class="pin-title"></p>
        <div class="pin-dots" id="pinDots"><span></span><span></span><span></span><span></span></div>
        <div class="pin-pad" id="pinPad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(d => d === ''
          // ♿ 11.08 (обиколка, ИЗМЕРЕНО): дупката в клавиатурата беше ИСТИНСКИ
          //   бутон — фокусируем, без надпис, и натискането му не правеше нищо.
          //   Четецът го обявяваше като „бутон“, а пръстът улучваше мълчание.
          ? '<span aria-hidden="true"></span>'
          : `<button type="button" data-d="${d}"${d === '⌫' ? ' aria-label="Изтрий последната цифра"' : ''}>${d}</button>`).join('')}</div>
        <p class="pin-msg" id="pinMsg" role="status" aria-live="polite"></p>
        <button class="jr-chip" id="pinCancel" type="button">Отказ</button>
        <button class="pin-forgot" id="pinForgot" type="button" hidden>Забравих ПИН-а</button>
        <div class="pin-exit" id="pinExit" hidden></div></div>`;
      document.body.appendChild(ov);
    }
    ov.hidden = false;
    ov.querySelector('.pin-title').textContent = title || '🔒 Заключено';
    let cur = '';
    let грешки = 0;                                // 3 опита → показваме изхода
    const dots = ov.querySelectorAll('#pinDots span');
    const съобщ = ov.querySelector('#pinMsg');
    if (съобщ) съобщ.textContent = '';
    const drawDots = () => dots.forEach((d, i) => d.classList.toggle('f', i < cur.length));
    drawDots();
    ov.querySelector('#pinPad').onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset.d;
      if (d === '⌫') cur = cur.slice(0, -1);
      else if (d !== '' && cur.length < 4) cur += d;
      drawDots();
      if (cur.length === 4) {
        const опит = cur;
        cur = '';                                  // веднага, за да не се трупа
        // проверката вече е асинхронна (150 000 обиколки ≈ една мигновение)
        // 🔒 15.09: crypto.subtle съществува САМО на защитен адрес (https://).
        //   Без него проверката гърмеше, точките се изчистваха и нищо не се
        //   случваше — майката не знаеше защо дневникът не се отваря.
        const вярно = await checkPin(опит).catch(() => null);
        if (вярно === null) { drawDots(); if (съобщ) съобщ.textContent = 'Не мога да проверя ПИН-а на този адрес — отвори приложението на адрес с катинарче (https://).'; return; }
        if (вярно) { pinOkThisSession = true; ov.hidden = true; if (съобщ) съобщ.textContent = ''; onOk(); }
        else {
          drawDots();
          const box = ov.querySelector('.pin-box');
          box.classList.add('shake'); setTimeout(() => box.classList.remove('shake'), 500);
          // 🟠 11.08 (обиколка): единственият отговор на сгрешен ПИН беше
          //    разтърсването. А extras.css го гаси при prefers-reduced-motion —
          //    тоест на телефон с намалено движение сгрешеният ПИН не даваше
          //    НИЩО: нито дума, нито трепване. Мама не знае дали е бутнала.
          if (съобщ) съобщ.textContent = 'Не е този ПИН. Опитай пак.';
          if (++грешки >= 3) {
            ov.querySelector('#pinForgot').hidden = false;
            if (съобщ) съобщ.textContent = 'Не е този ПИН. Ако си го забравила — има изход отдолу.';
          }
        }
      }
    };
    ov.querySelector('#pinCancel').onclick = () => { ov.hidden = true; };

    // 🔑 05.08 — ИЗХОДЪТ. Картата „Ключалка на дневника“ живее ВЪТРЕ в
    //    „Дневник на мама“ — тоест зад самата ключалка. Забравеше ли ПИН-а,
    //    майката губеше дневника си завинаги, а собственият ни текст ѝ го
    //    казваше едва след като вече е заключила.
    //    Затова: след три опита се показва честен изход. Ключалката пази
    //    ШЕСТ ключа — те си отиват с нея, иначе изходът щеше да е задна
    //    врата за всеки, взел телефона. Останалото остава непокътнато.
    //
    // 🔴 11.08 (обиколка като майка, Дневник): изходът триеше само ТРИ от
    //    ключовете. А катинарът (secrets.js) и двете резервни копия
    //    (profile.js, rooms2.js) пазят ШЕСТ: + „Яростта, която има адрес“,
    //    „Майка ми“ и „Моите пари“. Тоест всеки, взел телефона, натискаше
    //    „Забравих ПИН-а“ → „Махни ключалката“ и ги четеше — точно задната
    //    врата, която текстът тук обещава, че НЕ съществува. Списъкът вече
    //    е същият като на катинара.
    const ЗАД_КЛЮЧАЛКАТА = ['bl_wm_diary', 'bl_wm_confess', 'bl_wm_sins',
      'bl_wm_rage', 'bl_wm_maika', 'bl_wm_money'];
    const forgot = ov.querySelector('#pinForgot');
    const exitBox = ov.querySelector('#pinExit');
    forgot.hidden = true; exitBox.hidden = true; exitBox.innerHTML = '';
    forgot.onclick = () => {
      forgot.hidden = true; exitBox.hidden = false;
      // 33 · ПИН: при заключена „Жената в мен“ изходът беше задна врата към нея — ключалката се махаше, а писмата,
      //   списъците и отговорите там оставаха за всеки, взел телефона. Сега си отиват и те — и мама го чете, преди да натисне.
      //   ПЪТ НАЗАД: wmКлючове = [] (копие extras_predi_pin.js).
      const wmКлючове = wmЗаключва() ? Object.keys(localStorage).filter(k => /^bl_wm_/.test(k) && ЗАД_КЛЮЧАЛКАТА.indexOf(k) < 0) : [];
      exitBox.innerHTML = '<p>Ключалката може да се махне — но тя пази дневничето, ' +
        'изповедите, „греховете“, яростта, реда за майка ти и парите ти' +
        (wmКлючове.length ? ', а също <strong>всичко в „Жената в мен“</strong>: писмата, списъците, комплиментите и отговорите ти там' : '') + '. ' +
        '<strong>Те си отиват с нея — всичките.</strong> ' +
        'Иначе всеки, взел телефона ти, щеше да ги прочете със същия бутон.</p>' +
        '<p>Всичко останало в приложението остава.</p>';
      const да = el('button', 'jr-btn', 'Махни ключалката и това, което пази');
      да.type = 'button';
      const не = el('button', 'jr-chip', 'Не, ще опитам пак'); не.type = 'button';
      не.onclick = () => { exitBox.hidden = true; exitBox.innerHTML = ''; грешки = 0; if (съобщ) съобщ.textContent = ''; };
      да.onclick = () => {
        ['bl_pin_h', 'bl_pin'].concat(ЗАД_КЛЮЧАЛКАТА, wmКлючове)
          .forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
        pinOkThisSession = true;
        ov.hidden = true;
        onOk();
      };
      exitBox.appendChild(да); exitBox.appendChild(не);
    };
    return true;
  }
  // 32 · 8.12 (одит): новите записи в „Жената в мен“ (bl_wm_*: отговори, писма, комплименти, списъци) стоят в
  //   стая без ключалка. При сложен ПИН и тя е зад него — по подразбиране да, мама може да го махне в картата.
  //   ПЪТ НАЗАД: заключенаЛи → само `стая === 'Дневник на мама'` (копие extras_predi_v28.js).
  function wmЗаключва() { const r = load('bl_pin_h', null); return !(r && r.wm === false); }
  function заключенаЛи(стая) {
    if (!hasPin() || pinOkThisSession) return false;
    return стая === 'Дневник на мама' || (стая === 'Жената в мен' && wmЗаключва());
  }
  function pinGate(room, onOk) {
    if (!заключенаЛи(room)) return false;
    return pinAsk(room === 'Дневник на мама' ? '🔒 Дневникът е заключен' : '🔒 „Жената в мен“ е заключена', onOk);
  }
  window.BL_PIN = { gate: pinGate, ask: pinAsk, has: hasPin, unlocked: () => pinOkThisSession,
    стая: заключенаЛи, тайно: () => hasPin() && !pinOkThisSession };

  function pinCard() {
    const c = card('Ключалка на дневника 🔒 <span class="jr-sub">4 цифри — за любопитни очи</span>');
    const cur = hasPin();
    const inp = el('input', 'jr-word'); inp.type = 'password'; inp.maxLength = 4; inp.inputMode = 'numeric'; inp.placeholder = cur ? 'Нов ПИН (или празно за махане)…' : 'Избери 4 цифри…';
    inp.autocomplete = 'off'; inp.style.minHeight = '44px';
    const b = el('button', 'jr-btn', cur ? 'Смени / махни ключалката' : 'Заключи 🔒'); b.type = 'button';
    const st = el('p', 'jr-privacy', cur ? 'Дневникът е заключен. ✔' : 'Без ключалка в момента.');
    st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite');   // 33 · ПИН: четецът казва „Заключено!“ / „махната“
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); b.click(); } });
    b.addEventListener('click', async () => {
      const v = inp.value.trim();
      if (!v) {
        // 🟡 11.08 (обиколка, ИЗМЕРЕНО): при празно поле и БЕЗ сложена ключалка
        //    бутонът „Заключи 🔒" отговаряше „Ключалката е махната." — маха
        //    нещо, което го няма, и не прави това, което пише на него. Мама
        //    остава с чувството, че е заключила. Празното поле сега значи
        //    „махни" само когато наистина има какво да се маха.
        if (!hasPin()) { st.textContent = 'Напиши 4 цифри в полето и пак натисни — тогава дневникът се заключва. 😊'; inp.focus(); return; }
        localStorage.removeItem('bl_pin_h'); localStorage.removeItem('bl_pin');
        st.textContent = 'Ключалката е махната. Записаното си остава на място. ✔'; b.textContent = 'Заключи 🔒'; inp.value = ''; return;
      }
      if (!/^\d{4}$/.test(v)) { st.textContent = 'Точно 4 цифри, миличка. 😊'; inp.focus(); inp.select(); return; }
      b.disabled = true;
      // 🔒 15.09: без защитен адрес (https://) setPin гърмеше, редът
      //   b.disabled = false не се изпълняваше и бутонът оставаше сив
      //   ЗАВИНАГИ — без дума, а ПИН не беше записан.
      try { await setPin(v); }
      catch (e) {
        b.disabled = false;
        st.textContent = 'Ключалката не можа да се сложи — отвори приложението на адрес с катинарче (https://). Записаното ти е на място. 💜';
        return;
      }
      b.disabled = false;
      pinOkThisSession = true;
      st.textContent = 'Заключено! Ще пита за ПИН при всяко влизане. ✔';
      b.textContent = 'Смени / махни ключалката'; inp.value = '';
    });
    c.appendChild(inp); c.appendChild(b); c.appendChild(st);
    // 32 · 8.12: и „Жената в мен“ зад същия ПИН (по подразбиране да)
    const wmР = el('label', 'v32d-pin-wm');
    const wmК = el('input'); wmК.type = 'checkbox'; wmК.checked = wmЗаключва();
    wmР.appendChild(wmК); wmР.appendChild(el('span', '', '🌷 Заключвай и „Жената в мен“ — писмата, списъците и отговорите ти там'));
    // 33 · ПИН: отметката следва истината — махнат и сложен наново ПИН заключва и „Жената в мен“, а отметката стоеше празна
    const wmПокажи = () => { wmР.hidden = !hasPin(); wmК.checked = wmЗаключва(); };
    wmК.addEventListener('change', () => {
      const r = load('bl_pin_h', null); if (!r) return;
      if (wmК.checked) delete r.wm; else r.wm = false;
      save('bl_pin_h', r);
      st.textContent = wmК.checked ? 'И „Жената в мен“ е зад ключалката. ✔' : 'Само Дневникът е заключен. ✔';
    });
    new MutationObserver(wmПокажи).observe(st, { childList: true, characterData: true, subtree: true });   // ПИН сложен/махнат → редът се показва/скрива
    wmПокажи(); c.appendChild(wmР);
    // Честно за границите — вместо обещание, което не можем да удържим
    c.appendChild(el('p', 'jr-privacy',
      'Ключалката е <strong>перде, не сейф</strong>: спира любопитен поглед, но не пази от човек, който наистина се е захванал с телефона ти. Самият ПИН не се пази никъде — от него остава само отпечатък. И той <strong>не влиза</strong> в резервното копие.'));
    // 3.1.4: предупреждението ПРЕДИ, не след
    c.appendChild(el('p', 'jr-privacy',
      '⚠️ <strong>Забравиш ли го — никой не може да ти го върне</strong>, защото никъде го няма. Има само един път назад: след три опита се появява „Забравих ПИН-а“ и ключалката се маха — но заедно с всичко, което пази: дневничето, изповедите, „греховете“, яростта, реда за майка ти и парите ти, а с отметката отгоре — и всичко в „Жената в мен“. Затова избери цифри, които няма да забравиш и след безсънна нощ.'));
    return c;
  }

  // ═══════════ 🎤 ГЛАСОВ ВХОД в чата ═══════════

  function initMic() {
    // 22.12 план 32 · поправка 11: гласът иначе отива към сървъра на Google, а на екрана пише „само на телефона“. ПЪТ НАЗАД: window.BL_DIKTOVKA = true
    const SR = window.BL_DIKTOVKA === true ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
    const form = document.getElementById('roForm');
    if (!SR || !form || document.getElementById('roMic')) return;
    const mic = el('button', 'ro-mic', '🎤'); mic.type = 'button'; mic.id = 'roMic'; mic.setAttribute('aria-label', 'Говори');
    form.insertBefore(mic, form.querySelector('button[type="submit"]'));
    let rec = null;
    mic.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = 'bg-BG'; rec.interimResults = false;
      mic.classList.add('rec');
      let чуто = false;
      rec.onresult = e => {
        чуто = true;
        const поле = document.getElementById('roInput');
        if (!поле) return;
        поле.value = e.results[0][0].transcript;
        // някои полета слушат за 'input', за да отключат изпращането
        поле.dispatchEvent(new Event('input', { bubbles: true }));
        поле.focus();
      };
      rec.onend = () => {
        mic.classList.remove('rec'); rec = null;
        // 🟠 11.08 (обиколка, ИЗМЕРЕНО с отказан достъп): микрофонът се палеше,
        //    гаснеше и МЪЛЧЕШЕ. Мама натиска, нищо не се появява в полето, и
        //    няма как да разбере дали не е чуло, или изобщо не работи.
        if (!чуто) fx().cheer('Не чух нищо. Ако телефонът пита за микрофона — разреши му, или просто пиши 💜');
      };
      rec.onerror = ev => {
        чуто = true;                                   // onend да не каже второ съобщение
        mic.classList.remove('rec'); rec = null;
        fx().cheer((ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed'))
          ? 'Микрофонът е забранен за приложението. Може да пишеш на ръка — става същото 💜'
          : 'Гласът не се получи този път. Пиши ми и така 💜');
      };
      try { rec.start(); } catch (e) { mic.classList.remove('rec'); rec = null; fx().cheer('Гласът не тръгна. Пиши ми и така 💜'); }
    });
  }

  // ═══════════ 🎂 „ДНЕС“ добавки: месечнина, имен ден, инсталиране ═══════════

  window.BL_TODAY_EXTRAS = function (baby, a) {
    let html = '';
    if (baby.birth && a && a.ym > 0 && a.days === 0) {
      // клиентски тест 21.07: банерът в „Днес" вече обявява месечнината — този чип
      // остава само за ДЕЙСТВИЕТО (споделяне), без да повтаря същия текст.
      // 32 · 2.Н19: има ли месечна снимка — картата е с нея; няма ли — „📸 Снимай я сега“ води до слота във Фото-лентата
      const иМаСн = !!(load('bl_photos', {}) || {})[a.ym];
      html += иМаСн ? `<button class="td-chip td-accent" data-x="bday">📤 Сподели месечнината 🎂</button>`
        : `<button class="td-chip td-accent" data-x="bday">📸 Направи снимката за месеца · ${a.ym} м. 🎂</button>`;
    }
    // 3.3.3: веднъж, само ако мама е зървала стая 8, но не си е дала датата
    const посетени = load('bl_room_visited', {});
    // 🟠 11.08 (известният клас дефекти): флагът се вдигаше ТУК — при сглобяване
    //    на текста, преди чипът да е стигнал до екрана. „Днес" се пре-рисува и
    //    се чисти от няколко модула; хванах случай, в който флагът вече беше
    //    `true`, а чипа го нямаше никъде в страницата. Тоест единствената
    //    покана мама да си каже рождената дата изгаря, без да я е видяла.
    //    Отбелязваме го чак в BL_TODAY_BIND — там чипът е доказано на екрана.
    if (посетени['Жената в мен'] && !(load('bl_me', {}).birth) && !load('bl_bday_ask_shown', false)) {
      html += `<button class="td-chip" data-x="mebday">🎂 Кога си родена? Отключва хороскопа и числото ти</button>`;
    }
    if (baby.name && D.names) {
      const now = new Date();
      const key = now.getDate() + ' ' + ['ян', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'][now.getMonth()];
      const all = D.names.girl.concat(D.names.boy);
      // 32 · 2.Н26: денят идва от профила (bl_baby.namedayD „6-12“), иначе от списъка; 3 дни по-рано — напомняне с картичка
      const ден = имендДен(baby, all);
      const hit = ден ? ден.dd === now.getDate() && ден.mm === now.getMonth() + 1 : all.find(x => x.n.toLowerCase() === baby.name.toLowerCase() && x.d === key);
      if (hit) html += `<button class="td-chip td-accent" data-x="nameday">🎉 Честит имен ден, ${esc(baby.name)}!</button>`;
      else if (ден) {
        const сега0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let сл = new Date(now.getFullYear(), ден.mm - 1, ден.dd); if (сл < сега0) сл = new Date(now.getFullYear() + 1, ден.mm - 1, ден.dd);
        const сл_дни = Math.round((сл - сега0) / 86400000);
        if (сл_дни >= 1 && сл_дни <= 3) html += `<button class="td-chip" data-x="nameday">🎉 ${сл_дни === 1 ? 'Утре' : 'След ' + сл_дни + ' дни'} е имен ден на ${esc(baby.name)} · картичка</button>`;
      }
    }
    // 32 · 2 Ново 9: 5 дни преди празника — „🎄 Картичка за Коледа със снимка?“
    празнициСкоро(5).slice(0, 1).forEach(п => {
      html += `<button class="td-chip${п.след === 0 ? ' td-accent' : ''}" data-x="praz" data-p="${п.к}">${п.е} Картичка за ${п.име} със снимка${baby.name ? ' на ' + esc(baby.name) : ''}?</button>`;
    });
    // 32 · 2 Ново 7: Родът — 3 дни по-рано „В петък е рожденият ден на баба Мария · карта със снимка на Алекс“ (rod.js)
    if (window.BL_ROD) BL_ROD.предстоящи(3).slice(0, 2).forEach((п, i) => {
      html += `<button class="td-chip${п.след === 0 ? ' td-accent' : ''}" data-x="rod" data-rod="${i}">${п.вид === 'рожден' ? '🎂' : '🎉'} ${esc(BL_ROD.изречение(п))} · карта със снимка${baby.name ? ' на ' + esc(baby.name) : ''}</button>`;
    });
    // 25.11 (одит A-26): чипът повтаряше акордеона „Добави ме на телефона“ — махнат. Обработката на data-x="install" остава. ПЪТ НАЗАД: върни реда с „📲 Добави ме на екрана си“.
    return html;
  };
  // 32 · 2.Н26: имен ден — от профила (namedayD „ДД-ММ“) или от списъка D.names („6 дек“)
  function имендДен(baby, all) {
    const м = /^(\d{1,2})-(\d{1,2})$/.exec(String(baby.namedayD || ''));
    if (м) return { dd: +м[1], mm: +м[2] };
    const МС = ['ян', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
    const х = (all || []).find(x => x.n.toLowerCase() === String(baby.name || '').toLowerCase() && /^\d{1,2} \S+$/.test(x.d || ''));
    if (!х) return null;
    const [d, мм] = х.d.split(' '); const и = МС.indexOf(мм); return и < 0 ? null : { dd: +d, mm: и + 1 };
  }
  window.BL_IMEN_DEN = { ден: b => имендДен(b, D && D.names ? D.names.girl.concat(D.names.boy) : []) };
  // 32 · 2 Ново 9: празниците — Коледа, Баба Марта, Бабинден и православният Великден (Мийъс, юлиански → григориански +13 дни;
  //    сверено за 2023–2030: 16.04, 05.05, 20.04, 12.04, 02.05, 16.04, 08.04, 28.04). ПЪТ НАЗАД: махни BL_PRAZNICI и чиповете „praz“.
  function великден(y) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7; const m = Math.floor((d + e + 114) / 31), ден = ((d + e + 114) % 31) + 1; const j = new Date(y, m - 1, ден); j.setDate(j.getDate() + 13); return j; }
  const ПРАЗНИЦИ = [
    { к: 'коледа', е: '🎄', име: 'Коледа', дата: y => new Date(y, 11, 25), заг: 'Весела Коледа!', под: и => 'от ' + и + ' с обич' },
    { к: 'марта', е: '🧶', име: 'Баба Марта', дата: y => new Date(y, 2, 1), заг: 'Честита Баба Марта!', под: и => 'Бъдете живи и здрави · ' + и },
    { к: 'бабинден', е: '💐', име: 'Бабинден', дата: y => new Date(y, 0, 21), заг: 'Честит Бабинден!', под: и => 'на най-милата баба · от ' + и },
    { к: 'великден', е: '🥚', име: 'Великден', дата: великден, заг: 'Христос воскресе!', под: и => 'Честит Великден от ' + и }
  ];
  function празнициСкоро(n) {
    const д0 = new Date(); д0.setHours(0, 0, 0, 0); const out = [];
    ПРАЗНИЦИ.forEach(п => { for (const y of [д0.getFullYear(), д0.getFullYear() + 1]) { const д = п.дата(y); д.setHours(0, 0, 0, 0); const след = Math.round((д - д0) / 864e5); if (след >= 0 && след <= n) { out.push(Object.assign({ след, д }, п)); break; } } });
    return out.sort((a, b) => a.след - b.след);
  }
  window.BL_PRAZNICI = { великден, празнициСкоро, ПРАЗНИЦИ };
  // 32 · 2.Н19/Н26: картичка със снимка (месечната / любимата / последната) — BL_FIZ; няма снимка → старата емоджи-карта
  async function картичкаСъсСнимка(b, img, заглавие, подзаглавие, файл, резерва, рамка) {
    if (!img || !window.BL_FIZ) { shareFrom(b, резерва); return; }
    const стар = b.textContent; b.disabled = true; b.textContent = 'Правя картата… ⏳';
    try { const blob = await BL_FIZ.картичка(img, { заглавие, подзаглавие, име: getBaby().name || '', рамка }); await BL_FIZ.запази(blob, файл); }
    catch (e) { shareFrom(b, резерва); }
    b.disabled = false; b.textContent = стар;
  }
  function последнаСнимка() {
    try { const вс = (window.BL_ALBUMI && BL_ALBUMI.всички()) || []; const с = вс.filter(x => x.вид !== 'чакането' && x.вид !== 'ти в кадъра'); const л = с.filter(x => x.f); const сорт = сп => сп.slice().sort((x, y) => (+y.д || 0) - (+x.д || 0)); return (сорт(л)[0] || сорт(с)[0] || {}).img || null; } catch (e) { return null; }
  }
  window.BL_TODAY_BIND = function (container, baby, a) {
    // подканата се брои за „показана" ЧАК когато е наистина в страницата
    if (container.querySelector('[data-x="mebday"]')) save('bl_bday_ask_shown', true);
    container.querySelectorAll('[data-x]').forEach(b => {
      if (b._blBound) return;                     // втори bind по същия чип не удвоява действието
      b._blBound = true;
      b.addEventListener('click', () => {
      const x = b.dataset.x;
      if (x === 'bday') {
        fx().confetti(b);
        // прясно от паметта: името може да е сменено, откакто „Днес" е рисувано
        const св = getBaby();
        const заг = (св.name || baby.name || 'Бебето') + ' на ' + a.ym + (a.ym === 1 ? ' месец!' : ' месеца!');
        const снМ = (load('bl_photos', {}) || {})[a.ym];
        if (снМ) картичкаСъсСнимка(b, снМ, заг, 'Времето лети, любовта расте 💜', заг.replace('!', ''), { emoji: '🎂', title: заг, sub: 'Времето лети, любовта расте 💜' });
        else if (window.MamaHelper) {
          // 2.Н19: няма снимка за месеца → Фото-лентата, слотът на този месец светва и се отваря
          MamaHelper.open('Моето бебе');
          setTimeout(() => {
            const к = [...document.querySelectorAll('#roRoom section.jr-card')].find(s => /Фото-лента/.test(s.dataset.blkey || '')); if (!к) return;
            if (к.classList.contains('folded')) { const фб = к.querySelector('.fold-btn'); if (фб) фб.click(); }
            const кл = [...к.querySelectorAll('.pho-cell.empty')].find(c => (c.querySelector('.pho-m') || {}).textContent === a.ym + ' м.');
            if (кл) { кл.scrollIntoView({ block: 'center' }); кл.classList.add('v32d-flash'); setTimeout(() => кл.classList.remove('v32d-flash'), 1600); try { кл.click(); } catch (e) {} }
          }, 900);
        }
      }
      if (x === 'nameday') { fx().confetti(b); const т = 'Честит имен ден, ' + (getBaby().name || baby.name) + '!'; картичкаСъсСнимка(b, последнаСнимка(), т, 'От цялото семейство, с обич', т.replace('!', ''), { emoji: '🎉', title: т, sub: 'От цялото семейство, с обич' }, 'имен'); }
      if (x === 'praz') { const п = ПРАЗНИЦИ.find(z => z.к === b.dataset.p); if (п) { const и = getBaby().name || 'бебето'; картичкаСъсСнимка(b, последнаСнимка(), п.заг, п.под(и), п.име + ' ' + и, { emoji: п.е, title: п.заг, sub: п.под(и) }, п.к); } }
      if (x === 'rod' && window.BL_ROD) { const п = BL_ROD.предстоящи(3)[+b.dataset.rod]; if (п) { const т = 'Честит ' + (п.вид === 'рожден' ? 'рожден' : 'имен') + ' ден!'; const под = 'на ' + BL_ROD.етикет(п.ч) + ' · от ' + (getBaby().name || 'бебето') + ' с обич'; картичкаСъсСнимка(b, последнаСнимка(), т, под, т.replace('!', '') + ' ' + BL_ROD.етикет(п.ч), { emoji: п.вид === 'рожден' ? '🎂' : '🎉', title: т, sub: под }); } }
      if (x === 'install' && window.BL_INSTALL) { BL_INSTALL.prompt(); window.BL_INSTALL = null; }
      if (x === 'mebday' && window.MamaHelper) MamaHelper.open('Жената в мен');
      });
    });
    // конфети веднъж на месечнина — НО не двойно: банерът в rooms2 (bl_cheer_day)
    // вече пуска конфети днес, затова тук мълчим, ако той вече е гръмнал (клиентски тест 21.07)
    if (baby.birth && a && a.ym > 0 && a.days === 0 && load('bl_bday_shown', '') !== today() && load('bl_cheer_day', '') !== today()) {
      save('bl_bday_shown', today());
      setTimeout(() => fx().confetti(container), 600);
    }
  };

  // ═══════════ Регистрация на новите карти по стаи ═══════════

  const EXTRAS2 = {
    // (капсули/благодарности/разпускане вече живеят в базовия дневник — без дубли!)
    // breathCard МАХНАТ от Дневника (одит-флот П23, проход 2 №10): calm.js
    // „Дишай с формата" е втора пълна 4-7-8 карта в СЪЩАТА стая — пазим нея
    // (по-новата, план 19). В „Здраве и SOS" breathCard си остава.
    'Дневник на мама': r => { r.appendChild(badgesCard()); r.appendChild(shareMemCard()); r.appendChild(pinCard()); },
    'Моето бебе': r => { r.appendChild(lenHeadCard()); r.appendChild(soundsCard()); },
    // 25.11 (одит G-16 · дъх 4-7-8): „Спокоен дъх 🌬️“ се скрива — същото 4-7-8 живее в „Дишай с формата 🫁“
    //    (calm.js, Дневник). openBreath / window.BL_BREATH остават — pl-zamama.js го отваря отвън.
    //    ПЪТ НАЗАД: window.BL_DVOYNICI_EDNO = false.
    'Здраве и SOS': r => { if (!window.BL_DVOYNICI_EDNO) сложи(r, breathCard()); },
    // 32 · 2 Съкращаване 3: „Сподели споменче“ остава само в Дневника; тук „Първите пъти“ имат своя „🖼️ Карта“ (2.Н12).
    //    ПЪТ НАЗАД: върни „r.appendChild(shareMemCard());“.
    'Развитие и игри': r => { r.appendChild(storyCard()); }
  };
  Object.keys(EXTRAS2).forEach(room => {
    const base = window.ROOM_FEATURES && window.ROOM_FEATURES[room];
    if (base) window.ROOM_FEATURES[room] = root => { base(root); EXTRAS2[room](root); };
  });

  document.addEventListener('DOMContentLoaded', initMic);
})();
