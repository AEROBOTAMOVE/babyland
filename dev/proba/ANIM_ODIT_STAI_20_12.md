# Одит на анимациите 20.12 — STAI
Правила: dev/proba/ANIMACII_UMENIYA_20_12.md

## A1 [weird] Здраве и SOS → бутон SOS → „Спешни номера“ (главният бутон 112)
- selector: .sos-big.sos-112::after
- animation: sosPulse 2.2s ease-in-out infinite
- source: css/mega.css:441-446 (правилото :444, @keyframes :446)
- problem: Спешният екран мърда: сиянието под 112 пулсира безкрайно (opacity 0.35↔1, scale 1↔1.015). Това е анимация, която не отговаря на смисъла: в паника нищо не бива да тупти.
- fix: СЕГА: .sos-big.sos-112::after { … animation: sosPulse 2.2s ease-in-out infinite; } → ТРЯБВА: html body .sos-big.sos-112::after { animation: none; opacity: .75; transform: none; } (сиянието остава, неподвижно)
- evidence: dev/proba/snimki/an_prov_sos_a.png, an_prov_sos_b.png; лог anim_stai_prov.log, стъпка sos_a (sosPulse::after 2200ms ∞)

## A2 [weird] „Спешни номера“ (редът „Моят бърз номер“) + празните състояния в стаите (напр. Инструменти → „Последно използвани“)
- selector: :is(.pl-br-empty, .pl-in-empty, .pl-sa-empty, .rv-empty, .sos-empty, .bb-empty)
- animation: plZh2Dish 5.2s ease-in-out infinite
- source: css/pl-zhivo.css:240 (правилото), :254 (@keyframes)
- problem: Цели текстови блокове (328×76, 322×80) „дишат“ с scale 1.012 и translateY 1.5px. Текстът се пререндерира при мащаб, на телефон трепти или замъглява. Освен това бутон в спешния екран мърда.
- fix: СЕГА: html body :is(.pl-br-empty, .pl-in-empty, .pl-sa-empty, .rv-empty, .sos-empty, .bb-empty) { animation: plZh2Dish 5.2s ease-in-out infinite; } → ТРЯБВА: махни реда (празните състояния стоят неподвижно); поне: махни .sos-empty от списъка и html body .sos-ov .sos-empty { animation: none; }
- evidence: an_stai_instrumenti_c.png (pl-in-empty), an_prov_sos_a.png (sos-empty); лог: plZh2Dish 5200ms ∞ 328x76 / 322x80

## A3 [weird] Захранване — балончето-помощник долу вдясно (червената точка); вижда се горе и при превъртане
- selector: #roFab .ro-fab-dot
- animation: csTw 1.6s ease-in-out infinite
- source: css/mega.css:716-721 (правилото, animation :720), @keyframes csTw css/mega.css:69
- problem: Червена точка мига безкрайно на 1.6 s (opacity 1↔0.55). Под 2 s е за декор и изглежда като аларма или грешка. Мигане.
- fix: СЕГА: .ro-fab-dot { … animation: csTw 1.6s ease-in-out infinite; } → ТРЯБВА: html body #roFab .ro-fab-dot { animation: none; } (точката стои). Keyframes csTw да НЕ се пипат: ползват се и от записа (.vc-rec, .nt-mic) и там миганто е на място.
- evidence: an_stai_hranene_a.png / _c.png / _d.png; лог anim_stai_baby.log: csTw 1600ms ∞ #roFab > span.ro-fab-dot (само в Захранване)

## A4 [seam] Моето бебе — трите „+“ под арките (Хранене/Сън/Пелени), докато няма записи
- selector: html body .pl-bb:has(.pl-bb-empty) .pl-bb-a::after
- animation: plBbInviteR 3.4s ease-out infinite (закъснения 1.4/2.2/3.0 s)
- source: css/pl-start.css:497-506 (правилото :501, @keyframes :506)
- problem: Шев. Кадрите са 0%,70%,100% {scale .72; opacity 1} 85% {scale 1; opacity 0}. Между 85% и 100% пръстенът се връща: свива се навътре, а прозрачността расте 0→1. Измерено при спряна анимация: фаза 78% → Ø59 px, opacity 0.28 (вълната навън, наред); фаза 93% → Ø51 px, opacity 0.72 при копче Ø46 → вижда се розов пръстен, който се „всмуква“ обратно; фаза 99% → Ø46, opacity 0.99, скрит зад копчето. Вълната диша навън и после навътре.
- fix: СЕГА: @keyframes plBbInviteR { 0%, 70%, 100% { transform: scale(.72); opacity: 1; } 85% { transform: scale(1); opacity: 0; } } → ТРЯБВА: @keyframes plBbInviteR { 0%, 70% { transform: scale(.72); opacity: 1; } 88%, 100% { transform: scale(1.04); opacity: 0; } } (връщането става невидимо: при scale .72 пръстенът е Ø46 = копчето и е скрит зад него)
- evidence: an_prov_ring_78.png, an_prov_ring_93.png, an_prov_ring_99.png; anim_stai_prov.log стъпки ring_78/93/99 (Ø и opacity за трите копчета)

## A5 [heavy] „Спешни номера“ върху цял екран (отворен от стая или от началото)
- selector: .sos-ov
- animation: backdrop-filter: blur(8px) над работещи безкрайни анимации отдолу
- source: css/mega.css:403-407 (backdrop-filter :405)
- problem: Под затъмнението с blur(8px) продължават да вървят безкрайните анимации на фона. В пробата при отворен SOS в екрана има 53 видими безкрайни анимации: небето на началото (облаци, балони, звезди, t8Up), а от стая и частиците/аврората ѝ. Размазването се смята на всеки кадър на цял екран. Това лагва на телефон точно когато трябва да е най-бързо.
- fix: СЕГА: .sos-ov { background: rgba(60, 20, 30, 0.65); backdrop-filter: blur(8px); } → ТРЯБВА: html body .sos-ov { backdrop-filter: none; -webkit-backdrop-filter: none; background: rgba(60, 20, 30, .82); } (по желание и: html:has(#sosOverlay:not([hidden])) body > :not(#sosOverlay) * { animation-play-state: paused !important; })
- evidence: an_prov_sos_a.png (размазан фон зад панела); anim_stai_prov.log sos_a: "безкрайни":53

## A6 [heavy] Началото — плюшеното слънце над облака (вече поправеното въртене)
- selector: html.pl-on header.hero .sky-layer .sk-sun.pl-pl
- animation: plSlanceDishe 7s ease-in-out infinite
- source: css/pl-start.css:93-101 (правилото :96/:98, @keyframes :99-101)
- problem: Въртенето е махнато правилно: в пробата слънцето вече само се издига и мащабира, rot=не. Но поправката анимира filter: drop-shadow 14→24px безкрайно, а това прерисува на всеки кадър. Същевременно елементът има mask-image (radial-gradient, прозрачно след 71%), а маската се прилага след филтъра и реже ореола извън кутията. Пулсът почти не се вижда, а цената се плаща. Извън деветте стаи, но е същата поправка.
- fix: СЕГА: @keyframes plSlanceDishe { 0%,100% { transform: translateY(0) scale(1); filter: drop-shadow(0 0 14px …45); } 50% { transform: translateY(-5px) scale(1.04); filter: drop-shadow(0 0 24px …7); } } → ТРЯБВА: @keyframes plSlanceDishe { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-5px) scale(1.03); } } (без filter в кадрите; ореол, ако трябва, статичен)
- evidence: anim_stai_baby.log стъпка 00_nachalo: plSlanceDishe 7000ms ∞ props transform,filter 55x55; an_karti_karta0_a.png (ореол не се вижда)

## A7 [polish] Всички девет стаи — балончето-помощник долу вдясно (вижда се горе и при всяко превъртане)
- selector: html body #roomOverlay #roFab.ro-fab
- animation: fabBob 3.4s ease-in-out infinite + plFabDiha 3.8s ease-in-out infinite
- source: css/pl-start.css:285 (правилото), :286 (@keyframes plFabDiha); @keyframes fabBob css/rooms.css:903-906
- problem: Два безкрайни цикъла с различни периоди (3.4 и 3.8 s) върху един и същ бутон: люлеене ±2°, подскок 7px и „дишане“ ×1.035. Двата се разминават, движението никога не се повтаря еднакво и балончето неспокойно „шава“ в периферията, докато мама чете. Единственото нещо, което мърда във всяка стая при превъртане.
- fix: СЕГА: animation: fabBob 3.4s ease-in-out infinite, plFabDiha 3.8s ease-in-out infinite; → ТРЯБВА: html body #roomOverlay #roFab.ro-fab { animation: fabBob 4.2s ease-in-out infinite; } (един цикъл; по желание fabBob с translateY(-5px) и rotate(±1.5deg))
- evidence: an_stai_*_c.png / *_d.png (всички стаи); лог: fabBob 3400ms ∞ + plFabDiha 3800ms ∞ на button#roFab

## A8 [polish] Моето бебе — горната част (арките „Днес“ + празната карта)
- selector: .pl-bb-a .pl-bb-ico, .pl-bb-deco .pl-bb-st.s1-s4
- animation: plBbBreath 4.2/4.7/5.3s ∞ + plBbTwinkle 3.1/3.7/4.3/5.1s ∞ + plBbInviteR ×3 + plBbSway + plBbBob
- source: css/pl-bebe.css:398-399 (@keyframes), :407-416 (правилата); css/pl-start.css:501
- problem: Твърде много движение на едно място: 21 видими безкрайни анимации в горната част, най-много от всички стаи (другите са 7–10). Всяка арка има едновременно дишаща икона и пръстен-покана, а над тях мигат 4 звездички с различен ритъм.
- fix: СЕГА: .pl-bb-a.t-feed .pl-bb-ico { animation: plBbBreath 4.2s ease-in-out 1.1s infinite; } (и t-sleep/t-diaper) → ТРЯБВА: html body .pl-bb:has(.pl-bb-empty) .pl-bb-ico { animation: none; } (докато тече поканата, иконата стои) и .pl-bb-st.s1…s4 → еднакво бавно: animation-duration: 6s; (plBbTwinkle е само transform/opacity, наред)
- evidence: an_stai_bebe_a.png, an_stai_bebe_b.png; лог bebe_a безкрайни=21

## A9 [polish] Здраве и SOS — горната част на стаята
- selector: .pl-zh-pp > .pl-zh-p (сърчица/боке/искри)
- animation: plZhUp 17–23s linear infinite
- source: css/pl-zhivo.css:31-43 (правилото :32, @keyframes :37)
- problem: Сърчица и искрици плуват нагоре в стаята за здраве и спешни случаи, точно под бутона SOS. Технически са чисти (opacity 0 при раждане и смърт, без шев), но декорът е празничен, а смисълът на стаята е тревожен.
- fix: СЕГА: (няма изключение) → ТРЯБВА: html body #roomOverlay .ro-panel.ro-green .pl-zh-pp { display: none; }
- evidence: an_stai_zdrave_a.png, an_stai_zdrave_b.png; лог zdrave_a: 4× plZhUp ∞
