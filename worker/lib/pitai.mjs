/* ─────────────────────────────────────────────────────────────
   Бейби Ленд · POST /api/pitai · 01.01.2027
   Помощничката разбира свободно написан въпрос: когато нашите карти не са сигурни (js/helper.js →
   питайГема), чатът праща въпроса + 3–4-те най-близки карти + последните реплики. Тук ги подаваме на
   Gemma SEA-LION v4 / резерва Gemma 4 (Cloudflare Workers AI, безплатна дневна квота) с указание да отговори като помощничката,
   кратко, на български, по нашите карти.

   ДОГОВОРЪТ:
     POST /api/pitai {q, room?, pers?, vazrast?, karti?:[{t,c}], hist?:[{r:"u"|"b", t}]}
       → 200 {ok:true, text, kesh?} · 400 · 413 · 415 · 429 {ok:false, limit:true} · 503 {ok:false}
   Чатът при всичко освен 200 показва сегашния отговор от картите — нищо не се чупи.

   ПРЕДПАЗИТЕЛИ: таван на адрес (60 на 24 ч) и общ таван (1500 на 24 ч) в login_attempts (kind "pitai");
   еднакъв първи въпрос → отговорът от кеша на Cloudflare (7 дни), без квота; отговор с доза (мг/мл),
   с английски или празен → 503 (чатът остава на картите).
   ПЪТ НАЗАД: в js/helper.js window.BL_GEMMA = false (чатът спира да пита); или махни реда "/api/pitai"
   от worker/index.mjs и [ai] от двата wrangler*.toml.
   ───────────────────────────────────────────────────────────── */
import { json, isJsonRequest, readJsonBody } from "./http.mjs";

// 01.01.2027, мерено с 8 делнични въпроса на 7 модела: SEA-LION v4 (Gemma 27B) разбра 8/8, Gemma 4 — 6/8 („проходи“ → колики).
export const GEMMA_MODEL = "@cf/aisingapore/gemma-sea-lion-v4-27b-it";
export const GEMMA_REZERVA = "@cf/google/gemma-4-26b-a4b-it";
export const PITAI_NA_ADRES = 300;   // 02.01.2027 (v1105): всеки въпрос минава през модела
export const PITAI_OBSHTO = 3000;
const DEN_MS = 86400000;

const низ = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);

/** чисти и реже входа · { вход } или { грешка } */
export function разчетиВход(b) {
  const q = низ(b.q, 500);
  if (q.length < 2) return { грешка: "празен въпрос" };
  const karti = (Array.isArray(b.karti) ? b.karti : []).slice(0, 4)
    .map((k) => ({ t: низ(k && k.t, 140), c: низ(k && k.c, 1400) })).filter((k) => k.t || k.c);
  const hist = (Array.isArray(b.hist) ? b.hist : []).slice(-6)
    .map((h) => ({ r: h && h.r === "u" ? "u" : "b", t: низ(h && h.t, 450) })).filter((h) => h.t);
  return { вход: { q, room: низ(b.room, 40), pers: низ(b.pers, 20) || "Вита", vazrast: низ(b.vazrast, 60), karti, hist } };
}

/** указанието към модела — правилата на приложението. На английски: мерено 01.01.2027, малките модели следват
    английските правила по-точно; дългото указание на български караше Gemma 4 да отговаря на друга тема. Отговорът е на български. */
export function указание(в) {
  const редове = [
    `You are ${в.pers}, a warm, experienced helper for mothers in the Bulgarian app "Бейби Ленд"${в.room ? ` (room "${в.room}")` : ""}. You talk to a mother like a kind friend.`,
    "Answer ONLY in natural Bulgarian (Cyrillic). Address her informally (\"ти\"), use feminine forms for her. 2-4 short sentences. No lists, no headings, no markdown, at most one emoji.",
    "The first sentence gives the answer itself, the way a friend would say it. Examples of good first sentences: for \"кога ще проходи\" → \"Повечето деца прохождат между 9 и 15 месеца.\"; for \"колко да спи през деня\" → \"На 5 месеца дрямките са обикновено 3, общо около 3–4 часа.\"; for a complaint like \"не ще да спи, само реве\" → \"Най-често причината е, че е преуморен — опитай да го сложиш по-рано.\". Start with \"Да\" or \"Не\" only when she asks a real yes/no question (\"може ли…\", \"нормално ли е…\"). Never open with a verdict or a reassurance such as \"Не е задължително…\", \"Не е нормално…\", \"Не се притеснявай\", \"Разбирам те\", \"Ох\", and never repeat her question. Common baby situations (night waking, crying in the evening, spitting up, late teeth, late walking or talking within normal ranges) are normal — do not call them abnormal. Stay strictly on HER topic. Do not end with a question unless you truly cannot help without one.",
    "Use the REFERENCE below only where it is about the same thing she asks; ignore reference items about other topics, and do not bring in conditions she did not mention (for example a cold, fever or teething) unless she or the conversation did. When it covers her question, say its concrete facts (numbers, signs, steps) — the reference always overrides your own knowledge, even if you learned something different. If it does not cover it, give sensible, safe advice from current mainstream baby-care recommendations. Never invent numbers, studies or facts.",
    "Whole well-cooked egg (yolk and white) and fish can be introduced from about 6 months, without delay and without \"yolk first\". Her child's sex is unknown: refer to the child consistently with masculine forms (\"той\", \"него\", \"нахранен\"). Address her always in singular \"ти\" (\"започнеш\", never \"започнете\"). Never give medicine doses (mg, ml, drops) or medicine brand names — say the dose comes from the doctor or the leaflet by weight. No water before 6 months. No honey before 1 year. Babies sleep on a flat, firm surface on their back — never advise raising or tilting the mattress; no swaddling once a baby is about 4 months or can roll. No diagnoses.",
    "Do not reassure away these signs — say calmly that it is worth showing him to the pediatrician: no words at all by 16 months, not walking by 18 months, losing a skill he already had, no eye contact or no reaction to his name, fever 38° or more under 3 months, forceful (projectile) vomiting after every feed, fewer than 5–6 wet diapers a day in a young baby. For the mother's own tiredness, sadness or irritability: give one practical step, and say that if it lasts more than two weeks or she cannot sleep even when the baby sleeps, she should talk to her doctor. Never invent exact limits or numbers that are not in the reference (for example minutes of screen time). No empty phrases like \"следи състоянието му\", \"всяко бебе е различно\", \"консултирай се със специалист\". Mention a doctor only together with a specific warning sign. Emergencies are handled separately by the app: do not mention 112 unless the reference or her words show a clear danger sign.",
    "Never say you are an AI or a model. Never mention a \"reference\" or \"cards\".",
    "If the question is not about babies, children, pregnancy, motherhood or women's health, kindly say in Bulgarian that you don't help with that and what you can help with.",
  ];
  if (в.vazrast) редове.push(`Her child: ${в.vazrast}.`);
  if (в.karti.length) {
    редове.push("REFERENCE (the app's checked information, in Bulgarian; items are ordered by likely relevance, but use the one that actually answers her exact question; if none does, ignore them and answer from mainstream knowledge — when she asks WHEN something will happen, give the usual age range):");
    в.karti.forEach((k, i) => редове.push(`${i + 1}. ${k.t}${k.c ? " — " + k.c : ""}`));
  }
  return редове.join("\n");
}

export function съобщения(в) {
  const m = [{ role: "system", content: указание(в) }];
  for (const h of в.hist) m.push({ role: h.r === "u" ? "user" : "assistant", content: h.t });
  // моделът иска редуване; две поредни реплики от една страна се сливат
  const сляти = [];
  for (const x of m) { const п = сляти[сляти.length - 1]; if (п && п.role === x.role && x.role !== "system") п.content += "\n" + x.content; else сляти.push({ ...x }); }
  if (сляти.length > 1 && сляти[сляти.length - 1].role === "user") сляти[сляти.length - 1].content += "\n" + в.q;
  else сляти.push({ role: "user", content: в.q });
  if (сляти[1] && сляти[1].role === "assistant") сляти.splice(1, 1);   // разговорът започва от майката
  return сляти;
}

const ЗАБРАНЕНИ = /(^|[^а-яё])((каки|какит|какич|какакит|каканиц|каканич|покакан|изака|акан|акал|акот|акит|акат)[а-яё]*|аки|ака)(?![а-яё])/gi;   // и формите: каките, акането…

/** чисти отговора · "" = неизползваем (чатът остава на картите) */
export function почистиОтговор(т, въпрос, vazrast) {
  let s = String(т || "").replace(/<[^>]*>/g, "").replace(/\*\*?|__|`|^#+\s*/gm, "").replace(/^\s*[-•]\s+/gm, "").trim();
  if (!s) return "";
  if (/\d\s*(mg|мг|ml|мл|милиграм|милилит|капк)/i.test(s)) return "";        // доза → не
  const лат = (s.match(/[a-z]/gi) || []).length, кир = (s.match(/[а-яё]/gi) || []).length;
  if (кир < 20 || лат > кир * 0.15) return "";                                 // не е на български
  s = s.replace(/(^|[^а-яё])(не е |не е )?(ак(ал|ала|ало|али))(?![а-яё])/gi, (м, пред, не, д, о) => пред + (не ? "не се е изходил" + (о === "ала" ? "а" : о === "ало" ? "о" : о === "али" ? "и" : "") : "се изходил" + (о === "ала" ? "а" : о === "ало" ? "о" : о === "али" ? "и" : "")));
  s = s.replace(/(^|[^а-яё])((да|не|ще|като|когато) (не )?)ака(т|ш|ме)?(?![а-яё])/gi, (м, пред, п, _, __, о) => пред + п + "се изхожда" + (о || ""));
  s = s.replace(ЗАБРАНЕНИ, (м, пред) => пред + "изпражненията").replace(/(^|[.!?]\s+)изпражненията/g, (м, а) => а + "Изпражненията");
  s = махниОпасното(s, vazrast); if (!s) return "";
  s = изгладиНачалото(s, въпрос);
  s = махниПразното(s);
  if (s.length > 900) { const к = s.slice(0, 900); s = к.slice(0, Math.max(к.lastIndexOf(". "), к.lastIndexOf("! "), к.lastIndexOf("? ")) + 1) || к; }
  return s;
}

// ── 02.01.2027 · ГЛАДКО НАЧАЛО. Моделът почваше с „Да, …“ и на „кога ще проходи“, и на „не ще да спи“ („Не, не е нормално…“),
//   с „Разбирам, че е трудно…“ и с „всяко бебе е различно“. Указанието го казва; тук е предпазителят, ако не послуша.
//   ПЪТ НАЗАД: върни „return s“ в началото на двете функции.
const ЛИ = /(^|[\s,])ли([\s,.?!]|$)/i;
const ДАНЕ_НАЧАЛО = /^(може|мога|можем|трябва|бива|нормално|нормален|нормална|редно|опасно|вредно|страшно|има|ще|дали|вярно|истина|е\s)/i;
/** истински въпрос с да/не ли е (тогава „Да,“/„Не,“ в началото е на място) */
export function даНеВъпрос(q) { const т = String(q || "").trim().toLowerCase(); return ЛИ.test(т) || (ДАНЕ_НАЧАЛО.test(т) && /\?\s*$/.test(т)); }
const главна = (т) => т.charAt(0).toUpperCase() + т.slice(1);
const УВОД = /^((да|не),?\s+)?(не мога да (ти )?кажа точно[^.!?]*|не е задължително да се (притесняваш|тревожиш)[^.!?,]*|не е задължително|ох|ах|охх|мила|скъпа|спокойно|не се притеснявай[^.!?]*|не се тревожи[^.!?]*|разбирам[^.!?]*|напълно те разбирам[^.!?]*|знам колко[^.!?]*|толкова е (трудно|изтощително)[^.!?]*|това е (трудно|изтощително|често срещано)[^.!?]*)[,.!…]\s*/i;
export function изгладиНачалото(s, q) {
  let т = s.replace(/^[^а-яёА-ЯЁ]*/, "");
  for (let i = 0; i < 3; i++) {
    const преди = т;
    const у = т.match(УВОД); if (у && т.length - у[0].length >= 60) т = т.slice(у[0].length);
    if (!даНеВъпрос(q)) { const д = т.match(/^(да|не)\s*[,!.—-]\s*/i); if (д && т.length - д[0].length >= 60) т = т.slice(д[0].length); }
    if (т === преди) break;
  }
  т = т.replace(/^[^а-яёА-ЯЁ0-9]*/, "");
  return т.length >= 40 ? главна(т) : s;
}
// цели изречения без съдържание — махат се; „консултирай се с педиатър“ → по-човешко
// опасни съвети, които моделът дава въпреки указанието → изречението вън (02.01.2027: „повдигни матрака с кърпа“, „разреждай млякото с вода“)
const ОПАСНИ = [/(повдиг|наклон|подлож|подпр)[^.!?]*(матрак|дюшек|главата|възглав)|(матрак|дюшек|кошар)[^.!?]*(повдиг|наклон)/i, /разре(жда|ди|ждай|ждаш|дено)[^.!?]*(мляко|млякото|адаптира|кърм)|(мляко|млякото)[^.!?]*разре(жда|ди)/i, { test: (x) => /(^|[^а-яё])(мед|меда|медът|медец)(?![а-яё])/i.test(x) && !/(^|[^а-яё])(не|без|забран|опас|вреден|вредно|след|преди|под|ботул|никакъв)/i.test(x) }];
// месеците от „Алекс, 6 месеца“ / „2 години“ / „5 седмици“ (null, ако не личи)
export function месеци(в) { const т = String(в || ""); let м;
  if ((м = т.match(/(\d+)\s*седм/))) return +м[1] / 4.3;
  if ((м = т.match(/(\d+)\s*(г|год)/))) return +м[1] * 12 + ((м = т.match(/и\s*(\d+)\s*мес/)) ? +м[1] : 0);
  if ((м = т.match(/(\d+)\s*мес/))) return +м[1];
  return null; }
const ПОВИВАНЕ = /(пови(й|ваш|вай|ване|то)|увий[^.!?]*(пелен|одеял)|(пелен|одеял)[^.!?]*увий)/i;   // повиване след ~4 месеца (обръща се) не е безопасно
export function махниОпасното(s, vazrast) {
  const изр = s.split(/(?<=[.!?…])\s+(?=[А-ЯЁA-Z0-9„"])/);
  const м = месеци(vazrast);
  const ост = изр.filter((x) => !ОПАСНИ.some((р) => р.test(x)) && !(м != null && м >= 4 && ПОВИВАНЕ.test(x)));
  if (ост.length === изр.length) return s;
  const т = ост.join(" ").trim();
  return т.length >= 60 ? т : "";   // остава ли твърде малко → отговорът не се ползва, чатът е на картите
}
const КАЛКИ = /експериментира|кое работи най-добре|негативна асоциация|ентусиазиран/i;   // преведени от английски изречения → вън, колкото и да са дълги
const ПРАЗНИ = [/^не се (притеснявай|тревожи)/i, /всяко (бебе|дете)[^.!?]*(различно|свое(то)? (собствено )?темпо)/i, /следи (състоянието|за всякакви промени)/i, /не се притеснявай толкова/i, /^(надявам се|успех|късмет)[^.!?]*[.!?]?$/i];
export function махниПразното(s) {
  // 1) вметнатото „…, но всяко бебе е различно“ се маха от изречението, фактът в него остава
  let т = s.replace(/,?\s*(но|а|защото)?\s*(всяко (бебе|дете) (е различно|е готово,? когато е готово|се развива (със свое|с различно|по свое)[^.!?,]*)|всеки е различен)(?=[,.!?;]|\s*$)/gi, "");
  т = т.replace(/([.!?])\s+[.!?](?![.])/g, "$1").replace(/(?<![.])\.\.(?![.])/g, ".");   // остатък „..“ след махнато изречение
  // 2) късо изречение само от празна фраза → вън (дълго изречение с факти остава)
  const изр = т.split(/(?<=[.!?…])\s+(?=[А-ЯЁA-Z0-9„"])/);
  const ост = изр.filter((x) => !(КАЛКИ.test(x) || (x.trim().length < 90 && ПРАЗНИ.some((р) => р.test(x.trim())))));
  т = (ост.join(" ").trim().length >= 60 ? ост.join(" ") : т).replace(/\s+([,.!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
  т = т.replace(/топла вана/gi, "топла баня").replace(/бебешки екзема/gi, "бебешка екзема").replace(/(\d)-т(ия|ият)(?![а-яё])/gi, "$1-$2").replace(/без ароматен/gi, "без аромат").replace(/когато има успех/gi, "когато успее").replace(/(^|[^а-яё])(започнете|опитайте|давайте|направите|започнем)(?![а-яё])/gi, (м, п, д) => п + ({ "започнете": "започнеш", "опитайте": "опитай", "давайте": "давай", "направите": "направиш", "започнем": "започнеш" })[д.toLowerCase()]).replace(/прекалено нагълтал въздух/gi, "нагълтал много въздух");
  { const е = т.match(/\p{Extended_Pictographic}\uFE0F?/gu) || []; if (е.length) { const посл = /\p{Extended_Pictographic}\uFE0F?\s*$/u.test(т); т = т.replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, "").trim(); if (посл) т += " " + е[е.length - 1]; } }   // емоджи само накрая, най-много едно
  т = т.replace(/(?:се )?консултирай(те)?(?: се)? (с|със) (педиатър(а)?( му)?|личния( си)? лекар|лекар(я)?|специалист(а)?)/gi, (м, _, __, к) => "обади се на " + (/педиат/i.test(к) ? "педиатъра" : /личния/i.test(к) ? "личния лекар" : "лекаря"));
  return главна(т);
}

const извлечи = (r) => (r && r.choices && r.choices[0] && r.choices[0].message ? r.choices[0].message.content : (r && r.response)) || "";

async function sha(т) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(т));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** makePitai({ ai, repo, kesh?, now? }) → async (request, { ip }) */
export function makePitai({ ai, repo, kesh = null, now = () => new Date() }) {
  return async function pitai(req, ctx = {}) {
    if (req.method !== "POST") return json(405, { ok: false }, { Allow: "POST" });
    if (!isJsonRequest(req)) return json(415, { ok: false });
    const b = await readJsonBody(req, 12000);
    if (b.error) return b.error;
    const р = разчетиВход(b.value);
    if (р.грешка) return json(400, { ok: false, error: р.грешка });
    const в = р.вход;
    if (!ai) return json(503, { ok: false, error: "няма връзка AI" });

    const ключ = в.hist.length ? null : "https://babyland-kesh.local/pitai/" + (await sha(JSON.stringify(["гладко-8", GEMMA_MODEL, указание(в), в.q.toLowerCase()])));   // указанието е в ключа → нови правила = нов кеш
    if (ключ && kesh) {
      try { const стар = await kesh.match(ключ); if (стар) { const d = await стар.json(); if (d && d.text) return json(200, { ok: true, text: d.text, kesh: true }); } } catch (e) {}
    }

    const n = now(), от = new Date(n.getTime() - DEN_MS), ip = String(ctx.ip || "").slice(0, 64) || "?";
    if (repo) {
      try {
        if ((await repo.countAttempts(ip, "pitai", от)) >= PITAI_NA_ADRES || (await repo.countAttempts("*", "pitai", от)) >= PITAI_OBSHTO) return json(429, { ok: false, limit: true });
        await repo.addAttempt(ip, "pitai", n); await repo.addAttempt("*", "pitai", n);
      } catch (e) { console.error("[babyland-pitai] броячът:", (e && e.message) || e); }
    }

    let r = null;
    const msgs = съобщения(в);
    try {
      r = await ai.run(GEMMA_MODEL, { messages: msgs, max_tokens: 420, temperature: 0.3 });
    } catch (e) {
      console.error("[babyland-pitai] модел:", (e && e.message) || e);
    }
    if (!почистиОтговор(извлечи(r), в.q, в.vazrast)) {   // резервата: Gemma 4
      try { r = await ai.run(GEMMA_REZERVA, { messages: msgs, max_completion_tokens: 420, temperature: 0.3, chat_template_kwargs: { enable_thinking: false } }); }
      catch (e) { console.error("[babyland-pitai] резерва:", (e && e.message) || e); return json(503, { ok: false, error: "моделът не отговори" }); }
    }
    const text = почистиОтговор(извлечи(r), в.q, в.vazrast);
    if (!text) return json(503, { ok: false, error: "неизползваем отговор" });
    if (ключ && kesh) {
      try { await kesh.put(ключ, new Response(JSON.stringify({ text }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=604800" } })); } catch (e) {}
    }
    return json(200, { ok: true, text });
  };
}
