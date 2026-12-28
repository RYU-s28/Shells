'use strict';
/* Songs everyone can see. Normally only song details are shared: title, artist, cover, YouTube video, a
   sorted word list and line timing. Audio and lyrics are shared only by own.js, for a person's own recordings. */
const SHARED_URL=window.SHELLS_SHARED_URL||'';
let shared=[],sharedState='',poolBadge=()=>'';
const AUDIO_ID=/^[\w-]{20,80}$/,num=v=>Number.isFinite(v)?v:null;
const COVER_MAX=16000,okCover=c=>typeof c==='string'&&c.length<=COVER_MAX&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(c)?c:'';
/* a small copy of the cover, light enough for one cell of the Sheet */
async function smallCover(s){if(!/^data:image\//.test(s.cover||''))return'';try{const img=new Image();img.src=s.cover;await img.decode();const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,200,200);x.drawImage(img,0,0,200,200);
 for(const q of[.8,.6,.4,.2]){const u=okCover(c.toDataURL('image/jpeg',q));if(u)return u}}catch{}return''}
/* never replaces a cover the person has, or one they removed */
const useSharedCover=(s,x)=>{if(x.cover&&!s.cover&&s.autoCover==null)s.cover=x.cover};
const offsets=c=>Array.isArray(c)&&c.length&&c.length<=120&&c.every((x,i)=>Number.isFinite(x)&&x>=(i?c[i-1]:0)&&x<120)?c:null;
const tidyLyrics=l=>(Array.isArray(l)?l:[]).slice(0,300).filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&r[0].trim()).map(r=>[r[0].slice(0,120),String(r[1]||'').slice(0,240),num(r[2]),num(r[3]),offsets(r[4])]);
const tidy=l=>(Array.isArray(l)?l:[]).filter(x=>x&&typeof x.title==='string'&&(/^[\w-]{11}$/.test(x.video)||AUDIO_ID.test(x.audio))).map(x=>({id:clean(x.id),title:x.title.slice(0,80),artist:String(x.artist||'').slice(0,80),link:/^[\w-]{11}$/.test(x.video)?'https://youtu.be/'+x.video:'',audio:AUDIO_ID.test(x.audio)?x.audio:'',lyrics:tidyLyrics(x.lyrics),cover:okCover(x.cover),
 words:(x.words||[]).filter(w=>typeof w==='string'&&/^[\u3400-\u9fff]{1,6}$/.test(w)),times:(x.times||[]).filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(p=>[p[0],p[1],...(offsets(p[2])?[p[2]]:[])])}));
try{shared=tidy(JSON.parse(ls('shells-shared')||'[]').map(x=>({...x,video:ytOf(x.link)})))}catch{}
async function loadShared(){if(!SHARED_URL)return;try{const j=await(await fetch(SHARED_URL)).json();if(!j.ok)throw 0;shared=tidy(j.songs);sharedState='';ls('shells-shared',JSON.stringify(shared.map(({cover,...x})=>x)))}catch{sharedState=shared.length?'':'The Tide Pool did not load. Check your connection.'}
 if(R.v==='music'&&calm())render(true)}
sharedBox=q=>{if(!SHARED_URL)return'';const hit=shared.filter(s=>!q||(s.title+t2s(s.title)+s.artist).toLowerCase().includes(q));
 return`<section class="pool"><div class="poolHead"><span>${SHELL}</span><div><h2>Tide Pool</h2><small>Songs washed in by everyone</small></div>${poolBadge()}</div>${hit.length?`<div class="poolGrid">${hit.map(s=>`<button data-a="openShared" data-id="${s.id}">${cover(s)}<b>${esc(show(s.title))}</b><small>${esc(s.artist||'Unknown artist')}</small></button>`).join('')}</div>`:`<p>${esc(sharedState||(q?'No Tide Pool song matches.':'It’s empty for now. Add the first song.'))}</p>`}</section>`};
canShare=s=>!!SHARED_URL&&!!ytOf(s.link)&&!shared.some(x=>ytOf(x.link)===ytOf(s.link));
const sentNote=()=>'Sent. It joins the Tide Pool once it’s approved.';
sendShared=async s=>{const timed=s.lines.length&&s.lines.every(l=>l.t!=null);
 const body={title:s.title,artist:s.artist||'',video:ytOf(s.link),cover:await smallCover(s),words:songWords(s).sort(),times:timed&&!s.audio?s.lines.map((l,i)=>[l.t,+endOf(s,i).toFixed(2),...(l.c?[l.c]:[])]):[],web:''};
 try{const j=await(await fetch(SHARED_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})).json();
  if(j.ok)loadShared();toast(j.ok?sentNote(j):{exists:'That video was already added.',full:'No more songs can be shared right now. Try again tomorrow.'}[j.error]||'The song could not be sent. Try again.');return j.ok}catch{toast('The song could not be sent. Check your connection.');return false}};
act.openShared=d=>{const x=shared.find(s=>s.id===d.id);if(!x)return;if(x.audio)return openOwn(x);let s=S.songs.find(o=>ytOf(o.link)===ytOf(x.link));if(!s){s={id:uid(),title:x.title,artist:x.artist,link:x.link,lines:[]};S.songs.push(s)}s.shared=x.id;useSharedCover(s,x);if(x.words.length)s.words=x.words;if(x.times.length)s.times=x.times;save();go('karaoke',{id:s.id})};
act.share=d=>{const s=song(d.id);openSheet(`<h2>Add ${esc(show(s.title))} to the Tide Pool?</h2><p>People will see its title, artist, cover, YouTube video, word list and line timing. Your lyrics and audio are not sent. It shows once it’s approved.</p><div class="grid"><button data-a="close">Cancel</button><button class="primary" data-a="shareNow" data-id="${s.id}">Send</button></div>`)};
act.shareNow=async(d,b)=>{b.disabled=true;b.textContent='Sending…';await sendShared(song(d.id));close()};
addEventListener('DOMContentLoaded',loadShared);
