'use strict';
/* Songs everyone can see. Normally only song details are shared: title, artist, YouTube video, a sorted
   word list and line timing. Audio and lyrics are shared only by own.js, for a person's own recordings. */
const SHARED_URL=window.SHELLS_SHARED_URL||'';
let shared=[],sharedState='';
const AUDIO_ID=/^[\w-]{20,80}$/,num=v=>Number.isFinite(v)?v:null;
const tidyLyrics=l=>(Array.isArray(l)?l:[]).slice(0,300).filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&r[0].trim()).map(r=>[r[0].slice(0,120),String(r[1]||'').slice(0,240),num(r[2]),num(r[3])]);
const tidy=l=>(Array.isArray(l)?l:[]).filter(x=>x&&typeof x.title==='string'&&(/^[\w-]{11}$/.test(x.video)||AUDIO_ID.test(x.audio))).map(x=>({id:clean(x.id),title:x.title.slice(0,80),artist:String(x.artist||'').slice(0,80),link:/^[\w-]{11}$/.test(x.video)?'https://youtu.be/'+x.video:'',audio:AUDIO_ID.test(x.audio)?x.audio:'',lyrics:tidyLyrics(x.lyrics),
 words:(x.words||[]).filter(w=>typeof w==='string'&&/^[\u3400-\u9fff]{1,6}$/.test(w)),times:(x.times||[]).filter(p=>Array.isArray(p)&&p.every(Number.isFinite)).map(p=>[p[0],p[1]])}));
try{shared=tidy(JSON.parse(ls('shells-shared')||'[]').map(x=>({...x,video:ytOf(x.link)})))}catch{}
async function loadShared(){if(!SHARED_URL)return;try{const j=await(await fetch(SHARED_URL)).json();if(!j.ok)throw 0;shared=tidy(j.songs);sharedState='';ls('shells-shared',JSON.stringify(shared))}catch{sharedState=shared.length?'':'The shared songs did not load. Check your connection.'}
 if(R.v==='music'&&calm())render(true)}
sharedBox=q=>{if(!SHARED_URL)return'';const hit=shared.filter(s=>!q||(s.title+t2s(s.title)+s.artist).toLowerCase().includes(q));
 return`<h2>Shared songs</h2>${hit.map(s=>`<div class="savedSong"><button class="songRow" data-a="openShared" data-id="${s.id}">${cover(s)}<span class="songInfo"><b>${esc(show(s.title))}</b><small>${esc(s.artist||'Unknown artist')}</small></span>${ic('right',19)}</button></div>`).join('')||`<p>${esc(sharedState||(q?'No shared song matches.':'No shared songs yet. Suggest the first one.'))}</p>`}`};
canShare=s=>!!SHARED_URL&&!!ytOf(s.link)&&!shared.some(x=>ytOf(x.link)===ytOf(s.link));
sendShared=async s=>{const timed=s.lines.length&&s.lines.every(l=>l.t!=null);
 const body={title:s.title,artist:s.artist||'',video:ytOf(s.link),words:songWords(s).sort(),times:timed&&!s.audio?s.lines.map((l,i)=>[l.t,+endOf(s,i).toFixed(2)]):[],web:''};
 try{const j=await(await fetch(SHARED_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})).json();
  toast(j.ok?'Sent. It appears for everyone once it is approved.':{exists:'That video was already suggested.',full:'Too many songs are waiting right now. Try again tomorrow.'}[j.error]||'The song could not be sent. Try again.');return j.ok}catch{toast('The song could not be sent. Check your connection.');return false}};
act.openShared=d=>{const x=shared.find(s=>s.id===d.id);if(!x)return;if(x.audio)return openOwn(x);let s=S.songs.find(o=>ytOf(o.link)===ytOf(x.link));if(!s){s={id:uid(),title:x.title,artist:x.artist,link:x.link,lines:[]};S.songs.push(s)}s.shared=x.id;if(x.words.length)s.words=x.words;if(x.times.length)s.times=x.times;save();go('karaoke',{id:s.id})};
act.share=d=>{const s=song(d.id);openSheet(`<h2>Suggest ${esc(show(s.title))} for everyone?</h2><p>People will see its title, artist, YouTube video, word list and line timing. Your lyrics and audio are not sent.</p><div class="grid"><button data-a="close">Cancel</button><button class="primary" data-a="shareNow" data-id="${s.id}">Send</button></div>`)};
act.shareNow=async(d,b)=>{b.disabled=true;b.textContent='Sending…';await sendShared(song(d.id));close()};
addEventListener('DOMContentLoaded',loadShared);
