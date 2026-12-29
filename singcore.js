'use strict';
/* The math behind Sing: the pitch of a voice, the melody of a song, and the score. No page code here, so it also
   runs as a worker and in Node tests. Pitches are MIDI numbers (69 = A4, 440 Hz), and 0 means no voice. */
const SING_HOP=.02,midiOf=hz=>69+12*Math.log2(hz/440),hzOf=m=>440*2**((m-69)/12);

/* ---------- the singer: YIN on one short block of sound ---------- */
/* x is about 64 ms of sound at any rate near 16 kHz. sure runs 0 to 1. */
function voicePitch(x,rate,quiet=.004){const n=x.length;let e=0;for(let i=0;i<n;i++)e+=x[i]*x[i];const rms=Math.sqrt(e/n);if(rms<quiet)return{midi:0,sure:0,rms};
 const lo=Math.max(2,Math.floor(rate/1100)),hi=Math.min(Math.floor(rate/70),n>>1),W=n-hi-1,d=new Float32Array(hi+2);let sum=0,l=0;d[0]=1;
 for(let t=1;t<=hi+1;t++){let q=0;for(let i=0;i<W;i++){const v=x[i]-x[i+t];q+=v*v}sum+=q;d[t]=sum?q*t/sum:1}
 for(let t=lo;t<=hi;t++)if(d[t]<.15){while(t<hi&&d[t+1]<d[t])t++;l=t;break}
 if(!l){let m=.35;for(let t=lo;t<=hi;t++)if(d[t]<m){m=d[t];l=t}}if(!l)return{midi:0,sure:0,rms};
 const a=d[l-1],b=d[l],c=d[l+1],k=a-2*b+c,at=l+(k?Math.max(-1,Math.min(1,(a-c)/(2*k))):0);return{midi:midiOf(rate/at),sure:1-Math.max(0,b),rms}}

/* ---------- the song: the main melody of a recording ---------- */
const MEL_N=1024,MEL_RATE=8000,MEL_LO=45,MEL_STEP=.25,MEL_BINS=157;/* 45 to 84: A2 to C6 */
const melCos=Float32Array.from({length:MEL_N/2},(_,k)=>Math.cos(2*Math.PI*k/MEL_N)),melSin=Float32Array.from({length:MEL_N/2},(_,k)=>-Math.sin(2*Math.PI*k/MEL_N));
function melFFT(re,im){const n=MEL_N;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const h=len>>1,st=n/len;for(let i=0;i<n;i+=len)for(let k=0;k<h;k++){const c=melCos[k*st],s=melSin[k*st],a=i+k,b=a+h,x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
/* L and R at 16 kHz. Singers sit in the centre, so what differs between the sides is taken away first. spans are the
   [start, end] seconds where someone sings, from the lyrics; the singer's usual range is learned there. */
function readMelody(L,R,spans,tell=()=>{}){const len=L.length>>1,mid=new Float32Array(len),side=new Float32Array(len),Q=R||L;let em=0,es=0;
 for(let i=1;i<len-1;i++){const k=2*i,l=(L[k-1]+2*L[k]+L[k+1])/4,r=(Q[k-1]+2*Q[k]+Q[k+1])/4;mid[i]=(l+r)/2;side[i]=(l-r)/2;em+=mid[i]**2;es+=side[i]**2}
 const stereo=es>em*.003,H=SING_HOP*MEL_RATE,n=Math.max(0,Math.floor((len-MEL_N)/H)),B=MEL_BINS,sal=new Float32Array(n*B),win=Float32Array.from({length:MEL_N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/MEL_N)),re=new Float32Array(MEL_N),im=new Float32Array(MEL_N),mag=new Float32Array(MEL_N/2+2),wh=new Float32Array(MEL_N/2+2);
 /* a bass is strong only at the bottom; a voice carries on up through its overtones */
 const tilt=Float32Array.from({length:MEL_N/2+2},(_,k)=>{const f=k*MEL_RATE/MEL_N;return(f/(f+350))**2*(f<130?.3:1)});
 const harm=[];for(let b=0;b<B;b++){const f=hzOf(MEL_LO+b*MEL_STEP)*MEL_N/MEL_RATE,h=[];for(let k=1;k<=10&&f*k<MEL_N/2-2;k++)h.push(f*k);harm.push(h)}
 for(let f=0;f<n;f++){if(f%200===0)tell(.75*f/n);const o=f*H;for(let i=0;i<MEL_N;i++){re[i]=win[i]*mid[o+i];im[i]=win[i]*side[o+i]}melFFT(re,im);
  for(let k=1;k<MEL_N/2;k++){const j=MEL_N-k;mag[k]=tilt[k]*Math.max(0,Math.hypot((re[k]+re[j])/2,(im[k]-im[j])/2)-.9*Math.hypot((im[k]+im[j])/2,(re[j]-re[k])/2))}
  /* only peaks count, each against what is around it, so drums and hiss add little */
  wh.fill(0);let run=0;const w=20;for(let k=1;k<=w;k++)run+=mag[k];for(let k=2;k<MEL_N/2-1;k++){const a=k+w,z=k-w-1;if(a<MEL_N/2)run+=mag[a];if(z>0)run-=mag[z];if(mag[k]>=mag[k-1]&&mag[k]>=mag[k+1]){const v=Math.max(0,mag[k]-1.3*run/(2*w+1)),den=mag[k-1]-2*mag[k]+mag[k+1],at=k+(den?.5*(mag[k-1]-mag[k+1])/den:0),s=Math.sqrt(v),i=Math.floor(at),r=at-i;wh[i]=Math.max(wh[i],s*(1-r*.5));wh[i+1]=Math.max(wh[i+1],s*(.5+r*.5));if(r<.5&&i)wh[i-1]=Math.max(wh[i-1],s*(.5-r)*.6)}}
  for(let b=0;b<B;b++){let q=0,g=1;for(const p of harm[b]){const i=p|0,r=p-i;q+=g*(wh[i]*(1-r)+wh[i+1]*r);g*=.88}sal[f*B+b]=q}}
 const inside=new Uint8Array(n);if(spans?.length)for(const[a,b]of spans)for(let f=Math.max(0,Math.round((a-.15)/SING_HOP));f<Math.min(n,Math.round((b+.3)/SING_HOP));f++)inside[f]=1;else inside.fill(1);
 const best=new Float32Array(n);for(let f=0;f<n;f++){let m=0;for(let b=0;b<B;b++)m=Math.max(m,sal[f*B+b]);best[f]=m}
 const lv=[...best].filter((_,f)=>inside[f]).sort((a,b)=>a-b),top=lv[Math.floor(lv.length*.75)]||1;
 /* the smoothest strong path. The second time round it also stays near this singer's own range. */
 const path=prior=>{const J=8,back=new Int8Array(n*B);let cost=new Float32Array(B),nx=new Float32Array(B);for(let f=0;f<n;f++){let m=0;for(let b=0;b<B;b++)m=Math.max(m,cost[b]);const base=m-1.1;for(let b=0;b<B;b++){let q=base,w=99;for(let j=-J;j<=J;j++){const p=b+j;if(p<0||p>=B)continue;const c=cost[p]-.045*Math.abs(j);if(c>q){q=c;w=j}}nx[b]=q+Math.min(1.6,sal[f*B+b]/top)*prior[b];back[f*B+b]=w;}
   let lead=0;for(let b=1;b<B;b++)if(cost[b]>cost[lead])lead=b;jump[f]=lead;[cost,nx]=[nx,cost]}
  const out=new Int16Array(n);let b=0;for(let k=1;k<B;k++)if(cost[k]>cost[b])b=k;for(let f=n-1;f>=0;f--){out[f]=b;const w=back[f*B+b];b=w===99?jump[f]:b+w}return out},jump=new Int16Array(n);
 let p=path(Float32Array.from({length:B},(_,b)=>{const x=MEL_LO+b*MEL_STEP;return x<50?.55+.09*(x-45):x>74?Math.max(.5,1-.05*(x-74)):1}));tell(.86);const seen=[];for(let f=0;f<n;f++)if(inside[f]&&best[f]>top*.5)seen.push(p[f]);seen.sort((a,b)=>a-b);const mdl=seen[seen.length>>1]??60;
 p=path(Float32Array.from({length:B},(_,b)=>Math.exp(-.5*((b-mdl)*MEL_STEP/8)**2)));tell(.97);
 const midi=new Float32Array(n),sure=new Float32Array(n);for(let f=0;f<n;f++){const b=p[f],o=f*B,v=sal[o+b],a=b?sal[o+b-1]:v,c=b<B-1?sal[o+b+1]:v,k=a-2*v+c,at=b+(k<0?Math.max(-.5,Math.min(.5,.5*(a-c)/k)):0);sure[f]=Math.min(1,v/top);midi[f]=inside[f]&&v>top*.38?MEL_LO+at*MEL_STEP:0}
 /* loudness for the waveform, one value per bar */
 /* the loudness at each of these moments, for the waveform */
 const N=142,bars=new Array(N).fill(0);for(let i=0;i<N;i++){let q=0,c=0;const a=Math.floor((i+.5)*len/N);for(let k=Math.max(0,a-480);k<Math.min(len,a+480);k++){q+=mid[k]**2+side[k]**2;c++}bars[i]=Math.sqrt(q/Math.max(1,c))}const mx=Math.max(...bars,1e-6);
 return{midi,sure,bars:bars.map(v=>+(v/mx).toFixed(3)),stereo,t0:MEL_N/2/MEL_RATE,v:2}}
/* a steady pitch for each stretch: cuts at new syllables and where the pitch settles somewhere else.
   lines: [{i,t,e,c:[seconds after t for each syllable]}] */
function melodyNotes(m,lines){const at=t=>Math.round((t-m.t0)/SING_HOP),time=f=>m.t0+f*SING_HOP,out=[],med=a=>{const s=[...a].sort((p,q)=>p-q);return s[s.length>>1]};
 for(const l of lines){const cut=[...(l.c?.length?l.c:[0]),l.e-l.t];for(let k=0;k<cut.length-1;k++){const a=Math.max(0,at(l.t+cut[k])),b=Math.min(m.midi.length,at(l.t+cut[k+1]));let run=[],from=a,miss=0;const parts=[];
   const flush=end=>{if(run.length)parts.push({a:from,b:end-miss,p:med(run),n:run.length});run=[];miss=0};
   for(let f=a;f<b;f++){const p=m.midi[f];if(!p){miss++;if(miss>6&&run.length)flush(f+1);else if(!run.length)miss=0;continue}
    if(run.length>=5&&Math.abs(p-med(run.slice(-9)))>.85){/* a new pitch has to last; short slides and vibrato do not count */let stay=0,sm=0;for(let q=f;q<Math.min(b,f+6);q++)if(m.midi[q]&&Math.abs(m.midi[q]-p)<.9){stay++;sm+=m.midi[q]}if(stay>=5&&Math.abs(sm/stay-med(run))>.8)flush(f)}
    if(!run.length){from=f;miss=0}run.push(p);miss=0}flush(b);
   let first=true;for(const q of parts){if(q.n<5)continue;const last=out.at(-1);if(!first&&last&&last.line===l.i&&Math.abs(last.midi-q.p)<.6&&time(q.a)-last.e<.1){last.e=+time(q.b).toFixed(3);continue}let s=0;for(let f=q.a;f<q.b;f++)s+=m.sure[f];out.push({t:+time(q.a).toFixed(3),e:+time(q.b).toFixed(3),midi:+q.p.toFixed(2),line:l.i,ch:k,sure:+(s/Math.max(1,q.b-q.a)).toFixed(2)});first=false}}}
 return out.filter(n=>n.e-n.t>=.08)}
/* is the melody clear enough to score against? */
const melodyFit=(notes,lines)=>{const want=lines.reduce((a,l)=>a+l.e-l.t,0),got=notes.reduce((a,n)=>a+(n.sure>=.45?n.e-n.t:0),0);return want?got/want:0};

/* ---------- the score ---------- */
const WEIGHT={pitch:.5,time:.3,hold:.1,done:.1};
/* how far the singer is from a note, in semitones; with octaves on, any octave of it is right */
const offBy=(p,target,octave)=>{let d=p-target;if(octave)d-=12*Math.round(d/12);return d};
/* how strict scoring is: 1 is the original, and lower gives every limit below more room */
const STRICT=.5,NEAR=.7/STRICT,FAR=2/STRICT;
/* close enough: at .5, full marks within 1.4 semitones, none past 4 */
const hitOf=d=>{const a=Math.abs(d);return a<=NEAR?1:a>=FAR?0:(FAR-a)/(FAR-NEAR)};
/* frames: [{t,midi}] in song time, sorted, covering the note. now: when the singer's sound was last read */
function judgeNote(n,frames,octave=true){const len=n.e-n.t;let voiced=0,good=0,all=0,start=null;for(const f of frames){if(f.t<n.t-.2)continue;if(f.t>n.e)break;const h=f.midi?hitOf(offBy(f.midi,n.midi,octave)):0;if(start==null&&h>.3)start=f.t;if(f.t<n.t)continue;all++;if(f.midi){voiced++;good+=h}}
 if(!all)return null;const late=start==null?null:Math.max(0,start-n.t),slack=.12/STRICT,early=start!=null&&start<n.t-slack?.5*(n.t-slack-start):0,off=start==null?1:Math.max(0,late-.06/STRICT)+early;
 const pitch=voiced?good/voiced:0,done=Math.min(1,voiced/all/(.8*STRICT)),time=start==null?0:Math.max(0,1-off/(.35/STRICT)),hold=len>=.6?Math.min(1,good/all/(.85*STRICT)):null,sum=pitch*.6+time*.2+done*.2;
 return{pitch:voiced>=2?pitch:0,time,hold,done,len,mark:voiced<2||pitch<.3?'miss':sum>=.88?'perfect':sum>=.7?'great':sum>=.45?'good':'miss'}}
/* list: judged notes. Longer notes weigh a little more. */
function songScore(list){if(!list.length)return null;let W=0,p=0,t=0,d=0,h=0,hw=0;for(const n of list){const w=Math.sqrt(Math.min(2,Math.max(.1,n.len)));W+=w;p+=w*n.pitch;t+=w*n.time;d+=w*n.done;if(n.hold!=null){h+=w*n.hold;hw+=w}}
 const r={pitch:p/W,time:t/W,done:d/W,hold:hw?h/hw:null};/* a song without long notes shares that part out */const k=r.hold==null?1-WEIGHT.hold:1;
 r.total=Math.round(100*(WEIGHT.pitch*r.pitch+WEIGHT.time*r.time+WEIGHT.done*r.done+(r.hold==null?0:WEIGHT.hold*r.hold))/k);return r}
/* the score line while singing: notes still to come count as nothing yet, so it only grows and ends exactly on songScore */
function scoreSoFar(res,notes,from){let W=0,s=0,H=0,h=0;notes.forEach((n,k)=>{const r=res[k];if(!r&&k<from)return;const len=n.e-n.t,w=Math.sqrt(Math.min(2,Math.max(.1,len)));W+=w;if(len>=.6)H+=w;if(r){s+=w*(WEIGHT.pitch*r.pitch+WEIGHT.time*r.time+WEIGHT.done*r.done);if(r.hold!=null)h+=w*r.hold}});return W?100*(s/W+(H?WEIGHT.hold*h/H:0))/(H?1:1-WEIGHT.hold):0}

/* ---------- as a worker ---------- */
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=({data:d})=>{try{let at=0;const m=readMelody(d.L,d.R,d.spans,p=>{if(p-at>.03){at=p;postMessage({p})}});postMessage({ok:m},[m.midi.buffer,m.sure.buffer])}catch(e){postMessage({error:String(e?.message||e)})}};
if(typeof module!=='undefined')module.exports={voicePitch,readMelody,melodyNotes,melodyFit,judgeNote,songScore,scoreSoFar,offBy,hitOf,midiOf,hzOf,SING_HOP};
