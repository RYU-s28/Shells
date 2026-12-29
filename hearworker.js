'use strict';
/* Listens to a song and finds when each lyric character is sung. Runs in a worker so the page stays smooth, and
   entirely on this device. The model is a small Chinese speech recognizer; instead of trusting what it writes
   down, this asks it how likely each known lyric character (or one that sounds the same) is at every moment. */
const DIR='vendor/hear/',FILES={model:['model.int8.onnx',24773544],wasm:['ort-wasm-simd-threaded.wasm',11210254]},STORE='shells-hear-1';
importScripts(DIR+'ort.wasm.min.js');
const say=(stage,p)=>postMessage({stage,p});
let ready=null;
async function big(name,size,done,total){const url=new URL(DIR+name,location.href).href;let c=null;try{c=await caches.open(STORE);const hit=await c.match(url);if(hit){const b=await hit.arrayBuffer();if(b.byteLength===size)return b;await c.delete(url)}}catch{}
 const r=await fetch(url);if(!r.ok)throw Error('download');const out=new Uint8Array(size);let n=0;for(const rd=r.body.getReader();;){const{done:end,value}=await rd.read();if(end)break;if(n+value.length>size)throw Error('download');out.set(value,n);n+=value.length;say('load',(done+n)/total)}
 if(n!==size)throw Error('download');try{await c?.put(url,new Response(out.slice().buffer))}catch{}return out.buffer}
const load=()=>ready??=(async()=>{const[m,w]=[FILES.model,FILES.wasm],all=m[1]+w[1],wasm=await big(w[0],w[1],0,all),model=await big(m[0],m[1],w[1],all);ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL(DIR,location.href).href;ort.env.wasm.wasmBinary=wasm;
 const s=await ort.InferenceSession.create(new Uint8Array(model),{executionProviders:['wasm']}),tok=new Map();for(const l of(await(await fetch(DIR+'tokens.txt')).text()).split('\n')){const i=l.lastIndexOf(' ');if(i>0)tok.set(l.slice(0,i),+l.slice(i+1))}return{s,tok}})().catch(e=>{ready=null;throw e});

/* ---------- characters to model tokens ---------- */
/* The model spells each character as its UTF-8 bytes, drawn as letters: these are the letters for E4 to E9 and 80 to BF. */
const SKIP=new Set([0x132,0x133,0x13f,0x140,0x149]),TAIL=[];for(let c=0x121;TAIL.length<64;c++)if(!SKIP.has(c))TAIL.push(String.fromCharCode(c));
const drawn=b=>b>=0xe4&&b<=0xe9?String.fromCharCode(0x18b+b-0xe4):TAIL[b-0x80],u8=new TextEncoder();
function spell(ch,tok){const b=u8.encode(ch);if(b.length!==3||b[0]<0xe4||b[0]>0xe9)return null;const p='▁'+[...b].map(drawn).join(''),best=[[0,[]]];for(let j=1;j<5;j++)for(let i=0;i<j;i++){const t=tok.get(p.slice(i,j));if(!best[i]||t==null)continue;const v=best[i][0]+6+Math.log(t);if(!best[j]||v<best[j][0])best[j]=[v,[...best[i][1],t]]}return best[4]?.[1]||null}

/* ---------- sound to features ---------- */
function fftOf(n){const cos=new Float64Array(n/2),sin=new Float64Array(n/2);for(let i=0;i<n/2;i++){cos[i]=Math.cos(2*Math.PI*i/n);sin[i]=Math.sin(2*Math.PI*i/n)}
 return(re,im,inv)=>{for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let len=2;len<=n;len<<=1){const h=len>>1,st=n/len;for(let i=0;i<n;i+=len)for(let k=0;k<h;k++){const c=cos[k*st],s=inv?sin[k*st]:-sin[k*st],a=i+k,b=a+h,x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}}
const fft512=fftOf(512),fft1024=fftOf(1024);
/* keep what is equal in both channels, where singers usually sit */
function centre(L,R){const n=1024,h=256,N=L.length,out=new Float32Array(N),sum=new Float32Array(N),re=new Float64Array(n),im=new Float64Array(n),w=Float64Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/n));
 for(let o=-n;o<N;o+=h){for(let i=0;i<n;i++){const j=o+i,l=L[j]||0,r=R[j]||0;re[i]=w[i]*(l+r)/2;im[i]=w[i]*(l-r)/2}fft1024(re,im,false);
  const a=new Float64Array(n),b=new Float64Array(n);for(let k=0;k<=n/2;k++){const j=(n-k)%n,mr=(re[k]+re[j])/2,mi=(im[k]-im[j])/2,sr=(im[k]+im[j])/2,si=(re[j]-re[k])/2,m=Math.hypot(mr,mi),g=Math.max(.03,(m-Math.hypot(sr,si))/(m+1e-9));a[k]=mr*g;b[k]=mi*g;if(k&&k<n/2){a[j]=a[k];b[j]=-b[k]}}
  fft1024(a,b,true);for(let i=0;i<n;i++){const j=o+i;if(j>=0&&j<N){out[j]+=w[i]*a[i]/n;sum[j]+=w[i]*w[i]}}}
 for(let i=0;i<N;i++)out[i]/=Math.max(sum[i],1e-3);return out}
const POVEY=Float64Array.from({length:400},(_,i)=>(.5-.5*Math.cos(2*Math.PI*i/399))**.85),MEL=(()=>{const mel=f=>1127*Math.log(1+f/700),lo=mel(20),hi=mel(7600),d=(hi-lo)/81;return Array.from({length:80},(_,b)=>{const l=lo+b*d,c=l+d,r=c+d,w=[];for(let k=0;k<256;k++){const m=mel(k*31.25);if(m>l&&m<r)w.push([k,m<=c?(m-l)/d:(r-m)/d])}return w})})();
/* Kaldi-style log mel frames. A longer hop than 10 ms is the same as playing the song faster without changing its
   pitch, which brings slow singing closer to the speech the model knows. */
function frames(x,hop){const n=Math.floor(x.length/hop+.5),out=new Float32Array(n*80),re=new Float64Array(512),im=new Float64Array(512),N=x.length;
 for(let f=0;f<n;f++){const o=Math.round(f*hop+hop/2-200);let mean=0;re.fill(0);im.fill(0);for(let i=0;i<400;i++){let j=o+i;if(j<0)j=-j-1;if(j>=N)j=2*N-1-j;mean+=re[i]=x[j]||0}mean/=400;for(let i=0;i<400;i++)re[i]-=mean;for(let i=399;i>0;i--)re[i]=(re[i]-.97*re[i-1])*POVEY[i];re[0]*=.03*POVEY[0];
  fft512(re,im,false);for(let b=0;b<80;b++){let e=0;for(const[k,w]of MEL[b])e+=w*(re[k]*re[k]+im[k]*im[k]);out[f*80+b]=Math.log(Math.max(e,1.1920929e-7))}}return{out,n}}
async function probs({s},x,hop,step){const pad=new Float32Array(x.length+hop*100);pad.set(x);const{out,n}=frames(pad,hop),chunks=Math.floor((n-77)/64)+1,P=[];let st={};const meta=s.inputMetadata;
 for(const name of s.inputNames)if(name!=='x'){const m=meta.find(q=>q.name===name),dims=m.shape.map(d=>typeof d==='number'?d:1),size=dims.reduce((a,b)=>a*b,1);st[name]=m.type==='int64'?new ort.Tensor('int64',new BigInt64Array(size),dims):new ort.Tensor('float32',new Float32Array(size),dims)}
 for(let c=0;c<chunks;c++){const r=await s.run({x:new ort.Tensor('float32',out.subarray(c*5120,c*5120+77*80),[1,77,80]),...st});const v=r.log_probs;for(let t=0;t<v.dims[1];t++)P.push(Float32Array.from(v.data.subarray(t*1000,t*1000+1000),Math.exp));st={};for(const k of s.outputNames)if(k!=='log_probs')st[k.replace('new_','')]=r[k];if(c%3===0)step(c/chunks)}
 return{P,dt:hop*4/16000}}

/* ---------- finding the lyrics ---------- */
/* chance, at each moment, that any of these characters is heard */
function heard(P,list){const T=P.length,one=new Float32Array(T),best=new Float32Array(T);for(const e of list){if(e.length===1){for(let t=0;t<T;t++)one[t]+=P[t][e[0]];continue}
  for(let t=0;t<T;t++){let m=P[t][e[0]];if(m<.02)continue;for(let q=1;q<e.length;q++){let w=0;for(let d=q;d<q+3&&t+d<T;d++)w=Math.max(w,P[t+d][e[q]]);m*=w}if(m>best[t])best[t]=m}}
 return one.map((v,t)=>Math.max(v,best[t]))}
/* what one pass over the song says about every sound in the lyrics */
function sounds(P,dt,keys,groups,tok){const memo=new Map(),of=g=>{let e=memo.get(g);if(!e){const u=new Map();for(const ch of groups[g]){const t=spell(ch,tok);if(t)u.set(t.join(),t)}memo.set(g,e=heard(P,[...u.values()]))}return e};
 return{dt,by:keys.map(([a,b])=>{const x=of(a),y=of(b);return Float32Array.from(x,(q,t)=>Math.max(q,.5*y[t]))})}}
/* moments where a sound peaks, with passes that agree adding up */
function peaksOf(passes,k,low){const all=[];for(const{dt,by}of passes){const v=by[k];for(let t=0;t<v.length;t++)if(v[t]>low&&v[t]>=(v[t-1]||0)&&v[t]>=(v[t+1]||0))all.push([t*dt-LAG(dt),Math.log(v[t]/(low/2))])}
 all.sort((a,b)=>a[0]-b[0]);const list=[];for(const[t,g]of all){const p=list.at(-1);if(p&&Math.abs(p.t-t)<.25){const w=p.w+g;p.t=(p.t*p.w+t*g)/w;p.g=Math.max(p.g,g)+.4*Math.min(p.g,g);p.w=w}else list.push({t,g,w:g})}return list}
/* the model answers a little after a sound begins */
const LAG=()=>.1;
const spots=(lists,chars,range)=>{const out=[];chars.forEach((c,i)=>{const r=range?.[c.line];for(const p of lists[c.key])if(!r||p.t>r[0]&&p.t<r[1])out.push({i,t:p.t,g:p.g})});return out.sort((a,b)=>a.t-b.t||a.i-b.i)};
/* the best chain of spots that goes through the lyrics in order at a singable speed */
function chain(pk,chars){const n=pk.length,b=new Float64Array(n),fr=new Int32Array(n).fill(-1);let top=-1;for(let j=0;j<n;j++){const J=pk[j];b[j]=J.g;for(let k=j-1;k>=0;k--){const K=pk[k],di=J.i-K.i,d=J.t-K.t;if(di<1||d<.1*di)continue;if(b[k]+J.g<=b[j])continue;const r=d/di,q=Math.max(0,Math.log(.22/r)),z=chars[J.i].line===chars[K.i].line?Math.max(0,Math.log(r/.7)):0,v=b[k]+J.g-.5*q*q-2.5*z*z-.3*(di-1);if(v>b[j]){b[j]=v;fr[j]=k}}if(top<0||b[j]>b[top])top=j}
 const out=[];for(let j=top;j>=0;j=fr[j])out.push(pk[j]);return out.reverse()}
/* a faint spot on its own is more likely chance than singing */
const trust=c=>c.filter((p,k)=>p.g>2||[c[k-1],c[k+1]].some(q=>q&&Math.abs(q.i-p.i)<=3&&Math.abs(q.t-p.t)<1.6*Math.abs(q.i-p.i)));

async function listen({L,R,keys,groups,hops}){const eng=await load();say('hear',0);let x=R?centre(L,R):L,top=1e-6;for(let i=0;i<x.length;i++)top=Math.max(top,Math.abs(x[i]));x=x.map(v=>v/top*.9);const cost=hops.reduce((a,h)=>a+1/h,0);let done=0;const passes=[];
 for(const hop of hops){const{P,dt}=await probs(eng,x,hop,p=>say('hear',(done+p/hop)/cost));done+=1/hop;passes.push(sounds(P,dt,keys,groups,eng.tok))}return{passes}}
function find({passes,chars,starts,count}){const lists=Array.from({length:count},(_,k)=>peaksOf(passes,k,.06)),faint=Array.from({length:count},(_,k)=>peaksOf(passes,k,.012).map(p=>[+p.t.toFixed(2),+p.g.toFixed(2)]));let hits=trust(chain(spots(lists,chars),chars)),shift=0;
 /* line times that come from another copy of the song may all be early or late by the same amount */
 if(starts){const first=new Map();chars.forEach((c,i)=>{if(!first.has(c.line))first.set(c.line,i)});const d=hits.filter(h=>first.get(chars[h.i].line)===h.i&&starts.t[chars[h.i].line]!=null).map(h=>h.t-starts.t[chars[h.i].line]).sort((a,b)=>a-b),mid=d[d.length>>1]||0;if(starts.move&&d.length>=4&&Math.abs(mid)>.3&&d.filter(v=>Math.abs(v-mid)<.5).length>=d.length*.6)shift=mid;
  const ts=starts.t.map(t=>t==null?null:t+shift),range=ts.map((t,i)=>{if(t==null)return null;const nx=ts.slice(i+1).find(v=>v!=null);return[t-.65,(nx??1e9)+.45]});hits=trust(chain(spots(lists,chars,range),chars))}
 return{hits:hits.map(h=>[h.i,+Math.max(0,h.t).toFixed(2),+h.g.toFixed(1)]),shift:+shift.toFixed(2),faint}}
onmessage=async({data})=>{try{postMessage({ok:data.job==='find'?find(data):await listen(data)})}catch(e){postMessage({error:e.message==='download'||e instanceof TypeError&&/fetch|network|load/i.test(e.message)?'download':String(e.message||e)})}};
