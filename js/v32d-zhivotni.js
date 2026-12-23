// ═══════════ 23.12 ББ ЛЕНД · ИСТИНСКИТЕ ЗВУЦИ НА ЖИВОТНИТЕ ═══════════
// Собственикът 23.12: „говори да няма“; звуците на животните — „яки и реалистични на макс“.
// Подменя window.BL_ZVUK(текст) (glas.js вече НЕ го дава — машинният глас е махнат изцяло):
//   кратък ИСТИНСКИ запис — img/zvuci/*.mp3 · 1,1–2,2 s · моно 64 kbps · изрязан до самото животно ·
//   30 ms плавно начало, плавен край · изравнени до −20 LUFS · общо 112 KB, в кеша за офлайн (sw.js).
// Правилата за звука (паметта babyland-zvutsi-ultra-vnimanie-23-12):
//   · не тръгва сам — само от докосване на плочка (games2.js „🔔 Звуци“ вика BL_ZVUK);
//   · в скрит екран не тръгва; при скриване спира;
//   · един звук наведнъж: животното спира книжки/гатанки/приспивни (BL_SVIRI.сприВсички) и звука за сън
//     (extras.js хваща play()); ново животно спира предишното; ВСЕКИ друг play() (семейният запис Н9,
//     „Моят глас“…) и микрофонът спират животното; затвори ли се слоят „Звуци“ — спира (kratak с котва слоя);
//   · НЕ минава през BL_SVIRI.пусни: там тихото начало е 700 ms, а лаят е 1,1 s — първото „бау“ щеше да изчезне.
//     Плавното начало е в самия файл (30 ms, без пукане).
// iPhone: Safari иска медията на части (Range → 206), а кешът на приложението дава цял файл (200) → може да мълчи.
//   Затова при отваряне на „🔔 Звуци“ файловете се четат с fetch() като Blob и се пускат от blob: адрес
//   (без Range). Не са ли готови — директният адрес, а sw.js отговаря на Range с 206 (резерв).
// ИЗТОЧНИЦИ (Wikimedia Commons; изрязани и изравнени за приложението; прегледани 23.12):
//   krava   — „Mudchute cow 1.ogg“, Secretlondon, CC BY-SA 3.0 (изрязаният звук е под CC BY-SA 3.0) ← ред с връзки под плочките
//   petel   — „Rooster crowing.ogg“, Filo gèn', CC BY-SA 4.0 (изрязаният звук е под CC BY-SA 4.0)   ← ред с връзки под плочките
//   kuche   — „Ladrido perro.ogg“, Edo.pt2, CC0 (непроверен качващ — ако страницата изчезне, смени с друг CC0 лай)
//   kotka   — „Meow of a Siamese cat - freemaster2.wav“, freemaster2 (Freesound 66518), CC0
//   ovca    — „Sheep bleating.ogg“, earthcalling (PDSounds 341), обществено достояние
//   zhaba   — „Laubfrosch Balzruf.OGG“, Rabe19, обществено достояние (първите 2,2 s — един мъжки)
//   kola    — „Open Corsa E model 2014 engine startup sound.ogg“, MKFI, обществено достояние
//   zvanche — „Bicycle-bell-1.wav“, Marcus Speckin / Soundscape_Leuphana (Freesound 206080), CC0
// ПЪТ НАЗАД: махни реда на този файл в index.html → плочките мълчат (машинният глас НЕ се връща).
(function () {
  'use strict';
  var ЗВ = { 'Мууу': 'krava', 'Бау-бау': 'kuche', 'Мяу': 'kotka', 'Кукуригу': 'petel',
             'Бее': 'ovca', 'Ква-ква': 'zhaba', 'Бррр': 'kola', 'Дзън': 'zvanche' };
  var адрес = function (к) { return 'img/zvuci/' + к + '.mp3'; };
  var блоб = {};            // к → blob: адрес (за iPhone)
  var готов = {};           // к → вече зареден <audio> (първото докосване иначе чака 300–400 ms разкодиране — мерено 23.12)
  function направи(к) {
    var a = new Audio(блоб[к] || адрес(к));
    a.preload = 'auto';
    a.volume = 0.85;
    a.addEventListener('ended', function () { if (сега === a) сега = null; });
    return a;
  }
  var чете = false;
  function прочетиВсички() {
    if (чете || !window.fetch || !window.URL || !URL.createObjectURL) return;
    чете = true;
    Object.keys(ЗВ).forEach(function (т) {
      var к = ЗВ[т];
      fetch(адрес(к)).then(function (р) { return р.ok ? р.blob() : null; })
        .then(function (б) { if (б && б.size) { блоб[к] = URL.createObjectURL(б); try { var a = направи(к); a.load(); готов[к] = a; } catch (e) {} } })
        .catch(function () {});
    });
  }

  var сега = null;
  function спри() {
    if (!сега) return;
    var a = сега; сега = null;
    try { a.pause(); a.currentTime = 0; } catch (e) {}
  }
  window.BL_ZVUK = function (текст) {
    var к = ЗВ[String(текст || '').trim()];
    if (!к || document.hidden) return;
    try { if (window.BL_SVIRI && BL_SVIRI.сприВсички) BL_SVIRI.сприВсички(); } catch (e) {}
    спри();
    var a = готов[к] || направи(к);
    try { a.currentTime = 0; } catch (e) {}
    сега = a;
    var слой = document.querySelectorAll('.bg-overlay.bg-sounds');
    try { if (window.BL_SOUNDS && BL_SOUNDS.kratak) BL_SOUNDS.kratak(a, слой.length ? слой[слой.length - 1] : null); } catch (e) {}
    var п = null;
    try { п = a.play(); } catch (e) {}
    if (п && п.catch) п.catch(function () { if (сега === a) сега = null; });
  };
  window.BL_ZVUK.истински = 1;
  window.BL_ZVUK.спри = спри;
  document.addEventListener('visibilitychange', function () { if (document.hidden) спри(); });

  // един звук наведнъж и в обратната посока: всеки друг play() (семейният запис, „Моят глас“, книжка…) спира животното
  try {
    var плей = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      try { if (сега && this !== сега && !(this instanceof HTMLVideoElement)) спри(); } catch (e) {}
      return плей.apply(this, arguments);
    };
  } catch (e) {}
  // микрофонът (записвачките) спира животното — иначе опашката му влиза в записа
  try {
    var md = navigator.mediaDevices;
    if (md && md.getUserMedia) {
      var гум = md.getUserMedia.bind(md);
      md.getUserMedia = function (о) { try { if (о && о.audio) спри(); } catch (e) {} return гум(о); };
    }
  } catch (e) {}

  // Авторството, което CC BY-SA иска (заглавие, автор, източник, лиценз, промяна): ред с връзки под плочките.
  var ИЗТ = 'Истински записи от Wikimedia Commons, изрязани и изравнени за приложението. ' +
    'Крава: <a href="https://commons.wikimedia.org/wiki/File:Mudchute_cow_1.ogg" target="_blank" rel="noopener">„Mudchute cow 1“</a>, Secretlondon, ' +
    '<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a> · ' +
    'Петел: <a href="https://commons.wikimedia.org/wiki/File:Rooster_crowing.ogg" target="_blank" rel="noopener">„Rooster crowing“</a>, Filo gèn\', ' +
    '<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> — изрязаните звуци са под същите лицензи. ' +
    'Останалите са свободни (CC0 / обществено достояние).';
  function добавиАвтори() {
    var вс = document.querySelectorAll('.bg-overlay.bg-sounds');
    var ов = вс.length ? вс[вс.length - 1] : null;      // най-новият слой (старият още гасне 200 ms)
    if (!ов || ов.querySelector('.bl-zv-avtori')) return;
    var р = document.createElement('p');
    р.className = 'bl-zv-avtori';
    р.innerHTML = ИЗТ;
    р.style.cssText = 'margin:6px 12px 0;font-size:11px;line-height:1.35;opacity:.75;text-align:center;';
    var мрежа = ов.querySelector('.bg-sgrid');
    if (мрежа && мрежа.parentNode) мрежа.parentNode.insertBefore(р, мрежа.nextSibling); else ов.appendChild(р);
  }
  document.addEventListener('click', function (е) {
    var б = е.target && е.target.closest ? е.target.closest('.jr-chip') : null;
    if (!б || String(б.textContent).indexOf('Звуци') < 0) return;
    прочетиВсички();
    setTimeout(добавиАвтори, 0);
  }, true);
})();
