// ═══════════════════════════════════════════════════════════════════════════
// 🆘 32 · 5.Н18 — СПЕШНАТА КАРТИЧКА ЗА ПОРТМОНЕТО (Инструменти)
//   Баба на площадката няма телефона на мама с приложението. Една картичка с размер на визитка
//   (85×55 мм, 8 на лист A4 — режеш по линиите): името и рождената дата на бебето, алергиите
//   (⚠️ от Календара на храните + ръчните от Алергия-паспорта), педиатърът, мама, 112,
//   Токсикологията 02 9154 233 и адресът.
//   Данните са само от телефона и от СЪЩИТЕ ключове: bl_baby, bl_tried, bl_allergy_manual,
//   bl_sos (pedName/pedPhone/addr — пише ги SOS-центърът). Новото е само полето mamaPhone в bl_sos
//   (същият ключ — влиза в архива и изтриването без промяна).
//   Плочка „🆘 Спешна картичка“ се добавя в решетката на „Печатаемата кутия“ (printbox.js не се пипа).
//   ПЪТ НАЗАД: махни <script src="js/v32d-kartichka.js"> — картата и плочката изчезват.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  if (window.BL_KARTICHKA) return;
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const ТОКС = '02 9154 233';
  const ЗАГЛАВИЕ = /Спешна картичка/;

  function данни() {
    const б = load('bl_baby', {}) || {};
    const с = load('bl_sos', {}) || {};
    const tried = load('bl_tried', {}) || {};
    const ал = Object.keys(tried).filter(k => String(tried[k] || '').includes('⚠️'));
    const ръчни = load('bl_allergy_manual', []);
    (Array.isArray(ръчни) ? ръчни : []).forEach(a => { if (a && !ал.includes(a)) ал.push(a); });
    const рд = б.birth ? new Date(б.birth + 'T12:00') : null;
    return {
      име: б.name || '', рождена: рд && !isNaN(рд) ? рд.toLocaleDateString('bg-BG', { day: 'numeric', month: 'numeric', year: 'numeric' }) : '',
      алергии: ал, пед: [с.pedName, с.pedPhone].filter(Boolean).join(' · '), мама: с.mamaPhone || '', адрес: с.addr || ''
    };
  }
  // една картичка — html (за екрана и за листа)
  function картичка(д) {
    const ред = (е, к, в, клас) => в ? `<p class="v32d-kk-r${клас ? ' ' + клас : ''}"><span>${е} ${к}</span><b>${esc(в)}</b></p>` : '';
    return `<div class="v32d-kk">` +
      `<p class="v32d-kk-h">🆘 ${д.име ? esc(д.име) : 'Бебето'}${д.рождена ? ' <small>· роден(а) ' + esc(д.рождена) + '</small>' : ''}</p>` +
      `<p class="v32d-kk-r v32d-kk-al"><span>⚠️ Алергии</span><b>${д.алергии.length ? esc(д.алергии.join(', ')) : 'няма известни'}</b></p>` +
      ред('🩺', 'Педиатър', д.пед) + ред('📞', 'Мама', д.мама) + ред('📍', 'Адрес', д.адрес) +
      `<p class="v32d-kk-sp"><b>112</b> спешна помощ · <b>${ТОКС}</b> отрови</p></div>`;
  }

  function карта() {
    const c = el('section', 'jr-card v32d-kk-card');
    c.appendChild(el('h4', 'jr-title', 'Спешна картичка 🆘 <span class="jr-sub">за портмонето на баба и детегледачката</span>'));
    const преглед = el('div', 'v32d-kk-pregled'); c.appendChild(преглед);
    const липси = el('p', 'jr-hint'); c.appendChild(липси);
    // телефонът на мама — единственото, което другаде не се пита
    const ред = el('div', 'v32d-kk-mama');
    const вх = el('input', 'jr-word'); вх.type = 'tel'; вх.inputMode = 'tel'; вх.placeholder = '📞 Твоят телефон (за картичката)'; вх.setAttribute('aria-label', 'Телефонът на мама');
    вх.value = (load('bl_sos', {}) || {}).mamaPhone || '';
    вх.addEventListener('change', () => { const с = load('bl_sos', {}) || {}; с.mamaPhone = вх.value.trim(); if (save('bl_sos', с)) рисувай(); });
    ред.appendChild(вх); c.appendChild(ред);
    const дол = el('div', 'jr-quick');
    const печ = el('button', 'jr-btn', '🖨️ Принтирай (8 на лист)'); печ.type = 'button';
    печ.addEventListener('click', () => {
      const д = данни(); const h = картичка(д);
      const лист = `<div class="v32d-kk-list">${Array.from({ length: 8 }, () => h).join('')}</div>`;
      if (window.BL_EXPR && BL_EXPR.печатЛист) BL_EXPR.печатЛист('Спешна картичка', лист, { page: 'A4', margin: '10mm', cls: 'v32d-kk-print' });
    });
    const сос = el('button', 'jr-chip', '✏️ Педиатър и адрес'); сос.type = 'button';
    сос.addEventListener('click', () => { if (window.BL_SOS_CENTER && BL_SOS_CENTER.open) BL_SOS_CENTER.open(); });
    дол.appendChild(печ); дол.appendChild(сос); c.appendChild(дол);
    c.appendChild(el('p', 'jr-privacy', 'Педиатърът и адресът са от „🆘 Спешни номера“ (✏️ Настрой), алергиите — от Алергия-паспорта. Всичко е само на този телефон.'));
    function рисувай() {
      const д = данни(); преглед.innerHTML = картичка(д);
      const л = []; if (!д.пед) л.push('педиатър'); if (!д.мама) л.push('твоя телефон'); if (!д.адрес) л.push('адрес');
      липси.textContent = л.length ? 'Още липсва: ' + л.join(', ') + '.' : ''; липси.hidden = !л.length;
    }
    рисувай();
    window.addEventListener('storage', e => { if (!e.key || /^bl_(sos|baby|tried|allergy_manual)$/.test(e.key)) рисувай(); });
    c._v32dKk = рисувай;
    return c;
  }

  // плочката в „Печатаемата кутия“ — отвежда до картата (scrollIntoView на сливача отваря и таб, ако има)
  function плочка(root) {
    const пк = [...root.querySelectorAll('section.jr-card')].find(к => /Печатаемата кутия/.test((к.querySelector('.jr-title') || {}).textContent || ''));
    const г = пк && пк.querySelector('.pb-grid'); if (!г || г.querySelector('.v32d-kk-pb')) return;
    const b = el('button', 'pb-item v32d-kk-pb', '<span class="pb-e">🆘</span><span class="pb-l">Спешна картичка</span><span class="pb-r">Инструменти</span>'); b.type = 'button';
    b.addEventListener('click', () => {
      const к = [...root.querySelectorAll('section.jr-card')].find(x => ЗАГЛАВИЕ.test((x.querySelector('.jr-title') || {}).textContent || ''));
      if (!к) return;
      if (к.classList.contains('folded')) { const ф = к.querySelector('.fold-btn'); if (ф) ф.click(); }
      к.scrollIntoView({ block: 'start' }); к.classList.add('pb-flash'); setTimeout(() => к.classList.remove('pb-flash'), 1700);
    });
    г.appendChild(b);
  }

  // като printbox.js: картата ПРЕДИ база(root), за да я прибере organize() в кътчетата
  const база = window.ROOM_FEATURES && window.ROOM_FEATURES['Инструменти'];
  if (база) window.ROOM_FEATURES['Инструменти'] = root => { root.appendChild(карта()); база(root); try { плочка(root); } catch (e) {} };
  window.BL_KARTICHKA = { данни, картичка };
})();
