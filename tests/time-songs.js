/* How the numbers in timing.js were made. For a browser console on the local app, after listening to a song:
   r = {lines, chars, keys, passes, free, dur} and its file b. Returns [line, start, end, character starts, heard]. */
export async function solve(r,b){const L=r.lines.map(l=>({...l,c:undefined,cc:undefined})),N=L.map((_,li)=>r.chars.filter(c=>c.line===li).length),first=new Map();r.chars.forEach((c,i)=>{if(!first.has(c.line))first.set(c.line,i)});
 const by=L.map(()=>[]);for(const[i,t]of r.free.hits)by[r.chars[i].line].push([i-first.get(r.chars[i].line),t]);const med=a=>[...a].sort((p,q)=>p-q)[a.length>>1];
 const off=L.map((l,i)=>by[i][0]?.[0]===0?by[i][0][1]-l.t:null),near=i=>{const a=off.map((v,k)=>[Math.abs(k-i),v]).filter(q=>q[1]!=null).sort((p,q)=>p[0]-q[0]).slice(0,5).map(q=>q[1]);return a.length?med(a):0};
 const outlier=i=>off[i]!=null&&Math.abs(off[i]-near(i))>1.2&&by[i].length<Math.max(2,N[i]*.5);
 L.forEach((l,i)=>{let t=off[i]!=null&&!outlier(i)?by[i][0][1]:l.t+near(i);const h=by[i][0];if(h?.[0]>0&&N[i]&&!outlier(i))t=Math.min(t,h[1]-.13*h[0]);l.old=l.t;l.t=+Math.max(0,t).toFixed(2);l.e=null;delete l.a});for(let i=1;i<L.length;i++)if(L[i].t<=L[i-1].t)L[i].t=+(L[i-1].t+.2).toFixed(2);
 const found=await askWorker(0,{job:'find',passes:r.passes,chars:r.chars,starts:{t:L.map(l=>l.t),move:false},count:r.keys.length}),v=r.v??=await voiceChanges(b),s={lines:L,est:false};found.shift=0;placeWords(s,r.chars,found,v,r.dur,false);
 const heard=L.map(()=>0),sure=L.map(()=>new Map());for(const[i,,g]of found.hits){const li=r.chars[i].line;heard[li]++;sure[li].set(i-first.get(li),g)}
 /* the same line sung again has nearly the same rhythm, so repeats settle weak spots and fill in unheard characters */
 const same=new Map();L.forEach((l,i)=>{const k=plainKey(l.zh);if(k&&l.c)same.set(k,[...(same.get(k)||[]),i])});
 const guess=(i,k,sib)=>{const out=[];for(const j of sib){if(j===i||!sure[j].has(k))continue;let a=null;for(const q of sure[i].keys())if(q!==k&&sure[j].has(q)&&(a==null||Math.abs(q-k)<Math.abs(a-k)))a=q;if(a!=null&&Math.abs(a-k)<=4)out.push(L[i].c[a]+L[j].c[k]-L[j].c[a])}return out.length?med(out):null};
 for(const sib of same.values())if(sib.length>1){for(const i of sib)for(const[k,g]of[...sure[i]]){const q=guess(i,k,sib);if(q!=null&&(g<3.2&&Math.abs(q-L[i].c[k])>.4||sib.length>2&&Math.abs(q-L[i].c[k])>.6))sure[i].delete(k)}
  for(const i of sib){const c=[...L[i].c];c.forEach((_,k)=>{if(sure[i].has(k))return;const q=guess(i,k,sib);if(q!=null){c[k]=q;sure[i].set(k,-1)}});L[i].c=c}}
 /* after a pause, unheard characters lead into the next heard one; before it, they follow the last heard one */
 L.forEach((l,i)=>{if(!l.c)return;const c=l.c;let n=0;const cuts=l.zh.trim().split(/\s+/).map(p=>{const a=n;n+=[...p].filter(z=>HAN.test(z)).length;return a}).filter(k=>k>0&&k<c.length);
  for(const k of cuts){let b=k,a=k-1;while(b<c.length&&!sure[i].has(b))b++;while(a>=0&&!sure[i].has(a))a--;if(b<c.length&&b>k&&b-k<4)for(let j=k;j<b;j++)c[j]=Math.max(c[j],c[b]-Math.min(.34,(c[b]-(a>=0?c[a]:0))/(b-a))*(b-j));
   if(a>=0&&a<k-1)for(let j=a+1;j<k;j++)c[j]=Math.min(c[j],c[a]+.45*(j-a))}
  for(let k=1;k<c.length;k++)if(sure[i].has(k))for(let j=k-1;j>=0&&c[j]>c[j+1]-.08;j--)if(!sure[i].has(j)||sure[i].get(j)<0)c[j]=c[j+1]-.08;
  for(let k=1;k<c.length;k++)c[k]=Math.max(c[k],c[k-1]+.05);const z=c[0];l.t=+(l.t+z).toFixed(2);l.c=c.map(v=>+(v-z).toFixed(2))});
 for(let i=0;i<L.length-1;i++){const l=L[i],lim=L[i+1].t-l.t-.08;if(l.c?.at(-1)>lim)for(let k=l.c.length-1,q=lim;k>0&&l.c[k]>q;k--,q-=.08)l.c[k]=+Math.max(.02*k,q).toFixed(2)}
 /* a line ends where the voice drops after its last character */
 L.forEach((l,i)=>{const z=l.t+(l.c?.at(-1)||0),step=l.c?.length>1?l.c.at(-1)/(l.c.length-1):.5,nx=L[i+1]?.t??r.dur,cap=Math.min(nx,z+Math.max(1.2,step*3+.6)),lv=med([...v.loud.slice(Math.max(0,v.at(l.t)),v.at(z)+20)])||1;let e=cap;for(let k=v.at(z)+18,q=0;k<v.at(cap);k++){q=v.loud[k]<lv*.35?q+1:0;if(q>=15){e=z+(k-15-v.at(z))*HOP;break}}l.e=+Math.min(Math.max(z+.2,e),nx).toFixed(2)});
 return L.map((l,i)=>[l.zh,l.t,l.e,(l.c||[]).map(x=>Math.round(x*100)),heard[i]+'/'+N[i],l.old])}
