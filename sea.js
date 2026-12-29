'use strict';
/* Soft beach sounds under the end of a song. Morning has light waves and far gulls; night has slow, deep waves and crickets.
   Everything is made here from noise and simple tones, so there are no files to load. */
/* how loud: about 20 dB under a song */
const SEA_LEVEL={day:1.6,night:1.15};let sea=null,seaCtx=null;
/* pink noise, a few seconds that repeat without a click */
function seaNoise(ac){const r=ac.sampleRate,n=r*6,f=r>>1,b=ac.createBuffer(1,n,r),o=b.getChannelData(0),x=new Float32Array(n+f);let a=0,c=0,d=0;for(let i=0;i<n+f;i++){const w=Math.random()*2-1;a=.99765*a+w*.099;c=.963*c+w*.2965;d=.57*d+w*1.0527;x[i]=(a+c+d+w*.1848)*.16}for(let i=0;i<n;i++)o[i]=i<f?x[i]*Math.sqrt(i/f)+x[n+i]*Math.sqrt(1-i/f):x[i];return b}
/* writes sounds from second t up to second end into out. s remembers when each kind comes next */
function seaWrite(ac,out,night,s,end){/* after a long pause, carry on from now */const now=end-16;if(s.wave<now)s.wave=now;if(s.life<now)s.life=now;const rnd=(a,b)=>a+Math.random()*(b-a),pan=p=>{if(!ac.createStereoPanner)return out;const n=ac.createStereoPanner();n.pan.value=p;n.connect(out);return n};
 const hiss=(t,len,type,freqs,q,gains,p)=>{const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=s.noise;src.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freqs[0][1],t);for(const[at,v]of freqs.slice(1))f.frequency.exponentialRampToValueAtTime(v,t+at);g.gain.setValueAtTime(.0001,t);for(const[at,v]of gains)g.gain.exponentialRampToValueAtTime(v,t+at);src.connect(f).connect(g).connect(pan(p));src.start(t,rnd(0,5));src.stop(t+len)};
 /* a wave swells, breaks, then slides back over the sand */
 for(;s.wave<end;s.wave+=night?rnd(7,9.500):rnd(5,7)){const t=s.wave,p=rnd(-.35,.35),k=rnd(.75,1.100);
  if(night){hiss(t,10,'lowpass',[[0,180],[3.400,760],[9.500,220]],.4,[[3.400,.3*k],[5,.15*k],[9.900,.0001]],p);hiss(t+3,6,'bandpass',[[0,1500],[5.500,800]],.5,[[1,.045*k],[5.900,.0001]],-p)}
  else{hiss(t,7.500,'lowpass',[[0,320],[2.400,1500],[7,420]],.4,[[2.400,.16*k],[3.600,.08*k],[7.400,.0001]],p);hiss(t+2,5,'bandpass',[[0,3400],[4.500,1900]],.5,[[.8,.075*k],[4.900,.0001]],-p)}}
 if(night)for(;s.life<end;s.life+=rnd(.95,1.500)){/* crickets, one near and one far */if(Math.random()<.14){s.life+=rnd(1.500,4);continue}const far=Math.random()<.4,o=ac.createOscillator(),g=ac.createGain(),n=far?3:4,v=far?.0035:.0065;o.frequency.value=far?4650:4150;g.gain.setValueAtTime(0,s.life);for(let i=0;i<n;i++){const a=s.life+i*.062;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.012);g.gain.linearRampToValueAtTime(0,a+.046)}o.connect(g).connect(pan(far?-.6:.5));o.start(s.life);o.stop(s.life+n*.062+.05)}
 else for(;s.life<end;s.life+=rnd(8,14)){/* a gull calling a few times, going away */const n=2+Math.floor(Math.random()*3),p=rnd(-.7,.7),base=rnd(1050,1250);for(let i=0;i<n;i++){const t=s.life+i*rnd(.42,.5),o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),v=.014*(1-i*.17);o.type='triangle';o.frequency.setValueAtTime(base*.86,t);o.frequency.exponentialRampToValueAtTime(base*1.280,t+.09);o.frequency.exponentialRampToValueAtTime(base*.8,t+.36);f.type='bandpass';f.frequency.value=1700;f.Q.value=.7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+.38);o.connect(f).connect(g).connect(pan(p));o.start(t);o.stop(t+.42)}}}
/* the far sea that never stops */
function seaBed(ac,out,night,s,t){const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=s.noise;src.loop=true;f.type='lowpass';f.frequency.value=night?380:800;g.gain.value=night?.07:.035;src.connect(f).connect(g).connect(out);src.start(t);return src}
const seaNew=(ac,night,t)=>({noise:seaNoise(ac),night,wave:t+.1,life:t+(night?1.800:3)});

const seaBusy=()=>document.hidden||!A.paused||!VA.paused;
/* quiet while a song, a recording or another app has the sound */
function seaTurn(secs=.8){if(!sea)return;const g=sea.out.gain,t=sea.ac.currentTime,v=seaBusy()?.0001:SEA_LEVEL[sea.s.night?'night':'day'];if(v===sea.v)return;sea.v=v;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,secs/3)}
function seaStop(){const me=sea;if(!me)return;sea=null;clearInterval(me.timer);const t=me.ac.currentTime;me.out.gain.cancelScheduledValues(t);me.out.gain.setTargetAtTime(0,t,.2);setTimeout(()=>{try{me.bed.stop()}catch{}me.out.disconnect();if(me.ac===seaCtx&&!sea)seaCtx.suspend().catch(()=>{})},1200)}
function seaStart(){seaStop();if(S.set.sea==='off')return;try{const ac=ctx||(seaCtx??=new (window.AudioContext||webkitAudioContext)());ac.resume().catch(()=>{});const out=ac.createGain(),t=ac.currentTime+.05,night=nightNow(),s=seaNew(ac,night,t);out.gain.value=0;out.connect(ac.destination);
 const me=sea={ac,out,s,v:null,bed:seaBed(ac,out,night,s,t)};seaWrite(ac,out,night,s,t+16);seaTurn(3);
 me.timer=setInterval(()=>{if(sea!==me)return;if(!en)return seaStop();if(ac.currentTime>Math.min(s.wave,s.life)-6)seaWrite(ac,out,night,s,ac.currentTime+16);seaTurn()},400)}catch{sea=null}}
{const before=enShow;enShow=o=>{before(o);seaStart()};const gone=enGone;enGone=()=>{gone();seaStop()}}
for(const e of[A,VA])for(const k of['play','pause','ended'])e.addEventListener(k,()=>seaTurn());
document.addEventListener('visibilitychange',()=>seaTurn(.2));
/* a phone may hold new sound back until the next tap */
document.addEventListener('pointerup',()=>{if(sea&&sea.ac.state!=='running')sea.ac.resume().catch(()=>{})});
