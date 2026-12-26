// стенд: въпроси с известен верен отговор → колко улучва двигателят, на кой етап се решава
process.chdir(require('path').resolve(__dirname,'../../..'));const fs=require('fs'),path=require('path');const D=__dirname;
const ф0=fs.readFileSync;const HEL=process.env.HEL||'js/helper.js';
const кръп=s=>s.replace("function findEntry(text, room, exclude) {","window.__D={get етап(){return __ет},смСтрой:()=>смСтрой(),get смДуми(){return смДуми},get смТегло(){return смТегло},get смРазговор(){return смРазговор},get смИзбор(){return смИзбор},get findEntryС(){return findEntryС},get normalize(){return normalize},get смКанд(){return смКанд},get слабо(){return слабоТекущо},get фраза(){return фразаТекуща}};var __ет='';\nfunction findEntry(text, room, exclude) {");
const зареди=(памет)=>{const real=fs.readFileSync;fs.readFileSync=function(p,...a){const r=real.call(this,p,...a);return /js[\\/]helper\.js$/.test(String(p))?кръп(String(real.call(this,path.resolve(HEL),'utf8'))):r};try{return require(process.cwd()+'/dev/pyasachnik.js').zaredi(null,{памет})}finally{fs.readFileSync=real}};
const д=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);const П={bebe:{bl_baby:{name:'Алекс',birth:д(280),sex:'boy'}},novo:{bl_baby:{name:'Ива',birth:д(40),sex:'girl'}},malko:{bl_baby:{name:'Мила',birth:д(800),sex:'girl'}},brem:{bl_baby:{name:''},bl_lmp:д(182)}};
const W={};const ДОБ=process.env.DQ?JSON.parse(ф0('dev/kb_vaprosi.json','utf8')):{};
const налей=v=>{let n=0;for(const e of v.KB.entries){let d=process.env.DQ==='samo'?null:ДОБ[e.id];if(d){n++;if(process.env.SKRITI)d=d.filter((_,i)=>i!==(e.id.length%8)&&i!==((e.id.length+3)%8));e.q=process.env.DQ==='smeni'?d:(e.q||[]).concat(d)}}if(n)console.log('с нови въпроси',n);return v};
const w=p=>W[p]||(W[p]=налей(зареди(Object.fromEntries(Object.entries(П[p]).map(([k,v])=>[k,JSON.stringify(v)])))));
// набори
const g=JSON.parse(ф0(D+'/greshki.json','utf8')),A=[];for(const f of 'abcd'){const q=JSON.parse(ф0(D+'/A_'+f+'.json','utf8'));const t=ф0(D+'/A_'+f+'.txt','utf8').split('\n');q.forEach((x,i)=>{const e=g.find(y=>y.f===f&&y.n===i+1);const l=t[t.findIndex(s=>s.startsWith((i+1)+' ['))+1].trim().replace(/^🚨[^·]*(\+[^·]*)*· /,'').split(' ')[0];const id=e?e.tryabva:[l];if(id.length&&id[0]!=='—')A.push({...x,id,n:f+(i+1),бе:e?0:1});});}
const R=JSON.parse(ф0('dev/proba/razgovor.json','utf8')).filter(x=>x.id&&!x.id.includes('СПЕШНО')).map((x,i)=>({profil:x.stai==='Бременност'?'brem':x.profil||'bebe',...x,n:'r'+i}));
module.exports={A,R,w,W,ДОБ};
if(require.main===module){const т0=Date.now();for(const[и,н]of[['A',A],['R',R]]){let ок=0,ок5=0;const м=[];for(const x of н){const v=w(x.profil||'bebe');const e=v.BL_MATCH(x.q,x.stai);const y=e&&x.id.includes(e.id);if(y)ок++;else м.push(x.n+' '+(e?e.id:'—'));}
 console.log(и,'верни',ок,'от',н.length,(100*ок/н.length).toFixed(1)+'%');if(process.argv[2]==='-v'&&и==='A')console.log(м.join(' · '));}console.log(Date.now()-т0,'ms');}
