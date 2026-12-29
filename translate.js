'use strict';
/* English for every lyric line, fetched ahead of time from MyMemory (free, no key). Only the lyric text is sent.
   A translation the person wrote is never replaced; automatic ones are marked l.mt. */
const plainText=h=>new DOMParser().parseFromString(String(h||''),'text/html').documentElement.textContent;
const MM='https://api.mymemory.translated.net/get',MM_MAX=460;let translating=null,mmFail=0;
/* the free allowance is counted per connection, so after running out, try again in an hour */
const mmRest=()=>{try{return Date.now()-(+localStorage.getItem('shells-mm')||0)<36e5}catch{return false}},utf8=new TextEncoder(),bytes=z=>utf8.encode(z).length;
const untranslated=s=>s.shared?[]:s.lines.filter(l=>!l.en&&HAN.test(l.zh));
async function toEnglish(text){const r=await fetch(MM+'?'+new URLSearchParams({q:text,langpair:'zh-TW|en'}));if(r.status===429)throw Error('limit');if(!r.ok)throw Error('down');const j=await r.json(),out=plainText(String(j.responseData?.translatedText||'').replace(/\n/g,'⏎')).replace(/⏎/g,'\n');if(j.quotaFinished||+j.responseStatus===429||/^MYMEMORY WARNING/i.test(out))throw Error('limit');if(+j.responseStatus!==200)throw Error('down');return out}
const tidyEnglish=t=>{t=t.trim().replace(/\s+/g,' ');return!t||HAN.test(t)?'':t.charAt(0).toUpperCase()+t.slice(1)};
/* lines go together, a few at a time, so each is translated with its neighbours in view */
async function translateSong(s){const todo=[...new Set(untranslated(s).map(l=>l.zh))],packs=[];for(const z of todo){const p=packs.at(-1);if(p&&bytes(p.join('\n')+'\n'+z)<=MM_MAX)p.push(z);else if(bytes(z)<=MM_MAX)packs.push([z])}
 for(const p of packs){let got=(await toEnglish(p.join('\n'))).split('\n').filter(x=>x.trim());if(got.length!==p.length){got=[];for(const z of p)got.push((await toEnglish(z)).replace(/\n/g,' '))}
  if(!S.songs.includes(s))return;const en=new Map(p.map((z,i)=>[z,tidyEnglish(got[i]||'')]));for(const l of s.lines)if(!l.en&&en.get(l.zh)){l.en=en.get(l.zh);l.mt=1}for(const c of S.cards)if(!c.exen&&en.get(c.ex))c.exen=en.get(c.ex);await save();
  if(R.v==='karaoke'&&R.id===s.id&&cur>=0)showEnglish(s,cur);if(W?.line?.s===s&&W.w&&$('.wEx')&&!clip&&!$('.wTr'))wordDialog(W.w)}}
/* the open song first, then the rest of the library */
async function translateAll(first){if(translating||mmRest()||mmFail>2||!navigator.onLine)return;const list=[first,...S.songs].filter((s,i,a)=>s&&a.indexOf(s)===i&&untranslated(s).length&&!s.mtTried);if(!list.length)return;
 for(const s of list){translating=s.id;try{await translateSong(s);mmFail=0;s.mtTried=untranslated(s).length?1:undefined}catch(e){mmFail++;if(e.message==='limit')try{localStorage.setItem('shells-mm',Date.now())}catch{}translating=null;if(R.v==='karaoke'&&song(R.id)&&cur>=0)showEnglish(song(R.id),cur);return}}translating=null;if(S.songs.some(s=>untranslated(s).length&&!s.mtTried))translateAll()}
showEnglish=(s,i)=>{const e=$('#lineEnglish'),l=s.lines[i];if(e&&l)e.innerHTML=l.en?esc(l.en):translating===s.id&&HAN.test(l.zh)?'<small>Translating…</small>':''};
wantEnglish=s=>{if(untranslated(s).length)setTimeout(()=>translateAll(s),50)};
{const begin=afterStart;afterStart=()=>{begin();setTimeout(()=>translateAll(),2500)}}
