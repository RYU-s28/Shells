'use strict';
/* Judges Mandarin tones from the pitch of a short recording. Everything here is plain math on 16 kHz sound. */
const T_HOP=160,T_WIN=640;
/* pitch in Hz for every 10 ms, 0 where there is no voice */
function pitchTrack(x){const n=Math.max(0,Math.floor((x.length-T_WIN-230)/T_HOP)),rms=new Float32Array(n),cand=[];
 for(let f=0;f<n;f++){const o=f*T_HOP;let e=0;for(let i=0;i<T_WIN;i++)e+=x[o+i]*x[o+i];rms[f]=Math.sqrt(e/T_WIN)}
 const loud=[...rms].sort((a,b)=>a-b)[Math.floor(n*.95)]||0,floor=Math.max(loud*.09,.0008),L0=40,L1=229,c=new Float32Array(L1+1);
 for(let f=0;f<n;f++){const list=[[0,.45]];if(rms[f]>floor){const o=f*T_HOP;let e0=0;for(let i=0;i<T_WIN;i+=2)e0+=x[o+i]*x[o+i];let e1=0;for(let i=0;i<T_WIN;i+=2)e1+=x[o+L0+i]*x[o+L0+i];
   for(let l=L0;l<=L1;l++){let s=0,q=0;for(let i=0;i<T_WIN;i+=2){const b=x[o+l+i];s+=x[o+i]*b;q+=b*b}c[l]=s/Math.sqrt(e0*q+1e-9)}
   for(let l=L0+1;l<L1;l++)if(c[l]>.5&&c[l]>=c[l-1]&&c[l]>c[l+1]){const d=(c[l-1]-c[l+1])/(2*(c[l-1]-2*c[l]+c[l+1])||1);list.push([16000/(l+d),1-c[l]+l*.0004])}
   list.sort((a,b)=>a[1]-b[1]);if(list.length>5)list.length=5;if(!list.some(q=>!q[0]))list.push([0,.45])}cand.push(list)}
 /* the smoothest path through the candidates, so the pitch does not jump an octave */
 let cost=null;const back=[];for(const list of cand){const nx=[],b=[];for(const[h,k]of list){let m=1e9,w=0;if(cost)for(let j=0;j<cost.length;j++){const p=back.at(-1).h[j],t=cost[j]+(p&&h?2.2*Math.abs(Math.log2(h/p)):p||h?.12:0);if(t<m){m=t;w=j}}else m=0;nx.push(m+k);b.push(w)}back.push({h:list.map(q=>q[0]),b});cost=nx}
 const hz=new Float32Array(n);if(n){let j=cost.indexOf(Math.min(...cost));for(let f=n-1;f>=0;f--){hz[f]=back[f].h[j];j=back[f].b[j]}}return{hz,rms,loud}}
/* cut the spoken part into N syllables, at quiet or voiceless moments and of roughly even length */
function cutSyllables({hz,rms,loud},N){const n=hz.length,on=f=>hz[f]>0,runs=[];let st=-1,gap=0;for(let f=0;f<=n;f++){if(f<n&&on(f)){if(st<0)st=f;gap=0}else if(st>=0&&(++gap>28||f===n)){const e=f-gap+1;let p=0;for(let k=st;k<e;k++)p+=on(k)?rms[k]:0;runs.push([st,e,p]);st=-1;gap=0}}
 if(!runs.length)return null;const[a,b]=runs.reduce((m,r)=>r[2]>m[2]?r:m);if(b-a<7*N)return null;if(N===1)return[[a,b]];
 const len=(b-a)/N,want=(i,j)=>1.6*Math.log((j-i)/len)**2,edge=f=>on(f)?1.1*Math.min(1,rms[f]/(loud||1)):0;let best=new Map([[a,[0,[a]]]]);
 for(let k=1;k<=N;k++){const nx=new Map();for(let f=k===N?b:a+6*k;f<=(k===N?b:b-6*(N-k));f++){let m=null;for(const[p,[c,w]]of best){if(f-p<6)continue;const v=c+want(p,f)+(k===N?0:edge(f));if(!m||v<m[0])m=[v,[...w,f]]}if(m)nx.set(f,m)}best=nx}
 const w=best.get(b)?.[1];return w&&w.slice(1).map((e,i)=>[w[i],e])}
/* shapes in semitones over eight points; "3" has its full dip and the low fall it takes before another syllable */
const SHAPES={1:[[0,0,0,0,0,0,0,0]],2:[[-1.6,-2,-1.8,-1.1,0,1.3,2.5,3.2]],3:[[0,-1.6,-2.8,-3.4,-3.2,-2,-.2,1.6],[1.6,.9,.2,-.4,-.9,-1.2,-1.3,-1.4]],4:[[2.8,3,2.4,1.2,-.5,-2.5,-4.3,-5.6]]},LEVEL={1:2.2,2:-.3,3:-3,4:1.2};
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function toneMiss(y,tone,level,many){const m=avg(y);let best=9;for(const s of SHAPES[tone]){const q=avg(s);for(let k=tone==='1'||tone===1?1:.6;k<=(tone===1?1:1.9);k*=1.12){const r=Math.sqrt(avg(y.map((v,i)=>(v-m-k*(s[i]-q))**2)))+.35*Math.abs(Math.log2(k));best=Math.min(best,r)}}return best+(many?.16*Math.abs(level-LEVEL[tone]):0)}
/* want: the tone each syllable should have, 5 for a light one that is not judged */
function judgeTones(x,want){const p=pitchTrack(x),cut=cutSyllables(p,want.length);if(!cut)return null;const all=[];for(let f=cut[0][0];f<cut.at(-1)[1];f++)if(p.hz[f])all.push(p.hz[f]);if(all.length<8)return null;const mid=all.sort((a,b)=>a-b)[all.length>>1];
 return cut.map(([a,b],i)=>{let v=[];for(let f=a;f<b;f++)if(p.hz[f])v.push(12*Math.log2(p.hz[f]/mid));if(v.length<6)return{tone:null,ok:null,line:[]};const c=Math.floor(v.length*.08),z=Math.ceil(v.length*.96);v=v.slice(c,z);const y=Array.from({length:8},(_,k)=>{const o=k*(v.length-1)/7,r=v.slice(Math.max(0,Math.round(o)-1),Math.round(o)+2).sort((a,b)=>a-b);return r[r.length>>1]});
  if(want[i]===5)return{tone:5,ok:null,line:y};const miss=[1,2,3,4].map(t=>toneMiss(y,t,avg(y),want.length>1)),top=Math.min(...miss);return{tone:miss.indexOf(top)+1,ok:miss[want[i]-1]<=top+.35,near:miss[want[i]-1]<=top+1,line:y}})}
/* tones as they are really said: 3+3 becomes 2+3, and 不 and 一 change before other tones */
function spokenTones(chars,tones){const t=[...tones];for(let i=0;i<t.length-1;i++){if(chars[i]==='不'&&tones[i+1]===4)t[i]=2;if(chars[i]==='一'&&tones[i]===1&&chars.length>1)t[i]=tones[i+1]===4?2:[1,2,3].includes(tones[i+1])?4:1}for(let i=t.length-2;i>=0;i--)if(tones[i]===3&&tones[i+1]===3)t[i]=2;return t}
if(typeof module!=='undefined')module.exports={pitchTrack,cutSyllables,judgeTones,spokenTones};
