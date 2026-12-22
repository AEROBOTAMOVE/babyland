// ═══════════════════════════════════════════════════════════
// 📸 КАМЕРА С ПРИЗРАК (32 · глава 2, Ново 5)
//
// BL_KAMERA.отвори({призрак, заглавие}) → Promise<File | 'галерия' | null>
//   Камерата в приложението (getUserMedia); миналомесечната снимка стои полупрозрачна отгоре
//   (плъзгач 0–60 %), за да се нагласят същото разстояние и поза. Снимката не излиза от телефона —
//   връща се като File и влиза в слота по стария път (extras2.js Фото-лентата).
//   „🖼️ От галерията“ → 'галерия' (викачът отваря обикновения избор на файл). ✕ / „Назад“ → null.
// Нищо не се пази тук: няма ключ. Прозрачността на призрака се помни в bl_kamera_prizrak (число).
// ПЪТ НАЗАД: махни <script src="js/kamera.js"> — extras2.js вика само през `window.BL_KAMERA &&`.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h !== undefined) n.innerHTML = h; return n; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const можеЛи = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  function отвори(оп) {
    оп = оп || {};
    return new Promise(готово => {
      let поток = null, лице = 'environment', приключи = false;
      const ов = el('div', 'v32d-kam'); ов.setAttribute('role', 'dialog'); ов.setAttribute('aria-modal', 'true'); ов.setAttribute('aria-label', 'Камера за месечната снимка');
      const нас = parseInt(localStorage.getItem('bl_kamera_prizrak'), 10);
      const прозр = isNaN(нас) ? 35 : Math.max(0, Math.min(60, нас));
      ов.innerHTML =
        '<div class="v32d-kam-gore"><button type="button" class="v32d-kam-x" aria-label="Затвори камерата">✕</button><b>' + esc(оп.заглавие || 'Месечната снимка') + '</b><button type="button" class="v32d-kam-obr" aria-label="Обърни камерата">🔄</button></div>' +
        '<div class="v32d-kam-ekran"><video playsinline muted autoplay></video>' + (оп.призрак ? '<img class="v32d-kam-pr" alt="" src="' + esc(оп.призрак) + '">' : '') + '<p class="v32d-kam-st" role="status">Пускам камерата…</p></div>' +
        (оп.призрак ? '<label class="v32d-kam-pl">👻 Миналата снимка <input type="range" min="0" max="60" step="5" value="' + прозр + '" aria-label="Колко да личи миналата снимка"><span>' + прозр + ' %</span></label>' : '<p class="v32d-kam-pl">Първата снимка в лентата — следващия месец ще я виждаш тук, за да нагласиш същия кадър.</p>') +
        '<div class="v32d-kam-dolu"><button type="button" class="jr-chip v32d-kam-gal">🖼️ От галерията</button><button type="button" class="v32d-kam-snimai" aria-label="Снимай"></button><span class="v32d-kam-prazno"></span></div>';
      document.body.appendChild(ов);
      const видео = ов.querySelector('video'), призрак = ов.querySelector('.v32d-kam-pr'), ст = ов.querySelector('.v32d-kam-st');
      const плъз = ов.querySelector('.v32d-kam-pl input'), плъзТ = ов.querySelector('.v32d-kam-pl span');
      const задай = v => { if (призрак) призрак.style.opacity = String(v / 100); if (плъзТ) плъзТ.textContent = v + ' %'; };
      задай(прозр);
      if (плъз) плъз.addEventListener('input', () => { задай(+плъз.value); try { localStorage.setItem('bl_kamera_prizrak', String(плъз.value)); } catch (e) {} });

      const спри = () => { if (поток) { поток.getTracks().forEach(т => т.stop()); поток = null; } };
      const край = рез => {
        if (приключи) return; приключи = true; спри(); ов.remove();
        if (window.BL_НАЗАД) BL_НАЗАД.затворен('камера');
        готово(рез);
      };
      if (window.BL_НАЗАД) BL_НАЗАД.отвори('камера', () => край(null));

      async function пусни() {
        спри(); ст.hidden = false; ст.textContent = 'Пускам камерата…';
        if (!можеЛи()) { ст.textContent = 'Този телефон не дава камера оттук — избери от галерията. 🖼️'; return; }
        try {
          поток = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: лице }, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false });
          if (приключи) { спри(); return; }
          видео.srcObject = поток; ов.classList.toggle('v32d-kam-selfi', лице === 'user');
          try { await видео.play(); } catch (e) {}
          ст.hidden = true;
        } catch (e) {
          ст.textContent = 'Нямам достъп до камерата — разреши я в настройките на браузъра или избери от галерията. 🖼️';
        }
      }
      ов.querySelector('.v32d-kam-x').addEventListener('click', () => край(null));
      ов.querySelector('.v32d-kam-gal').addEventListener('click', () => край('галерия'));
      ов.querySelector('.v32d-kam-obr').addEventListener('click', () => { лице = лице === 'environment' ? 'user' : 'environment'; пусни(); });
      ов.querySelector('.v32d-kam-snimai').addEventListener('click', () => {
        const w = видео.videoWidth, h = видео.videoHeight;
        if (!w || !h) { ст.hidden = false; ст.textContent = 'Камерата още не е готова — секунда.'; return; }
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
        // предната камера се гледа като огледало; снимката излиза огледална, както я е видяла мама
        if (лице === 'user') { x.translate(w, 0); x.scale(-1, 1); }
        x.drawImage(видео, 0, 0, w, h);
        ов.classList.add('v32d-kam-blic');
        cv.toBlob(b => { if (!b) { ст.hidden = false; ст.textContent = 'Снимката не стана — пробвай пак.'; return; } край(new File([b], 'kamera-' + Date.now() + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.9);
      });
      пусни();
    });
  }
  window.BL_KAMERA = { отвори, можеЛи };
})();
