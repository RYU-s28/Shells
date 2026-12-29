/* node tests/singcore.test.js — checks pitch, melody and scoring against sound with a known tune */
const C=require('../singcore.js'),assert=require('assert'),R=16000;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647*2-1;
const voice=(ph,k=8)=>{let v=0;for(let h=1;h<=k;h++)v+=Math.sin(ph*h)/h**1.1;return v*.25};
/* 1. live pitch, low to high, with noise */
{let worst=0;for(let m=45;m<=81;m+=1.7){const x=new Float32Array(1024);let ph=0;for(let i=0;i<x.length;i++){ph+=2*Math.PI*C.hzOf(m)/R;x[i]=voice(ph)+rnd()*.01}const p=C.voicePitch(x,R);worst=Math.max(worst,Math.abs(p.midi-m))}console.log('live pitch: worst error',worst.toFixed(3),'semitones');assert(worst<.25)}
{const x=new Float32Array(1024).map(()=>rnd()*.1);assert.equal(C.voicePitch(x,R).midi,0);assert.equal(C.voicePitch(new Float32Array(1024),R).midi,0);console.log('noise and silence: no pitch')}
/* 2. a song: centred voice with vibrato, wide chords, centred bass and drums */
const tune=(lead,gain)=>{const mel=[60,62,64,67,69,67,64,62,60,64,67,72,69,67,64,60].map(x=>x+lead),st=.5,secs=40,L=new Float32Array(R*secs),Q=new Float32Array(R*secs),truth=[];let ph=0,pb=0;const pc=[0,0,0],pd=[0,0,0];
 const lines=[];for(let i=0;i<8;i++)lines.push({i,t:2+i*4.5,e:6+i*4.5,c:[0,1,2,3,4,5,6,7].map(k=>k*st)});
 for(const l of lines)l.c.forEach((c,k)=>truth.push({t:l.t+c,e:l.t+c+st,midi:mel[(l.i*8+k)%16]}));
 for(let i=0;i<L.length;i++){const t=i/R,n=truth.find(q=>t>=q.t&&t<q.e);let v=0;if(n){ph+=2*Math.PI*C.hzOf(n.midi+.35*Math.sin(2*Math.PI*5.5*t))/R;v=voice(ph)*Math.min(1,(t-n.t)*30,(n.e-t)*30)*gain}
  const root=[48,53,55,48][Math.floor(t/2)%4];pb+=2*Math.PI*C.hzOf(root-12)/R;const bass=.16*(Math.sin(pb)+.4*Math.sin(2*pb)),drum=(t%.5<.05?rnd()*.35*(1-(t%.5)/.05):0);let a=0,b=0;[0,4,7].forEach((q,k)=>{pc[k]+=2*Math.PI*C.hzOf(root+12+q)/R;pd[k]+=2*Math.PI*C.hzOf(root+12+q)*1.003/R;a+=.07*(Math.sin(pc[k])+.5*Math.sin(2*pc[k])+.25*Math.sin(3*pc[k]));b+=.07*(Math.sin(pd[k]+1.5)+.5*Math.sin(2*pd[k]+2)+.25*Math.sin(3*pd[k]+1))});
  L[i]=v+bass+drum+a;Q[i]=v+bass+drum+b}return{L,Q,truth,lines}};
for(const[name,lead,g]of[['female',5,1],['male',-9,1],['quiet voice',0,.55]]){const s=tune(lead,g),t0=Date.now(),m=C.readMelody(s.L,s.Q,s.lines.map(l=>[l.t,l.e])),notes=C.melodyNotes(m,s.lines);let ok=0,oct=0;for(const q of s.truth){const c=(q.t+q.e)/2,n=notes.find(n=>n.t<=c&&n.e>=c);if(n){const d=Math.abs(n.midi-q.midi);if(d<.6)ok++;else if(Math.abs(C.offBy(n.midi,q.midi,true))<.6)oct++}}
 console.log(`melody, ${name}: ${ok}/${s.truth.length} right, ${oct} octave slips, ${notes.length} notes, fit ${C.melodyFit(notes,s.lines).toFixed(2)}, ${Date.now()-t0} ms for 40 s`);assert(ok/s.truth.length>.85)}
{const s=tune(0,0),m=C.readMelody(s.L,s.Q,s.lines.map(l=>[l.t,l.e]));console.log('no singer: fit',C.melodyFit(C.melodyNotes(m,s.lines),s.lines).toFixed(2))}
/* 3. scores move the way they should */
const N=Array.from({length:12},(_,i)=>({t:i,e:i+.8,midi:60+i%5})),sing=(f)=>N.map(n=>{const fr=[];for(let t=n.t-.2;t<n.e;t+=.02)fr.push({t,midi:f(t,n)});return C.judgeNote(n,fr)}),S=f=>C.songScore(sing(f));
const perfect=S((t,n)=>t>=n.t?n.midi:0),octave=S((t,n)=>t>=n.t?n.midi-12:0),silent=S(()=>0),mono=S(()=>55),late=S((t,n)=>t>=n.t+.5?n.midi:0),flat=S((t,n)=>t>=n.t?n.midi-3:0),half=S((t,n)=>t>=n.t&&t<n.t+.2?n.midi:0);
console.log('scores',Object.fromEntries(Object.entries({perfect,octave,silent,mono,late,flat,half}).map(([k,v])=>[k,v.total])));
assert(perfect.total>=97&&octave.total===perfect.total&&silent.total===0&&mono.total<55&&late.total<perfect.total-10&&flat.total<perfect.total-20&&half.total<perfect.total-5);assert.equal(sing(()=>0)[0].mark,'miss');assert.equal(sing((t,n)=>t>=n.t?n.midi:0)[0].mark,'perfect');
/* 4. more room for a real singer, but one note, noise and talking stay well under real singing */
const near=S((t,n)=>t>=n.t+.12?n.midi+1.3*Math.sin(n.t*2.7+t*3):0),wander=S(t=>60+6*Math.sin(t*2.3)+3*Math.sin(t*7.1));console.log('near',near.total,'wandering',wander.total);assert(near.total>=90&&wander.total<75&&wander.total<near.total-20);
/* 5. the score line only grows while singing, and ends on the final score */
for(const f of[(t,n)=>t>=n.t+.12?n.midi+2.6*Math.sin(n.t*2.7+t*3):0,(t,n)=>n.t%3?n.midi:0]){const r=sing(f),end=C.songScore(r).total;let was=0;for(let j=1;j<=r.length;j++){const v=C.scoreSoFar(r.slice(0,j),N,j);assert(v>=was-1e-9);was=v}console.log('score line ends at',was.toFixed(1),'final',end);assert(Math.abs(was-end)<=.51)}
console.log('all good');
