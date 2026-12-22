// ═══════════════════════════════════════════════════════════
// НОЩНА РАВНОСМЕТКА (проход 4) — единственото място, което брои
// НЕЙНАТА умора, не бебешката статистика.
// Сутрин (6–11ч): „Тази нощ ставаше 4 пъти. Виждам те. 💜"
// Без графики, без число-присъда — само валидиране. При празни
// данни / бременност / загуба — нищо. При тон „на ръба" — само прегръдка.
// ═══════════════════════════════════════════════════════════
(function () {
  'use strict';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { if (window.BL_ZAPIS_PADNA) BL_ZAPIS_PADNA(); return false; } return true; };
  const localDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const днес = () => localDate(new Date());

  function нощнаРавносметка(container) {
    const inner = container && container.querySelector('.td-inner');
    if (!inner || inner.classList.contains('td-welcome') || inner.querySelector('.nr-recap')) return; // идемпотентно
    const h = new Date().getHours();
    if (h < 6 || h > 11) return;                                  // само сутрин
    if (window.BL_FIRSTDAY && load('bl_day1', '') === днес()) return; // тих първи ден
    // 🌅 15.09 (E2E „родила“, RODILA-1, MutationObserver: добавена на 642 мс, махната на 1204 мс):
    //   отметката „видяна днес“ се пишеше в МИГА на рисуването, а картата „Днес“ се пре-рисува
    //   след зареждане — равносметката изчезваше след секунда и не се връщаше. Тя стои цялата
    //   сутрин (6–11 ч): всяко пре-рисуване я слага наново (горе е идемпотентно).
    // 🔗 инвентар: брои И нощните хранения, И сегментите сън — майка, която бележи
    // само съня (не таймера за кърмене), също получаваше празна равносметка.
    // 32 · 5.П2: четеше само таймера (bl_nursing). Майка, която бута „🤱 Ляво“ (bl_feedlog), „Хранене“ в
    //    часовника (bl_chas.hrana) или последното (bl_feed), сутрин не получаваше нищо. Сега — рецептата на
    //    Начало (premium-home.js денят()): всичките, близнаци под 60 s = един запис. Сънят брои СЪБУЖДАНИЯТА
    //    (край на сегмент, след който е заспало пак), не сегментите. Събития до 20 мин едно от друго = едно
    //    ставане (събуди се → нахрани). Прозорец: снощи 22:00 → днес 07:00.
    //    ПЪТ НАЗАД: върни nightrecap.js от v1011 (git show df21abf:js/nightrecap.js).
    const сегаД = new Date();
    const от = new Date(сегаД.getFullYear(), сегаД.getMonth(), сегаД.getDate() - 1, 22, 0, 0).getTime();
    const до = new Date(сегаД.getFullYear(), сегаД.getMonth(), сегаД.getDate(), 7, 0, 0).getTime();
    const вНощ = ts => typeof ts === 'number' && isFinite(ts) && ts >= от && ts < до;
    const чм = ts => { const д = new Date(ts); return String(д.getHours()).padStart(2, '0') + ':' + String(д.getMinutes()).padStart(2, '0'); };
    const нурс = load('bl_nursing', []) || [], флог = load('bl_feedlog', []) || [], фид = load('bl_feed', null) || {};
    const хр = (load('bl_chas', {}) || {}).hrana || {};
    const храни = [...(Array.isArray(нурс) ? нурс : []).map(x => x && x.ts), ...(Array.isArray(флог) ? флог : []), фид.t, хр.t, ...(Array.isArray(хр.hist) ? хр.hist : [])]
      .filter(вНощ).sort((a, b) => a - b).filter((x, i, а) => i === 0 || x - а[i - 1] > 60000);
    const сън = load('bl_sleep', null);
    const сегм = сън && Array.isArray(сън.segs) ? сън.segs.filter(s => s && typeof s.s === 'number' && typeof s.e === 'number') : [];
    const събуждания = сегм.map(s => s.e).filter(e => вНощ(e) && сегм.some(z => z.s > e && z.s < до));
    const ставания = [];
    [...храни, ...събуждания].sort((a, b) => a - b).forEach(т => { if (!ставания.length || т - ставания[ставания.length - 1].к > 20 * 60000) ставания.push({ н: т, к: т }); else ставания[ставания.length - 1].к = т; });
    const имаДанни = (Array.isArray(нурс) && нурс.length) || (Array.isArray(флог) && флог.length) || фид.t || хр.t || (сън && (сегм.length || сън.open));
    if (!имаДанни) return;                                        // без реални данни — нищо (покрива бременна/загуба)

    const тон = (window.BL_FIRSTDAY && BL_FIRSTDAY.тонДнес) ? BL_FIRSTDAY.тонДнес() : '';
    let текст;
    if (тон === 'на ръба') {
      текст = 'Знам, че нощта беше дълга. Днес нищо не броим — просто съм до теб. 🫂';
    } else {
      const брой = ставания.length;
      const часове = брой && брой <= 8 ? ' (' + ставания.map(с => чм(с.н)).join(', ') + ')' : '';
      // 🔴🔴 04.08 (петте майки): портата „имаДанни“ горе проверява дали
      //    СЪЩЕСТВУВАТ записи изобщо — без ограничение по време. Затова майка,
      //    ползвала таймера преди дни, а СНОЩИ не (една ръка, тъмно, бебе на
      //    гърдата), минаваше с брой 0 и получаваше „Тази нощ спа по-дълго“
      //    след шест ставания. Липсата на запис се четеше като доказателство
      //    за сън — точно забраненото. Приложението ѝ казваше, че нощта ѝ не
      //    е била такава, каквато е била.
      //    Сега твърдим САМО това, което сме видели.
      if (брой >= 1) {
        текст = 'Тази нощ ставаше <strong>' + брой + '</strong> ' + (брой === 1 ? 'път' : 'пъти') + часове + '. Знам колко е тежко. Виждам те. 💜';
      } else {
        return;   // нищо записано за ТАЗИ нощ → не гадаем и не показваме карта
      }
    }
    const el = document.createElement('div');
    el.className = 'nr-recap';
    el.innerHTML = текст;                                          // само статичен текст, без потребителски вход
    inner.appendChild(el);
    save('bl_nightrecap_seen', днес());
  }

  const предишното = window.BL_TODAY_BIND;
  window.BL_TODAY_BIND = function (container, baby, a) {
    if (предишното) предишното(container, baby, a);
    try { нощнаРавносметка(container); } catch (e) {}
  };
})();
