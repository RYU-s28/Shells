'use strict';
/* Sound for Sing: the mix, key changes, the microphone, effects, recording and saved performances.
   The song itself still plays through A and graph() in app.js; A is the clock for everything. */
const SING_DEF={mode:'karaoke',phones:null,voice:{along:.75,karaoke:0,practice:.6,duet:0},mic:1,monitor:false,reverb:.25,echo:0,noise:false,speed:1,offset:0,lat:{},octave:true,theme:'auto',themeV:1,keepVoice:false,every:1,part:0,per:{}};
/* these are remembered separately for each mode */
const PER_DEF={music:1,key:0,pinyin:true,english:false,guide:true},perDef=m=>({...PER_DEF,...(m==='karaoke'?{music:.8}:{})});
const SP=(()=>{let x={};try{x=JSON.parse(ls('shells-sing')||'{}')}catch{}/* settings saved before each mode had its own */if(!x.per)delete x.voice;/* the morning beach was the default before it followed the clock */if(!x.themeV&&x.theme==='morning')x.theme='auto';x.themeV=1;const m=['along','karaoke','duet'].includes(x.mode)?x.mode:'karaoke';return{...SING_DEF,...x,mode:m,/* recording is always a fresh choice */keepVoice:false,voice:{...SING_DEF.voice,...x.voice},lat:{...x.lat},per:{...x.per},...perDef(m),...x.per?.[m]}})();
const beachNow=()=>SP.theme==='auto'?nightNow()?'moon':'morning':SP.theme;
const keepSP=()=>{SP.per[SP.mode]=Object.fromEntries(Object.keys(PER_DEF).map(k=>[k,SP[k]]));ls('shells-sing',JSON.stringify(SP))};
const useMode=m=>{keepSP();SP.mode=m;Object.assign(SP,perDef(m),SP.per[m]);keepSP()};
const songBlob=async id=>remoteAudio.get(id)||await get('audio:'+id);

/* ---------- worklets ---------- */
const WORKLETS=`registerProcessor('sing-ear',class extends AudioWorkletProcessor{constructor(){super();this.w=Math.ceil(sampleRate*.066/128)*128;this.b=new Float32Array(this.w);this.n=0}
process([i]){const c=i[0];if(c){this.b.copyWithin(0,c.length);this.b.set(c,this.w-c.length);this.n+=c.length;if(this.n>=1024){this.port.postMessage({t:currentTime+c.length/sampleRate,x:this.b.slice(),n:this.n});this.n=0}}return true}});
registerProcessor('sing-key',class extends AudioWorkletProcessor{static get parameterDescriptors(){return[{name:'semi',defaultValue:0,minValue:-12,maxValue:12,automationRate:'k-rate'}]}
constructor(){super();this.N=16384;this.L=new Float32Array(this.N);this.R=new Float32Array(this.N);this.w=0;this.p=0}
process([i],[o],{semi}){const N=this.N,W=sampleRate*.085,k=2**(semi[0]/12),st=(1-k)/W,a=i[0],b=i[1]||i[0],x=o[0],y=o[1]||o[0];for(let s=0;s<x.length;s++){this.L[this.w]=a?a[s]:0;this.R[this.w]=b?b[s]:0;this.p+=st;this.p-=Math.floor(this.p);let l=0,r=0;for(let h=0;h<2;h++){const q=(this.p+h/2)%1,g=Math.sin(Math.PI*q)**2,d=q*W+2,at=this.w-d+N,f=Math.floor(at),u=at-f,m=f%N,n=(f+1)%N;l+=g*(this.L[m]*(1-u)+this.L[n]*u);r+=g*(this.R[m]*(1-u)+this.R[n]*u)}x[s]=l;y[s]=r;this.w=(this.w+1)%N}return true}});`;
const withWork=new WeakMap();
function addWork(ac){if(!ac.audioWorklet)return Promise.reject(Error('no worklet'));if(!withWork.has(ac))withWork.set(ac,(async()=>{const u=URL.createObjectURL(new Blob([WORKLETS],{type:'text/javascript'}));try{await ac.audioWorklet.addModule(u)}finally{URL.revokeObjectURL(u)}})());return withWork.get(ac)}

/* ---------- the mix ---------- */
/* Two optional files per song: 'inst' (backing only) and 'voc' (singer only). Without them the singer is lowered by
   removing what sits in the centre of a stereo recording, which is close but not perfect. */
const stems={inst:null,voc:null};let keyNode=null,keyIn=null,stemsFor=null;
const stemKey=(k,id)=>`stem:${k}:${id}`;
const stemEl={};
async function loadStems(id){if(stemsFor===id)return;dropStems();stemsFor=id;graph();for(const k of['inst','voc']){const b=await get(stemKey(k,id));if(stemsFor!==id)return;if(!b)continue;let st=stemEl[k];if(!st){st=stemEl[k]={el:new Audio(),gain:ctx.createGain()};st.el.preload='auto';st.el.playsInline=true;ctx.createMediaElementSource(st.el).connect(st.gain).connect(songOut)}
  if(st.url)URL.revokeObjectURL(st.url);st.url=st.el.src=URL.createObjectURL(b);st.gain.gain.value=0;stems[k]=st}}
function dropStems(){for(const k of['inst','voc'])if(stems[k]){stems[k].el.pause();stems[k].gain.gain.value=0;stems[k]=null}stemsFor=null}
async function saveStem(id,k,file){const n=await songLength(file),want=lengthOf(song(id));if(n<=0)throw Error('This file could not be read. Try an MP3 or WAV.');if(want&&Math.abs(n-want)>2)throw Error(`This file is ${clock(n)} long, but the song is ${clock(want)}. Use one made from the same recording.`);await put(stemKey(k,id),file);stemsFor=null}
const ease=(p,v)=>p.setTargetAtTime(v,ctx.currentTime,.04);
/* music and voice run 0 to 1 */
function setMix(music,voice){graph();const i=stems.inst,v=stems.voc;let dry=0,wet=0;if(i){dry=v?0:music*voice;ease(i.gain.gain,v?music:music*(1-voice))}else if(v)wet=music*1.1;else{dry=music*voice;wet=music*(1-voice)*1.1}if(v)ease(v.gain.gain,voice*music);ease(dryG.gain,dry);ease(wetG.gain,wet)}
/* the extra files follow A */
function stemsFollow(){for(const k of['inst','voc']){const e=stems[k]?.el;if(!e)continue;if(e.playbackRate!==A.playbackRate)e.playbackRate=A.playbackRate;if(A.paused){if(!e.paused)e.pause();continue}if(Math.abs(e.currentTime-A.currentTime)>.045&&!e.seeking&&A.currentTime<(e.duration||1e9))e.currentTime=A.currentTime+(e.paused?0:.01);if(e.paused)e.play().catch(()=>{})}}
async function setKey(n){graph();if(!n){if(keyNode){songOut.disconnect();songOut.connect(ctx.destination);keyNode.disconnect();keyNode=null}return true}
 try{await addWork(ctx);if(!keyNode){keyNode=new AudioWorkletNode(ctx,'sing-key',{outputChannelCount:[2]});songOut.disconnect();songOut.connect(keyNode).connect(ctx.destination)}keyNode.parameters.get('semi').value=n;return true}catch{return false}}
/* back to how Learn plays songs */
function plainMix(){if(!ctx)return;dropStems();setKey(0);setVocals(vocalsLow)}

/* ---------- effects ---------- */
function roomSound(ac){const n=Math.round(ac.sampleRate*1.7),b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2*(i<ac.sampleRate*.012?0:1)}return b}
/* input -> dry, reverb and echo -> output */
function effects(ac,input,output){const hp=ac.createBiquadFilter(),room=ac.createConvolver(),rg=ac.createGain(),dl=ac.createDelay(1),fb=ac.createGain(),eg=ac.createGain();hp.type='highpass';hp.frequency.value=90;room.buffer=roomSound(ac);dl.delayTime.value=.26;input.connect(hp);hp.connect(output);hp.connect(room).connect(rg).connect(output);hp.connect(dl);dl.connect(fb).connect(dl);dl.connect(eg).connect(output);
 return{set(r,e){rg.gain.value=r*1.4;eg.gain.value=e*.7;fb.gain.value=e?.18+.3*e:0},drop(){for(const x of[hp,room,rg,dl,fb,eg])x.disconnect()}}}

/* ---------- the microphone ---------- */
let sMic=null;
const micLat=()=>SP.lat[SP.phones?'phones':'speaker']??Math.min(.3,(ctx?.outputLatency||ctx?.baseLatency||.02)+.04);
/* hear(t, x, fresh): x is the last 66 ms, t the audio-clock time at its end, fresh how many samples are new */
async function openMic(hear,plain){closeMic();const me=sMic={};if(!navigator.mediaDevices?.getUserMedia){sMic=null;throw Error('This browser can’t use the microphone here.')}graph();
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:plain?false:!SP.phones,noiseSuppression:plain?false:SP.noise,autoGainControl:false}})}catch(e){if(sMic===me)sMic=null;throw Error(e.name==='NotAllowedError'?'The microphone is off, so there’s no score. You can still sing along.':'No microphone was found. You can still sing along.')}
 if(sMic!==me){stream.getTracks().forEach(t=>t.stop());return false}me.stream=stream;await ctx.resume();me.src=ctx.createMediaStreamSource(stream);me.gain=ctx.createGain();me.gain.gain.value=SP.mic;me.mon=ctx.createGain();me.mon.gain.value=0;me.mon.connect(ctx.destination);me.src.connect(me.gain);
 try{await addWork(ctx);if(sMic!==me)return false;me.ear=new AudioWorkletNode(ctx,'sing-ear',{channelCount:1,channelCountMode:'explicit'});me.ear.port.onmessage=({data:d})=>{if(sMic===me)hear(d.t,d.x,d.n)};const z=ctx.createGain();z.gain.value=0;me.src.connect(me.ear).connect(z).connect(ctx.destination);me.full=true}
 catch{/* older browsers: pitch only, no recording */const an=ctx.createAnalyser();an.fftSize=4096;me.src.connect(an);const x=new Float32Array(4096);me.poll=setInterval(()=>{an.getFloatTimeDomainData(x);hear(ctx.currentTime,x.slice(4096-Math.round(ctx.sampleRate*.066)),0)},22);me.full=false}
 stream.getAudioTracks()[0].onended=()=>{if(sMic===me){closeMic();me.lost?.()}};monitorMic();return me}
function closeMic(){const m=sMic;sMic=null;if(!m)return;clearInterval(m.poll);m.stream?.getTracks().forEach(t=>t.stop());m.fx?.drop();for(const n of[m.src,m.gain,m.mon,m.ear])n?.disconnect()}
/* hearing yourself is only allowed with headphones, or it would howl */
function monitorMic(){const m=sMic;if(!m?.gain)return;m.gain.gain.value=SP.mic;const on=SP.monitor&&SP.phones;if(on&&!m.fx)m.fx=effects(ctx,m.gain,m.mon);m.fx?.set(SP.reverb,SP.echo);m.mon.gain.value=on?1:0}
navigator.mediaDevices?.addEventListener?.('devicechange',()=>{if(sMic&&SP.monitor){SP.monitor=false;keepSP();monitorMic();toast('Your headphones or mic changed, so hearing yourself is off.')}});
/* thin the sound to about 16 kHz for the pitch reader */
function thin(x,rate){const k=Math.max(1,Math.round(rate/16000)),n=Math.floor(x.length/k),y=new Float32Array(n);for(let i=0;i<n;i++){let q=0;for(let j=0;j<k;j++)q+=x[i*k+j];y[i]=q/k}return[y,rate/k]}
/* how long a sound takes to leave the speaker and come back through the mic */
async function measureDelay(){const parts=[];let t0=null;graph();await ctx.resume();await openMic((t,x,n)=>{const c=x.subarray(x.length-n);t0??=t-n/ctx.sampleRate;parts.push(c.slice())},true);try{if(!sMic?.full)throw Error('This browser can’t measure the delay. Set it by hand below.');await pause(500);const at=[];let T=ctx.currentTime+.2;for(let i=0;i<8;i++){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=1800;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.7,T+.002);g.gain.exponentialRampToValueAtTime(.001,T+.05);o.connect(g).connect(ctx.destination);o.start(T);o.stop(T+.06);at.push(T);T+=.55}await pause((T-ctx.currentTime)*1000+500);
  const sr=ctx.sampleRate,all=new Float32Array(parts.reduce((a,p)=>a+p.length,0));let o=0;for(const p of parts){all.set(p,o);o+=p.length}
  /* loudness of the click's own tone, every millisecond */
  const h=Math.round(sr/1000),w=h*4,env=[];for(let i=0;i+w<all.length;i+=h){let c=0,s=0;for(let k=0;k<w;k++){const a=2*Math.PI*1800*k/sr;c+=all[i+k]*Math.cos(a);s+=all[i+k]*Math.sin(a)}env.push(Math.hypot(c,s)/w)}
  const got=[];for(const t of at){const a=Math.round((t-t0)*1000),win=env.slice(a,a+450),m=Math.max(...win),bg=[...win].sort((p,q)=>p-q)[win.length>>1]||1e-9;if(m>bg*6&&m>2e-4)got.push(win.findIndex(v=>v>m*.5)/1000)}
  got.sort((a,b)=>a-b);const mid=got[got.length>>1],near=got.filter(v=>Math.abs(v-mid)<.025);if(near.length<5)throw Error('The mic didn’t hear the clicks clearly. Turn the volume up, or hold an earbud next to the mic, and try again.');return+(near.reduce((a,b)=>a+b,0)/near.length).toFixed(3)}finally{closeMic()}}

/* ---------- recording: the voice alone, laid out on the song's own timeline ---------- */
/* Every block is written where it belongs in the song, so going back 10 seconds simply sings over that part. */
let take=null;
const newTake=(dur,rate)=>take={x:new Int16Array(Math.ceil((dur+1)*rate)),rate,at:-1,n:0};
function writeTake(songT,x){if(!take)return;const want=Math.round(songT*take.rate);if(take.at<0||Math.abs(want-take.at)>take.rate*.08)take.at=want;for(let i=0;i<x.length;i++){const k=take.at+i;if(k>=0&&k<take.x.length)take.x[k]=Math.max(-1,Math.min(1,x[i]))*32767}take.at+=x.length;take.n+=x.length}
function wavBlob(chans,rate){const c=chans.length,n=chans[0].length,h=new DataView(new ArrayBuffer(44)),s=(o,q)=>[...q].forEach((z,i)=>h.setUint8(o+i,z.charCodeAt(0)));s(0,'RIFF');h.setUint32(4,36+n*c*2,true);s(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,c,true);h.setUint32(24,rate,true);h.setUint32(28,rate*c*2,true);h.setUint16(32,c*2,true);h.setUint16(34,16,true);s(36,'data');h.setUint32(40,n*c*2,true);
 if(c===1&&chans[0]instanceof Int16Array)return new Blob([h,chans[0]],{type:'audio/wav'});const y=new Int16Array(n*c);for(let i=0;i<n;i++)for(let k=0;k<c;k++)y[i*c+k]=Math.max(-1,Math.min(1,chans[k][i]))*32767;return new Blob([h,y],{type:'audio/wav'})}
const perfs=async()=>await get('perf:list')||[],keepPerfs=l=>put('perf:list',l);
async function savePerf(s,score,mode){const t=take;take=null;if(!t||t.n<t.rate*3)return null;const p={id:uid(),song:s.id,title:`${s.title}`,name:'',at:Date.now(),dur:t.x.length/t.rate,key:SP.key,score,mode,vol:1,music:.8,voice:0,reverb:SP.reverb,echo:SP.echo};await put('perf:'+p.id,wavBlob([t.x],t.rate));await keepPerfs([p,...await perfs()]);try{navigator.storage?.persist?.()}catch{}return p}
async function dropPerf(id){await del('perf:'+id);await keepPerfs((await perfs()).filter(p=>p.id!==id))}

/* ---------- playing a performance back ---------- */
let pv=null;const VA=new Audio();let vaG=null,vaIn=null,vaFx=null;
async function openPreview(p){stopPreview();const b=await get('perf:'+p.id);if(!b)throw Error('This recording is no longer on this device.');graph();const s=song(p.song),has=s&&(await loadAudio(s.id)||hasAudio(s)&&await fetchAudio(s)&&await loadAudio(s.id));if(!vaIn){vaIn=ctx.createGain();vaG=ctx.createGain();ctx.createMediaElementSource(VA).connect(vaIn);vaFx=effects(ctx,vaIn,vaG);vaG.connect(ctx.destination)}
 VA.src=URL.createObjectURL(b);pv={p,has:!!has,url:VA.src};if(has){await loadStems(s.id);setRate(1);await setKey(p.key);A.currentTime=0}mixPreview();return pv}
function mixPreview(){if(!pv)return;const p=pv.p;vaG.gain.value=p.vol;vaFx.set(p.reverb,p.echo);if(pv.has)setMix(p.music,p.voice)}
function previewFollow(){if(!pv?.has||A.paused)return;if(VA.paused&&A.currentTime<pv.p.dur-.1)VA.play().catch(()=>{});if(Math.abs(VA.currentTime-A.currentTime)>.04&&!VA.seeking)VA.currentTime=A.currentTime;stemsFollow()}
const previewOn=()=>pv&&!(pv.has?A:VA).paused;
async function previewToggle(){if(!pv)return;await ctx.resume();if(previewOn()){A.pause();VA.pause();stemsFollow();return}if(pv.has)await Promise.all([A.play(),VA.play()]);else await VA.play()}
function stopPreview(){if(!pv)return;A.pause();VA.pause();VA.removeAttribute('src');URL.revokeObjectURL(pv.url);pv=null;plainMix()}
/* the finished mix as one file, made on this device */
async function renderMix(p){const s=song(p.song),voice=await get('perf:'+p.id),R0=44100,n=Math.ceil(p.dur*R0),ac=new OfflineAudioContext(2,n,R0),dec=async b=>ac.decodeAudioData(await b.arrayBuffer()),play=(buf,to)=>{const q=ac.createBufferSource();q.buffer=buf;q.connect(to);q.start();return q};const out=ac.createDynamicsCompressor();out.threshold.value=-6;out.ratio.value=6;out.connect(ac.destination);
 const v=ac.createGain(),vg=ac.createGain();vg.gain.value=p.vol;effects(ac,v,vg).set(p.reverb,p.echo);vg.connect(out);play(await dec(voice),v);const song0=s&&await songBlob(s.id);
 if(song0){let bus=out;if(p.key){await addWork(ac);bus=new AudioWorkletNode(ac,'sing-key',{outputChannelCount:[2],parameterData:{semi:p.key}});bus.connect(out)}const inst=await get(stemKey('inst',s.id)),g=x=>{const q=ac.createGain();q.gain.value=x;q.connect(bus);return q};if(inst){play(await dec(inst),g(p.music*(1-p.voice)));if(p.voice)play(await dec(song0),g(p.music*p.voice))}
  else{const b=await dec(song0),l=b.getChannelData(0),r=b.numberOfChannels>1?b.getChannelData(1):l,w=ac.createBuffer(1,b.length,b.sampleRate),d=w.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=l[i]-r[i];const hp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),wg=g(p.music*(1-p.voice)*1.1);hp.type='highpass';lp.type='lowpass';hp.frequency.value=lp.frequency.value=170;lp.channelCount=1;lp.channelCountMode='explicit';play(w,hp);hp.connect(wg);const q=play(b,lp);lp.connect(wg);q.connect(g(p.music*p.voice))}}
 const b=await ac.startRendering();return wavBlob([b.getChannelData(0),b.getChannelData(1)],R0)}
async function handOver(blob,name){const f=new File([blob],name,{type:'audio/wav'});if(navigator.canShare?.({files:[f]})&&/iP(hone|ad|od)|Android/.test(navigator.userAgent))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
