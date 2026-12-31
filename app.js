'use strict';
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0'), dayOf=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(n,d=new Date())=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const clock=t=>Math.floor((t||0)/60)+':'+pad(Math.floor((t||0)%60));
const shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const DAY=864e5, HAN=/[\u3400-\u9fff]/;
const P={layers:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
right:'<path d="m9 18 6-6-6-6"/>',plus:'<path d="M5 12h14M12 5v14"/>',back:'<path d="m12 19-7-7 7-7M19 12H5"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',
fire:'<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>',
phones:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
home:'<path d="M12.4 6.4C13 5 14.2 4.6 15.4 4.1C16.2 3.4 17 2.8 17.8 2.8C19.3 2.8 20 4 19.8 5.6C19.7 6.3 19.6 6.9 19.7 7.7C19.9 9 19.5 10.2 18.7 11.3C19.6 13.6 18.6 16 16.2 17.1C14.3 18.1 12.6 18.3 10.8 18.4C9.3 19.2 8.2 21.3 6 21.3C4.4 21.3 3.9 19.9 4.5 18.5C5 17.5 5.4 16.9 5.2 15.9C4.3 12.5 5.2 10 8.2 9.8C8.8 7.6 10.4 6.3 12.4 6.4Z"/><path d="M12.4 6.4C15 6.8 17.2 8.8 18.7 11.3M8.2 9.8C12.3 9.4 15.4 12.5 16.2 17.1M18 6.3L19.3 7.7"/>',
notes:'<path d="M9 18V5.5L20 3v13"/><path d="M9 9.5 20 7"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
music:'<path d="m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18"/><circle cx="9" cy="18" r="4"/>',
mic:'<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
cloud:'<path d="M17.5 19a4.5 4.5 0 0 0 .5-9 6 6 0 0 0-11.6 1.500A3.800 3.800 0 0 0 7 19z"/>',me:'<path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21a8 8 0 0 1 16 0"/>',star:'<path d="m12 2.500 2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z"/>',
chart:'<path d="M5 21v-6M12 21V3M19 21V9"/>',lib:'<path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/>',
mark:'<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/>',
warn:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01"/>',
brain:'<path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294"/><path d="M17.996 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.465"/><path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/>',
redo:'<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
dots:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
sound:'<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',play:'<path d="M6 3v18l15-9z" fill="currentColor"/>',pause:'<path d="M7 4v16M17 4v16" stroke-width="4"/>',
prev:'<path d="m19 20-10-8 10-8zM5 19V5"/>',next:'<path d="m5 4 10 8-10 8zM19 5v14"/>',talk:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'};
const ic=(n,s=18)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
const SHELL='<svg viewBox="0 0 48 48" role="img" aria-label="Shell"><path fill="#e21c6f" d="M17 40 3 25Q-1 16 7 14Q8 7 15 8Q20 1 24 6Q29 1 33 8Q40 7 41 14Q49 16 45 25L31 40Q24 45 17 40Z"/><path stroke="#fef5f9" fill="none" stroke-width="2.4" stroke-linecap="round" d="M24 35V11M21 35 14 14M27 35 34 14M18 35 7 21M30 35 41 21"/></svg>';

/* ---------- storage (IndexedDB, falls back to memory) ---------- */
const mem={};let idb=null,storeOK=true;
const openDB=()=>new Promise(r=>{try{const q=indexedDB.open('shells',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const kv=(mode,fn)=>new Promise((res,rej)=>{const t=idb.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>res(q.result);t.onerror=t.onabort=()=>rej(t.error)});
const get=async k=>idb?kv('readonly',s=>s.get(k)):mem[k];
const put=async(k,v)=>idb?kv('readwrite',s=>s.put(v,k)):void(mem[k]=v);
const del=async k=>idb?kv('readwrite',s=>s.delete(k)):void delete mem[k];
const newCard=c=>({id:uid(),zh:'',py:'',en:'',ex:'',expy:'',exen:'',song:null,added:Date.now(),reps:0,lapses:0,ease:2.5,ivl:0,due:0,last:null,...c});
const fresh=()=>({v:1,songs:[
 {id:'s1',link:'',title:'流沙',artist:'陶喆 · David Tao',lines:[]},{id:'s2',link:'',title:'特別的人',artist:'方大同 · Khalil Fong',lines:[]},
 {id:'s3',link:'',title:'水星記',artist:'郭頂 · Guo Ding',lines:[{zh:'著迷於你眼睛',en:'Mesmerized by your eyes.',t:null,e:null}]}],
 playlists:[],known:[],log:{},newDone:{},
 cards:[['著迷','zháomí','to be fascinated'],['於','yú','at / by'],['眼睛','yǎnjīng','eyes']].map(([zh,py,en],i)=>newCard({id:'c'+i,zh,py,en,ex:'著迷於你眼睛',exen:'Mesmerized by your eyes.',song:'s3'})),
 set:{goal:10,perDay:5,pinyin:'fade',chars:'t',look:'time',lookV:1,first:'zh',aloud:'on',hint:'on',swipe:'on',sea:'on'}});
/* 'light' used to be the default, so settings saved before the day and night look follow the clock from now on */
/* Learn preferences; older saves had one pinyin setting for everything */
const LEARN_DEF={pinyin:'active',fade:true,english:true,marks:true,rep:5,gap:1,fadeVoc:false,shadow:false,next:false,speed:1};
const readSet=o=>({...fresh().set,learn:{...LEARN_DEF,pinyin:{show:'always',hide:'off'}[o?.pinyin]||'active',fade:o?.pinyin!=='show'},...o,...o?.lookV?{}:{look:['dark','auto'].includes(o?.look)?o.look:'time',lookV:1}});
let S=fresh();
/* filled in by sync.js */
let track=()=>{},primeSync=async()=>{},syncBox=()=>'',fetchAudio=async()=>false,afterStart=()=>{};
/* filled in by shared.js */
/* some lines timed and some not; a song with no times at all is looked up on LRCLIB first */
const partly=s=>s.lines.some(l=>l.t==null)&&s.lines.some(l=>l.t!=null);
let timeNote=()=>'';
let hearBox=()=>'',showEnglish=()=>{},wantEnglish=()=>{};
/* how fast songs play in Karaoke */
let slow=1;const slowText=()=>slow<1?`Slow ${slow}×`:'Slow',rateNow=()=>singRate()??(R.v==='fit'?R.rate||1:R.v==='karaoke'?slow:1);
/* filled in by sing.js: the speed Sing wants, and whether a song keeps playing in the small bar */
let singRate=()=>null,singKeeps=()=>false;
let autoLyrics=()=>false,lyricsFor=null;
/* filled in by books.js */
let syncBooks=async()=>0;
let sharedBox=()=>'',adminBox=()=>'',wordMatch=()=>{},ownRows=()=>'';
/* recordings played from someone else's Drive stay in memory only */
const remoteAudio=new Map();
const writeState=()=>put('state',JSON.parse(JSON.stringify(S))).catch(()=>{if(storeOK){storeOK=false;toast('This browser could not save your changes. Download a backup from Progress.')}});
const save=()=>{track();save.after?.();return writeState()};save.quiet=()=>{track();return writeState()};
const song=id=>S.songs.find(s=>s.id===id), cardFor=zh=>S.cards.find(c=>c.zh===zh);

/* ---------- Chinese: conversion, dictionary, pinyin ---------- */
const OC=window.OpenCC, s2t=OC.Converter({from:'cn',to:'tw'}), t2s=OC.Converter({from:'tw',to:'cn'});
function toTrad(text){let simp=0,trad=0;for(const c of text)if(HAN.test(c)){if(s2t(c)!==c)simp++;if(t2s(c)!==c)trad++}return tidyTrad(simp>trad?s2t(text):text)}
/* Traditional lyrics can hold a few stray Simplified characters. One that no Traditional word uses is changed, and so is
   后 or 里 where only the other form makes a word */
const tidyTrad=text=>{if(!dictOn)return text;const a=[...text];return a.map((c,i)=>{if(!HAN.test(c))return c;const t=s2t(c);if(!D.has(c))return t!==c&&D.has(t)?t:c;const f={后:'後',里:'裡'}[c];if(!f)return c;const near=x=>D.has((a[i-1]||'')+x)&&!!a[i-1]||D.has(x+(a[i+1]||''))&&!!a[i+1];return near(f)&&!near(c)?f:c}).join('')};
/* songs saved earlier get the same care once the dictionary is here */
function fixStray(){let n=0;for(const s of S.songs){const kept=s.matched&&s.matched===matchKey(s);let hit=0;for(const k of['title','artist'])if(s[k]){const z=tidyTrad(s[k]);if(z!==s[k]){s[k]=z;hit++}}
  for(const l of s.lines||[]){const z=tidyTrad(l.zh);if(z===l.zh)continue;const at=s.saved?.indexOf(l.zh)??-1;if(at>=0)s.saved[at]=z;l.zh=z;hit++}if(hit&&kept)s.matched=matchKey(s);n+=hit}return n}
/* some Traditional lyrics still have the Simplified 于 */
const tradLyrics=z=>toTrad(z)===z&&t2s(z)!==z?z.replace(/于/g,'於'):toTrad(z);
const show=z=>S.set.chars==='s'?t2s(z):z;
/* the dictionary is big, so load.js fetches it after the first screen is up and calls fillDict */
const D=new Map();let dictOn=false;
function fillDict(text){for(const l of text.split('\n')){const i=l.indexOf('\t');D.set(l.slice(0,i),l.slice(i+1))}segCache.clear();dictOn=true}
const FIX={'和':['han4','and; with'],'的':['de5','(possessive particle); of'],'了':['le5','(completed action or change)'],'著':['zhe5','(ongoing action)'],'地':['de5','-ly (adverb particle)'],'得':['de5','(links a verb to how it is done)'],'還':['hai2','still; also; yet'],'都':['dou1','all; both'],'沒':['mei2','not; have not'],'為':['wei4','for; because of'],'那':['na4','that; then'],'過':['guo4','to pass; (past experience)'],'要':['yao4','to want; will; must'],'只':['zhi3','only; just'],'個':['ge5','(general measure word)'],'好':['hao3','good; very'],'看':['kan4','to look; to see'],'給':['gei3','to give; for; to'],'說':['shuo1','to say; to speak'],'長':['chang2','long']};
Object.assign(FIX,{'會':['hui4','can; will; to know how to'],'行':['xing2','to go; OK'],'重':['zhong4','heavy'],'空':['kong1','empty; sky'],'種':['zhong3','kind; type'],'中':['zhong1','middle; in'],'少':['shao3','few; little'],'當':['dang1','when; to be'],'分':['fen1','to divide; minute'],'間':['jian1','between; room'],'轉':['zhuan3','to turn'],'落':['luo4','to fall'],'相':['xiang1','each other'],'與':['yu3','and; with'],'覺':['jue2','to feel'],'樂':['le4','happy'],'不':['bu4','not; no'],'你':['ni3','you'],'我':['wo3','I; me'],'他':['ta1','he; him'],'她':['ta1','she; her'],'是':['shi4','to be'],'在':['zai4','at; in; (doing now)'],'有':['you3','to have; there is'],'就':['jiu4','then; just; right away'],'被':['bei4','by (passive)'],'把':['ba3','(moves the object before the verb)'],'一':['yi1','one; a'],'上':['shang4','on; up'],'下':['xia4','under; down'],'大':['da4','big'],'難':['nan2','difficult'],'倒':['dao4','instead; to pour'],'背':['bei4','back; to memorize'],'教':['jiao1','to teach'],'彈':['tan2','to play (strings); to bounce'],'吧':['ba5','(suggestion particle)'],'嗎':['ma5','(question particle)'],'呢':['ne5','(and…? particle)'],'啊':['a5','(exclamation)']});
Object.assign(FIX,{'從':['cong2','from; since'],'聽':['ting1','to listen; to hear'],'作':['zuo4','to do; to make'],'強':['qiang2','strong'],'南':['nan2','south'],'更':['geng4','more; even more'],'騎':['qi2','to ride'],'哦':['o2','(oh, I see)'],'誒':['ei2','(hey)'],'熬':['ao2','to endure; to simmer'],'供':['gong4','to offer (at an altar)']});
const TONES={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
function syl(s){s=s.toLowerCase().replace(/u:|v/g,'ü');const m=s.match(/^([a-zü]+)([1-5])$/);if(!m)return s;const[,b,t]=m;if(t==='5')return b;
 let i=b.search(/[ae]/);if(i<0)i=b.indexOf('ou');if(i<0)for(let k=b.length-1;k>=0;k--)if(TONES[b[k]]){i=k;break}
 return i<0?b:b.slice(0,i)+TONES[b[i]][t-1]+b.slice(i+1)}
const look=w=>{const c=cardFor(w);const d=FIX[w]||(D.has(w)?D.get(w).split('\t'):null);const syls=d?d[0].split(' ').map(syl):[...w].map(ch=>{const e=FIX[ch]||(D.has(ch)?D.get(ch).split('\t'):null);return e?syl(e[0]):''});
 return{syls,py:c?.py||syls.map((s,i)=>i&&/^[aeoāáǎàēéěèōóǒò]/.test(s)?"'"+s:s).join(''),en:c?.en||d?.[1]||'',more:d?d.slice(2):[]}};
/* fewest-words segmentation; saved cards always count as words */
const segCache=new Map();
function seg(line){const key=line+S.cards.length;if(segCache.has(key))return segCache.get(key);const out=[],cardSet=new Set(S.cards.map(c=>c.zh));
 for(const run of line.match(/[\u3400-\u9fff]+|[^\u3400-\u9fff]+/g)||[]){if(!HAN.test(run)){out.push({w:run,han:false});continue}
  const c=[...run],n=c.length,best=Array(n+1).fill(null);best[n]={cost:0};
  for(let i=n-1;i>=0;i--)for(let L=1;L<=Math.min(6,n-i);L++){const w=c.slice(i,i+L).join('');if(L>1&&!D.has(w)&&!cardSet.has(w))continue;const cost=best[i+L].cost+1+(L===1&&!FIX[w]?.2:0)-(cardSet.has(w)?.3:0);if(!best[i]||cost<best[i].cost)best[i]={cost,L,w}}
  for(let i=0;i<n;i+=best[i].L)out.push({w:best[i].w,han:true})}
 if(segCache.size>2000)segCache.clear();segCache.set(key,out);return out}
/* A line in the order it is sung. Chinese is one unit per character. English and other languages are one per word, Korean and
   Japanese one per syllable. n is how many syllables a unit has. Whatever isn't sung, such as brackets, has unit:false */
const OTHER=/[\p{Script=Hangul}]|[\p{Script=Hiragana}\p{Script=Katakana}]ー?|\d+(?:\.\d+)?(?:°C|℃)?|[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu;
const beats=w=>/^[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(w)?1:Math.max(1,(w.toLowerCase().replace(/['’]/g,'').replace(/([^aeiouyl])e$/,'$1').match(/[aeiouy]+/g)||[]).length);
/* 105 is sung yì bǎi líng wǔ */
const numPy=n=>{const d='零一二三四五六七八九',out=[];if(n>9999||n%1)return[];if(!n)return['líng'];let gap=false;for(const[v,u]of[[1000,'千'],[100,'百'],[10,'十'],[1,'']]){const k=Math.floor(n/v)%10;if(!k){gap=out.length>0;continue}if(gap)out.push('零');gap=false;if(!(v===10&&k===1&&!out.length))out.push(d[k]);if(u)out.push(u)}return out.map((c,i)=>c==='一'&&/[百千]/.test(out[i+1]||'')?'yì':look(c).syls[0])};
function pieces(zh){const han=HAN.test(zh),out=[];for(const x of seg(zh)){if(x.han){const y=look(x.w).syls;out.push({w:x.w,han:true,unit:true,py:y});continue}
  let at=0;for(const m of x.w.matchAll(OTHER)){if(m.index>at)out.push({w:x.w.slice(at,m.index),unit:false});at=m.index+m[0].length;const num=han&&/^\d/.test(m[0]),py=num?[...numPy(parseFloat(m[0])),.../C|℃/.test(m[0])?['dù']:[]]:[];out.push({w:m[0],unit:true,py,n:py.length||beats(m[0])})}
  if(at<x.w.length)out.push({w:x.w.slice(at),unit:false})}return out}
const unitsOf=zh=>pieces(zh).filter(x=>x.unit).flatMap(x=>x.han?[...x.w].map((ch,i)=>({ch,han:true,py:x.py[i]||'',n:1})):[{ch:x.w,py:x.py.join(' '),n:x.n}]);
/* how wide a piece is, in Chinese characters */
const wide=x=>x.han?[...x.w].length:x.unit?/^[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(x.w)?.96:x.w.length*.53+.1:x.w.trim()?x.w.length*.36:.3;
const lineWide=zh=>pieces(zh).reduce((a,x)=>a+wide(x),0);
const linePy=z=>seg(z).map(s=>s.han?look(s.w).py:s.w.trim()).filter(Boolean).join(' ');
const songWords=s=>!s.lines.length?s.words||[]:[...new Set(s.lines.flatMap(l=>seg(l.zh).filter(x=>x.han).map(x=>x.w)))];
const GRAMMAR=[[/著迷於/,'著迷於 + noun','to be fascinated by something'],[/越.{1,4}越/,'越 A 越 B','the more A, the more B'],[/只要.*就/,'只要 A 就 B','as long as A, then B'],[/一.{1,6}就/,'一 A 就 B','as soon as A, B happens'],[/如果|要是/,'如果 A，(就) B','if A, then B'],[/因為/,'因為 A，所以 B','because A, so B'],[/雖然/,'雖然 A，但是 B','although A, B'],[/不是.*而是/,'不是 A 而是 B','not A but B'],[/除了/,'除了 A (以外)','except for / besides A'],[/連.*(都|也)/,'連 A 都 / 也 …','even A …'],[/從.*到/,'從 A 到 B','from A to B'],[/把/,'把 + object + verb','puts the object before the verb: what is done to it'],[/被/,'被 + doer + verb','passive: done by someone'],[/比(?!賽|較)/,'A 比 B + adjective','A is more … than B'],[/像.*(一樣|似的)?/,'像 A 一樣','like / as if A'],[/正在|在.{1,3}著/,'正在 + verb','doing something right now'],[/還沒/,'還沒 + verb','not yet done'],[/再也不|再也沒/,'再也不 + verb','never again'],[/.得.{1,2}(?!到)/,'verb + 得 + description','how an action is done'],[/不到|得到/,'verb + 得到 / 不到','able / unable to reach the result'],[/讓/,'讓 + person + verb','to let or make someone do something'],[/是.+的$/,'是 … 的','stresses when, where, how or who'],[/.過(?!去|來|程)/,'verb + 過','have done before (experience)'],[/.著(?!迷|急)/,'verb + 著','an ongoing state'],[/了$/,'… 了','a change or completed action'],[/別(?!人|的)/,'別 + verb','don’t …']];

/* ---------- spaced repetition ---------- */
const stage=c=>!c||!c.reps?0:c.ivl<4?1:c.ivl<14?2:c.ivl<45?3:4, STAGES=['New','Learning','Familiar','Strong','Mastered'], SC=['#ad969f','#ff8a1f','#3285db','#f18bb5','#ce1965'];
const today=()=>dayOf(), log=(d=today())=>S.log[d]??(S.log[d]={rev:0,flash:[0,0],sing:[0,0],recall:[0,0]});
const dueCards=()=>S.cards.filter(c=>c.reps&&c.due<=Date.now()), newLeft=()=>Math.max(0,S.set.perDay-(S.newDone[today()]||0));
const ready=()=>[...dueCards().sort((a,b)=>a.due-b.due),...S.cards.filter(c=>!c.reps).slice(0,newLeft())];
function streak(){let n=0,d=new Date();if(!S.log[dayOf(d)]?.rev)d=addDays(-1);while(S.log[dayOf(d)]?.rev){n++;d=addDays(-1,d)}return n}
const mastery=s=>{const w=songWords(s);return w.length?[w.filter(x=>S.known.includes(x)||stage(cardFor(x))>=3).length,w.length]:[0,0]};

/* ---------- audio ---------- */
const A=new Audio();A.preload='auto';let loaded=null,url=null,ctx=null,dryG,wetG,songOut,vocalsLow=false,loop=false,looped=null;
async function loadAudio(id){if(loaded===id)return true;A.pause();if(url)URL.revokeObjectURL(url);url=null;loaded=null;const b=remoteAudio.get(id)||await get('audio:'+id);if(!b)return false;url=URL.createObjectURL(await mendLength(b));A.src=url;loaded=id;return true}
function graph(){if(ctx)return;ctx=new (window.AudioContext||webkitAudioContext)();const src=ctx.createMediaElementSource(A);dryG=ctx.createGain();wetG=ctx.createGain();songOut=ctx.createGain();songOut.connect(ctx.destination);wetG.gain.value=0;src.connect(dryG).connect(songOut);
 /* centre removal: left minus right cancels a centred voice; bass is added back */
 const sp=ctx.createChannelSplitter(2),l=ctx.createGain(),r=ctx.createGain(),sum=ctx.createGain(),lp=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter();r.gain.value=-1;sum.channelCount=1;sum.channelCountMode='explicit';lp.type='lowpass';lp.frequency.value=170;hp.type='highpass';hp.frequency.value=170;lp.channelCount=1;lp.channelCountMode='explicit';
 src.connect(sp);sp.connect(l,0);sp.connect(r,1);l.connect(sum);r.connect(sum);sum.connect(hp).connect(wetG);src.connect(lp).connect(wetG);wetG.connect(songOut)}
function setVocals(low){vocalsLow=low;graph();ctx.resume();dryG.gain.setTargetAtTime(low?.08:1,ctx.currentTime,.05);wetG.gain.setTargetAtTime(low?1.1:0,ctx.currentTime,.05)}
const play=()=>{ctx?.resume();return A.play().catch(()=>toast('This file could not be played. Try an MP3.'))};
/* older saves can still hold a YouTube link; it is kept but never opened */
const ytOf=link=>String(link||'').match(/^https:\/\/(?:[\w-]+\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/)?.[1]||null;
/* everything that plays a song goes through here */
const M={get t(){return A.currentTime},set t(v){A.currentTime=v},get paused(){return A.paused},get dur(){return A.duration},play,pause(){A.pause()}};
function speak(t,rate=.85){if(!window.speechSynthesis)return toast('Speech is not available in this browser.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),vs=speechSynthesis.getVoices();u.lang='zh-TW';u.voice=vs.find(v=>/zh[-_]TW/i.test(v.lang))||vs.find(v=>/^zh/i.test(v.lang))||null;u.rate=rate;speechSynthesis.speak(u)}
const endOf=(s,i)=>{const l=s.lines[i],nx=s.lines.slice(i+1).find(x=>x.t!=null);const lim=nx?nx.t:(s.dur||l.t+8);
 if(l.c?.length){const z=l.c.at(-1),last=l.t+z;return Math.max(last+.12,Math.min(l.e>last+.1?l.e:last+Math.max(.5,1.5*z/Math.max(1,l.c.length-1)),lim))}
 return l.e!=null&&l.e>l.t?Math.min(l.e,Math.max(lim,l.t+.3)):Math.min(lim,l.t+Math.max(1.5,[...l.zh].length*.55))};
/* When each of the line's N characters starts, in seconds after the line. l.c is exact. Otherwise l.a holds
   known phrase starts as [character number, seconds], and characters are spread evenly inside each phrase,
   with the last one held a little longer. */
const startsOf=(l,e,N)=>{if(l.c?.length===N)return l.c;const a=(l.a||[]).filter(p=>p[0]<N);if(a[0]?.[0]!==0)a.unshift([0,0]);
 return a.flatMap(([i,t],k)=>{const n=(a[k+1]?.[0]??N)-i,g=Math.max(.02,Math.min(.9,((a[k+1]?.[1]??e-l.t)-t)/(n+.6)));return Array.from({length:n},(_,q)=>t+q*g)})};
/* When each unit of the line starts, in seconds after the line. Chinese comes from startsOf. The rest is known (l.u), or fits
   in between by syllables: after the character before it, up to the next character or the end of the line */
function unitStarts(l,e,U=unitsOf(l.zh)){const H=U.filter(u=>u.han).length,len=e-l.t;if(H===U.length)return startsOf(l,e,H);
 if(l.u?.length===U.length-H&&(!H||l.c?.length===H)){let h=0,o=0;const r=U.map(u=>u.han?l.c[h++]:l.u[o++]);if(r.every((v,i)=>!i||v>=r[i-1]))return r}
 const sum=a=>a.reduce((q,u)=>q+u.n,0),W=sum(U);if(!H||!l.c&&!l.a){const g=Math.max(.02,Math.min(.9,len/(W+.4)));let q=0;return U.map(u=>{const t=q*g;q+=u.n;return t})}
 const hs=startsOf(l,e,H),r=[];let h=0;for(let i=0;i<U.length;){if(U[i].han){r.push(hs[h++]);i++;continue}let j=i;while(j<U.length&&!U[j].han)j++;const run=U.slice(i,j),w=sum(run),q=j<U.length?hs[h]:len;let from,g;
  if(!h){g=q>.12*w?q/w:.2;from=q-g*w}else{g=Math.max(.01,Math.min(.9,(q-hs[h-1])/(w+1)));from=hs[h-1]+(q-hs[h-1]>g*(w+1)?Math.min(.9,g):g)}
  for(const u of run){r.push(from);from+=g*u.n}i=j}return r}
/* how many units have been sung, d seconds into the line: c holds their starts and end is where the line stops */
const sungIn=(c,end,d)=>{let k=-1;while(k+1<c.length&&c[k+1]<=d)k++;return k<0?-1:k+Math.min(1,(d-c[k])/Math.max(.05,(k+1<c.length?c[k+1]:end)-c[k]))};
/* how many of the line's N characters have been sung at time t */
const sungAt=(l,e,t,N)=>{const d=t-l.t,c=startsOf(l,e,N);let k=-1;while(k+1<N&&c[k+1]<=d)k++;return k<0?-1:k+Math.min(1,(d-c[k])/Math.max(.05,(k+1<N?c[k+1]:e-l.t)-c[k]))};
/* Estimate: find where the voice band is active, then spread syllables over those stretches. */
async function autoTime(id){const s=song(id),b=await get('audio:'+id);if(!b)throw Error('Choose an audio file first.');const ac=new (window.OfflineAudioContext||webkitOfflineAudioContext)(1,44100,44100),buf=await ac.decodeAudioData(await b.arrayBuffer()),sr=buf.sampleRate;
 const off=new OfflineAudioContext(1,Math.ceil(buf.duration*8000),8000),src=off.createBufferSource();const mid=off.createBuffer(1,buf.length,sr),m=mid.getChannelData(0),L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L;for(let i=0;i<m.length;i++)m[i]=(L[i]+R[i])/2;src.buffer=mid;
 const hp=off.createBiquadFilter(),lp=off.createBiquadFilter();hp.type='highpass';hp.frequency.value=280;lp.type='lowpass';lp.frequency.value=3000;src.connect(hp).connect(lp).connect(off.destination);src.start();const x=(await off.startRendering()).getChannelData(0);
 const H=400,n=Math.floor(x.length/H),en=new Float32Array(n);for(let i=0;i<n;i++){let e=0;for(let k=0;k<H;k++)e+=x[i*H+k]**2;en[i]=Math.sqrt(e/H)}
 const sm=en.map((_,i)=>{let a=0,c=0;for(let k=Math.max(0,i-3);k<=Math.min(n-1,i+3);k++){a+=en[k];c++}return a/c}),so=[...sm].sort((a,b)=>a-b),lo=so[Math.floor(n*.1)],hi=so[Math.floor(n*.85)],th=lo+(hi-lo)*.42;
 let segs=[],st=-1;for(let i=0;i<=n;i++){if(i<n&&sm[i]>th){if(st<0)st=i}else if(st>=0){segs.push([st*.05,i*.05]);st=-1}}
 segs=segs.reduce((a,g)=>{const p=a.at(-1);if(p&&g[0]-p[1]<.35)p[1]=g[1];else a.push([...g]);return a},[]).filter(g=>g[1]-g[0]>.5);if(!segs.length)segs=[[0,buf.duration]];
 const total=segs.reduce((a,g)=>a+g[1]-g[0],0),wt=s.lines.map(l=>Math.max(2,[...l.zh].filter(c=>HAN.test(c)).length+1)),W=wt.reduce((a,b)=>a+b,0);
 /* cum[k] is how much singing came before stretch k; a line close to the start of a stretch begins there, silence costs nothing */
 let c0=0;const cum=segs.map(g=>{const v=c0;c0+=g[1]-g[0];return v}),at=t=>{for(let k=0;k<segs.length;k++){const d=segs[k][1]-segs[k][0];if(t<cum[k]+d)return segs[k][0]+t-cum[k]}return segs.at(-1)[1]};let acc=0;
 s.lines.forEach((l,i)=>{const T=acc/W*total,near=.35*Math.min(wt[i],wt[i-1]??wt[i])/W*total;let k=-1;cum.forEach((v,q)=>{if(Math.abs(v-T)<=near&&(k<0||Math.abs(v-T)<Math.abs(cum[k]-T)))k=q});l.t=+Math.max(k>=0?segs[k][0]:at(T),i?s.lines[i-1].t+.3:0).toFixed(2);acc+=wt[i]});
 s.lines.forEach((l,i)=>{const nx=s.lines[i+1]?.t??1e9;let e=l.t+.5;for(const g of segs)if(g[0]<nx-.05)e=Math.max(e,Math.min(g[1],nx));l.e=+e.toFixed(2)});s.dur=buf.duration;s.est=true;await save()}

/* ---------- lyric files ---------- */
/* some LRC files also time each word: [00:12.00]<00:12.00>你<00:12.40>好 */
function wordTimes(raw,first){const sec=m=>+m[1]*60+parseFloat(m[2].replace(':','.')),t0=sec(first),w=[...raw.matchAll(/<(\d+):(\d+(?:[.:]\d+)?)>([^<\[]*)/g)];if(w.length<2)return null;const c=[];
 w.forEach((m,i)=>{const h=[...m[3]].filter(x=>HAN.test(x)),a=sec(m),b=w[i+1]?sec(w[i+1]):a+.3*h.length;h.forEach((_,k)=>c.push(+Math.max(0,a+(b-a)*k/h.length-t0).toFixed(2)))});return c.length>1&&c.every((x,i)=>!i||x>=c[i-1])?c:null}
function parseLyrics(text,name=''){text=text.replace(/^\uFEFF/,'').replace(/\r/g,'');const meta={},lines=[];
 if(/-->/.test(text)){const T=x=>{const p=x.replace(',','.').split(':').map(Number);return p.reduce((a,b)=>a*60+b,0)};for(const b of text.split(/\n\s*\n/)){const m=b.match(/([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n([\s\S]+)/);if(m){const tx=m[3].replace(/<[^>]+>/g,'').trim().split('\n');const zh=tx.find(x=>HAN.test(x))||tx[0];lines.push({zh,en:tx.find(x=>x!==zh)||'',t:T(m[1]),e:T(m[2])})}}}
 else{let offs=0;for(const raw of text.split('\n')){const tag=raw.match(/^\[(ti|ar|offset):(.*)\]\s*$/i);if(tag){if(tag[1].toLowerCase()==='offset')offs=(+tag[2]||0)/1000;else meta[tag[1].toLowerCase()]=tag[2].trim();continue}if(/^\[[a-z]+:.*\]\s*$/i.test(raw))continue;
  const ts=[...raw.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)],zh=raw.replace(/\[[\d:.]+\]|<[\d:.]+>/g,'').trim();if(!ts.length){if(zh)lines.push({zh,en:'',t:null,e:null});continue}
  const c=ts.length?wordTimes(raw,ts[0]):null;for(const m of ts)lines.push({zh,en:'',t:Math.max(0,+m[1]*60+parseFloat(m[2].replace(':','.'))-offs),e:null,...(c?{c:[...c]}:{})})}
  if(lines.some(l=>l.t!=null)){lines.sort((a,b)=>(a.t??0)-(b.t??0));
   for(let i=0;i<lines.length;i++){const l=lines[i],p=lines[i-1];if(!l.zh&&p&&p.e==null)p.e=l.t;else if(p&&l.t===p.t&&l.zh&&!HAN.test(l.zh)&&HAN.test(p.zh)){p.en=l.zh;l.zh=''}}}}
 const all=tradLyrics(lines.map(l=>l.zh).join('\n')).split('\n');lines.forEach((l,i)=>l.zh=all[i]);
 const base=name.replace(/\.[^.]+$/,''),i=base.indexOf(' - ');return{title:toTrad(meta.ti||(i>0?base.slice(i+3):base)),artist:meta.ar||(i>0?base.slice(0,i):''),lines:lines.filter(l=>l.zh)}}
const stampText=s=>s.lines.map(l=>(l.t!=null?`[${pad(Math.floor(l.t/60))}:${(l.t%60).toFixed(2).padStart(5,'0')}]`:'')+l.zh).join('\n');

/* ---------- UI pieces ---------- */
let R={v:'home'},raf=0,toastT;
function toast(m){$('#toast').textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').textContent='',3200)}
const cover=s=>`<span class="cover">${/^data:image\//.test(s.cover||'')?`<img alt="" src="${esc(s.cover)}">`:ic('music',23)}</span>`;
const head=(t,back)=>`<div class="flex" style="justify-content:flex-start">${back?`<button class="plain" data-a="go" data-v="${back}" aria-label="Back">${ic('back',22)}</button>`:''}<h1>${t}</h1></div>`;
const row=(i,t,n,a,x='')=>`<button class="row" data-a="${a}" ${x}>${ic(i,23)}<span><b>${t}</b></span><small>${n}</small>${ic('right',19)}</button>`;
const fire=()=>`<b class="fire" aria-label="${streak()} day streak">${ic('fire',24)} ${streak()}</b>`;
/* where a song plays from */
const srcTag=s=>hasAudio(s)?`<em class="src file">${ic('phones',12)}Audio</em>`:s.audio?`<em class="src">${ic('cloud',13)}${s.driveId?'In your Drive':'On another device'}</em>`:'';
const songRow=s=>songLine(s,'learn',`data-a="open" data-id="${s.id}"`);
const songLine=(s,pl,x)=>`<div class="savedSong"><button class="songRow" ${x}>${cover(s)}<span class="songInfo"><b>${esc(show(s.title))}</b><small>${srcTag(s)}${esc(s.artist||'Unknown artist')}</small></span>${dictOn&&s.lines.length>1?`<small>${mastery(s)[1]?Math.round(100*mastery(s)[0]/mastery(s)[1]):0}%</small>`:''}</button><button class="plain songOptions" data-a="songMenu" data-id="${s.id}" data-pl="${pl&&pl!=='learn'?pl:''}" aria-label="Options for ${esc(s.title)}">${ic('dots',22)}</button></div>`;
const wordEntry=(w,extra)=>{const l=look(w);return`<div class="entry"><button class="words" data-a="word" data-w="${esc(w)}"><b>${esc(show(w))}</b> <small>${esc(l.py)} · ${esc(l.en.slice(0,90)||'No meaning yet')}</small></button>${extra}</div>`};
const opts=(o,v)=>o.map(([k,t])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${t}</option>`).join('');
function openSheet(html,cls=''){const d=$('#dlg');d.className=cls;d.style.transform='';d.innerHTML=`${cls?'<div class="grab"></div>':''}<button class="plain close" data-a="close" aria-label="Close">${ic('x',22)}</button>`+html;if(!d.open)d.showModal();if(cls){d.tabIndex=-1;d.focus({preventScroll:true})}d.scrollTop=0}
const close=()=>$('#dlg').open&&$('#dlg').close();
$('#dlg').addEventListener('close',()=>{stopRec();if(['home','music','review','progress','words','find'].includes(R.v))render(true)});

/* ---------- screens ---------- */
const V={
home:()=>homeView(),
import:()=>importView(),
/* music and list are in music.js */
edit(){const s=song(R.id)||{lines:[]},d=R.draft||{};const g=(k,v)=>esc(d[k]??v??'');
return head(R.id?'Edit song':'Add lyrics',R.id?'karaoke':'music')+`<label class="importSong">Import LRC, SRT, VTT or TXT<input type="file" accept=".lrc,.srt,.vtt,.txt" data-c="lyricFile"></label>
<form data-f="song"><label>Your lyrics<textarea id="f-ly" rows="7" placeholder="Paste one line at a time, including repeated lines">${g('f-ly',stampText(s))}</textarea></label><small>Simplified lyrics turn into Traditional when you save.</small>
<div class="box"><label class="importSong"><span id="audName">${esc(R.file?.name||(s.audio?'Replace '+s.audio:'Choose MP3, M4A or WAV'))}</span><input type="file" accept="audio/*,.mp3,.m4a,.wav" data-c="audio"></label>
<label class="keepStarts"><input id="f-keep" type="checkbox" ${d['f-keep']===false?'':'checked'}>Keep existing line starts</label><small>Shells looks up line times on LRCLIB. If the song isn’t there, it estimates them from your file.</small></div>
<label>Title<input id="f-ti" required value="${g('f-ti',s.title)}"></label><label>Artist<input id="f-ar" value="${g('f-ar',s.artist)}"></label><label>Spotify or Apple Music link (optional)<input id="f-li" type="url" value="${g('f-li',ytOf(s.link)?'':s.link)}"></label>
<button class="primary wide" id="saveSong">Save and study</button></form>`},
tap(){const s=song(R.id),i=R.i;return head('Tap along','karaoke')+`<div class="box center"><p>${i<0?'Press start, then tap as each line begins.':`${Math.min(i+1,s.lines.length)} of ${s.lines.length}`}</p><p class="sentence">${esc(show(s.lines[Math.min(i+1,s.lines.length-1)].zh))}</p><button class="primary wide" style="min-height:120px" data-a="tapNow">${i<0&&!R.on?'Start':'This line starts now'}</button><button class="plain" data-a="tapUndo" ${i<0?'disabled':''}>Undo last tap</button></div>`},
words(){return head('My words',R.back||'review')+`<button class="wide" data-a="card">${ic('plus')}Add a card</button>`+([...S.cards].reverse().map(c=>wordEntry(c.zh,`<span class="tag b${stage(c)?stage(c)<3?1:2:0}">${STAGES[stage(c)]}</span><button class="plain" data-a="card" data-id="${c.id}">Edit</button>`)).join('')||'<p>No words yet.</p>')},
find(){const s=song(R.id)||S.songs.find(x=>songWords(x).length);if(!s)return head('Find song words',R.back||'review')+`<div class="box"><b>Add lyrics first</b><p>Words you haven’t met yet show up here.</p><button class="primary wide" data-a="import">Add a song</button></div>`;R.id=s.id;const w=songWords(s).filter(x=>!cardFor(x)&&!S.known.includes(x)),[a,b]=mastery(s);
return head('Find song words',R.back||'review')+`<label>Song<select id="findSong">${opts(S.songs.filter(x=>songWords(x).length||x===s).map(x=>[x.id,esc(show(x.title))]),s.id)}</select></label><p>${w.length} new to you · ${a} of ${b} known well</p>${w.map(x=>wordEntry(x,`<button class="plain" data-a="know" data-w="${esc(x)}">Know it</button><button data-a="addWord" data-w="${esc(x)}" data-s="${s.id}" aria-label="Add ${esc(x)}">${ic('plus')}</button>`)).join('')||`<div class="box"><b>${songWords(s).length?'You’ve sorted every word in this song':'Add lyrics to find this song’s words'}</b></div>`}`},
recall(){const c=S.cards.find(x=>x.id===R.c);return head('Recall','review')+`<div class="box center"><p>${R.ok} of ${R.n} right</p><div class="meaning">${esc(c.en)}</div></div><div class="grid">${R.o.map(o=>`<button class="choice ${R.pick?(o===c.zh?'right':o===R.pick?'wrong':''):''}" data-a="pickAns" data-w="${esc(o)}">${esc(show(o))}</button>`).join('')}</div>${R.pick?`<p class="center"><b class="${R.pick===c.zh?'yes':'no'}">${R.pick===c.zh?'Right':'Not quite'}</b> · ${esc(show(c.zh))} ${esc(c.py)}</p><button class="primary wide" data-a="recall">Next word</button>`:''}`},
talk(){const c=S.cards.find(x=>x.id===R.c);return head('Use it in real life','review')+`<div class="bubble">${esc(R.p[0].replace('{w}',show(c.zh)))}<small>${esc(R.p[1].replace('{w}',c.en))}</small></div>${R.said?`<div class="bubble right">${esc(show(R.said))}<small>${R.said.includes(c.zh)?'You used '+esc(show(c.zh)):'Try again with '+esc(show(c.zh))+' in it'}</small></div>`:''}
<div class="box center"><div class="big">${esc(show(c.zh))}</div><span class="py">${esc(c.py)}</span><p>${esc(c.en)}</p><button class="primary mic" data-a="talkMic" aria-label="Speak">${ic('mic',32)}</button><p>Say a sentence with this word</p></div><form class="songSearch" data-f="talk"><input id="talkText" aria-label="Type a sentence" placeholder="Or type it here"><button class="primary">Send</button></form><button class="wide" data-a="talk">Another word</button>`}
};
/* say a card's word once, as soon as its Chinese shows */
function sayCard(){if(R.v!=='session'||R.heard||S.set.aloud!=='on'||!window.speechSynthesis)return;const c=S.cards.find(x=>x.id===R.q[0]);if(c&&(R.flip||S.set.first==='zh')){R.heard=true;speak(c.zh)}}
function render(keep){const y=scrollY;cancelAnimationFrame(raf);setRate(rateNow());if(!['karaoke','tap','fit','sing'].includes(R.v)&&!singKeeps()||R.v==='karaoke'&&!(song(R.id)||song(S.last)))M.pause();keepLook();
 /* every screen but these reads words, so it waits for the dictionary */
 const early=dictOn||['home','import','sing','shop','vouchers'].includes(R.v);if(!early)waitDict();$('#main').dataset.v=R.v;$('#main').innerHTML=early?V[R.v]():'';
 const tab={shop:'home',vouchers:'home',list:'music',edit:'music',import:'music',karaoke:'music',tap:'music',fit:'music',sing:'music',admin:'music',words:R.back?'progress':'review',find:R.back?'progress':'review',stats:'progress',mastery:'progress',calendar:'progress',scores:'progress',score:'progress',finds:'progress',settings:'progress',session:BOOK_VIEWS.includes(R.ret?.v)?'book':'review',recall:'review',talk:'review',...Object.fromEntries(BOOK_VIEWS.map(v=>[v,'book']))}[R.v]||R.v;
 $('#nav').innerHTML=[['music','Music','notes'],['book','Book','book'],['home','Home','home'],['review','Review','layers'],['progress','Me','me']].map(([v,t,i])=>`<button data-a="go" data-v="${v}" ${v===tab?'class="active" aria-current="page"':''}>${ic(i,28)}${t}</button>`).join('');
 scrollTo(0,keep?y:0);if(!early)return;sayCard();if(R.v==='karaoke'&&R.id)startKaraoke()}
const go=(v,x={})=>{R={v,...x};render()};

/* ---------- the open line; learn.js follows the song ---------- */
let cur=-1,userScroll=0;
const lineAt=(s,t)=>{let k=-1;s.lines.forEach((l,i)=>{if(l.t!=null&&l.t<=t+.02)k=i});return k};
A.addEventListener('playing',()=>{if(A.playbackRate!==rateNow())setRate(rateNow());const s=song(loaded);if(s){s.played=Date.now();if(A.duration&&!(Math.abs((s.dur||0)-A.duration)<.5))s.dur=A.duration;save()}});
A.addEventListener('loadedmetadata',()=>{if($('#seek'))$('#seek').max=A.duration});

/* ---------- speaking ---------- */
let rec=null;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function stopRec(){try{rec?.abort()}catch{}rec=null}
function listen(btn,cb){if(!SR)return toast('Voice input is not available in this browser. Try Chrome or Safari.');stopRec();speechSynthesis?.cancel();M.pause();const r=rec=new SR();r.lang='zh-TW';r.maxAlternatives=3;let got=false;btn?.classList.add('on');r.onresult=e=>{got=true;cb([...e.results[0]].map(x=>toTrad(x.transcript)))};r.onerror=e=>{got=true;if(e.error!=='aborted')toast(/not-allowed|audio|service/.test(e.error)?'Voice input is blocked here. Allow the microphone, or open Shells in Chrome.':'I didn’t hear that. Try again.')};r.onend=()=>{btn?.classList.remove('on');if(!got)toast('I didn’t hear that. Try again.')};try{r.start()}catch{toast('Voice input is not available here.')}}
const bare=p=>p.normalize('NFD').replace(/[\u0300-\u0307\u0309-\u036f]/g,'').normalize('NFC');
function score(target,heard){const T=[...target].filter(c=>HAN.test(c)),py=c=>look(c).syls[0]||c;const tp=seg(target).filter(x=>x.han).flatMap(x=>look(x.w).syls);let best=null;for(const h of heard){const hp=seg(h).filter(x=>x.han).flatMap(x=>look(x.w).syls);const n=tp.length,m=hp.length,d=Array.from({length:n+1},()=>Array(m+1).fill(0));const eq=(a,b)=>bare(a)===bare(b);
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=eq(tp[i],hp[j])?1+d[i+1][j+1]:Math.max(d[i+1][j],d[i][j+1]);const ok=[];let i=0,j=0;while(i<n&&j<m){if(eq(tp[i],hp[j])){ok[i]=1;i++;j++}else if(d[i+1][j]>=d[i][j+1])i++;else j++}const s=d[0][0]/(n||1);if(!best||s>best.s)best={s,ok,h}}
 return{...best,T,py}}
let speakTest=t=>{openSheet(`<h2>Say it</h2><div class="center"><p class="sentence" id="sayT">${esc(show(t))}</p><p class="py">${esc(linePy(t))}</p><div class="sound"><button class="round" data-a="say" data-t="${esc(t)}" aria-label="Listen">${ic('sound',22)}</button><button class="round" data-a="say" data-t="${esc(t)}" data-r="0.5" aria-label="Listen slowly">0.5×</button></div><button class="primary mic" data-a="testMic" data-t="${esc(t)}" aria-label="Speak">${ic('mic',32)}</button><p id="sayR">Listen first, then tap and say it.</p><small>This checks which syllables were understood, not your exact tones.</small></div>`)};

/* ---------- dialogs ---------- */
/* the word sheet is in word.js */
let wordDialog=()=>{};
let inkN=0;function ink(w){const c=$('#writer'),x=c.getContext('2d'),ch=[...show(w)];x.clearRect(0,0,520,520);x.fillStyle='#ad969f44';x.font='430px "Kaiti TC",KaiTi,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch[inkN%ch.length],260,275);inkN++;let on=false;const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*520/r.width,(e.clientY-r.top)*520/r.height]};c.onpointerdown=e=>{on=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...pt(e))};c.onpointermove=e=>{if(on){x.strokeStyle='#e21c6f';x.lineWidth=18;x.lineCap=x.lineJoin='round';x.lineTo(...pt(e));x.stroke()}};c.onpointerup=()=>on=false}
function cardDialog(id){const c=S.cards.find(x=>x.id===id)||{},f=(k,t,r)=>`<label>${t}<input id="c-${k}" value="${esc(c[k])}" ${r?'required':''}></label>`;openSheet(`<h2>${id?'Edit word':'Add word'}</h2><form data-f="card" data-id="${id||''}">${f('zh','Characters',1)}${f('py','Pinyin')}${f('en','English')}${f('ex','Example')}${f('expy','Example pinyin')}${f('exen','Translation')}${id?'':`<label>Bar<select id="c-bar">${opts([[0,'First time'],[1,'Seen before'],[2,'Know it well']],0)}</select></label>`}<button class="primary wide">Save word</button></form>${id?`<button class="plain wide deleteOption" data-a="delCard" data-id="${id}">Delete word</button>`:''}`);
 $('#c-zh').addEventListener('change',e=>{const z=e.target.value=toTrad(e.target.value.trim()),l=look(z);if(!$('#c-py').value)$('#c-py').value=l.py;if(!$('#c-en').value)$('#c-en').value=l.en})}
/* the line sheet is in word.js */
let studyDialog=()=>{};
let crop=null;function coverDialog(s){crop=null;openSheet(`<h2>Song cover</h2><div class="coverFrame" id="frame">${/^data:image\//.test(s.cover||'')?`<img alt="" style="width:100%" src="${esc(s.cover)}">`:ic('music',80)}</div><label id="zoomL" hidden>Zoom<input id="zoom" type="range" min="1" max="4" step="0.01" value="1"></label><label class="importSong">Choose a picture<input type="file" accept="image/*" data-c="cover"></label><button class="primary wide" data-a="saveCover" data-id="${s.id}" id="saveCover" disabled>Save cover</button>${s.cover?`<button class="plain wide" data-a="noCover" data-id="${s.id}">Use the default cover</button>`:''}`)}
function drawCrop(){const{img,c}=crop,k=Math.max(400/img.width,400/img.height)*crop.z,w=img.width*k,h=img.height*k;crop.x=Math.min(0,Math.max(400-w,crop.x));crop.y=Math.min(0,Math.max(400-h,crop.y));c.getContext('2d').drawImage(img,crop.x,crop.y,w,h)}

/* ---------- actions ---------- */
const PROMPTS=[['你最近有沒有想到「{w}」？','Has “{w}” come up for you lately?'],['用「{w}」說說你今天過得怎麼樣。','Use “{w}” to talk about your day.'],['跟朋友聊天的時候，你會怎麼用「{w}」？','How would you use “{w}” with a friend?'],['用「{w}」介紹一首你喜歡的歌。','Use “{w}” to describe a song you like.']];


async function setAudio(s,f){delete s.remote;remoteAudio.delete(s.id);await put('audio:'+s.id,f);s.audio=f.name;s.audV=uid();await put('audv:'+s.id,s.audV);hereAudio.add(s.id);s.dur=null;if(loaded===s.id)loaded=null;await useFileCover(s,f);try{navigator.storage?.persist?.()}catch{}}
const readImg=f=>new Promise((r,j)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});
const act={
go:d=>go(d.v,d.id?{id:d.id}:{...(d.v==='karaoke'&&R.id&&song(R.id)?{id:R.id}:{})}),close,import:()=>go('edit'),edit:d=>{close();go('edit',{id:d.id})},open:d=>{close();go('karaoke',{id:d.id})},pick(){M.pause();S.last=null;go('karaoke')},

say:d=>speak(d.t,+d.r||.85),testMic(d,b){$('#sayR').textContent='Listening…';listen(b,h=>{const r=score(d.t,h);let k=0;$('#sayT').innerHTML=[...d.t].map(c=>HAN.test(c)?`<span class="${r.ok[k++]?'yes':'no'}">${esc(show(c))}</span>`:esc(c)).join('');$('#sayR').innerHTML=`<b class="${r.s>=.8?'yes':'no'}">${Math.round(r.s*100)}%</b> · I heard ${esc(show(r.h))}`;const l=log();l.sing[1]++;if(r.s>=.8)l.sing[0]++;save()})},
card:d=>cardDialog(d.id),delCard(d){S.cards=S.cards.filter(c=>c.id!==d.id);save();close();toast('Word deleted')},
know(d){S.known=S.known.includes(d.w)?S.known.filter(x=>x!==d.w):[...S.known,d.w];save();if($('#dlg').open)close();render(true)},
addWord(d,b){const l=look(d.w),s=song(d.s),i=d.i!==undefined&&d.i!==''?+d.i:s?.lines.findIndex(x=>x.zh.includes(d.w))??-1,ln=s?.lines[i];if(!cardFor(d.w))S.cards.push(newCard({zh:d.w,py:l.py,en:l.en,song:s?.id||null,ex:ln?.zh.includes(d.w)?ln.zh:'',exen:ln?.zh.includes(d.w)?ln.en:''}));save();toast(`${show(d.w)} added to your cards`);if(d.stay){b.outerHTML='<span class="tag b2">Saved</span>';return}close();render(true)},
recall(){if(S.cards.length<2)return toast('Add at least 2 cards first.');const pool=S.cards.filter(c=>c.id!==R.c),c=pool[Math.floor(Math.random()*pool.length)],n=[...c.zh].length,o=new Set([c.zh]);for(const x of shuffle(S.cards))if(o.size<4&&x.en!==c.en)o.add(x.zh);const ks=o.size<4?[...D.keys()].filter(k=>[...k].length===n):[];while(o.size<4)o.add(ks[Math.floor(Math.random()*ks.length)]);go('recall',{c:c.id,o:shuffle([...o]),n:R.v==='recall'?R.n:0,ok:R.v==='recall'?R.ok:0})},
pickAns(d){if(R.pick)return;R.pick=d.w;const ok=d.w===S.cards.find(c=>c.id===R.c).zh;R.n++;if(ok)R.ok++;const l=log();l.recall[1]++;if(ok)l.recall[0]++;save();render(true)},
talk(){if(!S.cards.length)return toast('Add a card first.');const p=S.cards.filter(c=>c.id!==R.c);const l=p.length?p:S.cards;go('talk',{c:l[Math.floor(Math.random()*l.length)].id,p:PROMPTS[Math.floor(Math.random()*4)]})},talkMic:(d,b)=>listen(b,h=>said(h[0])),
study:()=>studyDialog(song(R.id),Math.max(0,cur)),studyAt:d=>{setLine(song(R.id),+d.i,true);studyDialog(song(R.id),+d.i)},
nudge(d){const l=song(R.id).lines[cur];if(l?.t==null)return;l.t=Math.max(0,+(l.t+ +d.n).toFixed(2));if(l.e!=null)l.e=+(l.e+ +d.n).toFixed(2);timed(cur)},stamp(){const s=song(R.id),l=s.lines[cur];if(!l)return;const len=l.e!=null&&l.t!=null?l.e-l.t:null;l.t=+M.t.toFixed(2);l.e=len?+(l.t+len).toFixed(2):null;timed(cur)},
async auto(){toast('Listening to your song…');try{await autoTime(R.id);R.fix=true;render(true);toast('Timing estimated')}catch(e){toast(e.message||'This file could not be read.')}},
tap(){M.pause();go('tap',{id:R.id,i:-1})},tapNow(){const s=song(R.id);if(!R.on){R.on=true;M.t=0;R.old=s.lines.map(l=>[l.t,l.e]);M.play();return render(true)}R.i++;const t=+Math.max(0,M.t-.12).toFixed(2);s.lines[R.i].t=t;s.lines[R.i].e=null;if(R.i>=s.lines.length-1){s.est=false;save();toast('Every line is timed');M.t=0;return go('karaoke',{id:s.id})}render(true)},tapUndo(){const s=song(R.id);[s.lines[R.i].t,s.lines[R.i].e]=R.old[R.i];R.i--;M.t=Math.max(0,(s.lines[R.i]?.t??3)-3);render(true)},
askDel(d){openSheet(`<h2>Delete ${esc(show(song(d.id).title))}?</h2><p>This removes its audio, lyrics and timing. Your saved words stay.</p><div class="grid"><button data-a="close">Keep it</button><button class="danger" data-a="delSong" data-id="${d.id}">Delete song</button></div>`)},
async delSong(d){if(loaded===d.id){A.pause();loaded=null}hereAudio.delete(d.id);await del('audio:'+d.id);await del('audv:'+d.id);{const r=song(d.id)?.remote;for(const k of['mel:'+d.id,'stem:inst:'+d.id,'stem:voc:'+d.id,...(r?['linked:'+r]:[])])await del(k)}S.songs=S.songs.filter(s=>s.id!==d.id);S.playlists.forEach(p=>p.songs=p.songs.filter(x=>x!==d.id));if(S.last===d.id)S.last=null;save();close();toast('Song deleted')},
cover:d=>coverDialog(song(d.id)),saveCover(d){const s=song(d.id);s.cover=crop.c.toDataURL('image/jpeg',.82);s.autoCover=false;save();close();render(true)},noCover(d){const s=song(d.id);delete s.cover;s.autoCover=false;save();close();render(true)},
async backup(){const name=`shells-backup-${today()}.json`,data=JSON.stringify(S);const dl=window.claude?.use?await window.claude.use('downloads'):null;if(dl){try{await dl.save({filename:name,data});toast('Backup saved')}catch{toast('The backup was not saved.')}return}if(window.claude?.use)return toast('Downloads are not available here.');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;a.click()},
licenses:()=>openSheet('<h2>Data and licenses</h2><p>Dictionary: CC-CEDICT, CC BY-SA 4.0, trimmed, with Taiwan readings used where listed.</p><p>Listening: a small Chinese speech model from k2-fsa sherpa-onnx, Apache 2.0, run with ONNX Runtime Web, MIT.</p><p>Stroke order: Hanzi Writer, MIT, with data from Make Me a Hanzi, Arphic Public License.</p><p>Character conversion: OpenCC and opencc-js, Apache 2.0 and MIT.</p><p>Font: Nunito, SIL Open Font License. Icons: Lucide, ISC.</p><p>Lyrics you look up come from LRCLIB. Automatic translations come from MyMemory. </p><p>Songs and lyrics you add stay in this browser, and in your own Google Drive if you connect it.</p>')};
const label=(s,i)=>{const b=$(`#lyrics .num[data-i="${i}"]`);if(b&&s.lines[i].t!=null)b.textContent=clock(s.lines[i].t)};
const timed=i=>{const s=song(R.id);save();label(s,i);toast(`Line starts at ${s.lines[i].t.toFixed(2)}s`)};
function said(t){R.said=t;render(true)}
const form={
async song(){const b=$('#saveSong');b.disabled=true;b.textContent='Saving…';const old=song(R.id),s=old||{id:uid(),lines:[]},p=parseLyrics($('#f-ly').value),keep=$('#f-keep').checked,pool=[...s.lines];
 s.lines=p.lines.map((l,i)=>{const k=pool.findIndex(o=>o&&o.zh===l.zh),o=k>=0?pool[k]:null;if(k>=0)pool[k]=null;return{...l,en:l.en||o?.en||'',mt:l.en?undefined:o?.mt,py:o?.py,c:l.c||(keep?o?.c:undefined),cc:!l.c&&keep?o?.cc:undefined,a:keep?o?.a:undefined,t:keep?l.t??o?.t??null:null,e:keep?l.e??(l.t==null||o&&Math.abs(l.t-o.t)<.02?o?.e:null)??null:null}});
 s.title=toTrad($('#f-ti').value.trim());s.artist=$('#f-ar').value.trim();s.link=$('#f-li').value.trim()||(ytOf(s.link)?s.link:'');try{if(R.file)await setAudio(s,R.file)}catch{toast('There is not enough space for this audio file.')}if(!old)S.songs.push(s);
 if(!s.audio&&s.lines.length&&s.lines.every(l=>l.t==null)&&s.times?.length===s.lines.length)s.lines.forEach((l,i)=>[l.t,l.e]=s.times[i]);await save();
 if(s.audio&&partly(s)){b.textContent='Timing your lyrics…';try{await autoTime(s.id);toast('Timing estimated. Use Fix lyric timing if a line is off.')}catch{toast('This file could not be read. Try an MP3.')}}go('karaoke',{id:s.id})},
card(f){const v=k=>$('#c-'+k).value.trim(),o={zh:toTrad(v('zh')),py:v('py'),en:v('en'),ex:toTrad(v('ex')),expy:v('expy'),exen:v('exen')},id=f.dataset.id,dup=cardFor(o.zh);if(dup&&dup.id!==id)return toast('That word is already in your cards.');const l=look(o.zh);o.py||=l.py;o.en||=l.en;if(id)Object.assign(S.cards.find(c=>c.id===id),o);else{const b=+$('#c-bar').value;S.cards.push(newCard({...o,...(b?{reps:1,ivl:b===1?3:14,due:Date.now()+(b===1?1:14)*DAY}:{})}))}save();close();toast('Word saved');render(true)},
line(f){const s=song(R.id),l=s.lines[+f.dataset.i];{const en=$('#l-en').value.trim();if(en!==l.en){l.en=en;delete l.mt;delete s.mtTried}}l.py=$('#l-py').value.trim();for(const c of S.cards)if(c.ex===l.zh)c.exen=l.en;save();setLine(s,+f.dataset.i);toast('Translation saved')},
talk(){const v=$('#talkText').value.trim();if(v)said(toTrad(v))}};
const pickFile={
async lyricFile(f){const p=parseLyrics(await f[0].text(),f[0].name);$('#f-ly').value=stampText(p);if(!$('#f-ti').value)$('#f-ti').value=p.title;if(!$('#f-ar').value)$('#f-ar').value=p.artist;toast(p.lines.length+' lines imported')},
audio(f){R.file=f[0];$('#audName').textContent=f[0].name;if(!$('#f-ti').value){const p=parseLyrics('',f[0].name);$('#f-ti').value=p.title;$('#f-ar').value||=p.artist}},
async audioNow(f){const s=song(R.id);try{await setAudio(s,f[0]);await save()}catch{return toast('There is not enough space for this audio file.')}R.gone=false;tried.delete(s.id);if(partly(s)){toast('Timing your lyrics…');try{await autoTime(s.id)}catch{toast('This file could not be read. Try an MP3.')}}render()},
async bulk(fs){for(const f of fs){const p=parseLyrics(await f.text(),f.name),o=S.songs.find(s=>s.title===p.title);o?Object.assign(o,{lines:p.lines,artist:o.artist||p.artist}):S.songs.push({id:uid(),title:p.title,artist:p.artist,lines:p.lines})}save();render();toast(fs.length+(fs.length===1?' song':' songs')+' imported')},
async cover(f){try{const img=await readImg(f[0]),c=document.createElement('canvas');c.width=c.height=400;crop={img,c,z:1,x:0,y:0};const k=Math.max(400/img.width,400/img.height);crop.x=(400-img.width*k)/2;crop.y=(400-img.height*k)/2;$('#frame').replaceChildren(c);$('#zoomL').hidden=false;$('#saveCover').disabled=false;drawCrop();let p=null;c.onpointerdown=e=>{p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!p)return;const q=400/c.clientWidth;crop.x+=(e.clientX-p[0])*q;crop.y+=(e.clientY-p[1])*q;p=[e.clientX,e.clientY];drawCrop()};c.onpointerup=()=>p=null;$('#zoom').oninput=e=>{const r=e.target.value/crop.z;crop.x=200-(200-crop.x)*r;crop.y=200-(200-crop.y)*r;crop.z=+e.target.value;drawCrop()}}catch{toast('That picture could not be opened.')}},
async restore(f){try{const n=JSON.parse(await f[0].text());if(!Array.isArray(n.songs)||!Array.isArray(n.cards)||!n.set)throw 0;openSheet(`<h2>Restore this backup?</h2><p>It has ${n.songs.length} songs and ${n.cards.length} words, and replaces what is here now.</p><div class="grid"><button data-a="close">Cancel</button><button class="primary" id="doRestore">Restore</button></div>`);$('#doRestore').onclick=async()=>{const b=fresh();S={...b,...n,set:readSet(n.set)};for(const s of S.songs){s.id=String(s.id).replace(/[^\w-]/g,'');if(s.audio&&!s.driveId&&!await get('audio:'+s.id))s.audio=null}for(const x of[...S.cards,...S.playlists])x.id=String(x.id).replace(/[^\w-]/g,'');for(const s of S.songs)if(s.driveId)s.driveId=String(s.driveId).replace(/[^\w-]/g,'');await primeSync();await writeState();save.after?.();close();go('progress');toast('Backup restored')}}catch{toast('That file is not a Shells backup.')}}};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;act[b.dataset.a]?.({...b.dataset},b)});
/* iPhones ignore a tap on a slider unless it lands on the handle, so the song bars follow the finger themselves */
{const BARS='#sgSeek,#seek,#pSeek';let bar=null,finger=null;const to=x=>{const r=bar.getBoundingClientRect(),v=bar.min*1+Math.max(0,Math.min(1,(x-r.left)/r.width))*(bar.max-bar.min);bar.value=v;bar.dispatchEvent(new Event('input',{bubbles:true}))},mine=e=>[...e.changedTouches].find(t=>t.identifier===finger);
 const end=e=>{if(!bar||!mine(e))return;const b=bar;bar=null;b.dispatchEvent(new Event('change',{bubbles:true}))};
 document.addEventListener('touchstart',e=>{const b=e.target.closest?.(BARS);if(!b||b.disabled||bar?.isConnected)return;e.preventDefault();bar=b;finger=e.changedTouches[0].identifier;to(e.changedTouches[0].clientX)},{passive:false});
 document.addEventListener('touchmove',e=>{const t=bar&&mine(e);if(t){e.preventDefault();to(t.clientX)}},{passive:false});
 document.addEventListener('touchend',end);document.addEventListener('touchcancel',end)}
document.addEventListener('submit',e=>{e.preventDefault();form[e.target.dataset.f]?.(e.target)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.c&&t.files?.length){pickFile[t.dataset.c]([...t.files],t);if(t.dataset.c==='songs')t.value=''}else if(t.dataset.set){const k=t.dataset.set;S.set[k]=/^\d+$/.test(t.value)?+t.value:t.value;save();render(true)}else if(t.id==='findSong')go('find',{id:t.value,...(R.back?{back:R.back}:{})})});
document.addEventListener('input',e=>{if(R.v==='edit'&&/^f-/.test(e.target.id))(R.draft??={})[e.target.id]=e.target.type==='checkbox'?e.target.checked:e.target.value});
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('#dlg').open)return;if(R.v==='karaoke'&&e.key===' '&&e.target.tagName!=='BUTTON'&&$('#playBtn')){e.preventDefault();act.play()}});

/* ---------- start ---------- */
async function start(d){idb=await openDB();await openBooks();try{const s=await get('state');if(s){const b=fresh();S={...b,...s,set:readSet(s.set)}}}catch{}
 if(d?.v&&V[d.v]&&!['session','recall','talk','tap','sing'].includes(d.v))R=d;await primeSync();await findAudio();render();afterStart();fillCovers();openApp()}
window.claude?.hot?.snapshot?.(()=>({v:R.v,id:R.id,q:typeof R.q==='string'?R.q:undefined,draft:R.draft}));
addEventListener('DOMContentLoaded',()=>{window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});});
