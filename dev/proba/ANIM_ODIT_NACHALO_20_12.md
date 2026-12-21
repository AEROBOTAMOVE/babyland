# Одит на анимациите 20.12 — NACHALO
Правила: dev/proba/ANIMACII_UMENIYA_20_12.md

## A1 [weird] Началото, небето над облака, зора (светла тема, 5–9 ч)
- selector: html.pl-on header.hero .sky-layer .sk-bird.pl-pl (3 гълъба 🕊️)
- animation: skBird 16s linear infinite
- source: css/home.css:59–60 (.sk-bird + @keyframes skBird); pl-plyush.js:276 ги прави плюшени; css/pl-start.css:88 (multiply, border-radius:0)
- problem: Същата беда като слънцето. Плюшената картинка на гълъба е непрозрачна бежова плочка: ъглите са 242,232,215 a255, мерено с canvas. Режимът multiply не я стопява и по небето прелита бежов квадрат 28×28 с гълъб вътре. Вижда се ясно горе вляво в кадър _a и горе вдясно до луната в кадър _b.
- fix: СЕГА: .sk-bird лети като плюшена квадратна плочка (pl-start.css:87 само font-size:22px). ТРЯБВА (pl-start.css, до ред 88): html.pl-on header.hero .sky-layer .sk-bird { display: none !important; }. На зората остават слънцето и облаците, гълъбите не са нужни. Ако все пак ги искате, сложете им маската на слънцето (-webkit-mask-image/mask-image: radial-gradient(circle at 50% 50%, #000 56%, transparent 71%)). Тогава обаче ще се вижда бежов кръг, затова е по-добре да се скрият.
- evidence: dev/proba/snimki/an_nachalo_L_nebe_zora_a.png и _b.png; dev/proba/anim_nachalo_plochki.log (🕊️ ъгълГЛ 242,232,215,a255)

## A2 [weird] SOS – „Спешни номера“ (#sosOverlay)
- selector: .sos-big.sos-112::after и #sosOverlay .sos-empty (button.sos-row „Моят бърз номер“)
- animation: sosPulse 2.2s ease-in-out infinite; plZh2Dish 5.2s ease-in-out infinite
- source: css/mega.css:440–446 (.sos-big.sos-112::after + @keyframes sosPulse); css/pl-zhivo.css:240 (правилото за празните състояния, вкл. .sos-empty) и :254 (@keyframes plZh2Dish)
- problem: Спешният екран мърда. Червената сянка под 112 пулсира с прозрачност .35↔1 и мащаб 1.015 на всеки 2.2 s. Празният ред „Моят бърз номер“ отделно „диша“ (scale 1.012, translate -1.5px). Майка в паника вижда пулсиращо и подскачащо. Смисълът на екрана е тишина и яснота.
- fix: СЕГА: animation: sosPulse 2.2s ease-in-out infinite (mega.css:444) и plZh2Dish върху .sos-empty. ТРЯБВА (нов ред след mega.css:446): html.pl-on #sosOverlay .sos-big.sos-112::after { animation: none; opacity: .6; }  html body #sosOverlay .sos-empty { animation: none !important; }. Сянката остава неподвижна и 112 пак изпъква.
- evidence: dev/proba/snimki/an_nachalo_L_sos_a.png и _b.png; anim_nachalo_L.log стъпка sos_a: sosPulse @a.sos-big 320×105, plZh2Dish @button.sos-row 322×80

## A3 [weird] Началото – „Едно денонощие с теб“ (часовникът 20:10)
- selector: html.pl-on .d24-svg tspan.pl-chas-kol + text.d24-mid.pl-chas-vreme
- animation: plChasKol 1s steps(1,end) infinite + d24Pulse 3.4s ease-in-out infinite (на същия текст)
- source: css/pl-chas.css:21–22; css/home.css:97 (animation на .d24-mid) и :100 (@keyframes d24Pulse); js/pl-chas.js:43–49 превръща .d24-mid в часовника
- problem: Двоеточието мига рязко като будилник: на всяка секунда стъпково от 1 на .25, без преход. В същото време целият час „20:10“ пулсира с прозрачност от d24Pulse, наследено от старото „24/7“. Получават се две мигания на един надпис, по-бързо от 2 s.
- fix: СЕГА: animation: plChasKol 1s steps(1, end) infinite; @keyframes plChasKol { 0%,49% {opacity:1} 50%,100% {opacity:.25} }. ТРЯБВА: html.pl-on .d24-svg tspan.pl-chas-kol { animation: plChasKol 2s ease-in-out infinite; } @keyframes plChasKol { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }  html.pl-on .d24-svg text.d24-mid.pl-chas-vreme { animation: none; }
- evidence: dev/proba/snimki/an_nachalo_L_nachalo_5ekran_a.png и _b.png (двоеточието е угаснало в _a); anim_nachalo_L.log nachalo_4ekran_a/5ekran_a: plChasKol 1000ms + d24Pulse 3400ms

## A4 [heavy] Началото, най-горе – нощ (тъмна тема) и денем
- selector: .sky (.blob, .cloud, .star, .mini-balloon) + header.hero .sky-layer (.sk-star ×26, .sk-fly ×4, .sk-moon / .sk-sun, .sk-cloud) + .logo-art (lgCloudBob, twinkleOp ×7, lgBalloon, lgFace, lgBlink ×2, .logo-spark ×3)
- animation: skTw 2.8s ×26, twinkle 3.6s ×8, twinkleOp 3.2s ×7, twinkle 3s ×3, skFirefly 5.5s ×4, blobDrift 30s ×4, cloudDrift, miniFloat, logoFloat + lgCloudBob 7s (два пъти едно и също плуване)
- source: js/home.js:57–60 (26 звезди); css/home.css:23–28 (skTw); css/style.css:52–136 (фоновото .sky); css/style.css:161–200 (логото)
- problem: Твърде много безкрайни анимации на един екран, при граница 25. Нощем видимите са 74, на зора 48, на здрач 45, денем 41. Работят две небета едно върху друго: фоновото .sky с 8 мигащи ✦ дори денем и небето на героя. Отгоре е логото с 14 вътрешни SVG анимации. Облакът на логото плува два пъти (logoFloat на целия svg и lgCloudBob вътре). Отделно мигат 7 точки.
- fix: СЕГА: всичко мига или плува едновременно. ТРЯБВА (pl-start.css, раздел 6): html.pl-on .sky .star { animation: none; opacity: .45; }  html.pl-on header.hero .lg-cloud { animation: none; }  html.pl-on header.hero :is(.lg-dot, .lg-spk) { animation: none; opacity: .7; }  html.pl-on header.hero .sky-layer .sk-star:not(:nth-child(3n+1)) { animation: none; opacity: .55; }. Мигат само 9 от 26-те звезди, другите остават да светят. Очаквано: ден ≈25, зора ≈29 (≈26 със скрити гълъби), нощ ≈41. Това е ПРЕДПОЛОЖЕНО и се проверява с повторен пробег с --inject.
- evidence: dev/proba/snimki/an_nachalo_D_nebe_nosht_a.png; an_nachalo_L_nebe_den_a.png; anim_nachalo_D.log nebe_nosht_a (видими безкрайни 74), anim_nachalo_L.log nebe_zora_a (48), nebe_den_a (41)

## A5 [heavy] Профилът, търсенето, SOS – отворени върху началото
- selector: началото отдолу (.sky, header.hero, #plHome, #t8Party) докато е отворено body > .prof-overlay / #searchOverlay / #sosOverlay
- animation: всички безкрайни анимации на началото (46–54) продължават
- source: css/touch.css:706–713 спира фона само при html.ro-otvorena, тоест при стая. За профила, търсенето и SOS няма такова правило.
- problem: Профилът и търсенето покриват целия екран. Отдолу обаче не спират: под профила вървят 48 безкрайни анимации, под търсенето 28, под SOS 46. Никой не ги вижда, а телефонът ги смята. Същото беше поправено за стаите през 24.10.
- fix: СЕГА: само html.ro-otvorena спира фона. ТРЯБВА (touch.css, до ред 713): @media (max-width: 599px) { html:has(body > .prof-overlay, #searchOverlay:not([hidden]), #sosOverlay:not([hidden])) .bl-dvizhi:not(.prof-overlay *, #searchOverlay *, #sosOverlay *), html:has(body > .prof-overlay, #searchOverlay:not([hidden]), #sosOverlay:not([hidden])) .bl-dvizhi:not(.prof-overlay *, #searchOverlay *, #sosOverlay *)::before, html:has(body > .prof-overlay, #searchOverlay:not([hidden]), #sosOverlay:not([hidden])) .bl-dvizhi:not(.prof-overlay *, #searchOverlay *, #sosOverlay *)::after { animation-play-state: paused !important; } }. Ползва белега на plavno.js вместо * (същата цена като спирането при превъртане). При затваряне всичко продължава оттам, където е спряло.
- evidence: dev/proba/snimki/an_nachalo_L_profil_a.png, an_nachalo_L_tarsene_a.png (покриват всичко); anim_nachalo_L.log profil_a: безкрайни в документа 54, tarsene_a 33, sos_a 56

## A6 [seam] Началото – „Важно днес“ (#plNapomni, само при is-hot)
- selector: html.pl-gl20 #plHome .pl-napomni.is-hot .pl-np-i::after
- animation: plGlDish 2.8s cubic-bezier(.45,0,.55,1) infinite
- source: css/premium.css:1510–1514
- problem: Шев: на 70–100% пръстенът е невидим (opacity 0, scale 1.32), а на 0% изскача наведнъж с opacity .9 на ръба на иконката. На всеки 2.8 s розовият пръстен „щраква“ вместо да се роди меко.
- fix: СЕГА: @keyframes plGlDish { 0% { transform: scale(1); opacity: .9; } 70%, 100% { transform: scale(1.32); opacity: 0; } }. ТРЯБВА: @keyframes plGlDish { 0% { transform: scale(1); opacity: 0; } 12% { opacity: .9; } 70%, 100% { transform: scale(1.32); opacity: 0; } } и продължителност 3.6s вместо 2.8s.
- evidence: anim_nachalo_L.log nebe_zora_a: plGlDish @span.pl-np-i::after ШЕВ 0%≠100%; кадри dev/proba/snimki/an_nachalo_L_nebe_zora_a.png / _b.png (иконката с балона в „Важно днес“)

## A7 [seam] Началото, небето на зората (ако гълъбите останат)
- selector: header.hero .sky-layer .sk-bird
- animation: skBird 16s linear infinite
- source: css/home.css:60
- problem: Пътят е буква V: linear до 50% (-26px нагоре), после рязко надолу. При linear посоката се сменя с ъгъл и птицата „отскача“ от невидима стена по средата на екрана.
- fix: СЕГА: @keyframes skBird { from { transform: translateX(-8vw) translateY(0); } 50% { transform: translateX(55vw) translateY(-26px); } to { transform: translateX(112vw) translateY(0); } }. ТРЯБВА: @keyframes skBird { 0% { transform: translateX(-8vw) translateY(0); } 25% { transform: translateX(22vw) translateY(-14px); } 50% { transform: translateX(52vw) translateY(-20px); } 75% { transform: translateX(82vw) translateY(-12px); } 100% { transform: translateX(112vw) translateY(0); } } с animation-timing-function: ease-in-out за всеки отрязък. Не важи, ако гълъбите се скрият по първата находка.
- evidence: anim_nachalo_L.log nebe_zora_a: skBird ШЕВ (translateX -31.2px → 436.8px; и двата края са извън кадъра, а ъгълът по средата е в кадър)

## A8 [polish] Началото, небето – слънцето (ден/зора/здрач)
- selector: html.pl-on header.hero .sky-layer .sk-sun.pl-pl
- animation: plSlanceDishe 7s ease-in-out infinite (transform + filter)
- source: css/pl-start.css:93–102
- problem: Поправката на въртенето е налице: на кадрите слънцето е кръгло и не се върти. Ореолът обаче се анимира с filter: drop-shadow, а това значи ново рисуване на всеки кадър, без композитора. Освен това елементът има радиална маска (56%→71%), а filter се рисува преди маската, така че растящият ореол почти изцяло е изрязан. Плаща се цена за ефект, който не се вижда (ПРЕДПОЛОЖЕНО по спецификацията, не е мерено).
- fix: СЕГА: @keyframes plSlanceDishe { 0%,100% { transform: translateY(0) scale(1); filter: drop-shadow(0 0 14px …); } 50% { transform: translateY(-5px) scale(1.04); filter: drop-shadow(0 0 24px …); } }. ТРЯБВА: @keyframes plSlanceDishe { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-5px) scale(1.04); } } и в правилото на ред 93: filter: none; (диша само с transform).
- evidence: dev/proba/snimki/an_nachalo_L_nebe_den_a.png / _b.png; anim_nachalo_L.log nebe_den_a: plSlanceDishe [transform,filter] 59×59, r=50%, mask radial-gradient

## A9 [polish] Началото, нощ (тъмна тема) – луната
- selector: header.hero .sky-layer .sk-moon.pl-pl
- animation: skFloat 7s ease-in-out infinite
- source: css/home.css:29–33 (right: 9%; top: 9%)
- problem: Плюшената луна (бял диск 55×55 със светъл ореол) плува точно под бутона за тема горе вдясно. Бутонът я покрива наполовина, а при плуването тя ту се подава, ту се скрива зад кръгчето със слънцето.
- fix: СЕГА: .sk-moon { right: 9%; top: 9%; }. ТРЯБВА (pl-start.css, раздел 6): html.pl-on header.hero .sky-layer .sk-moon { right: 24%; top: 11%; }. Луната отива вляво от бутона, плуването (само transform) остава.
- evidence: dev/proba/snimki/an_nachalo_D_nebe_nosht_a.png и _b.png (луната е зад бутона горе вдясно)
