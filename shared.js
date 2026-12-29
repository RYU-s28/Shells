'use strict';
/* The Tide Pool: recordings people made themselves and shared earlier. Shells only plays them now; it no longer
   shows YouTube songs or makes any Drive file public. */
const SHARED_URL=window.SHELLS_SHARED_URL||'';
let shared=[],sharedState='',poolBadge=()=>'';
const AUDIO_ID=/^[\w-]{20,80}$/,num=v=>Number.isFinite(v)?v:null;
const COVER_MAX=16000,okCover=c=>typeof c==='string'&&c.length<=COVER_MAX&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(c)?c:'';
/* never replaces a cover the person has, or one they removed */
const useSharedCover=(s,x)=>{if(x.cover&&!s.cover&&s.autoCover==null)s.cover=x.cover};
const offsets=c=>Array.isArray(c)&&c.length&&c.length<=120&&c.every((x,i)=>Number.isFinite(x)&&x>=(i?c[i-1]:0)&&x<120)?c:null;
const tidyLyrics=l=>(Array.isArray(l)?l:[]).slice(0,300).filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&r[0].trim()).map(r=>[r[0].slice(0,120),String(r[1]||'').slice(0,240),num(r[2]),num(r[3]),offsets(r[4])]);
const tidy=l=>(Array.isArray(l)?l:[]).filter(x=>x&&typeof x.title==='string'&&(/^[\w-]{11}$/.test(x.video)||AUDIO_ID.test(x.audio))).map(x=>({id:clean(x.id),title:x.title.slice(0,80),artist:String(x.artist||'').slice(0,80),link:/^[\w-]{11}$/.test(x.video)?'https://youtu.be/'+x.video:'',audio:AUDIO_ID.test(x.audio)?x.audio:'',lyrics:tidyLyrics(x.lyrics),cover:okCover(x.cover),
 words:(x.words||[]).filter(w=>typeof w==='string'&&/^[\u3400-\u9fff]{1,6}$/.test(w)),times:(x.times||[]).filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(p=>[p[0],p[1],...(offsets(p[2])?[p[2]]:[])])}));
try{shared=tidy(JSON.parse(ls('shells-shared')||'[]').map(x=>({...x,video:ytOf(x.link)})))}catch{}
async function loadShared(){if(!SHARED_URL)return;try{const j=await(await fetch(SHARED_URL)).json();if(!j.ok)throw 0;shared=tidy(j.songs);sharedState='';ls('shells-shared',JSON.stringify(shared.map(({cover,...x})=>x)))}catch{sharedState=shared.length?'':'The Tide Pool did not load. Check your connection.'}
 if(R.v==='music'&&calm())render(true)}
sharedBox=q=>{if(!SHARED_URL)return'';const hit=shared.filter(s=>s.audio).filter(s=>!q||(s.title+t2s(s.title)+s.artist).toLowerCase().includes(q));
 return`<section class="pool"><div class="poolHead"><span>${SHELL}</span><div><h2>Tide Pool</h2><small>Recordings people made and shared</small></div>${poolBadge()}</div>${hit.length?`<div class="poolGrid">${hit.map(s=>`<button data-a="openShared" data-id="${s.id}">${cover(s)}<b>${esc(show(s.title))}</b><small>${esc(s.artist||'Unknown artist')}</small></button>`).join('')}</div>`:`<p>${esc(sharedState||(q?'No Tide Pool song matches.':'No recordings yet.'))}</p>`}</section>`};
act.openShared=d=>{const x=shared.find(s=>s.id===d.id);if(x?.audio)openOwn(x)};
addEventListener('DOMContentLoaded',loadShared);
