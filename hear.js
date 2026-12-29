'use strict';
/* Uses hearworker.js to time lyrics by listening. Songs with an audio file are read directly. YouTube's sound can't
   be read by a page, so those are heard through the microphone while the video plays. Nothing is saved or sent. */
const HEAR_MB=36;let hearing=null,ear=null;
const hearSaved=async()=>{try{return!!await(await caches.open('shells-hear-1')).match(new URL('vendor/hear/model.int8.onnx',location.href).href)}catch{return false}};
/* syllables without tones, and a looser form for sounds singers blur */
const toneless=p=>p.toLowerCase().replace(/u:|v/g,'ü').replace(/[1-5]$/,''),loose=p=>p.replace(/^([zcs])h/,'$1').replace(/^n(?=[aeiouü])/,'l').replace(/([aei]n)g$/,'$1');
let alike=null;
function soundGroups(){if(alike)return alike;const same=new Map(),near=new Map(),dec=new TextDecoder('gb2312'),b=new Uint8Array(2),add=(m,k,c)=>m.has(k)?m.get(k).push(c):m.set(k,[c]);
 for(b[0]=0xb0;b[0]<0xd8;b[0]++)for(b[1]=0xa1;b[1]<0xff;b[1]++){const c=dec.decode(b);if(!/^[\u4e00-\u9fff]$/.test(c))continue;const t=s2t(c),r=FIX[t]?.[0]||(D.get(t)||D.get(c))?.split('\t')[0];if(!r)continue;const p=toneless(r.split(' ')[0]);add(same,p,c);add(near,loose(p),c)}return alike={same,near}}
function hearInput(s){const G=soundGroups(),groups=[],at=new Map(),kinds=new Map(),keys=[],id=(kind,k,c)=>{const key=kind+k+(G[kind].get(k)?.includes(c)?'':c);if(!at.has(key)){at.set(key,groups.length);groups.push([...new Set([...(G[kind].get(k)||[]),c])])}return at.get(key)},chars=[];
 s.lines.forEach((l,line)=>{for(const x of seg(l.zh))if(x.han){const r=(FIX[x.w]?.[0]||D.get(x.w)?.split('\t')[0]||'').split(' '),w=[...x.w];w.forEach((ch,i)=>{const p=toneless((r.length===w.length&&r[i])||FIX[ch]?.[0]||D.get(ch)?.split('\t')[0].split(' ')[0]||''),c=t2s(ch);const pair=[id('same',p,c),id('near',loose(p),c)],k=pair.join();if(!kinds.has(k)){kinds.set(k,keys.length);keys.push(pair)}chars.push({line,key:kinds.get(k)})})}});return{chars,groups,keys}}
/* two workers share the passes when the device has cores to spare */
const PASSES=[[160],[224,192]];let crew=[],idle=0;
const rest=()=>{for(const w of crew)w.terminate();crew=[]};
function askWorker(n,msg,move,tell){clearTimeout(idle);const w=crew[n]??=new Worker('hearworker.js');return new Promise((ok,no)=>{w.onmessage=({data:d})=>{if(d.stage)return tell?.(d.stage,d.p);clearTimeout(idle);idle=setTimeout(rest,6e4);d.error?no(Error(d.error)):ok(d.ok)};w.onerror=e=>{e.preventDefault();rest();no(Error('This browser can’t run the listener.'))};w.postMessage(msg,move||[])})}
async function hearPasses(src,keys,groups,tell){const two=(navigator.hardwareConcurrency||1)>=4&&!(navigator.deviceMemory<4),p=[0,0],one=(n,hops)=>{const L=src.L.slice(),R=src.R?.slice()||null;return askWorker(n,{job:'listen',L,R,keys,groups,hops},R?[L.buffer,R.buffer]:[L.buffer],(st,q)=>{p[n]=q;tell(st,two&&st==='hear'?Math.min(p[0],p[1]):q)})};
 if(!two)return(await one(0,PASSES.flat())).passes;
 /* the first worker downloads and stores the model, so the second does not fetch it again */
 if(!await hearSaved())await askWorker(0,{job:'listen',L:new Float32Array(HR),R:null,keys:[],groups:[],hops:[160]},[],tell);
 return(await Promise.all([one(0,PASSES[0]),one(1,PASSES[1])])).flatMap(r=>r.passes)}
const HR=16000;
async function hearFile(s){const b=remoteAudio.get(s.id)||await get('audio:'+s.id);if(!b)throw Error('This song has no audio file here.');const buf=await new OfflineAudioContext(2,HR,HR).decodeAudioData(await b.arrayBuffer()),L=buf.getChannelData(0).slice(),R=buf.numberOfChannels>1?buf.getChannelData(1).slice():null;return{L,R,v:await voiceChanges(b),dur:buf.duration}}
/* place every character: heard ones are fixed, and the rest go where the voice changes and faint
   matches agree best */
function placeWords(s,chars,{hits,shift,faint},v,dur,part){const N=chars.length,heardAt=new Map();
 const snap=t=>{if(!v)return t;const a=v.at(t-.09),b=v.at(t+.13);let k=-1,m=0;for(let i=Math.max(0,a);i<=b;i++){const q=(v.nov[i]||0)*(1-Math.abs(i-v.at(t))*.03);if(q>m){m=q;k=i}}const top=v.peak??=[...v.nov].sort((p,q)=>p-q)[Math.floor(v.nov.length*.93)]||1;return k<0||m<top*.6?t:t+(k-v.at(t))*HOP-.02};
 for(const[i,t]of hits)heardAt.set(i,Math.max(0,snap(t)));
 if(shift)for(const l of s.lines)if(l.t!=null&&(!l.c||l.cc)){l.t=+Math.max(0,l.t+shift).toFixed(2);if(l.e!=null)l.e=+(l.e+shift).toFixed(2)}
 const free=!!s.est||!s.lines.some(l=>l.t!=null),own=[];chars.forEach((c,i)=>(own[c.line]??=[]).push(i));
 const at=i=>{if(heardAt.has(i))return heardAt.get(i);let a=i,b=i;while(a>=0&&!heardAt.has(a))a--;while(b<N&&!heardAt.has(b))b++;if(a<0&&b>=N)return null;if(a<0)return Math.max(0,heardAt.get(b)-.35*(b-i));if(b>=N)return heardAt.get(a)+.35*(i-a);
  const x=heardAt.get(a),y=heardAt.get(b),g=(y-x)/(b-a);if(g<.7)return x+g*(i-a);return chars[i].line===chars[b].line&&chars[i].line!==chars[a].line?y-.35*(b-i):chars[i].line===chars[a].line&&chars[i].line!==chars[b].line?x+.35*(i-a):x+g*(i-a)};
 const mine=li=>own[li]&&!(s.lines[li].c&&!s.lines[li].cc)&&(!part||own[li].some(i=>heardAt.has(i)));
 s.lines.forEach((l,li)=>{if(!mine(li)||!(free||l.t==null))return;const t=at(own[li][0]);if(t==null)return;l.t=+t.toFixed(2);l.e=null;delete l.a});
 let last=-1;for(const l of s.lines){if(l.t==null)continue;if(free&&l.t<=last)l.t=+(last+.2).toFixed(2);last=l.t}
 let n=0;s.lines.forEach((l,li)=>{if(!mine(li)||l.t==null)return;const ids=own[li],K=ids.length,any=ids.some(i=>heardAt.has(i)),nx=s.lines.slice(li+1).find(o=>o.t!=null),lim=nx?nx.t:Math.min(dur,l.t+Math.max(4,K*1.2));
  let pins=ids.map((i,k)=>heardAt.has(i)?[k,heardAt.get(i)]:null).filter(p=>p&&p[1]>l.t-.7&&p[1]<lim+.4);
  for(const[k,q]of l.a||[]){const t=l.t+q;if(!k||pins.some(p=>p[0]===k))continue;const a=pins.filter(p=>p[0]<k).at(-1),b=pins.find(p=>p[0]>k);if((!a||t>a[1]+.12*(k-a[0]))&&(!b||t<b[1]-.12*(b[0]-k)))pins.push([k,t]);pins.sort((p,q)=>p[0]-q[0])}
  const clues=ids.map(i=>faint[chars[i].key]),c=[],lp=pins.at(-1),stop=Math.max((lp?.[1]??l.t)+.14*(K-(lp?.[0]??0)),Math.min(l.e>(lp?.[1]??l.t)+.15?l.e+.25:1e9,lim));
  const fill=(from,to,k0,m,pin,free)=>{const hint={pin,free:free||0,near:free?free/2:0,at:(q,i)=>{const t=from+i*2*HOP;let w=0;for(const[u,g]of clues[k0+q]){const d=Math.abs(u-t);if(d<.12)w=Math.max(w,g*(1-d/.15))}return .32*w}},p=m>0&&v?pickStarts(v,from,to,m,hint):null,g=Math.min(.6,(to-from-(free||0)/2)/(m+.6));for(let q=0;q<m;q++)c.push(pin&&!q?from:p?from+p[q]:from+(free||0)/2+g*q)};
  const lead=pins[0]?.[0]??K;if(lead)fill(Math.max(0,l.t-.25),pins[0]?.[1]??stop,0,lead,false,.5);
  pins.forEach(([k,t],q)=>fill(t,pins[q+1]?.[1]??stop,k,(pins[q+1]?.[0]??K)-k,true));
  for(let k=1;k<K;k++)c[k]=Math.max(c[k],c[k-1]+.03);const t0=Math.max(0,c[0]);if(l.e!=null&&l.e<=t0+.3)l.e=null;if(l.a)l.a=l.a.map(([i,q])=>[i,+Math.max(0,q+l.t-t0).toFixed(2)]);l.t=+t0.toFixed(2);l.c=c.map(t=>+Math.max(0,t-t0).toFixed(2));l.cc=1;if(any)l.h=1;else delete l.h;if(l.e==null&&free)l.e=+Math.min(nx?nx.t:dur,l.t+l.c.at(-1)+.9).toFixed(2);n+=any});
 if(free)s.est=false;delete s.lrc;return n}
const hearTell=(s,text)=>{const e=$('#hearNow');if(e&&R.id===s.id){e.textContent=text;e.hidden=!text}};
async function hearLyrics(s,sound){if(hearing)return 0;hearing=s.id;try{const{chars,groups,keys}=hearInput(s);if(!chars.length)throw Error('There are no Chinese words to listen for.');hearTell(s,'Getting ready…');const src=sound||await hearFile(s),timed=!s.est&&s.lines.some(l=>l.t!=null),starts=timed?{t:s.lines.map(l=>l.t),move:!!s.lrc}:null;
  const passes=await hearPasses(src,keys,groups,(stage,p)=>hearTell(s,stage==='load'?`Downloading the listener, once only: ${Math.round(100*p)}%`:`Listening to the singing: ${Math.round(100*p)}%`)),r=await askWorker(0,{job:'find',passes,chars,starts,count:keys.length});
  if(!S.songs.includes(s))return 0;const inScope=sound&&timed?chars.filter(c=>sound.lines.includes(c.line)).length:chars.length;
  /* too few words in order means other lyrics, another language or no clear singing */
  if(r.hits.length<4||r.hits.length<inScope*.15)throw Error(sound?'Shells couldn’t hear the words well enough. Turn the volume up, use the speaker and try again.':'faint');
  const n=placeWords(s,chars,r,src.v,src.dur,!!sound);s.matched=matchKey(s);await save();return n}finally{hearing=null;hearTell(s,'')}}
const hearFail=e=>e.message==='download'?'The listener didn’t download. Check your connection and try again.':e.name==='EncodingError'?'This file could not be read.':e.message;

/* a microphone feed in small blocks */
async function earNode(ac,stream){const url=URL.createObjectURL(new Blob(["registerProcessor('ear',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process([i]){const c=i[0];if(c){this.b.set(c,this.n);this.n+=c.length;if(this.n>=2048){this.port.postMessage(this.b.slice());this.n=0}}return true}})"],{type:'text/javascript'}));try{await ac.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
 const src=ac.createMediaStreamSource(stream),node=new AudioWorkletNode(ac,'ear',{numberOfInputs:1,channelCount:1,channelCountMode:'explicit'}),sink=ac.createGain();sink.gain.value=0;src.connect(node).connect(sink).connect(ac.destination);return node}
/* ---------- YouTube, through the microphone ---------- */
act.ear=async()=>{const s=song(R.id);if(ear||hearing)return;M.pause();const got=await hearSaved();openSheet(`<h2>Listen while it plays</h2><p>YouTube’s sound can’t be read directly, so Shells listens through your microphone while the video plays.</p><ol class="steps"><li>Use the speaker, not headphones, and turn the volume up.</li><li>Stay quiet and keep this page open.</li><li>Let the song play to the end, or stop early to time only the part you played.</li></ol><p><small>The sound is only used on this device and is never saved or sent. ${got?'':`The first time downloads the listener (${HEAR_MB} MB).`}</small></p><button class="primary wide" data-a="earGo" id="earGo">${ic('mic')}Start listening</button>`)};
act.earGo=async()=>{const s=song(R.id);close();if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)return toast('This browser can’t listen through the microphone.');let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){return toast(e.name==='NotAllowedError'?'Allow the microphone to use this.':'No microphone was found.')}
 if(R.v!=='karaoke'||R.id!==s.id){stream.getTracks().forEach(t=>t.stop());return}
 const ac=new AudioContext();await ac.resume();const node=await earNode(ac,stream);
 const rate=ac.sampleRate,mine=ear={s,ac,stream,rate,parts:[],at:null};
 /* put every block where it belongs in the song, so pauses, skips and stalls do no harm */
 node.port.onmessage=({data})=>{if(ear!==mine)return;if(M.paused||ytState!==1){mine.at=null;return}const now=M.t-data.length/rate;if(mine.at==null||Math.abs(mine.at-now)>.25)mine.at=Math.max(0,now);mine.parts.push([mine.at,data]);mine.at+=data.length/rate;hearTell(s,`Listening… ${clock(M.t)} of ${clock(M.dur)}`);if(M.dur&&M.t>M.dur-1.5)act.earStop()};
 slow=1;loop=false;looped=null;M.t=0;M.play();render(true);hearTell(s,'Listening… If the video hasn’t started, tap play.')};
const earOff=()=>{const e=ear;ear=null;if(e){e.stream.getTracks().forEach(t=>t.stop());e.ac.close().catch(()=>{})}return e};
act.earStop=async()=>{const e=earOff();if(!e)return;const s=e.s;M.pause();if(R.v==='karaoke'&&R.id===s.id)render(true);const got=e.parts.reduce((a,p)=>a+p[1].length,0)/e.rate;if(got<8)return toast('Not enough was played to time the words.');
 try{const end=Math.max(...e.parts.map(([t,d])=>t+d.length/e.rate)),raw=new Float32Array(Math.ceil(end*e.rate)+1);for(const[t,d]of e.parts){const o=Math.round(t*e.rate);raw.set(d.subarray(0,Math.max(0,raw.length-o)),o)}
  const off=new OfflineAudioContext(1,Math.ceil(raw.length/e.rate*HR),HR),b=off.createBuffer(1,raw.length,e.rate);b.copyToChannel(raw,0);const q=off.createBufferSource();q.buffer=b;q.connect(off.destination);q.start();const L=(await off.startRendering()).getChannelData(0).slice(),v=await voiceChanges(null,L),played=t=>e.parts.some(([a,d])=>t>=a-.3&&t<=a+d.length/e.rate+.3),lines=s.lines.map((l,i)=>l.t!=null&&played(l.t)?i:-1).filter(i=>i>=0);
  const n=await hearLyrics(s,{L,R:null,v,dur:M.dur||end,lines});if(R.v==='karaoke'&&R.id===s.id)render(true);toast(n?`Timed ${n} ${n===1?'line':'lines'} by listening`:'No clear words were heard')}catch(x){toast(hearFail(x))}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ear)act.earStop()});
hearBox=(s,vid)=>`<p id="hearNow" role="status" ${ear?.s===s||hearing===s.id?'':'hidden'}>${ear?.s===s?'Listening…':hearing===s.id?'Listening to the singing…':''}</p>${vid?ear?.s===s?'<button class="primary wide" data-a="earStop">Stop and time the words</button>':`<button class="wide" data-a="ear">${ic('mic')}Listen while it plays</button>`:''}`;
