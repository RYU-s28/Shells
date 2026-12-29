'use strict';
/* Automatic word timing for songs with an audio file. In each line it looks for the moments where the sound of
   the voice changes, then picks one per character, preferring an even rhythm. Tapped lines are never changed.
   It is used when hear.js can't make out the words, and to fill in between the words it did hear. */
const HOP=.01,FFT=512,FSR=16000;
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let len=2;len<=n;len<<=1){const h=len>>1,st=n/len;for(let i=0;i<n;i+=len)for(let k=0;k<h;k++){const c=FCOS[k*st],s=FSIN[k*st],a=i+k,b=a+h,x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
const FCOS=Float32Array.from({length:FFT/2},(_,k)=>Math.cos(2*Math.PI*k/FFT)),FSIN=Float32Array.from({length:FFT/2},(_,k)=>-Math.sin(2*Math.PI*k/FFT));
/* for every 10 ms: how much the centred sound (where singers usually sit) changes, and how loud it is */
async function voiceChanges(blob,mono){const ac=new OfflineAudioContext(2,FSR,FSR),buf=mono?{duration:mono.length/FSR}:await ac.decodeAudioData(await blob.arrayBuffer()),L=mono||buf.getChannelData(0),Q=!mono&&buf.numberOfChannels>1?buf.getChannelData(1):L,H=Math.round(HOP*FSR),n=Math.max(0,Math.floor((L.length-FFT)/H)),B=22;
 const lo=200,hi=5000,edge=Array.from({length:B+1},(_,b)=>Math.round(lo*(hi/lo)**(b/B)*FFT/FSR)),bands=Array.from({length:n},()=>null),loud=new Float32Array(n),win=Float32Array.from({length:FFT},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/FFT)),re=new Float32Array(FFT),im=new Float32Array(FFT);
 for(let f=0;f<n;f++){if(f%1500===0)await new Promise(r=>setTimeout(r));const o=f*H;for(let i=0;i<FFT;i++){re[i]=win[i]*(L[o+i]+Q[o+i])/2;im[i]=win[i]*(L[o+i]-Q[o+i])/2}fft(re,im);
  /* one transform holds both signals: middle in the real input, sides in the imaginary input */
  const v=new Float32Array(B);for(let b=0;b<B;b++){let sum=0,c=0;for(let k=edge[b];k<Math.max(edge[b]+1,edge[b+1]);k++){const j=FFT-k,mr=(re[k]+re[j])/2,mi=(im[k]-im[j])/2,sr=(im[k]+im[j])/2,si=(re[j]-re[k])/2;sum+=Math.max(0,Math.hypot(mr,mi)-Math.hypot(sr,si));c++}v[b]=Math.log1p(20*sum/c)}bands[f]=v}
 /* a short median drops drum hits but keeps the edges of held sounds; then take away each band's usual level */
 const K=9,raw=bands.slice(),tmp=[];for(let b=0;b<B;b++){for(let f=0;f<n;f++){tmp.length=0;for(let k=Math.max(0,f-K);k<=Math.min(n-1,f+K);k++)tmp.push(raw[k][b]);tmp.sort((p,q)=>p-q);(bands[f]=b?bands[f]:new Float32Array(B))[b]=tmp[tmp.length>>1]}
  const q=bands.filter((_,f)=>f%5===0).map(v=>v[b]).sort((p,q)=>p-q),base=q[Math.floor(q.length*.25)]||0;for(let f=0;f<n;f++){bands[f][b]=Math.max(0,bands[f][b]-base);loud[f]=(b?loud[f]:0)+bands[f][b]/B}if(b%4===3)await new Promise(r=>setTimeout(r))}
 /* compare the 50 ms after with the 50 ms before, so short drum hits count less than a held vowel */
 const W=5,nov=new Float32Array(n),fall=new Float32Array(n);for(let f=W;f<n-W;f++){let up=0,ch=0;for(let b=0;b<B;b++){let a=0,z=0;for(let k=0;k<W;k++){a+=bands[f+k][b];z+=bands[f-1-k][b]}const d=(a-z)/W;ch+=Math.abs(d);if(d>0)up+=d}nov[f]=up+ch*.35;fall[f]=ch-up}
 return{nov,fall,loud,at:t=>Math.round((t-FFT/2/FSR)/HOP),dur:buf.duration}}
/* best start for each of N characters between t0 and t1, in seconds after t0. It tries several moments where the
   voice may stop, and keeps the rhythm that scores best */
function pickStarts(v,t0,t1,N,hint){const D=2,a=v.at(t0),n=Math.min(Math.floor((Math.min(v.at(t1),v.nov.length-1)-a)/D),Math.round(N*1.1/(D*HOP)));if(n<N*4)return null;
 const take=src=>{const x=new Float32Array(n);for(let i=0;i<n;i++)for(let k=0;k<D;k++)x[i]=Math.max(x[i],src[Math.max(0,a+i*D+k)]||0);const top=[...x].sort((p,q)=>p-q)[Math.floor(n*.96)]||1;return x.map(q=>Math.min(1.3,q/top))},s=take(v.nov),off=take(v.fall),ends=[n-1];
 for(let i=Math.max(N*5,8);i<n-1;i++)if(off[i]>.4&&off[i]>=off[i-1]&&off[i]>off[i+1])ends.push(i);
 let win=null,top=-1e9;for(const end of ends){const g=(end+1)/N,min=Math.max(4,Math.round(g*.3)),pen=Array.from({length:end+2},(_,d)=>d?.2*Math.log(d/g)**2:0),from=[];let best=s.map((q,i)=>hint?.pin?i?-1e9:q:hint?i*D*HOP<=hint.free&&i<=end?q-1.2*Math.abs(i*D*HOP-hint.near)+hint.at(0,i):-1e9:i<=Math.min(20,end)?q-1.2*i*D*HOP:-1e9);
  for(let c=1;c<N;c++){const nx=new Float32Array(n).fill(-1e9),fr=new Int32Array(n);for(let i=c*min;i<=end;i++){let m=-1e9,w=0;for(let p=Math.max(0,i-Math.round(g*3.5));p<=i-min;p++){const q=best[p]-pen[i-p];if(q>m){m=q;w=p}}nx[i]=m+s[i]+(hint?hint.at(c,i):0);fr[i]=w}from.push(fr);best=nx}
  let i=0,m=-1e9;for(let k=0;k<=end-3;k++){const q=best[k]-.5*pen[end+1-k];if(q>m){m=q;i=k}}m+=1.5*off[end]-.3*N*Math.log(Math.max(1,g*D*HOP/.6));if(m<=top||m<-1e8)continue;top=m;win=[i];for(let c=N-2;c>=0;c--)win.unshift(i=from[c][i])}
 return win&&win.map((k,j)=>+Math.max(0,k*D*HOP-(j?.04:0)).toFixed(2))}
/* A file can start earlier or later than the version LRCLIB timed. Try shifts and keep one only when line starts
   land on the start of singing clearly better there than without it. Runs once, right after a lookup. */
function findShift(v,L){const n=v.nov.length,peak=[...v.nov].sort((a,b)=>a-b)[Math.floor(n*.97)]||1,top=[...v.loud].sort((a,b)=>a-b)[Math.floor(n*.9)]||1,mean=(a,b)=>{let q=0;for(let i=a;i<b;i++)q+=v.loud[Math.max(0,Math.min(n-1,i))];return q/(b-a)/top};
 const pts=L.filter(l=>l.t!=null).map(l=>l.t);if(pts.length<6)return 0;const score=d=>{let q=0;for(const t of pts){const i=v.at(t+d);let m=0;for(let k=-4;k<=4;k++)m=Math.max(m,v.nov[i+k]||0);q+=Math.min(1.2,m/peak)+.8*(mean(i,i+30)-mean(i-30,i))}return q/pts.length};
 let best=0,top2=score(0);const zero=top2;for(let d=-15;d<=15;d+=.03){const q=score(d)-.004*Math.abs(d);if(q>top2){top2=q;best=d}}/* the sound changes most about 0.1 s after a syllable begins */
 return top2>zero+.25&&Math.abs(best-.1)>.3?+(best-.1).toFixed(2):0}
async function matchWords(s){const b=remoteAudio.get(s.id)||await get('audio:'+s.id);if(!b)throw Error('This song has no audio file here.');const v=await voiceChanges(b);let n=0;if(s.lrc){const d=findShift(v,s.lines);if(d)for(const l of s.lines){if(l.t==null||l.c&&!l.cc)continue;l.t=+Math.max(0,l.t+d).toFixed(2);if(l.e!=null)l.e=+(l.e+d).toFixed(2)}delete s.lrc}
 for(const[i,l]of s.lines.entries()){if(l.t==null||l.c&&!l.cc)continue;const N=lineChars(l).length;if(!N)continue;const nx=s.lines.slice(i+1).find(o=>o.t!=null),to=Math.min(nx?nx.t:v.dur,l.e>l.t+.15*N?l.e+.2:1e9),c=N>1?pickPhrases(v,l,to,N):null;if(c){l.c=c;l.cc=1;n++}if(i%8===7)await new Promise(r=>setTimeout(r))}return n}
/* with known phrase starts, place each phrase's characters separately so one slip can't spread along the line */
function pickPhrases(v,l,to,N){const a=(l.a||[]).filter(p=>p[0]<N);if(a.length<2)return pickStarts(v,l.t+(a[0]?.[1]||0),to,N)?.map(x=>+(x+(a[0]?.[1]||0)).toFixed(2));if(a[0][0]!==0)a.unshift([0,0]);const out=[];
 for(const[k,[i,t]]of a.entries()){const n=(a[k+1]?.[0]??N)-i,end=a[k+1]?l.t+a[k+1][1]:to,c=n>1?pickStarts(v,l.t+t,end,n):[0],g=Math.min(.9,(end-l.t-t)/(n+.6));for(let q=0;q<n;q++)out.push(+(t+(c?c[q]:q*g)).toFixed(2))}
 return out.every((x,i)=>!i||x>=out[i-1])?out:pickStarts(v,l.t,to,N)}
const matchKey=s=>{let h=0;for(const ch of s.lines.map(l=>l.zh+(l.t!=null)).join(''))h=(h*31+ch.codePointAt(0))|0;return h+':'+(s.audV||s.remote||s.audio)};
let matching=null;
async function autoMatch(s,loud){if(matching||!s?.audio)return;matching=s.id;try{let n=0;/* the real listener needs one download, so it starts when asked for and runs by itself after that */
 if(loud||await hearSaved())try{n=await hearLyrics(s)}catch(e){if(loud&&e.message!=='faint')toast(hearFail(e));if(e.message==='download'&&!loud)return void(matching=null)}
 if(!n&&s.lines.some(l=>l.t==null)){if(!loud){matching=null;return}await autoTime(s.id)}
 if(!n)n=await matchWords(s);s.matched=matchKey(s);await save();if(R.v==='karaoke'&&R.id===s.id){s.lines.forEach((_,i)=>label(s,i));cur=-1;if($('#unmatch'))$('#unmatch').hidden=!n;if($('#timeNote'))$('#timeNote').innerHTML=timeNote(s,false)}if(loud||n&&R.v==='karaoke'&&R.id===s.id)toast(n?'Word timing matched to the singing':'No clear word starts found. Try tapping them instead.')}catch(e){if(loud)toast(e.name==='EncodingError'?'This file could not be read.':e.message)}matching=null}
act.match=()=>autoMatch(song(R.id),true);
act.unmatch=async()=>{const s=song(R.id);for(const l of s.lines)if(l.cc){delete l.c;delete l.cc;delete l.h}s.matched=matchKey(s);await save();render(true);toast('Automatic word timing removed')};
/* runs once by itself when a song with audio and timed lines is opened */
wordMatch=s=>{if(s.audio&&s.lines.some(l=>!l.c)&&s.matched!==matchKey(s))setTimeout(()=>{if(R.v==='karaoke'&&R.id===s.id)autoMatch(s)},800)};
