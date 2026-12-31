/* Uses CHECKED from timing.js: line and character times for the Home recordings, measured by listening to those
   exact files. They replace times made for another copy of the song. Lines someone tapped by hand are kept. */
const lineHash=z=>{let h=7;for(const c of plainKey(z)||String(z).toLowerCase().replace(/[^a-z0-9]/g,''))h=(h*33+c.codePointAt(0))>>>0;return h.toString(36)};
function useChecked(s){const x=typeof CHECKED==='object'&&CHECKED.songs[s.remote];if(!x||s.shared||!s.lines.length||s.checked===CHECKED.v)return false;
 const keys=s.lines.map(l=>lineHash(l.zh)),pair=[];if(keys.length===x.length&&keys.every((k,i)=>k===x[i][0]))x.forEach((_,i)=>pair.push(i));
 else{let p=0;for(const k of keys){const i=x.findIndex((r,q)=>q>=p&&r[0]===k);pair.push(i);if(i>=0)p=i+1}if(pair.filter(i=>i>=0).length<keys.length*.6)return false}
 /* LRCLIB can time every line to the character; only some lines like that means a person tapped them */
 const exact=s.lines.filter(l=>l.c&&!l.cc).length,byHand=l=>l.own||l.c&&!l.cc&&exact<s.lines.length*.9;
 /* a nudge made in Options stays when only this list is newer */
 const sh=s.checked&&s.shift||0;s.lines.forEach((l,i)=>{const r=x[pair[i]];if(!r||byHand(l))return;const[,t,e,c,u]=r;l.t=sh?Math.max(0,+(t+sh).toFixed(2)):t;l.e=sh?+(e+sh).toFixed(2):e;delete l.a;delete l.h;if(u)l.u=u.map(v=>v/100);else delete l.u;if(c&&c.length===[...l.zh].filter(z=>HAN.test(z)).length){l.c=c.map(v=>v/100);l.cc=1;l.h=1}else{delete l.c;delete l.cc}});
 /* a line this list doesn't know goes just before the next one it does */
 for(let i=s.lines.length-1;i>=0;i--)if(pair[i]<0&&!byHand(s.lines[i])){const l=s.lines[i],a=s.lines[i-1],b=s.lines[i+1],lo=pair[i-1]>=0?a.t:0,hi=b?.t??lo+4;if(l.t==null||l.t<=lo||l.t>=hi){l.t=+(lo+(hi-lo)*.6).toFixed(2);l.e=null;delete l.c;delete l.cc;delete l.a}}
 s.est=false;if(!sh)delete s.shift;delete s.lrc;s.phrased=true;s.checked=CHECKED.v;s.matched=matchKey(s);return true}
/* songs saved before this list existed are corrected when Shells opens, new ones as soon as their lyrics arrive */
{const find=findAudio;findAudio=async()=>{await find();try{let n=0;for(const s of S.songs)if(useChecked(s))n++;if(n)save();getDict().then(()=>{if(fixStray()){save();if(R.v==='karaoke'||R.v==='music')render(true)}}).catch(()=>{})}catch{}}}
{const apply=applyHit;applyHit=async(s,x)=>{delete s.checked;const ok=await apply(s,x);if(useChecked(s)){await save();return true}return ok}}
{const merge=mergeTimes;mergeTimes=(s,x,replace)=>{const how=merge(s,x,replace);if(how)delete s.checked;return useChecked(s)?'timed':how}}

/* Some MP3 files claim a longer length than they hold. Players then show the wrong length, and some use it to skip to
   the wrong place. This writes the true length and a true skip table into the file's own header; the sound is untouched. */
const MP3K=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],MP3K2=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],MP3HZ={3:[44100,48000,32000],2:[22050,24000,16000],0:[11025,12000,8000]};
function mp3Frame(v,i){if(v[i]!==255||(v[i+1]&0xe0)!==0xe0)return 0;const ver=v[i+1]>>3&3,b=v[i+2]>>4,s=v[i+2]>>2&3;if(ver===1||(v[i+1]>>1&3)!==1||!b||b===15||s===3)return 0;return Math.floor((ver===3?144:72)*(ver===3?MP3K:MP3K2)[b]*1000/MP3HZ[ver][s])+(v[i+2]>>1&1)}
async function mendLength(blob){try{if(blob.size>6e7)return blob;const v=new Uint8Array(await blob.arrayBuffer());let i=v[0]===73&&v[1]===68&&v[2]===51?10+(v[6]<<21|v[7]<<14|v[8]<<7|v[9]):0;const start=i;if(!mp3Frame(v,i))return blob;
  const first=i+mp3Frame(v,i);let tag=-1;for(let k=i+4;k<i+48;k++){const w=String.fromCharCode(...v.subarray(k,k+4));if(w==='Xing'||w==='Info')tag=k}if(tag<0)return blob;const d=new DataView(v.buffer),flags=d.getUint32(tag+4);if(!(flags&1))return blob;
  const at=[];for(i=first;i<v.length-4;){const n=mp3Frame(v,i);if(!n)break;at.push(i);i+=n}/* stop if the walk ended early: this isn't a plain file */
  if(v.length-i>5000||at.length<50||Math.abs(d.getUint32(tag+8)-at.length)<at.length*.01)return blob;
  d.setUint32(tag+8,at.length);let o=tag+12;if(flags&2){d.setUint32(o,i-start);o+=4}if(flags&4)for(let k=0;k<100;k++)v[o+k]=Math.min(255,Math.floor(256*(at[Math.floor(k*at.length/100)]-start)/(i-start)));return new Blob([v],{type:blob.type||'audio/mpeg'})}catch{return blob}}
