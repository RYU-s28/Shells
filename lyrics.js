'use strict';
/* Lyric lookup through LRCLIB (https://lrclib.net). Results go straight to this device; the shared song
   list never includes them. */
let hits=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function lrclib(params){const r=await fetch('https://lrclib.net/api/search?'+new URLSearchParams(params));if(r.status===429)throw Error('LRCLIB is busy. Wait a minute and try again.');if(!r.ok)throw Error('LRCLIB did not answer. Try again later.');return r.json()}
/* "陶喆 David Tao" is listed as 陶喆 */
const hanName=a=>{const h=(a.match(/[\u3400-\u9fff]+/g)||[]).join('');return h.length>1?h:a};
const lengthOf=s=>(loaded===s.id&&A.duration)||s.dur||0;
/* credits such as 作詞 / 編曲 and a "title - artist" line often come before the first sung line */
function trimCredits(lines,title){let n=0;while(n<lines.length-1&&n<25&&(/^[^:：]{1,24}\s*[:：]\s*\S/.test(lines[n].zh)||/ - /.test(lines[n].zh)&&lines[n].zh.includes(title.slice(0,2))))n++;return n<lines.length-1?lines.slice(n):lines}
/* the Home recordings know their exact LRCLIB entry, so they need no search */
const pinnedLyrics=s=>homeRecordings.find(r=>r.lrc&&r.id===s.remote)?.lrc;
async function pinnedHit(s){const id=pinnedLyrics(s);if(!id)return null;
 /* a busy or unreachable LRCLIB is tried again; only an entry that is really gone falls back to a search, which could pick a cut-off copy */
 for(let k=0;;k++){let r=null;try{r=await fetch('https://lrclib.net/api/get/'+id)}catch{}
  if(r?.ok){const x=await r.json(),len=lengthOf(s);return x.syncedLyrics?{...x,gap:len?Math.abs(x.duration-len):0}:null}
  if(r?.status===404)return null;if(k>2){tried.delete(s.id);throw Error('LRCLIB is busy. Try again in a moment.')}await pause(1500*(k+1))}}
async function searchLyrics(s){const title=s.title.replace(/[(（\[].*$/,'').trim()||s.title,artist=hanName((s.artist||'').split(/[·|/,&]/)[0].trim()),found=new Map(),tries=[];
 for(const f of[x=>x,t2s])tries.push({track_name:f(title),...(artist?{artist_name:f(artist)}:{})});tries.push({q:(t2s(title)+' '+t2s(artist)).trim()});
 const seen=new Set();for(const[i,q]of tries.entries()){const k=JSON.stringify(q);if(seen.has(k)||i===2&&found.size)continue;if(seen.size)await pause(300);seen.add(k);
  for(const x of await lrclib(q))if(Number.isFinite(x.id)&&!x.instrumental&&(x.syncedLyrics||x.plainLyrics)&&HAN.test(x.syncedLyrics||x.plainLyrics))found.set(x.id,x)}
 const len=lengthOf(s);return[...found.values()].map(x=>({...x,gap:len?Math.abs(x.duration-len):0})).sort((a,b)=>!!b.syncedLyrics-!!a.syncedLyrics||(a.gap>2?a.gap:0)-(b.gap>2?b.gap:0)||!!b.hasWordSync-!!a.hasWordSync||a.gap-b.gap).slice(0,12)}
const about=(x,len)=>[x.artistName,x.albumName].filter(Boolean).map(esc).join(' · ')+`<br>${clock(x.duration)}${x.syncedLyrics?x.hasWordSync?' · timed by phrase':' · timed':' · no timing'}${len?x.gap<=2?' · same length as yours':` · ${Math.round(x.gap)}s different`:''}`;
function showHits(s){const len=lengthOf(s);openSheet(`<h2>Lyrics for ${esc(show(s.title))}</h2>${hits.map((x,i)=>`<div class="entry"><button class="words" data-a="seeLyrics" data-id="${s.id}" data-i="${i}"><b>${esc(show(toTrad(x.trackName||'')))}</b><small>${about(x,len)}</small></button>${ic('right',19)}</div>`).join('')||'<p>No match found. Check the title and artist, or paste the lyrics yourself.</p>'}<p><small>From LRCLIB, a free lyrics database.</small></p>`)}
act.findLyrics=async d=>{const s=song(d.id);openSheet(`<h2>Lyrics for ${esc(show(s.title))}</h2><p role="status">Looking for a match…</p>`);try{hits=await searchLyrics(s)}catch(e){hits=[];return openSheet(`<h2>Lyrics for ${esc(show(s.title))}</h2><p role="alert">${esc(e instanceof TypeError?'Could not reach LRCLIB. Check your connection.':e.message)}</p><button class="primary wide" data-a="findLyrics" data-id="${s.id}">Try again</button>`)}if($('#dlg').open)showHits(s)};
act.backToHits=d=>showHits(song(d.id));
/* LRCLIB's newer format (github.com/tranxuanthang/lyricsfile) also has line ends and timed words. In Chinese songs
   a "word" there is usually a whole phrase, kept as l.a; only one-character words are exact enough for l.c.
   This reads just the YAML shapes LRCLIB writes and gives null for anything else. */
function readFile(text){const val=v=>{v=v.trim();if(/^'.*'$/s.test(v)&&v.length>1)return v.slice(1,-1).replace(/''/g,"'");if(v[0]==='"')return JSON.parse(v);if(/^['|>&*!{[]/.test(v))throw 0;return v},out=[];let on=false,base=0,line=null,o=null;
 try{for(const raw of text.split(/\r?\n/)){if(!raw.trim())continue;if(/^\w+:/.test(raw)){on=/^lines:\s*$/.test(raw);continue}if(!on)continue;const m=raw.match(/^(\s*)(- )?(\w+):(?: (.*))?$/);if(!m)return null;const[,sp,dash,k,v='']=m;
  if(dash){if(!line||sp.length<=base){base=sp.length;o=line={words:[]};out.push(line)}else{o={};line.words.push(o)}}
  if(k==='words')continue;if(!o)return null;o[k]=/_ms$/.test(k)?+v:val(v)}}catch{return null}
 if(!out.length||out.some(l=>typeof l.text!=='string'||!Number.isFinite(l.start_ms)))return null;
 const zh=tradLyrics(out.map(l=>l.text.trim()).join('\n')).split('\n'),lines=out.map((l,i)=>{const t=l.start_ms/1000,at=new Map();let n=0;for(const w of l.words){const h=[...String(w.text??'')].filter(c=>HAN.test(c)).length;if(h&&w.start_ms>=l.start_ms)at.set(n,+(w.start_ms/1000-t).toFixed(2));n+=h}
  const r={zh:zh[i],en:'',t,e:l.end_ms>l.start_ms?l.end_ms/1000:null},a=[...at].sort((p,q)=>p[0]-q[0]);if(a.length&&n===[...zh[i]].filter(c=>HAN.test(c)).length&&a.every((p,k)=>!k||p[1]>=a[k-1][1])){if(a.length===n&&n>1)r.c=a.map(p=>p[1]);else if(a.length>1||a[0][1]>0)r.a=a}return r}).filter(l=>l.zh);
 lines.forEach((l,i)=>{const p=lines[i-1];if(p&&l.t===p.t&&!HAN.test(l.zh)&&HAN.test(p.zh)){p.en=l.zh;l.zh=''}});return lines.filter(l=>l.zh)}
const readHit=(x,s)=>trimCredits(x.syncedLyrics&&x.lyricsfile&&readFile(x.lyricsfile)||parseLyrics(x.syncedLyrics||x.plainLyrics).lines,s.title);
act.seeLyrics=d=>{const s=song(d.id),x=hits[+d.i],l=readHit(x,s);openSheet(`<h2>Is this the song?</h2><p>${about(x,lengthOf(s))}</p><div class="box">${l.slice(0,3).map(v=>`<p style="color:var(--fg)">${esc(show(v.zh))}</p>`).join('')}<small>${l.length} lines</small></div>${s.lines.length?'<p>This replaces the lyrics you have now. English for matching lines is kept.</p>':''}<div class="grid"><button data-a="backToHits" data-id="${s.id}">Back</button><button class="primary" data-a="useLyrics" data-id="${s.id}" data-i="${d.i}">Use these lyrics</button></div>`)};
async function applyHit(s,x){const old=s.lines,ready=s.times;delete s.mtTried;delete s.shift;s.lines=readHit(x,s).map(l=>{const o=old.find(k=>k.zh===l.zh);return{...l,en:l.en||o?.en||'',mt:l.en?undefined:o?.mt,py:o?.py,c:l.c||o?.c}});s.est=false;
 const exact=!s.audio&&ready?.length===s.lines.length;if(exact)s.lines.forEach((l,i)=>{[l.t,l.e]=ready[i];if(ready[i][2])l.c=ready[i][2]});s.lrc=!exact&&!!x.syncedLyrics;delete s.matched;await save();return exact||!!x.syncedLyrics&&(x.gap<=2)}
act.useLyrics=async d=>{const s=song(d.id),x=hits[+d.i];tried.add(s.id);const ok=await applyHit(s,x);close();loop=false;looped=null;go('karaoke',{id:s.id,fix:!ok&&!!x.syncedLyrics});
 toast(ok?'Lyrics added':!x.syncedLyrics?'Lyrics added. Use Tap along to time them.':'Lyrics added. If they are early or late, use First line starts now.')};
/* ---------- automatic lookup ---------- */
/* Every playable song without line times is looked up once per visit. Songs that already have line times only
   gain phrase starts; their lines never move by themselves. */
const plainKey=z=>[...t2s(z)].filter(c=>HAN.test(c)).join(''),names=a=>t2s(a||'').toLowerCase().replace(/([\u3400-\u9fff])\s*(?=[a-z])|([a-z])\s*(?=[\u3400-\u9fff])/g,'$1$2|').split(/[·|/,&、-]|\bfeat\.?/).map(x=>x.replace(/\s+/g,'')).filter(x=>x.length>1);
const sameArtist=(s,x)=>{const a=names(s.artist),b=t2s(x.artistName||'').toLowerCase().replace(/\s+/g,'');return!a.length||a.some(n=>b.includes(n))};
/* copy times onto lines the person already has. Returns 'kept' (only phrases added), 'timed', or null */
function mergeTimes(s,x,replace){const L=readHit(x,s),keys=L.map(l=>plainKey(l.zh)),pair=[];let p=0;for(const l of s.lines){const k=plainKey(l.zh),i=k?keys.indexOf(k,p):-1;pair.push(i<0?null:L[i]);if(i>=0)p=i+1}
 const got=s.lines.map((l,i)=>[l,pair[i]]).filter(q=>q[1]?.t!=null),need=s.lines.filter(l=>plainKey(l.zh)).length;if(got.length<Math.max(1,need*.6))return null;
 const gaps=got.filter(([l])=>l.t!=null).map(([l,h])=>l.t-h.t).sort((a,b)=>a-b),mid=gaps[gaps.length>>1];
 if(!s.est&&gaps.length>=need*.6&&gaps.filter(g=>Math.abs(g-mid)<.4).length>=gaps.length*.8){let n=0;for(const[l,h]of got)if(l.t!=null&&Math.abs(l.t-h.t-mid)<.4&&h.a&&(!l.c||l.cc)){l.a=h.a;n++}if(n)delete s.matched;return n||replace?'kept':null}
 if(!replace&&s.lines.some(l=>l.t!=null))return null;
 for(const[l,h]of got){if(l.c&&!l.cc)continue;l.t=h.t;l.e=h.e;delete l.c;delete l.cc;delete l.u;if(h.c)l.c=h.c;h.a?l.a=h.a:delete l.a}
 /* lines LRCLIB does not have are spread between their neighbours */
 s.lines.forEach((l,i)=>{if(pair[i]||l.c&&!l.cc)return;const b=s.lines[i-1],k=s.lines.findIndex((o,q)=>q>i&&pair[q]),t0=b?b.e??b.t+2:0,t1=k<0?t0+3*(s.lines.length-i):s.lines[k].t,n=(k<0?s.lines.length:k)-i;l.t=+t0.toFixed(2);l.e=+Math.max(t0+.3,t0+(t1-t0)/n).toFixed(2);delete l.c;delete l.cc;delete l.a});
 s.est=false;s.lrc=true;delete s.matched;return'timed'}
const tried=new Set(),anyTime=s=>s.lines.some(l=>l.t!=null);
const wants=s=>!s.shared&&!s.own&&(!anyTime(s)||!s.phrased&&!s.lines.some(l=>l.c||l.a));
autoLyrics=s=>{if(lyricsFor===s.id)return true;if(tried.has(s.id)||!wants(s))return false;tried.add(s.id);lookUp(s,false);return true};
async function lookUp(s,asked){const here=()=>R.v==='karaoke'&&R.id===s.id&&!$('#dlg').open,had=anyTime(s),quiet=had&&!asked;lyricsFor=s.id;if(!s.lines.length&&here())render(true);else if(!quiet&&here())toast('Looking for synced lyrics…');let how=null,failed=null;
 try{for(let i=0;i<32&&s.audio&&!lengthOf(s);i++)await pause(250);const name=t2s(s.title.replace(/[(（\[].*$/,'').trim()),n=s.times?.length,known=lengthOf(s)>0,
   pin=await pinnedHit(s),found=pin?[pin]:(await searchLyrics(s)).filter(x=>x.syncedLyrics&&t2s(x.trackName||'').includes(name)&&sameArtist(s,x)),x=pin||n&&found.find(x=>x.gap<=20&&readHit(x,s).length===n)||found.find(x=>known&&x.gap<=15);
  if(x&&S.songs.includes(s)){const few=!anyTime(s)&&s.lines.length<3&&readHit(x,s).length>s.lines.length;
   if(!s.lines.length||few)how=await applyHit(s,x)?'exact':'near';else{how=mergeTimes(s,x,asked);if(how==='timed'&&x.gap>2)how='near'}}
  if(had)s.phrased=true}catch(e){failed=e}
 if(!how&&s.audio&&s.lines.length&&!anyTime(s)){if(here())toast('Not on LRCLIB. Listening to your song…');try{await autoTime(s.id);how='guess'}catch{}}
 await save();if(lyricsFor===s.id)lyricsFor=null;if(!here())return how;R.fix=how==='near'||R.fix;render(true);
 if(!quiet)toast({exact:'Synced lyrics added',timed:'Line times added from LRCLIB',kept:'Your line times already match LRCLIB',near:s.audio?'Lyrics added':'Lyrics added. If they are early or late, use First line starts now.',guess:'Timing estimated from your file'}[how]||(failed?'Could not reach LRCLIB. Try again in a moment.':'No sure match on LRCLIB. Tap Find lyrics to choose.'));return how}
act.autoAll=async(d,b)=>{const s=song(R.id);if(lyricsFor)return;b.disabled=true;await lookUp(s,true);if(R.v==='karaoke'&&R.id===s.id&&s.audio&&!R.gone&&s.lines.length)await autoMatch(s,true)};
timeNote=s=>{const own=s.lines.filter(l=>l.c&&!l.cc).length,heard=s.lines.filter(l=>l.cc&&l.h).length,near=s.lines.filter(l=>l.cc&&!l.h).length,ph=s.lines.filter(l=>l.a&&!l.c).length;
 return[own?`${own} ${own===1?'line':'lines'} with exact word times`:'',heard?`${heard} timed by listening`:'',near?`${near} matched by rhythm`:'',ph?`${ph} using LRCLIB phrase times`:''].filter(Boolean).join(' · ')+(!heard&&!own?`${heard||own||near||ph?'<br>':''}Shells can listen for each word. The first time downloads 36 MB.`:'')};
act.firstNow=()=>{const s=song(R.id),f=s.lines.find(l=>l.t!=null);if(!f)return;const n=M.t-f.t;for(const l of s.lines){if(l.t!=null)l.t=Math.max(0,+(l.t+n).toFixed(2));if(l.e!=null)l.e=+(l.e+n).toFixed(2)}save();cur=-1;s.lines.forEach((_,i)=>label(s,i));toast('All lines moved to match')};
