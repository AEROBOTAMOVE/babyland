// node pusni.js ВХОД.json ИЗХОД.txt [РЕПО]  : въпроси с поле profil → отговорите на помощничката, по реда на номерата
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const REPO=process.argv[4]||path.resolve(__dirname,'../../..');
const в=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),о=[];
for(const p of ['novo','bebe','malko','brem']){const г=в.map((x,i)=>[x,i]).filter(([x])=>(x.profil||'bebe')===p);if(!г.length)continue;
 const f=process.argv[3]+'.'+p+'.json';fs.writeFileSync(f,JSON.stringify(г.map(([x])=>({stai:x.stai,q:x.q}))));
 let t='';try{t=execFileSync(process.execPath,[REPO+'/dev/proba/pitai_barzo.js','--fail',path.resolve(f),'--profil',p,'--red','600'],{encoding:'utf8',maxBuffer:5e7});}catch(e){t=(e.stdout||'')+(e.stderr||'');}
 fs.unlinkSync(f);const l=t.split('\n');г.forEach(([x,i],k)=>{const n=l.findIndex(s=>s.startsWith((k+1)+' ['));о[i]=(i+1)+' ['+x.stai+' · '+p+'] '+x.q+'\n'+(n<0?'  ГРЕШКА В УРЕДА':l[n+1]);});}
fs.writeFileSync(process.argv[3],о.join('\n')+'\n');console.log('готово '+о.filter(Boolean).length+' от '+в.length);
