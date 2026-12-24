// ═══════════════════════════════════════════════════════════
// 🎬 ФИЛМЧЕТО (32 · глава 2, Ново 3 и Ново 4) — видео, направено в телефона
//
// BL_FILMCHE.отвори({кадри: [{ид, img, надпис}], режим: 'филм' | 'порасна', заглавие, файл})
//   'филм'    — Албумите: до 60 снимки, бавно приближаване и преливане, надпис на всяка, заглавна и крайна карта.
//   'порасна' — Фото-лентата и коремчето: снимките се сменят на място (0,8 s), мама веднъж ги подравнява с пръст.
//   Звук: избран ИСТИНСКИ запис (песен на мама, звуци на бебето, гласовете на рода) — без машинен глас.
//   canvas → captureStream → MediaRecorder; mp4, ако телефонът го дава, иначе webm. Няма ли MediaRecorder —
//   остава „▶ Покажи на екрана“ вместо счупен запис. Нищо не излиза от телефона (BL_FIZ.запази → сподели/свали).
// Ключ: bl_film_align {ид: {x, y, s}} — подравняването на „Порасна“ (данни, само на телефона).
// ПЪТ НАЗАД: махни <script src="js/filmche.js">; photos.js, extras2.js и rooms18.js викат само през `window.BL_FILMCHE &&`.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } };
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const W = 720, H = 900, FPS = 30;
  const мин = с => Math.floor(с / 60) + ':' + String(Math.floor(с % 60)).padStart(2, '0');

  function типВидео() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported || !HTMLCanvasElement.prototype.captureStream) return '';
    return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      .find(т => { try { return MediaRecorder.isTypeSupported(т); } catch (e) { return false; } }) || '';
  }
  // истинските записи от телефона — песните на мама, звуците на бебето, гласовете на рода, „Още песнички“
  function звуци() {
    const сп = [];
    const от = (ключ, е, име) => (load(ключ, []) || []).forEach(x => { if (x && x.a) сп.push({ е, име: име + (x.label ? ' · ' + x.label : ''), a: x.a, ts: +x.ts || 0 }); });
    от('bl_voice_songs', '🎵', 'песен на мама'); от('bl_baby_sounds', '👶', 'гласчето'); от('bl_voice_rod', '👵', 'родът');
    const lr = load('bl_lull_rec', {}) || {}; Object.keys(lr).forEach(и => { if (typeof lr[и] === 'string' && lr[и]) сп.push({ е: '🎵', име: и, a: lr[и], ts: 0 }); });
    return сп.sort((a, b) => b.ts - a.ts).slice(0, 12);
  }

  function отвори(оп) {
    оп = оп || {};
    const порасна = оп.режим === 'порасна';
    const сурови = (оп.кадри || []).filter(к => к && к.img).slice(0, 60);
    if (сурови.length < 2) return null;
    const бебе = ((load('bl_baby', {}) || {}).name || '').trim();
    const D = порасна ? 0.8 : 2.6, F = порасна ? 0 : 0.7, ЗАГ = порасна ? 0 : 2.2, КРАЙ = порасна ? 1.4 : 1.8;
    const общо = ЗАГ + сурови.length * D + КРАЙ;
    const подр = load('bl_film_align', {}) || {};
    let кадри = [], звук = null, играе = false, запис = null, таймер = null, аудио = null, ак = null, гейн = null, подравнявам = false, ир = 1;

    const ов = el('div', 'v32d-film'); ов.setAttribute('role', 'dialog'); ов.setAttribute('aria-modal', 'true'); ов.setAttribute('aria-label', оп.заглавие || 'Филмче');
    ов.innerHTML =
      '<div class="v32d-film-gore"><button type="button" class="v32d-film-x" aria-label="Затвори филмчето">✕</button><b>' + esc(оп.заглавие || 'Филмче') + '</b><span>' + сурови.length + ' снимки · ' + мин(общо) + '</span></div>' +
      '<div class="v32d-film-ekr"><canvas width="' + W + '" height="' + H + '"></canvas></div>' +
      '<progress class="v32d-film-pr" max="1000" value="0" aria-label="Докъде е филмчето"></progress>' +
      '<p class="v32d-film-st" role="status"></p>' +
      (порасна ? '<div class="v32d-film-podr" hidden><div class="v32d-film-podr-n"><button type="button" class="jr-chip" data-p="-1" aria-label="Предишният кадър">‹</button><span></span><button type="button" class="jr-chip" data-p="1" aria-label="Следващият кадър">›</button></div><label>🔍 <input type="range" min="70" max="180" step="1" aria-label="Мащаб на кадъра"></label><button type="button" class="jr-chip" data-p="0">↺ Нулирай кадъра</button><small>Мести снимката с пръст; миналият кадър личи отдолу.</small></div>' : '') +
      '<div class="v32d-film-zv" role="group" aria-label="Звук"><span>🎶 Звук:</span></div>' +
      '<div class="v32d-film-dolu">' + (порасна ? '<button type="button" class="jr-chip v32d-film-podr-b">✋ Подравни кадрите</button>' : '') + '<button type="button" class="jr-chip v32d-film-igr">▶ Покажи</button><button type="button" class="jr-btn v32d-film-zap">💾 Запази видео</button></div>';
    document.body.appendChild(ов);
    const cv = ов.querySelector('canvas'), x = cv.getContext('2d');
    const пр = ов.querySelector('.v32d-film-pr'), ст = ов.querySelector('.v32d-film-st');
    const игрБ = ов.querySelector('.v32d-film-igr'), запБ = ов.querySelector('.v32d-film-zap');
    const тип = типВидео();
    if (!тип) { запБ.disabled = true; запБ.textContent = 'Записът не се поддържа тук'; ст.textContent = 'Този телефон не записва видео от приложението — гледай го тук с ▶.'; }

    // ── звукът: само истински записи ──
    const зв = ов.querySelector('.v32d-film-zv'); const сп = звуци();
    const чипЗ = (т, з) => { const b = el('button', 'jr-chip' + (з === звук ? ' on' : ''), т); b.type = 'button'; b.setAttribute('aria-pressed', String(з === звук)); b.addEventListener('click', () => { if (запис) return; звук = з; сприИгра(); [...зв.querySelectorAll('.jr-chip')].forEach(ч => { const да = ч === b; ч.classList.toggle('on', да); ч.setAttribute('aria-pressed', String(да)); }); }); return b; };
    зв.appendChild(чипЗ('🔇 без звук', null));
    сп.forEach(з => зв.appendChild(чипЗ(з.е + ' ' + esc(з.име.slice(0, 40)), з)));
    if (!сп.length) зв.appendChild(el('small', '', 'Запиши песен в „Гласови бележки“ — ще звучи тук.'));

    // ── рисуване ──
    function покрий(к, p, alpha, z) {
      const и = к.и; if (!и || !и.naturalWidth) return;
      const а = порасна ? (подр[к.ид] || { x: 0, y: 0, s: 1 }) : { x: 0, y: 0, s: 1 };
      const м = Math.max(W / и.naturalWidth, H / и.naturalHeight) * (z || 1) * (а.s || 1);
      const w = и.naturalWidth * м, h = и.naturalHeight * м;
      x.save(); x.globalAlpha = alpha;
      x.drawImage(и, (W - w) / 2 + (а.x || 0) * W, (H - h) / 2 + (а.y || 0) * H, w, h);
      x.restore();
    }
    function надпис(т, alpha) {
      if (!т) return;
      x.save(); x.globalAlpha = alpha;
      x.font = '600 ' + (порасна ? 54 : 40) + 'px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const ш = x.measureText(т).width + 56, в = порасна ? 84 : 68, хх = W / 2, уу = порасна ? 86 : H - 74;
      x.fillStyle = 'rgba(255, 250, 243, .9)'; x.beginPath(); if (x.roundRect) x.roundRect(хх - ш / 2, уу - в / 2, ш, в, в / 2); else x.rect(хх - ш / 2, уу - в / 2, ш, в); x.fill();
      x.fillStyle = '#3a3350'; x.fillText(т, хх, уу + 2);
      x.restore();
    }
    function карта(горе, долу, е) {
      x.fillStyle = '#fbeef3'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#3a3350'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillText(е, W / 2, H * 0.36);
      x.font = '600 56px Georgia, serif'; x.fillText(горе, W / 2, H * 0.52);
      x.font = '32px sans-serif'; x.fillStyle = '#9a6b86'; x.fillText(долу, W / 2, H * 0.6);
    }
    function рисувай(t) {
      x.fillStyle = '#fffaf3'; x.fillRect(0, 0, W, H);
      if (t < ЗАГ) { карта(оп.заглавие || ('Годината на ' + (бебе || 'бебето')), бебе ? 'с обич, за ' + бебе : 'с обич', '🎈'); const a = Math.min(1, (ЗАГ - t) / 0.5); if (a < 1) { покрий(кадри[0], 0, 1 - a, 1); } return; }
      const тт = t - ЗАГ; const i = Math.floor(тт / D);
      if (i >= кадри.length) {
        const к = кадри[кадри.length - 1]; покрий(к, 1, 1, порасна ? 1 : 1.08); надпис(к.надпис, 1);
        if (!порасна) { const a = Math.min(1, (тт - кадри.length * D) / 0.6); x.save(); x.globalAlpha = a; карта(бебе || 'Нашата година', 'Бейби Ленд · ' + new Date().getFullYear(), '💛'); x.restore(); }
        return;
      }
      const ф = тт - i * D, p = ф / D;
      покрий(кадри[i], p, 1, порасна ? 1 : 1 + 0.08 * p);
      надпис(кадри[i].надпис, 1);
      if (F && ф > D - F && i + 1 < кадри.length) { const a = (ф - (D - F)) / F; покрий(кадри[i + 1], 0, a, 1); надпис(кадри[i + 1].надпис, a); }
    }

    // ── игра на екрана и запис: часовник от setTimeout (върви и без кадри на екрана) ──
    function цикъл(t0, наКрай) {
      const тик = () => {
        const t = (performance.now() - t0) / 1000;
        рисувай(Math.min(t, общо)); пр.value = Math.round(Math.min(1, t / общо) * 1000);
        if (запис) ст.textContent = '⏺ Записвам… ' + мин(t) + ' от ' + мин(общо) + ' — остави екрана отворен.';
        if (гейн && ак && t > общо - 1.2 && !гейн._спуска) { гейн._спуска = true; try { гейн.gain.setValueAtTime(1, ак.currentTime); гейн.gain.linearRampToValueAtTime(0, ак.currentTime + 1.1); } catch (e) {} }
        if (t >= общо) { таймер = null; наКрай(); return; }
        таймер = setTimeout(тик, 1000 / FPS);
      };
      тик();
    }
    function звукСпри() { if (аудио) { try { аудио.pause(); } catch (e) {} аудио = null; } if (ак) { try { ак.close(); } catch (e) {} ак = null; } гейн = null; }
    async function звукПусни(вЗапис) {
      звукСпри(); if (!звук) return null;
      аудио = new Audio(звук.a); аудио.loop = true;
      try {
        const AC = window.AudioContext || window.webkitAudioContext; ак = new AC();
        const src = ак.createMediaElementSource(аудио); гейн = ак.createGain(); src.connect(гейн); гейн.connect(ак.destination);
        let dst = null; if (вЗапис) { dst = ак.createMediaStreamDestination(); гейн.connect(dst); }
        await ак.resume().catch(() => {}); await аудио.play().catch(() => {});
        return dst;
      } catch (e) { try { await аудио.play(); } catch (e2) {} return null; }
    }
    function сприИгра() { if (таймер) clearTimeout(таймер); таймер = null; играе = false; звукСпри(); игрБ.textContent = '▶ Покажи'; }
    игрБ.addEventListener('click', async () => {
      if (запис) return;
      if (играе) { сприИгра(); рисувай(0); пр.value = 0; return; }
      if (подравнявам) превключиПодр(false);
      играе = true; игрБ.textContent = '⏸ Спри'; await звукПусни(false);
      цикъл(performance.now(), () => { сприИгра(); });
    });
    запБ.addEventListener('click', async () => {
      if (запис) { if (ов._v32спри) ов._v32спри(); return; }   // спрян по средата → нищо не се пази
      if (!тип) return;
      сприИгра(); if (подравнявам) превключиПодр(false);
      const поток = cv.captureStream(FPS);
      const dst = await звукПусни(true);
      if (dst) dst.stream.getAudioTracks().forEach(т => поток.addTrack(т));
      const части = [];
      let mr; try { mr = new MediaRecorder(поток, { mimeType: тип, videoBitsPerSecond: 2500000 }); } catch (e) { try { mr = new MediaRecorder(поток); } catch (e2) { ст.textContent = 'Записът не тръгна на този телефон — гледай го с ▶.'; звукСпри(); return; } }
      запис = mr; запБ.textContent = '⏹ Спри записа'; игрБ.disabled = true;
      mr.ondataavailable = e => { if (e.data && e.data.size) части.push(e.data); };
      const прекъснат = { да: false };
      mr.onstop = async () => {
        if (таймер) clearTimeout(таймер); таймер = null; звукСпри(); поток.getTracks().forEach(т => т.stop());
        запис = null; запБ.textContent = '💾 Запази видео'; игрБ.disabled = false;
        if (прекъснат.да || !части.length) { ст.textContent = 'Спрях записа — нищо не е запазено.'; return; }
        const чист = (mr.mimeType || тип).split(';')[0];
        const blob = new Blob(части, { type: чист });
        const разш = /mp4/.test(чист) ? 'mp4' : 'webm';
        ов._v32блоб = blob;
        ст.textContent = '✔ Филмчето е готово · ' + Math.round(blob.size / 1024 / 102.4) / 10 + ' MB (' + разш + ')';
        if (window.BL_FIZ && BL_FIZ.запази) await BL_FIZ.запази(blob, (оп.файл || оп.заглавие || 'Филмче') + '.' + разш);
      };
      mr.start(1000);
      ов._v32спри = () => { прекъснат.да = true; if (mr.state !== 'inactive') mr.stop(); };
      цикъл(performance.now(), () => { if (mr.state !== 'inactive') mr.stop(); });
    });

    // ── подравняване с пръст (само „Порасна“) ──
    const подрП = ов.querySelector('.v32d-film-podr');
    function рисувайПодр() {
      const к = кадри[ир]; x.fillStyle = '#fffaf3'; x.fillRect(0, 0, W, H);
      покрий(кадри[ир - 1] || кадри[0], 0, 1, 1); x.save(); x.globalAlpha = 0.6; x.fillStyle = '#fffaf3'; x.fillRect(0, 0, W, H); x.restore();
      покрий(к, 0, 0.62, 1); надпис(к.надпис, 1);
      подрП.querySelector('span').textContent = (ир + 1) + ' от ' + кадри.length;
      подрП.querySelector('input').value = Math.round(((подр[к.ид] || {}).s || 1) * 100);
    }
    function превключиПодр(да) {
      подравнявам = да; подрП.hidden = !да; ов.classList.toggle('v32d-film-podr-on', да);
      ов.querySelector('.v32d-film-podr-b').textContent = да ? '✔ Готово' : '✋ Подравни кадрите';
      if (да) рисувайПодр(); else { save('bl_film_align', подр); рисувай(0); }
    }
    if (порасна) {
      ов.querySelector('.v32d-film-podr-b').addEventListener('click', () => { if (!запис) { сприИгра(); превключиПодр(!подравнявам); } });
      подрП.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = +b.dataset.p; if (p) { ир = Math.min(кадри.length - 1, Math.max(1, ир + p)); } else { delete подр[кадри[ир].ид]; } рисувайПодр(); });
      подрП.querySelector('input').addEventListener('input', e => { const к = кадри[ир]; const а = подр[к.ид] = Object.assign({ x: 0, y: 0, s: 1 }, подр[к.ид]); а.s = (+e.target.value) / 100; рисувайПодр(); save('bl_film_align', подр); });
      let хв = null;
      cv.addEventListener('pointerdown', e => { if (!подравнявам) return; хв = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (e2) {} e.preventDefault(); });
      cv.addEventListener('pointermove', e => {
        if (!подравнявам || !хв) return; const р = cv.getBoundingClientRect(); const к = кадри[ир];
        const а = подр[к.ид] = Object.assign({ x: 0, y: 0, s: 1 }, подр[к.ид]);
        а.x = Math.max(-0.5, Math.min(0.5, а.x + (e.clientX - хв.x) / р.width)); а.y = Math.max(-0.5, Math.min(0.5, а.y + (e.clientY - хв.y) / р.height));
        хв = { x: e.clientX, y: e.clientY }; рисувайПодр();
      });
      const пусни = () => { if (хв) { хв = null; save('bl_film_align', подр); } };
      cv.addEventListener('pointerup', пусни); cv.addEventListener('pointercancel', пусни);
    }

    // 32 · УЛТРА-53 RD-6 (bl-ekrani, 24.12): защо — звукът на филмчето е в кръг (loop) и extras.js прескача такива при скрит екран,
    //   затова музиката продължаваше при заключен телефон/друго приложение (проба u53_zvuk_rd6: 2 s след скриването „СВИРИ@4.19“, лентата върви).
    //   Сега скрит екран = същото като „⏸ Спри“ (показването и звукът спират), а започнат запис се прекъсва (нищо не се пази, както при ⏹).
    //   При връщане нищо не тръгва само. Слушателят се маха в затвори(). ПЪТ НАЗАД: махни „скритЕкран“ и двата реда с него.
    const скритЕкран = () => { if (!document.hidden) return; if (запис) { if (ов._v32спри) ов._v32спри(); } else if (играе || аудио) { сприИгра(); рисувай(0); пр.value = 0; } };
    document.addEventListener('visibilitychange', скритЕкран);
    // ── затваряне („Назад“ също) ──
    let затворен = false;
    const затвори = () => {
      if (затворен) return; затворен = true;
      document.removeEventListener('visibilitychange', скритЕкран);   // УЛТРА-53 RD-6
      if (запис && ов._v32спри) ов._v32спри();
      сприИгра(); if (порасна) save('bl_film_align', подр);
      ов.remove(); if (window.BL_НАЗАД) BL_НАЗАД.затворен('филмче');
    };
    if (window.BL_НАЗАД) BL_НАЗАД.отвори('филмче', затвори);
    ов.querySelector('.v32d-film-x').addEventListener('click', затвори);

    // ── снимките се декодират преди първия кадър ──
    ст.textContent = 'Подготвям ' + сурови.length + ' снимки…'; игрБ.disabled = true; запБ.disabled = true;
    Promise.all(сурови.map(к => new Promise(ок => { const и = new Image(); и.onload = () => ок(Object.assign({}, к, { и })); и.onerror = () => ок(null); и.src = к.img; })))
      .then(сп2 => {
        if (затворен) return;
        кадри = сп2.filter(Boolean);
        if (кадри.length < 2) { ст.textContent = 'Снимките не се отвориха — пробвай пак.'; return; }
        игрБ.disabled = false; запБ.disabled = !тип; if (тип) ст.textContent = '';
        рисувай(порасна ? ЗАГ : 0);
      });
    ов._v32 = { рисувай, общо: () => общо, кадри: () => кадри, тип };
    return ов;
  }
  window.BL_FILMCHE = { отвори, типВидео, звуци };
})();
