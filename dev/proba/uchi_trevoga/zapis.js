// node dev/proba/uchi_trevoga/zapis.js  → учи наново теглата на втората защита и записва js/kbt.js
//   примери: primeri.json (y:1 = лекар днес или 112, y:0 = безобидно) + въпросите на картите, които не говорят за лекар (y:0, тежест .25)
//   ⚠️ числата за качество се мерят само върху изречения, които НЕ са в primeri.json (uchi.js: белези() = мекБелези() в js/helper.js)
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'../../..'));const {учи}=require('./uchi.js');
const чети=fs.readFileSync;fs.readFileSync=function(p,...a){const r=чети.call(this,p,...a);return /js[\\/]helper\.js$/.test(String(p))?String(r).replace('function findEntry(text, room, exclude) {','window.__N=normalize;\nfunction findEntry(text, room, exclude) {'):r};
const V=require('../../pyasachnik.js').zaredi(null);fs.readFileSync=чети;const E=new Map(V.KB.entries.map(e=>[e.id,e]));
const A=JSON.parse(чети(path.join(__dirname,'primeri.json'),'utf8')).map(x=>({...x,т:1}));const j=JSON.parse(чети('dev/kb_vaprosi.json','utf8'));
for(const id in j){const e=E.get(id);if(!e||/🚨|112|веднага|още днес|спешн|същия ден|незабавно|на лекар|болниц/i.test((e.core||'')+(e.tip||'')+(e.follow||'')))continue;const p=e.room==='Бременност'?'brem':(e.до!=null&&e.до<=3&&e.до>=0)?'novo':(e.от>=12?'malko':'bebe');for(const q of j[id])A.push({q,p,y:0,т:.25})}
A.forEach(x=>x.n=V.__N(x.q));const м=учи(A);let мах=0;for(const v of м.w)мах=Math.max(мах,Math.abs(v));const s=мах/127,q=Int8Array.from(м.w,v=>Math.round(v/s));
fs.writeFileSync('js/kbt.js','// Прави се от dev/proba/uchi_trevoga/ — не се пипа на ръка. Тегла за втората защита (helper.js, мекаТревога).\nwindow.BL_KBT={b:'+м.b.toFixed(5)+',s:'+s.toFixed(7)+',t:[0.3,0.2,0.13],w:"'+Buffer.from(q.buffer).toString('base64')+'"};\n');console.log('примери',A.length,'· js/kbt.js',fs.statSync('js/kbt.js').size);
