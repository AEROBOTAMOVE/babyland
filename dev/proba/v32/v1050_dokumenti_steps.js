// 24.12 ББ ЛЕНД · документите за баба и лекар при две деца — както излизат на екран
const п = require('fs').readFileSync(__dirname + '/v1050_nahodki_steps.js', 'utf8').match(/const п = "([\s\S]*?)";\nconst с/)[1].replace(/\\\\/g, '\\');
const с = (ime, тяло) => ({ ime, expr: "(async()=>{" + п + тяло + "})()" });
const затвори = "document.getElementById('prClose')?.click();await п(300);";
module.exports = () => ({ steps: [
 с('1kart', "for(let i=0;i<60&&!(window.MamaHelper&&window.BL_ALERGII);i++)await п(300);window.print=()=>{};чисто();S('bl_hrani_chii',{отг:'1',как:'мама'});S('bl_tried',{'Яйце':'⚠️ реакция','Банан':'😋 хареса','Яйчен крем':'😋 хареса'});S('bl_allergy_manual',['мляко','фъстък']);S('bl_sos',{pedName:'д-р Иванова',pedPhone:'0899111222',mamaPhone:'0888123456',quickPhone:'0877111222',quickName:'Баба',addr:'ул. Роза 5'});S('bl_baby',{name:'Алекс',birth:д(900),sex:'boy'});const x=await отв('Инструменти',/Спешна картичка/);return x&&x.innerText.replace(/\\s+/g,' ').slice(0,400)"),
 с('2pech', "const x=к(/Спешна картичка/);[...x.querySelectorAll('button')].find(b=>/Принтирай/.test(b.textContent)).click();await п(900);const l=document.querySelector('.v32d-kk-list');return {лист:!!l,бр:l&&l.children.length,ш:l&&[...l.children].slice(0,2).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),Math.round(r.height)]}),екран:innerWidth}"),
 с('3baba', затвори + "const x=await отв('Инструменти',/Картичка за бабата/);const тк=x&&x.innerText.replace(/\\s+/g,' ').slice(0,500);const q=x&&x.querySelector('svg[viewBox],.qr svg');q&&q.scrollIntoView({block:'center'});return {тк,квадрат:!!q}"),
 с('4babapech', "const x=к(/Картичка за бабата/);[...x.querySelectorAll('button')].find(b=>/Направи листа/.test(b.textContent)).click();await п(1000);document.querySelector('#printHolder .pr-sheet')?.scrollIntoView();const o=document.querySelector('#printHolder .pr-sheet');return o&&o.innerText.replace(/\\s+/g,' ').slice(0,700)"),
 с('5menu', затвори + "const x=await отв('Захранване',/Меню/);if(!x)return 'няма';const d=x.querySelector('.mn-grid button');d&&d.click();await п(500);return x.innerText.replace(/\\s+/g,' ').slice(0,400)")
] });
