// ═══════════════════════════════════════════════════════════
// 🧸 32 · РОТАЦИЯТА ПОМНИ КУТИИТЕ (план 32, глава 3 · Надгр. 12 · bl-ekrani)
//  Картата „Ротация на играчките 🧸“ е в rooms9.js (rotationCard, bl_rotate = {кутия, смяна}) и НЕ се пипа — само дописваме:
//   · под „Сега е кутия N…“ — ред „Следващата е кутия M: влакчето, пъзелът…“ (след 7 дни — „В кутия M: …“ на жълто;
//     без 🔄 — rooms9 вече го пише в „Време е за смяна. 🔄“, два знака един под друг се четяха като грешка);
//   · „📦 Какво има в кутиите“ — до 8 реда по 40 знака на кутия, ✕ маха, „↩ Отмени“ 10 s за всеки запис;
//   · 📸 снимка на кутията — САМО ако store.js пази 'bl_rotate_foto' като медия (MEDIA_KEYS), иначе base64 не влиза.
//  КЛЮЧОВЕ (нови): bl_rotate_kutii = {'1': [...], '2': [...], '3': [...]} · bl_rotate_foto = {'1': dataURL}. bl_rotate не се пипа.
//  Кутиите са на дома, не на детето → второто дете не пречи.
//  Текстовете са само указания за ползване, без факт (подзаглавието „по-малко играчки = повече игра“ е на rooms9;
//  KB igr-kolko-igrachki: „осем до дванайсет неща отвън … размяна веднъж седмично“).
//  ЗАРЕЖДА СЕ СЛЕД rooms9.js и polish.js (ROOM_FEATURES се обвива отвън; картата на rooms9 трябва вече да е в стаята).
//  ПЪТ НАЗАД: махни <script> реда на този файл и <link> реда на css/v32c-igrachki.css.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const СТАЯ = 'Развитие и игри';
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v == null) return d; if (Array.isArray(d) !== Array.isArray(v)) return d; if (d && typeof d === 'object' && (!v || typeof v !== 'object')) return d; return v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const fx = () => window.BL_FX || { buzz() {}, cheer() {} };
  const днес = () => { const д = new Date(); return д.getFullYear() + '-' + String(д.getMonth() + 1).padStart(2, '0') + '-' + String(д.getDate()).padStart(2, '0'); };
  // общо: запис с „Отмени“ за 10 секунди
  function отмени(къде, текст, връщане) {
    const стар = къде.querySelector('.v32r-undo'); if (стар) стар.remove();
    const р = el('p', 'v32r-undo', esc(текст) + ' ');
    const б = el('button', 'jr-chip', '↩ Отмени'); б.type = 'button';
    б.addEventListener('click', () => { р.remove(); връщане(); fx().buzz(5); });
    // 32 · ПР38 aria (bl-ekrani, 23.12): редът се вмъкваше с role=status И текста наведнъж — четците често го пропускат (pr38_js_aria_steps.js).
    //   Сега думите отиват в BL_FX.say (жив регион, сложен предварително в горния прозорец); без say — пак role=status.
    //   ПЪТ НАЗАД: върни „р.setAttribute('role', 'status')“ преди appendChild (scratchpad v32_backup/impl/v32c-igrachki.js.pr38.bak).
    р.appendChild(б); къде.appendChild(р);
    if (window.BL_FX && BL_FX.say) BL_FX.say(текст); else р.setAttribute('role', 'status');
    setTimeout(() => р.remove(), 10000);
  }

  const КУТ_К = 'bl_rotate_kutii', КУТ_Ф = 'bl_rotate_foto', КУТ_МАКС = 8, КУТ_ДЪЛЖ = 40;
  function кутииЧети() {
    const с = load(КУТ_К, {}), о = {};
    ['1', '2', '3'].forEach(к => { о[к] = Array.isArray(с[к]) ? с[к].filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, КУТ_ДЪЛЖ)).slice(0, КУТ_МАКС) : []; });
    return о;
  }
  function сегаКутия() {   // същото нормализиране като rooms9.js четиСъст()/покажи()
    const st = load('bl_rotate', {});
    const n = Math.round(Number(st.кутия));
    const д = typeof st.смяна === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(st.смяна) ? st.смяна : '';
    const дни = д ? Math.max(0, Math.round((new Date(днес()) - new Date(д)) / 86400000)) : null;
    return { кутия: (n >= 1 && n <= 3) ? n : 1, дни };
  }
  const снимкиМогат = () => !!(window.BL_STORE && Array.isArray(BL_STORE.MEDIA_KEYS) && BL_STORE.MEDIA_KEYS.indexOf(КУТ_Ф) >= 0 && window.BL_EXPR && BL_EXPR.shrinkImage);

  function кутииРотация(root) {
    const out = root.querySelector('.rt-now');
    const c = out && out.closest('.jr-card');
    if (!c || c.querySelector('.v32r-sled')) return;
    const ред = el('p', 'v32r-sled'); ред.setAttribute('aria-live', 'polite');
    out.after(ред);
    const w = el('div', 'v32r');
    const дет = el('details', 'v32r-det');
    дет.appendChild(el('summary', '', '📦 Какво има в кутиите'));
    const тяло = el('div', 'v32r-body'); дет.appendChild(тяло);
    w.appendChild(дет); c.appendChild(w);
    function обнови(фокус) {
      const к = кутииЧети(), с = сегаКутия(), след = String(с.кутия % 3 + 1), сп = к[след];
      const време = с.дни !== null && с.дни >= 7;
      ред.className = 'v32r-sled' + (време ? ' v32r-vreme' : '');
      ред.innerHTML = сп.length
        ? (време ? '<strong>В кутия ' + след + ':</strong> ' : 'Следващата е <strong>кутия ' + след + '</strong>: ') + сп.map(esc).join(', ')
        : (време ? 'Време е за кутия ' + след + '. ' : '') + 'Какво има в кутия ' + след + ', още не е записано — отвори „Какво има в кутиите“ и го напиши, докато я прибираш.';
      тяло.innerHTML = '';
      ['1', '2', '3'].forEach(н => тяло.appendChild(кутия(н, к[н], +н === с.кутия)));
      if (фокус) { const п = тяло.querySelector('.v32r-box[data-n="' + фокус + '"] input[type=text]'); if (п) п.focus(); }
    }
    function кутия(н, сп, навън) {
      const бл = el('div', 'v32r-box' + (навън ? ' v32r-out' : '')); бл.dataset.n = н;
      бл.appendChild(el('p', 'v32r-h', '<strong>Кутия ' + н + '</strong>' + (навън ? ' · навън сега' : '')));
      const ul = el('ul', 'v32r-list');
      сп.forEach(x => {
        const li = el('li', '', '<span>' + esc(x) + '</span>');
        const м = el('button', 'v32r-x', '✕'); м.type = 'button'; м.setAttribute('aria-label', 'Махни „' + x + '“ от кутия ' + н);
        м.addEventListener('click', () => {
          const сега = кутииЧети(), и = сега[н].indexOf(x); if (и < 0) return;
          сега[н].splice(и, 1); if (!save(КУТ_К, сега)) return; обнови(); fx().buzz(6);
          отмени(w, 'Махнах „' + x + '“ от кутия ' + н + '.', () => { const з = кутииЧети(); if (з[н].length < КУТ_МАКС) { з[н].splice(Math.min(и, з[н].length), 0, x); save(КУТ_К, з); } обнови(); });
        });
        li.appendChild(м); ul.appendChild(li);
      });
      бл.appendChild(ul);
      if (сп.length < КУТ_МАКС) {
        const ф = el('form', 'v32r-form');
        ф.innerHTML = '<input type="text" maxlength="40" autocomplete="off" placeholder="напр. влакчето" aria-label="Нова играчка в кутия ' + н + '"><button type="submit" class="jr-chip">➕ Добави</button>';
        ф.addEventListener('submit', e => {
          e.preventDefault();
          const т = (ф.querySelector('input').value || '').replace(/\s+/g, ' ').trim().slice(0, КУТ_ДЪЛЖ); if (!т) return;
          const сега = кутииЧети(); if (сега[н].length >= КУТ_МАКС) return;
          сега[н].push(т); if (!save(КУТ_К, сега)) return; обнови(н); fx().buzz(6);
          отмени(w, 'Записах „' + т + '“ в кутия ' + н + '.', () => { const з = кутииЧети(), и = з[н].lastIndexOf(т); if (и >= 0) { з[н].splice(и, 1); save(КУТ_К, з); } обнови(); });
        });
        бл.appendChild(ф);
      } else бл.appendChild(el('p', 'jr-hint', 'Кутията е пълна — до осем неща.'));
      if (снимкиМогат()) {
        const фото = load(КУТ_Ф, {});
        if (typeof фото[н] === 'string' && фото[н].indexOf('data:image/') === 0) {
          const img = el('img', 'v32r-img'); img.src = фото[н]; img.alt = 'Снимка на кутия ' + н; img.loading = 'lazy';
          const мах = el('button', 'jr-chip', '🗑️ Махни снимката'); мах.type = 'button';
          мах.addEventListener('click', () => {
            const вс = load(КУТ_Ф, {}), стара = вс[н]; delete вс[н]; if (!save(КУТ_Ф, вс)) return; обнови();
            отмени(w, 'Махнах снимката на кутия ' + н + '.', () => { const з = load(КУТ_Ф, {}); з[н] = стара; save(КУТ_Ф, з); обнови(); });
          });
          бл.appendChild(img); бл.appendChild(мах);
        } else {
          const лб = el('label', 'jr-chip v32r-foto', '📸 Снимка на кутията');
          const вх = el('input', 'v32r-file'); вх.type = 'file'; вх.accept = 'image/*';
          вх.addEventListener('change', () => {
            const файл = вх.files && вх.files[0]; if (!файл) return;
            BL_EXPR.shrinkImage(файл, 480, data => {
              const вс = load(КУТ_Ф, {}); вс[н] = data; if (!save(КУТ_Ф, вс)) return; обнови();
              отмени(w, 'Снимката на кутия ' + н + ' е запазена.', () => { const з = load(КУТ_Ф, {}); delete з[н]; save(КУТ_Ф, з); обнови(); });
            }, () => fx().cheer('Снимката не се отвори — пробвай с друга.'));
          });
          лб.appendChild(вх); бл.appendChild(лб);
        }
      }
      return бл;
    }
    // „🔄 Смених кутията“ и „↩︎ Не, натиснах…“ са на rooms9 — техният слушател е на бутона и тече пръв
    c.addEventListener('click', e => { const б = e.target.closest && e.target.closest('button'); if (б && !w.contains(б)) setTimeout(() => обнови(), 0); });
    обнови();
    // снимките (медия) се четат истински след BL_STORE.init
    if (снимкиМогат() && BL_STORE.init && BL_STORE.init.then) BL_STORE.init.then(() => обнови(), () => {});
  }

  // ═══════════ свързване ═══════════
  // Картата на rooms9 вече е в стаята и в своето кътче след база(root) → само дописваме в нея.
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES[СТАЯ];
  if (база) window.ROOM_FEATURES[СТАЯ] = root => {
    база(root);
    try { кутииРотация(root); } catch (e) {}
  };
})();
