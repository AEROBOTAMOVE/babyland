// 24.12 ББ ЛЕНД · копието прави пълен кръг: Профил → „Данните ми“ → сваляне → ИСТИНСКИ файл на диска → празен телефон → качване → същото
//   Обикновено копие, копие с парола (и грешна парола), и редът в Инструменти. Парола: само за пробата, измислена.
const fs = require('fs'), path = require('path');
const ДИР = path.resolve(process.env.KOPIE_DIR || path.join(__dirname, '..', 'snimki', 'kopie_krag'));
const п = "const п=ms=>new Promise(r=>setTimeout(r,ms));const S=(k,v)=>localStorage.setItem(k,JSON.stringify(v));const чакай=async(f,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){const r=f();if(r)return r;await п(150)}return null};const карта=()=>[...document.querySelectorAll('.prof-overlay .prof-card')].find(x=>/Данните ми/.test((x.querySelector('h4')||{}).textContent||''));const бут=(r,к)=>[...(к||document).querySelectorAll('button,label')].find(b=>r.test(b.textContent));const отч=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('bl_'))o[k]=localStorage.getItem(k)}return Object.assign(o,BL_STORE.mediaDump())};const готов=()=>чакай(()=>window.MamaHelper&&window.BL_STORE&&window.BL_PROFILE&&window.BL_DANNI,20000);";
const с = (ime, т, o) => Object.assign({ ime, expr: "(async()=>{" + п + "await готов();try{await BL_STORE.init}catch(e){};document.getElementById('blDostap')?.remove();" + т + "})()" }, o);
const свалянеНа = име => ({ ime: 'fayl_' + име, snimka: false, node: async h => { for (let i = 0; i < 40; i++) { const л = fs.existsSync(ДИР) ? fs.readdirSync(ДИР).filter(x => x.endsWith('.json') && (име === 'parola') === /ЗАКЛЮЧЕНО/.test(x)) : []; if (л.length) { const т = fs.readFileSync(path.join(ДИР, л[0]), 'utf8'); return { файл: л[0], байта: т.length, чете_се_името: /Алекс/.test(т) }; } await new Promise(r => setTimeout(r, 250)); } return 'НЯМА ФАЙЛ'; } });
const намери = име => path.join(ДИР, fs.readdirSync(ДИР).find(x => x.endsWith('.json') && (име === 'parola') === /ЗАКЛЮЧЕНО/.test(x)));
const сложи = име => ({ ime: 'izberi_' + име, snimka: false, node: async h => { const д = await h.send('DOM.getDocument', {}); const root = (д.result || д).root; const q = await h.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.prof-overlay input[type=file][accept="application/json"]' }); const id = (q.result || q).nodeId; const р = await h.send('DOM.setFileInputFiles', { nodeId: id, files: [намери(име)] }); return { поле: id > 0, грешка: р.error ? р.error.message : null }; } });
const ИЗТРИ = "document.querySelectorAll('.prof-overlay').forEach(x=>x.remove());sessionStorage.clear();await BL_STORE.wipe();localStorage.clear();S('bl_onboarded',true);localStorage.setItem('bl_tour_done','1');await п(500);return Object.keys(отч()).length";
const нано = ime => ({ ime, reload: true, snimka: false });
const сън = (ime, ms) => ({ ime, snimka: false, node: () => new Promise(r => setTimeout(() => r('…'), ms)) });
const СВЕРИ = "const o=отч();const ч=k=>{try{return JSON.parse(o[k])}catch(e){return o[k]}};return {име:(ч('bl_baby')||{}).name,второ:(ч('bl_baby2')||{}).name,реакция:ч('bl_tried'),реакция2:ч('bl_tried@2'),алергия:ч('bl_allergy_manual'),бележка:(ч('bl_notes_health')||[]).map(x=>x.t),снимка:o.bl_photos?[o.bl_photos.length,/iVBOR/.test(o.bl_photos)]:null}";
module.exports = () => ({ steps: [
 { ime: 'papka', snimka: false, node: async h => { fs.rmSync(ДИР, { recursive: true, force: true }); fs.mkdirSync(ДИР, { recursive: true }); const р = await h.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: ДИР }); return р.error || 'ок'; } },
 с('palni', "document.getElementById('blDostap')?.remove();S('bl_baby',{name:'Алекс',birth:'2026-03-20',sex:'boy'});S('bl_baby2',{name:'Мия',birth:'2024-05-10',sex:'girl'});S('bl_hrani_chii',{отг:'1',как:'мама'});S('bl_tried',{'Яйце':'⚠️ реакция'});S('bl_tried@2',{'Риба':'⚠️ реакция'});S('bl_allergy_manual',['Краве мляко']);S('bl_notes_health',[{t:'обрив след яйце',d:Date.now()}]);localStorage.setItem('bl_photos',JSON.stringify([{id:1,d:'2026-12-01',src:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='}]));await BL_STORE.flush();await п(300);return Object.keys(отч()).length", { snimka: false }),
 нано('r0'),
 с('red', "MamaHelper.open('Инструменти');await п(1200);MamaHelper.showTab('room');await п(900);const р=document.querySelector('.v32d-danni-link button');р&&р.click();const к=await чакай(карта);await п(1500);return {ред:р&&р.textContent,отвори:!!к,отгоре:к&&Math.round(к.getBoundingClientRect().top),копчета:к&&[...к.querySelectorAll('button,label')].map(b=>b.textContent.trim().slice(0,38))}"),
 с('svali', "const к=карта();const b=бут(/Свали резервно копие/,к);b.click();await чакай(()=>/Изпратено/.test(b.textContent));await п(400);return {бутон:b.textContent.trim(),казва:[...к.querySelectorAll('.prof-mediasum')].map(x=>x.textContent.slice(0,160))}"),
 свалянеНа('obiknoveno'),
 с('zaklyuchi', "const к=карта();const b=бут(/Копие с парола/,к);b.click();const в=await чакай(()=>document.querySelector('.pw-veil'));в.querySelector('.pw-1').value='proba-kopie-24';в.querySelector('.pw-2').value='proba-kopie-24';в.querySelector('.pw-ok').click();await чакай(()=>/Изпратено/.test(b.textContent),15000);return b.textContent.trim()", { snimka: false }),
 свалянеНа('parola'),
 с('prazen1', ИЗТРИ, { snimka: false }),
 нано('r_prazen1'),
 с('gost', "document.getElementById('blDostap')?.remove();BL_PROFILE.open();await п(900);return {име:localStorage.getItem('bl_baby'),снимки:(BL_STORE.mediaDump().bl_photos||'').length,вход:[...document.querySelectorAll('.prof-overlay label')].map(x=>x.textContent.trim()),текст:[...document.querySelectorAll('.prof-overlay .prof-note')].map(x=>x.textContent.slice(0,120)).filter(x=>/копие/.test(x))}"),
 сложи('obiknoveno'),
 сън('s1', 7000),
 с('vyrnato1', "" + СВЕРИ, { wait: 2500 }),
 с('prazen2', ИЗТРИ, { snimka: false }),
 нано('r_prazen2'),
 с('gost2', "document.getElementById('blDostap')?.remove();BL_PROFILE.open();await п(900);return localStorage.getItem('bl_baby')", { snimka: false }),
 сложи('parola'),
 с('greshna', "const в=await чакай(()=>document.querySelector('.pw-veil'));в.querySelector('.pw-1').value='greshna-parola';в.querySelector('.pw-ok').click();const л=await чакай(()=>бут(/Грешна парола/));const т=л&&л.textContent;await п(3000);const ф=document.querySelector('.prof-overlay input[type=file][accept=\"application/json\"]');const пр=!!ф.value;ф.dispatchEvent(new Event('click'));return {казва:т,влязло:localStorage.getItem('bl_baby'),същият_файл_пак:[пр,ф.value===''],}"),
 сложи('parola'),
 с('otklyuchi', "const в=await чакай(()=>document.querySelector('.pw-veil'));в.querySelector('.pw-1').value='proba-kopie-24';в.querySelector('.pw-ok').click();return 'натисна'", { snimka: false }),
 сън('s2', 7000),
 с('vyrnato2', "" + СВЕРИ),
] });
