const fs=require('fs');const D=__dirname;const N=1<<13;
const h=s=>{let x=2166136261;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}x^=x>>>13;return (x>>>0)%N};
const белези=(n,p)=>{const f=new Set();const W=n.replace(/ё/g,'е').split(' ').filter(Boolean).map(w=>/^\d/.test(w)?w.replace(/\D.*$/,''):w);let T=[];for(let i=0;i<W.length;i++){let w=W[i];if((w==='не'||w==='без'||w==='няма')&&W[i+1]){T.push('!'+W[i+1].slice(0,5));i++}else T.push(w.length>5?w.slice(0,5):w)}
 T.forEach((t,i)=>{if(t.length>1)f.add(h('у'+t));if(T[i+1])f.add(h('д'+t+'_'+T[i+1]));if(T[i+2])f.add(h('д'+t+'_'+T[i+2]))});
 for(const w of W)if(w.length>4){const z='<'+w+'>';for(let i=0;i+4<=z.length;i++)f.add(h('б'+z.slice(i,i+4)))}
 f.add(h('п'+p));return [...f]};
const сиг=z=>1/(1+Math.exp(-Math.max(-30,Math.min(30,z))));
function учи(a,{ep=30,lr=.25,l2=2e-4,сид=7}={}){const w=new Float64Array(N),G=new Float64Array(N).fill(1e-6);let b=0,Gb=1e-6,r=сид;const rnd=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff;const X=a.map(x=>x.f||(x.f=белези(x.n,x.p)));const I=a.map((_,i)=>i);
 for(let e=0;e<ep;e++){for(let i=I.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[I[i],I[j]]=[I[j],I[i]]}for(const i of I){const f=X[i],н=1/Math.sqrt(f.length);let z=b;for(const k of f)z+=w[k]*н;const g=(сиг(z)-a[i].y)*a[i].т;for(const k of f){const q=g*н+l2*w[k];G[k]+=q*q;w[k]-=lr*q/Math.sqrt(G[k])}Gb+=g*g;b-=lr*g/Math.sqrt(Gb)}}return {w,b}}
const оц=(m,x)=>{const f=x.f||(x.f=белези(x.n,x.p));let z=m.b;const н=1/Math.sqrt(f.length);for(const k of f)z+=m.w[k]*н;return сиг(z)};
const auc=P=>{const s=P.slice().sort((a,b)=>a.v-b.v);let r=0,n1=0;s.forEach((x,i)=>{if(x.y){r+=i+1;n1++}});return (r-n1*(n1+1)/2)/(n1*(s.length-n1))};
module.exports={белези,учи,оц,auc,N,h};
if(require.main===module){const A=JSON.parse(fs.readFileSync(D+'/danni.json','utf8'));const групи=(process.argv[2]||'t1,t2,iz5').split(',');
 for(const г of групи){const тр=A.filter(x=>x.от!==г),те=A.filter(x=>x.от===г);const m=учи(тр);const P=те.map(x=>({y:x.y,v:оц(m,x),q:x.q}));const я=P.filter(x=>x.y),н=P.filter(x=>!x.y);console.log(г,'AUC',auc(P).toFixed(3),[.3,.4,.5,.6,.7].map(t=>t+': '+я.filter(x=>x.v>=t).length+'/'+я.length+' изл '+н.filter(x=>x.v>=t).length+'/'+н.length).join(' · '))}
 // кб (5 дяла): колко обикновени въпроса биха получили реда
 const K=A.filter(x=>x.от==='kb');const тест=K.filter((_,i)=>i%5===0),м=учи(A.filter(x=>x.от!=='kb'||!тест.includes(x)));console.log('обикновени въпроси с ред:',[.3,.4,.5,.6,.7].map(t=>t+': '+(100*тест.filter(x=>оц(м,x)>=t).length/тест.length).toFixed(2)+'%').join(' · '))}
