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
export const PITAI_NA_ADRES = 60;
export const PITAI_OBSHTO = 1500;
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
    "The first sentence must directly answer exactly what she asked (yes/no, how much, when, or what to do). Then give the concrete practical detail. Stay strictly on HER topic. Do not start with \"Разбирам те\", \"Ох\" or by repeating the question. Do not end with a question unless you truly cannot help without one.",
    "Use the REFERENCE below only where it is about the same thing she asks; ignore reference items about other topics. When it covers her question, say its concrete facts (numbers, signs, steps) — the reference always overrides your own knowledge, even if you learned something different. If it does not cover it, give sensible, safe advice from current mainstream baby-care recommendations. Never invent numbers, studies or facts.",
    "Never give medicine doses (mg, ml, drops) or medicine brand names — say the dose comes from the doctor or the leaflet by weight. No water before 6 months. No honey before 1 year. Babies sleep on a flat, firm surface on their back — never advise raising or tilting the mattress. No diagnoses.",
    "No empty phrases like \"следи състоянието му\", \"всяко бебе е различно\", \"консултирай се със специалист\". Mention a doctor only together with a specific warning sign. Emergencies are handled separately by the app: do not mention 112 unless the reference or her words show a clear danger sign.",
    "Never say you are an AI or a model. Never mention a \"reference\" or \"cards\".",
    "If the question is not about babies, children, pregnancy, motherhood or women's health, kindly say in Bulgarian that you don't help with that and what you can help with.",
  ];
  if (в.vazrast) редове.push(`Her child: ${в.vazrast}.`);
  if (в.karti.length) {
    редове.push("REFERENCE (the app's checked information, in Bulgarian):");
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
export function почистиОтговор(т) {
  let s = String(т || "").replace(/<[^>]*>/g, "").replace(/\*\*?|__|`|^#+\s*/gm, "").replace(/^\s*[-•]\s+/gm, "").trim();
  if (!s) return "";
  if (/\d\s*(mg|мг|ml|мл|милиграм|милилит|капк)/i.test(s)) return "";        // доза → не
  const лат = (s.match(/[a-z]/gi) || []).length, кир = (s.match(/[а-яё]/gi) || []).length;
  if (кир < 20 || лат > кир * 0.15) return "";                                 // не е на български
  s = s.replace(ЗАБРАНЕНИ, (м, пред) => пред + "изпражненията").replace(/(^|[.!?]\s+)изпражненията/g, (м, а) => а + "Изпражненията");
  // уводът „Ох, разбирам те…“ / емоджи в началото — махат се, ако след тях остава истински отговор
  { const б = s.replace(/^[^а-яёА-ЯЁ]*/, "").replace(/^(ох|ах|разбирам те|разбирам|напълно те разбирам)[^.!?]*[.!?]\s+/i, ""); if (б.length >= 60) s = б.charAt(0).toUpperCase() + б.slice(1); }
  if (s.length > 900) { const к = s.slice(0, 900); s = к.slice(0, Math.max(к.lastIndexOf(". "), к.lastIndexOf("! "), к.lastIndexOf("? ")) + 1) || к; }
  return s;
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

    const ключ = в.hist.length ? null : "https://babyland-kesh.local/pitai/" + (await sha(JSON.stringify([GEMMA_MODEL, указание(в), в.q.toLowerCase()])));   // указанието е в ключа → нови правила = нов кеш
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
    if (!почистиОтговор(извлечи(r))) {   // резервата: Gemma 4
      try { r = await ai.run(GEMMA_REZERVA, { messages: msgs, max_completion_tokens: 420, temperature: 0.3, chat_template_kwargs: { enable_thinking: false } }); }
      catch (e) { console.error("[babyland-pitai] резерва:", (e && e.message) || e); return json(503, { ok: false, error: "моделът не отговори" }); }
    }
    const text = почистиОтговор(извлечи(r));
    if (!text) return json(503, { ok: false, error: "неизползваем отговор" });
    if (ключ && kesh) {
      try { await kesh.put(ключ, new Response(JSON.stringify({ text }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=604800" } })); } catch (e) {}
    }
    return json(200, { ok: true, text });
  };
}
