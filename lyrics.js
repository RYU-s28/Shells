'use strict';
/* Lyric lookup through LRCLIB (https://lrclib.net). Results go straight to this device; the shared song
   list never includes them. */
let hits=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function lrclib(params){const r=await fetch('https://lrclib.net/api/search?'+new URLSearchParams(params));if(r.status===429)throw Error('LRCLIB is busy. Wait a minute and try again.');if(!r.ok)throw Error('LRCLIB did not answer. Try again later.');return r.json()}
const lengthOf=s=>(ytOn&&ytSong===s.id&&M.dur)||s.dur||0;
/* credits such as 作詞 / 編曲 and a "title - artist" line often come before the first sung line */
function trimCredits(lines,title){let n=0;while(n<lines.length-1&&n<25&&(/^[^:：]{1,24}\s*[:：]\s*\S/.test(lines[n].zh)||/ - /.test(lines[n].zh)&&lines[n].zh.includes(title.slice(0,2))))n++;return n<lines.length-1?lines.slice(n):lines}
async function searchLyrics(s){const title=s.title.replace(/[(（\[].*$/,'').trim()||s.title,artist=(s.artist||'').split(/[·|/,&]/)[0].trim(),found=new Map(),tries=[];
 for(const f of[x=>x,t2s])tries.push({track_name:f(title),...(artist?{artist_name:f(artist)}:{})});tries.push({q:(t2s(title)+' '+t2s(artist)).trim()});
 const seen=new Set();for(const[i,q]of tries.entries()){const k=JSON.stringify(q);if(seen.has(k)||i===2&&found.size)continue;if(seen.size)await pause(300);seen.add(k);
  for(const x of await lrclib(q))if(Number.isFinite(x.id)&&!x.instrumental&&(x.syncedLyrics||x.plainLyrics)&&HAN.test(x.syncedLyrics||x.plainLyrics))found.set(x.id,x)}
 const len=lengthOf(s);return[...found.values()].map(x=>({...x,gap:len?Math.abs(x.duration-len):0})).sort((a,b)=>!!b.syncedLyrics-!!a.syncedLyrics||a.gap-b.gap).slice(0,12)}
const about=(x,len)=>[x.artistName,x.albumName].filter(Boolean).map(esc).join(' · ')+`<br>${clock(x.duration)}${x.syncedLyrics?' · timed':' · no timing'}${len?x.gap<=2?' · same length as yours':` · ${Math.round(x.gap)}s different`:''}`;
function showHits(s){const len=lengthOf(s);openSheet(`<h2>Lyrics for ${esc(show(s.title))}</h2>${hits.map((x,i)=>`<div class="entry"><button class="words" data-a="seeLyrics" data-id="${s.id}" data-i="${i}"><b>${esc(show(toTrad(x.trackName||'')))}</b><small>${about(x,len)}</small></button>${ic('right',19)}</div>`).join('')||'<p>No match found. Check the title and artist, or paste the lyrics yourself.</p>'}<p><small>From LRCLIB, a free lyrics database.</small></p>`)}
act.findLyrics=async d=>{const s=song(d.id);openSheet(`<h2>Lyrics for ${esc(show(s.title))}</h2><p role="status">Looking for a match…</p>`);try{hits=await searchLyrics(s)}catch(e){hits=[];return openSheet(`<h2>Lyrics for ${esc(show(s.title))}</h2><p role="alert">${esc(e instanceof TypeError?'Could not reach LRCLIB. Check your connection.':e.message)}</p><button class="primary wide" data-a="findLyrics" data-id="${s.id}">Try again</button>`)}if($('#dlg').open)showHits(s)};
act.backToHits=d=>showHits(song(d.id));
const readHit=(x,s)=>trimCredits(parseLyrics(x.syncedLyrics||x.plainLyrics).lines,s.title);
act.seeLyrics=d=>{const s=song(d.id),x=hits[+d.i],l=readHit(x,s);openSheet(`<h2>Is this the song?</h2><p>${about(x,lengthOf(s))}</p><div class="box">${l.slice(0,3).map(v=>`<p style="color:var(--fg)">${esc(show(v.zh))}</p>`).join('')}<small>${l.length} lines</small></div>${s.lines.length?'<p>This replaces the lyrics you have now. English for matching lines is kept.</p>':''}<div class="grid"><button data-a="backToHits" data-id="${s.id}">Back</button><button class="primary" data-a="useLyrics" data-id="${s.id}" data-i="${d.i}">Use these lyrics</button></div>`)};
async function applyHit(s,x){const old=s.lines,ready=s.times;s.lines=readHit(x,s).map(l=>{const o=old.find(k=>k.zh===l.zh);return{...l,en:l.en||o?.en||'',py:o?.py,c:l.c||o?.c}});s.est=false;
 const exact=!s.audio&&ready?.length===s.lines.length;if(exact)s.lines.forEach((l,i)=>{[l.t,l.e]=ready[i];if(ready[i][2])l.c=ready[i][2]});await save();return exact||!!x.syncedLyrics&&(x.gap<=2)}
act.useLyrics=async d=>{const s=song(d.id),x=hits[+d.i],ok=await applyHit(s,x);close();loop=false;looped=null;go('karaoke',{id:s.id,fix:!ok&&!!x.syncedLyrics});
 toast(ok?'Lyrics added':!x.syncedLyrics?'Lyrics added. Use Tap along to time them.':'Lyrics added. If they are early or late, use First line starts now.')};
/* shared songs carry timing but no lyrics, so each device looks the lyrics up for itself */
const tried=new Set();
autoLyrics=async s=>{if(tried.has(s.id))return;tried.add(s.id);const here=()=>R.v==='karaoke'&&R.id===s.id&&!$('#dlg').open;lyricsFor=s.id;if(here())render(true);let ok=null;
 try{for(let i=0;i<32&&!lengthOf(s);i++)await pause(250);const name=t2s(s.title.replace(/[(（\[].*$/,'').trim()),found=(await searchLyrics(s)).filter(x=>x.syncedLyrics&&t2s(x.trackName||'').includes(name)),n=s.times?.length,known=lengthOf(s)>0;
  const x=found.find(x=>n&&x.gap<=20&&readHit(x,s).length===n)||found.find(x=>known&&x.gap<=15);if(x&&!s.lines.length&&S.songs.includes(s))ok=await applyHit(s,x)}catch{}
 if(lyricsFor===s.id)lyricsFor=null;if(!here())return;const f=R.fix;R.fix=ok===false||f;render(true);toast(ok?'Synced lyrics added':ok===false?'Lyrics added. If they are early or late, use First line starts now.':'No sure match for the lyrics. Tap Find lyrics to choose.')};
act.firstNow=()=>{const s=song(R.id),f=s.lines.find(l=>l.t!=null);if(!f)return;const n=M.t-f.t;for(const l of s.lines){if(l.t!=null)l.t=Math.max(0,+(l.t+n).toFixed(2));if(l.e!=null)l.e=+(l.e+n).toFixed(2)}save();cur=-1;s.lines.forEach((_,i)=>label(s,i));toast('All lines moved to match')};
