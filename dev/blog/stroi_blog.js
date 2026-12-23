#!/usr/bin/env node
// 23.12 (план 32 · гл.4 Ново 11 + Надгр.9, bl-info) — ПУБЛИЧНИЯТ БЛОГ ЗА GOOGLE.
//   Прави статични страници от библиотеката (lib/index.json + lib/*.json) по избора в dev/blog/izbor.json:
//     <изход>/statii/index.html              — всички теми
//     <изход>/statii/<тема>/index.html       — тема (вкл. „Месец по месец“ — възрастовите страници)
//     <изход>/statii/<слъг>/index.html       — статията: „Накратко“, тялото, източниците, „Отвори в Бейби Ленд“
//     <изход>/sitemap.xml, <изход>/robots.txt
//   Без JS, без шрифтове отвън, без бисквитки и броячи. Всяка страница минава през пазача (dev/proba/lib_pazach.js):
//   нарушение → изход 1 и нищо не се пише (строежът спира).
//   Адресът (canonical, sitemap) е og:url от index.html — един източник; --baza URL го сменя.
//   Употреба: node dev/blog/stroi_blog.js [изходна-папка] [--baza https://…/]
//             или от build.js: require('./dev/blog/stroi_blog.js')(ИЗХОД)
//   ⚠️ sw.js трябва да НЕ поема навигациите към /statii/ (иначе пази страницата на блога като приложението).
//   ПЪТ НАЗАД: изтрий папката statii/, sitemap.xml и robots.txt от изхода и реда в build.js.
'use strict';
const fs = require('fs');
const path = require('path');
const КОРЕН = path.resolve(__dirname, '..', '..');
const { провериТекст } = require(path.join(КОРЕН, 'dev', 'proba', 'lib_pazach.js'));

const есц = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 23.12 (план 32 · блог, проверка 27): _курсив_ с долни черти излизаше суров; „Заглавие“ на статия от библиотеката →
//   връзка, ако е в блога, или „… (в приложението)“, ако не е (ПРЕПРАТКА се задава в строй()). ПЪТ НАЗАД: върни стария ред.
let ПРЕПРАТКА = м => м;
const редово = s => есц(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, '$1<em>$2</em>')
  .replace(/(^|[\s(>„])_([^_<\n]+?)_(?=$|[\s.,;:!?)<“])/g, '$1<em>$2</em>')
  .replace(/„([^“„<>]{12,140})“/g, (м, т) => ПРЕПРАТКА(м, т));
const котва = т => String(т).toLowerCase().replace(/[^a-zа-я0-9ѝ]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 60);

// markdown на библиотеката → HTML (същите конструкции като fmt() в js/articles.js)
function вHtml(md, имена) {
  const редове = String(md || '').replace(/\r/g, '').split('\n');
  const out = [], src = [];
  let i = 0, вИзточници = false;
  const линк = т => есц(т).replace(/lib-[\w-]+/g, id => имена(id));   // първо есц, после HTML връзките
  while (i < редове.length) {
    const р = редове[i];
    if (!р.trim()) { i++; continue; }
    let м;
    if ((м = р.match(/^###\s*Откъде е/))) { вИзточници = true; i++; continue; }
    if ((м = р.match(/^(#{2,3})\s+(.+)/))) {
      вИзточници = false;
      const т = м[2].replace(/\*\*/g, '').trim();
      out.push(м[1].length === 2 ? '<h2 id="' + котва(т) + '">' + редово(т) + '</h2>' : '<h3>' + редово(т) + '</h3>');
      i++; continue;
    }
    if (вИзточници && /^-\s+/.test(р)) { while (i < редове.length && /^-\s+/.test(редове[i])) { src.push(линк(редове[i].replace(/^-\s+/, '').trim())); i++; } continue; }
    if (/^\|/.test(р)) {
      const t = []; while (i < редове.length && /^\|/.test(редове[i])) { t.push(редове[i]); i++; }
      const клетки = л => л.replace(/^\||\|\s*$/g, '').split('|').map(x => x.trim());
      const гл = клетки(t[0]); const тяло = t.slice(/^\|\s*:?-{2,}/.test(t[1] || '') ? 2 : 1);
      const норма = /Обичайно/.test(гл[0] || '');
      out.push('<div class="tbl"><table' + (норма ? ' class="norma"' : '') + '><thead><tr>' + гл.map(к => '<th>' + редово(к) + '</th>').join('') + '</tr></thead><tbody>' +
        тяло.map(л => '<tr>' + клетки(л).map(к => '<td>' + редово(к) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if (/^- \[[ xX]\]\s+/.test(р)) {
      const л = []; while (i < редове.length && /^- \[[ xX]\]\s+/.test(редове[i])) { л.push('<li>' + редово(редове[i].replace(/^- \[[ xX]\]\s+/, '')) + '</li>'); i++; }
      out.push('<ul class="chk">' + л.join('') + '</ul>'); continue;
    }
    if (/^\s*[-•]\s+/.test(р)) {
      const л = []; while (i < редове.length && /^\s*[-•]\s+/.test(редове[i]) && !/^- \[[ xX]\]/.test(редове[i])) { л.push('<li>' + редово(редове[i].replace(/^\s*[-•]\s+/, '')) + '</li>'); i++; }
      out.push('<ul>' + л.join('') + '</ul>'); continue;
    }
    if (/^\d+\.\s+/.test(р)) {
      const л = []; while (i < редове.length && /^\d+\.\s+/.test(редове[i])) { л.push('<li>' + редово(редове[i].replace(/^\d+\.\s+/, '')) + '</li>'); i++; }
      out.push('<ol class="stapki">' + л.join('') + '</ol>'); continue;
    }
    if (/^>\s?/.test(р)) { const л = []; while (i < редове.length && /^>\s?/.test(редове[i])) { л.push(редово(редове[i].replace(/^>\s?/, ''))); i++; } out.push('<blockquote>' + л.join('<br>') + '</blockquote>'); continue; }
    if (/^---+$/.test(р.trim())) { out.push('<hr>'); i++; continue; }
    const п = []; while (i < редове.length && редове[i].trim() && !/^(#{2,3}\s|\||\s*[-•]\s|\d+\.\s|>|---+$)/.test(редове[i])) { п.push(редово(редове[i].trim())); i++; }
    if (п.length) out.push('<p>' + п.join('<br>') + '</p>'); else i++;
  }
  return { html: out.join('\n'), src };
}

const СТИЛ = `:root{--bg:#fbf6f1;--card:#fffdfb;--ink:#3b2f3a;--soft:#7a6873;--acc:#b4416f;--line:#efe2d8;--ok:#e7f3ea;--okb:#2f5a42;--no:#fbe9ee;--nob:#6a2a35;--kr:#fff3e6}
@media (prefers-color-scheme:dark){:root{--bg:#1f1b2b;--card:#2a2538;--ink:#f1e9f0;--soft:#c3b6c4;--acc:#f19cbd;--line:#3d3550;--ok:#23392c;--okb:#bfe5cc;--no:#3e2430;--nob:#f6c6d3;--kr:#3a2f2a}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}.w{max-width:720px;margin:0 auto;padding:16px 18px 48px}
header.top{display:flex;align-items:center;gap:10px;padding:10px 0 4px}header.top a{text-decoration:none;color:var(--ink);font-weight:700}
header.top img{width:36px;height:36px;border-radius:10px}nav.bc{font-size:14px;color:var(--soft);margin:4px 0 14px}nav.bc a{color:var(--soft)}
h1{font-family:Georgia,"Times New Roman",serif;font-size:30px;line-height:1.2;margin:6px 0 14px}h2{font-family:Georgia,serif;font-size:22px;margin:30px 0 8px}h3{font-size:18px;margin:20px 0 6px}
.kr{background:var(--kr);border:1px solid var(--line);border-radius:18px;padding:12px 16px;margin:0 0 20px}.kr b{display:block;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--acc);margin-bottom:2px}
article{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px 20px}ul,ol{padding-left:22px}li{margin:4px 0}
ul.chk{list-style:none;padding-left:4px}ul.chk li::before{content:"☐ ";color:var(--acc)}ol.stapki li::marker{font-weight:700;color:var(--acc)}
.tbl{overflow-x:auto}table{border-collapse:collapse;width:100%;margin:12px 0;font-size:15px}th,td{border:1px solid var(--line);padding:8px 10px;vertical-align:top;text-align:left}
table.norma th:first-child,table.norma td:first-child{background:var(--ok);color:var(--okb)}table.norma th:nth-child(2),table.norma td:nth-child(2){background:var(--no);color:var(--nob)}
blockquote{margin:12px 0;padding:8px 14px;border-left:4px solid var(--acc);background:var(--kr);border-radius:0 12px 12px 0}
.src{font-size:15px;color:var(--soft)}.src h2{font-size:18px}.vazhno{font-size:15px;color:var(--soft);border-top:1px dashed var(--line);margin-top:22px;padding-top:12px}
.cta{display:block;text-align:center;margin:24px 0 8px;padding:14px 18px;border-radius:999px;background:var(--acc);color:#fff;text-decoration:none;font-weight:700}
.cta-p{text-align:center;font-size:15px;color:var(--soft);margin:0}.rel{margin-top:28px}.rel a{display:block;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none}
.spisak a{display:block;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 16px;margin:10px 0;text-decoration:none;color:var(--ink)}
.kop{display:flex;flex-wrap:wrap;gap:8px}.kop a{padding:9px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);text-decoration:none;font-weight:600}
.spisak a b{display:block;color:var(--acc)}.spisak a span{font-size:15px;color:var(--soft)}footer{font-size:13px;color:var(--soft);text-align:center;margin-top:30px}`;

const ВАЖНО = 'Това е обща информация — не замества прегледа при лекар. При спешност звъни на <a href="tel:112">112</a>. При отравяне — Токсикологията: <a href="tel:029154233">02 9154 233</a>.';

function страница({ заглавие, описание, канон, база, тяло, лд, тип }) {
  return '<!doctype html>\n<html lang="bg"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + есц(заглавие) + ' | Бейби Ленд</title><meta name="description" content="' + есц(описание) + '">' +
    '<link rel="canonical" href="' + есц(канон) + '"><meta property="og:type" content="' + (тип || 'website') + '"><meta property="og:site_name" content="Бейби Ленд">' +
    '<meta property="og:title" content="' + есц(заглавие) + '"><meta property="og:description" content="' + есц(описание) + '"><meta property="og:url" content="' + есц(канон) + '">' +
    '<meta property="og:image" content="' + есц(база + 'img/og.jpg') + '"><meta name="theme-color" content="#fbf6f1"><link rel="icon" href="/icons/icon-192.png" type="image/png">' +
    (лд ? '<script type="application/ld+json">' + JSON.stringify(лд).replace(/</g, '\\u003c') + '</script>' : '') +
    '<style>' + СТИЛ + '</style></head><body><div class="w"><header class="top"><a href="/statii/"><img src="/icons/icon-192.png" alt="" width="36" height="36"> Бейби Ленд · статии</a></header>' +
    тяло + '<footer>Бейби Ленд — приложение за мама. Записите ти стоят на телефона ти.</footer></div></body></html>\n';
}
// 23.12 (проверка 27): ако 112 остава след разреза, описанието е изречението със 112 — Google да не показва знака без номера
const описаниеОт = т => { т = String(т || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  if (т.length > 158 && т.indexOf('112') > 150) { const с = т.split(/(?<=[.!?])\s+/).find(x => /112/.test(x)); if (с && с.length <= 158) return с; }
  return т.length > 158 ? т.slice(0, 155).replace(/\s+\S*$/, '') + '…' : т; };

function строй(изход, опции) {
  опции = опции || {};
  const ix = JSON.parse(fs.readFileSync(path.join(КОРЕН, 'lib', 'index.json'), 'utf8')).items;
  const тела = {}; for (const f of new Set(ix.map(i => i.f))) Object.assign(тела, JSON.parse(fs.readFileSync(path.join(КОРЕН, 'lib', f), 'utf8')));
  if (опции.подмени) Object.assign(тела, опции.подмени);   // само за проба на пазача
  const избор = JSON.parse(fs.readFileSync(опции.избор || path.join(__dirname, 'izbor.json'), 'utf8'));   // опции.избор — само за проба
  let база = опции.база;
  if (!база) { const м = fs.readFileSync(path.join(КОРЕН, 'index.html'), 'utf8').match(/property="og:url" content="([^"]+)"/); база = м ? м[1] : '/'; }
  if (!база.endsWith('/')) база += '/';
  const поИд = new Map(ix.map(i => [i.id, i]));
  const вБлога = new Map(избор.statii.map(x => [x.id, x]));
  const имена = id => { const i = поИд.get(id); if (!i) return 'Бейби Ленд'; const б = вБлога.get(id); return б ? '<a href="/statii/' + б.slug + '/">' + есц(i.t) + '</a>' : '„' + есц(i.t) + '“ (в приложението)'; };
  const страници = {}, грешки = [], адреси = [база, база + 'statii/'];
  // 23.12 (проверка 27): точно заглавие или съкратено (заглавието започва с него + „:“); не сочи към себе си
  const поЗаглавие = new Map(ix.map(i => [i.t, i])); let текущо = null;
  ПРЕПРАТКА = (м, т) => {
    const к = т.replace(/&amp;/g, '&').replace(/&quot;/g, '"').trim();
    const i = поЗаглавие.get(к) || (к.length >= 15 ? ix.find(y => y.t.startsWith(к + ':')) : null);
    if (!i || i.id === текущо) return м;
    const б = вБлога.get(i.id);
    return б ? '<a href="/statii/' + б.slug + '/">' + м + '</a>' : м + ' (в приложението)';
  };
  for (const x of избор.statii) {
    const i = поИд.get(x.id); const md = тела[x.id];
    if (!i || !md) { грешки.push([x.id, 'няма я в библиотеката']); continue; }
    текущо = x.id;
    const { html, src } = вHtml(md, имена);
    const накратко = i.o || i.s || '';
    // 23.12 (проверка 27): „Накратко“, което повтаря първия абзац, не се показва втори път (описанието остава)
    const първи = (md.replace(/\*\*/g, '').split('\n').find(л => л.trim() && !/^(#|\||\s*[-•]|\d+\.|>)/.test(л)) || '').trim();
    const кутия = накратко && първи.slice(0, 35) !== накратко.replace(/\*\*/g, '').trim().slice(0, 35);
    const тема = избор.temi[x.tema] || x.tema;
    const канон = база + 'statii/' + x.slug + '/';
    const сродни = избор.statii.filter(y => y.tema === x.tema && y.id !== x.id).slice(0, 5);
    const лд = { '@context': 'https://schema.org', '@type': 'Article', headline: i.t.slice(0, 110), description: описаниеОт(накратко), inLanguage: 'bg', mainEntityOfPage: канон,
      author: { '@type': 'Organization', name: 'Бейби Ленд' }, publisher: { '@type': 'Organization', name: 'Бейби Ленд', logo: { '@type': 'ImageObject', url: база + 'img/logo.png' } }, image: база + 'img/og.jpg' };
    const тяло = '<nav class="bc"><a href="/statii/">Статии</a> › <a href="/statii/' + x.tema + '/">' + есц(тема) + '</a></nav><h1>' + редово(i.t) + '</h1>' +
      (кутия ? '<div class="kr"><b>Накратко</b>' + редово(накратко) + '</div>' : '') + '<article>' + html +
      (src.length ? '<section class="src" id="iztochnitsi"><h2>Откъде е това</h2><ul>' + src.map(с => '<li>' + с + '</li>').join('') + '</ul></section>' : '') +
      '<p class="vazhno" id="vazhno">' + ВАЖНО + '</p></article>' +
      '<a class="cta" href="' + есц(база + '?statia=' + encodeURIComponent(x.id)) + '">Отвори в Бейби Ленд</a><p class="cta-p">Статиите, дневникът на бебето, сънят и храненето — в едно приложение, на телефона ти.</p>' +
      (сродни.length ? '<section class="rel"><h2>Още в „' + есц(тема) + '“</h2>' + сродни.map(y => '<a href="/statii/' + y.slug + '/">' + есц(поИд.get(y.id).t) + '</a>').join('') + '</section>' : '');
    const г = провериТекст(тяло.replace(/<[^>]+>/g, ' '), i.t); г.forEach(([к, о]) => грешки.push([x.id, к + ' · „' + о + '“']));
    страници['statii/' + x.slug + '/index.html'] = страница({ заглавие: i.t, описание: описаниеОт(накратко), канон, база, тяло, лд, тип: 'article' });
    адреси.push(канон);
  }
  for (const [к, име] of Object.entries(избор.temi)) {
    const сп = избор.statii.filter(y => y.tema === к); if (!сп.length) continue;
    const канон = база + 'statii/' + к + '/';
    const тяло = '<nav class="bc"><a href="/statii/">Статии</a></nav><h1>' + есц(име) + '</h1><div class="spisak">' +
      сп.map(y => { const i = поИд.get(y.id); return '<a href="/statii/' + y.slug + '/"><b>' + есц(i.t) + '</b><span>' + есц(описаниеОт(i.o || i.s)) + '</span></a>'; }).join('') + '</div>';
    провериТекст(тяло.replace(/<[^>]+>/g, ' ')).forEach(([кк, о]) => грешки.push([к, кк + ' · „' + о + '“']));
    страници['statii/' + к + '/index.html'] = страница({ заглавие: име + ' — статии за мама', описание: 'Статиите на Бейби Ленд за „' + име + '“: кратко, ясно и кога към лекар.', канон, база, тяло });
    адреси.push(канон);
  }
  // 23.12 (v1049, план 32 · гл.4 Надгр.9): СТРАНИЦИ ПО ВЪЗРАСТ (/statii/3-mesetsa/) и ПО ВЪПРОС (/statii/temperatura/).
  //   По възраст: полето a в lib/index.json (до 12 месеца разлика); първа е статията за месеца, после най-точните по възраст.
  //   По въпрос: само по заглавие, само от статиите в блога. Под 3 статии страница не се прави.
  //   ПЪТ НАЗАД: махни блока и двата реда „Възраст“/„Въпрос“ в началната страница.
  const списък = сп => '<div class="spisak">' + сп.map(y => { const i = поИд.get(y.id); return '<a href="/statii/' + y.slug + '/"><b>' + есц(i.t) + '</b><span>' + есц(описаниеОт(i.o || i.s)) + '</span></a>'; }).join('') + '</div>';
  const заети = new Set([...избор.statii.map(x => x.slug), ...Object.keys(избор.temi)]);
  const добави = (к, име, описание, сп, навигация) => {
    if (заети.has(к)) { грешки.push([к, 'адресът вече е зает']); return; }
    заети.add(к);
    const канон = база + 'statii/' + к + '/';
    const тяло = '<nav class="bc"><a href="/statii/">Статии</a></nav><h1>' + есц(име) + '</h1><p>' + есц(описание) + '</p>' + списък(сп) + (навигация || '');
    провериТекст(тяло.replace(/<[^>]+>/g, ' ')).forEach(([кк, о]) => грешки.push([к, кк + ' · „' + о + '“']));
    страници['statii/' + к + '/index.html'] = страница({ заглавие: име, описание, канон, база, тяло });
    адреси.push(канон);
  };
  const ВЪЗРАСТИ = [[0, 'novorodeno', 'Новороденото: първите седмици', 'новороденото']]
    .concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(м => [м, м + (м === 1 ? '-mesets' : '-mesetsa'), 'Бебе на ' + м + (м === 1 ? ' месец' : ' месеца'), м + (м === 1 ? ' месец' : ' месеца')]))
    .concat([[12, '1-godina', 'Дете на 1 година', '1 година'], [15, '15-mesetsa', 'Дете на 15 месеца', '15 месеца'], [18, '18-mesetsa', 'Дете на 18 месеца', '18 месеца'], [24, '2-godini', 'Дете на 2 години', '2 години'], [30, '2-godini-i-polovina', 'Дете на 2 години и половина', '2 години и половина'], [36, '3-godini', 'Дете на 3 години', '3 години']]);
  const поВъзраст = ВЪЗРАСТИ.map(([м, к, име, кратко]) => {
    const сп = избор.statii.filter(y => { const в = поИд.get(y.id) && поИд.get(y.id).a; return в && в[1] - в[0] <= 12 && в[0] <= м && м <= в[1]; })
      .map(y => { const в = поИд.get(y.id).a; return { y, т: (y.tema === 'mesec-po-mesec' ? 0 : 100) + (в[1] - в[0]) + Math.abs((в[0] + в[1]) / 2 - м) }; })
      .sort((p, q) => p.т - q.т).map(p => p.y);
    return { к, име, кратко, сп };
  }).filter(в => в.сп.length >= 3);
  поВъзраст.forEach((в, n) => {
    const съседи = [поВъзраст[n - 1], поВъзраст[n + 1]].filter(Boolean);
    добави(в.к, в.име, 'Какво е обичайно, как яде и спи, и кога към лекар. Статиите, които са точно за тази възраст.', в.сп,
      '<section class="rel"><h2>Друга възраст</h2>' + съседи.map(с => '<a href="/statii/' + с.к + '/">' + есц(с.име) + '</a>').join('') + '</section>');
  });
  const ВЪПРОСИ = [
    ['temperatura', 'Температура при бебе и дете', /температур/i, 'Кога е спешно, как се мери и какво се прави у дома.'],
    ['san-na-bebeto', 'Сънят на бебето', /(^|[^а-я])(сън|дремки|дрямк|кошара|кошмари|хъркане)/i, 'Дрямки, нощни събуждания и безопасен сън по възраст.'],
    ['karmene', 'Кърмене', /кърмене|докато кърм|засукване|мастит/i, 'Засукване, болка, достатъчно ли е млякото и към кого да се обърнеш.'],
    ['zahranvane', 'Захранване', /захранв|храни за избягване|текстури|хранене (9|12)/i, 'Кога се започва, с какво, алергените и какво не се дава.'],
    ['zabki', 'Зъбките', /зъбче|зъби/i, 'Никнене, първо миене и кога при зъболекар.'],
    ['vaksini', 'Ваксините', /ваксин/i, 'Календарът, денят на боцката и реакциите след нея.'],
    ['kozha-i-obrivi', 'Кожа и обриви', /обрив|екзем|кожа|подсичане/i, 'Кои обриви са безобидни, кои са за лекар и как се пази кожата.'],
    ['kashlitsa-i-hrema', 'Кашлица и хрема', /кашлица|хрема|хъркане|бронхиолит|ларингит/i, 'Кога минава от само себе си и по какво личи, че диша трудно.'],
    ['govor', 'Говорът', /реч,|реч |думи|говор/i, 'Първите думи, песничките и кога се иска проверка.'],
    ['sled-razhdaneto', 'Мама след раждането', /след раждане|след секцио|психиката/i, 'Тялото, настроението, прегледът и знаците, които не чакат.']
  ].map(([к, име, р, о]) => ({ к, име, о, сп: избор.statii.filter(y => { const i = поИд.get(y.id); return i && р.test(i.t) && !(к === 'san-na-bebeto' && /Сънят ти/.test(i.t)); })
    .sort((x, y) => поИд.get(x.id).t.search(р) - поИд.get(y.id).t.search(р)) })).filter(в => в.сп.length >= 3);
  ВЪПРОСИ.forEach(в => добави(в.к, в.име, в.о, в.сп));
  const редКопчета = (загл, сп) => '<h2>' + загл + '</h2><p class="kop">' + сп.map(в => '<a href="/statii/' + в.к + '/">' + есц(в.кратко || в.име) + '</a>').join('') + '</p>';
  страници['statii/index.html'] = страница({ заглавие: 'Статии за бебето и мама', описание: 'Статиите на Бейби Ленд: бременност, бебето месец по месец, сън, хранене, здраве и мама след раждането.', канон: база + 'statii/', база,
    тяло: '<h1>Статии за бебето и мама</h1>' + редКопчета('Според възрастта', поВъзраст) + редКопчета('Според въпроса', ВЪПРОСИ) + '<h2>Всички теми</h2><div class="spisak">' + Object.entries(избор.temi).filter(([к]) => избор.statii.some(y => y.tema === к)).map(([к, име]) => '<a href="/statii/' + к + '/"><b>' + есц(име) + '</b><span>' + избор.statii.filter(y => y.tema === к).length + ' статии</span></a>').join('') + '</div>' });
  if (грешки.length) { грешки.forEach(([id, к]) => console.log('✗ блог', id, '·', к)); console.log('блог: нарушения ' + грешки.length + ' — нищо не е записано'); process.exitCode = 1; return { ok: false, грешки }; }
  for (const [отн, html] of Object.entries(страници)) { const п = path.join(изход, отн); fs.mkdirSync(path.dirname(п), { recursive: true }); fs.writeFileSync(п, html); }
  fs.writeFileSync(path.join(изход, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + адреси.map(а => '  <url><loc>' + есц(encodeURI(а)) + '</loc></url>').join('\n') + '\n</urlset>\n');
  fs.writeFileSync(path.join(изход, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + база + 'sitemap.xml\n');
  console.log('блог: ' + избор.statii.length + ' статии · ' + Object.keys(избор.temi).length + ' теми · ' + адреси.length + ' адреса в sitemap · база ' + база);
  return { ok: true, страници: Object.keys(страници).length, адреси: адреси.length };
}
module.exports = строй;
if (require.main === module) {
  const арг = process.argv.slice(2); const и = арг.indexOf('--baza');
  const база = и >= 0 ? арг[и + 1] : undefined;
  const изход = арг.find((a, к) => !a.startsWith('--') && арг[к - 1] !== '--baza') || path.join(__dirname, '_izhod');
  строй(path.resolve(изход), { база });
}
