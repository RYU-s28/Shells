'use strict';
/* Textbooks, in the Book tab: the book, its lessons, dialogues, reading, speaking and word sheets. Exercises and quizzes are in lesson.js.
   Bundled books are standalone assets. A word has one card however many places it shows up in, so a lesson, a song and a saved sentence all share one review schedule. */
let BOOKS=[];
const bookBy=id=>BOOKS.find(b=>b.id===id),lessonBy=(b,n)=>b?.lessons.find(l=>l.n===+n);
const lessonId=l=>String(l.id??l.n),vocabId=w=>w;
/* what was finished, by lesson, part and step: done['1.d1.listen']. Only the first time is kept, so two devices can simply be joined */
const prog=id=>{const p=(S.books??={})[id]??={};p.on??={};p.done??={};p.fill??={};return p};
const wons=()=>S.won??={},keptOf=()=>S.kept??={};
const bkSet=(()=>{let o={};try{o=JSON.parse(ls('shells-book')||'{}')}catch{}return{py:true,en:false,rate:.8,shelf:'all',...o}})(),keepSet=()=>ls('shells-book',JSON.stringify(bkSet));
const txt=o=>o.w.join(''),n2=n=>pad(n);

/* ---------- bringing a book in ---------- */
function checkBook(raw){const b=JSON.parse(raw);if(b?.shellbook!==1||!/^[\w-]{1,60}$/.test(b.id)||!Array.isArray(b.lessons)||!b.lex||typeof b.lex!=='object')throw Error('shape');
 const ids=new Set();for(const l of b.lessons){l.n=+l.n;l.id=String(l.id??l.n);if(!l.n||!/^[\w-]{1,60}$/.test(l.id)||ids.has(l.id)||!l.soon&&(!Array.isArray(l.d)||!l.r||!l.s))throw Error('shape');ids.add(l.id)}return b}
const storeBooks=()=>put('books',BOOKS);
async function takeBook(b){BOOKS=[...BOOKS.filter(x=>x.id!==b.id),b];sentCache.clear();bookWords=null;await storeBooks();try{navigator.storage?.persist?.()}catch{}}
pickFile.book=async f=>{const file=f[0];if(/\.pdf$/i.test(file.name)||file.type==='application/pdf')return openSheet(`<h2>This is the scanned book</h2><p>Shells can’t find the lessons in a scan by itself. Choose the lesson file that was made from it. Its name ends in <b>.shellbook</b>.</p><button class="primary wide" data-a="close">OK</button>`,'wordSheet');
 let b;try{b=checkBook(await file.text())}catch{return toast('That file is not a Shells book.')}try{await takeBook(b)}catch{return toast('There is not enough space for this book.')}prog(b.id).added=Date.now();save();go('book',{b:b.id});toast(`${b.title} is ready`)};
act.bkRemove=d=>{const b=bookBy(d.b);if(b)openSheet(`<h2>Remove ${esc(b.title)}?</h2><p>Your cards, progress and shells stay. You can import the book again later.</p><div class="grid"><button data-a="close">Keep it</button><button class="danger" data-a="bkGone" data-b="${b.id}">Remove</button></div>`)};
act.bkGone=async d=>{BOOKS=BOOKS.filter(b=>b.id!==d.b);bookWords=null;prog(d.b).gone=Date.now();await storeBooks();save();close();go('book')};
const hereBook=id=>{const p=S.books?.[id]||{};return!((p.gone||0)>(p.added||0))};
/* The person's own Drive can carry imported books to their other devices. */
syncBooks=async(dir,only)=>{const files=await list(prop('shells','book'));let n=0;for(const f of files){const id=f.appProperties.book,v=+f.appProperties.v||0,mine=bookBy(id);if(!only&&!hereBook(id)){await trash(f.id);continue}if(mine&&(mine.v||0)>=v)continue;try{await takeBook(checkBook(await(await api(`${DRIVE}/files/${clean(f.id)}?alt=media`)).text()));n++}catch(e){if(!tok)throw e}}
 if(!only)for(const b of BOOKS){const f=files.find(x=>x.appProperties.book===b.id);if(f&&(+f.appProperties.v||0)>=(b.v||0))continue;await upload({name:b.title+'.shellbook',appProperties:{shells:'book',book:b.id,v:String(b.v||0)},...(f?{}:{parents:[dir]})},new Blob([JSON.stringify(b)],{type:'application/json'}),f?.id);n++}return n};
async function openBooks(){const saved=await get('books');if(Array.isArray(saved))BOOKS=saved;
 try{const r=await fetch('assets/books/shidai-1.shellbook',{cache:'no-cache'});if(!r.ok)throw Error(`Bundled book request failed (${r.status}).`);const b=checkBook(await r.text()),mine=bookBy(b.id);if(!mine||JSON.stringify(mine)!==JSON.stringify(b))await takeBook(b)}
 catch(e){if(!bookBy('shidai-1')){console.error('Could not load the bundled book.',e);toast('The built-in book could not be loaded. Connect to the internet and try again.');return}if(navigator.onLine){console.error('Could not check for bundled book updates.',e);toast('Could not check for book updates. Your saved book is still available.')}}
}
{const before=merge;merge=r=>{before(r);
 for(const[id,v]of Object.entries(r.books||{})){if(!/^[\w-]{1,60}$/.test(id)||!v||typeof v!=='object')continue;const p=prog(id),cut=p.reset??={};for(const[n,t]of Object.entries(v.reset||{}))cut[n]=Math.max(cut[n]||0,+t||0);for(const[k,t]of Object.entries(v.done||{})){const lid=k.split('.')[0];p.done[k]=Math.min(p.done[k]>(cut[lid]||0)?p.done[k]:Infinity,+t>(cut[lid]||0)?+t:Infinity)}for(const k in p.done){const lid=k.split('.')[0];if(!(p.done[k]<Infinity&&p.done[k]>(cut[lid]||0)))delete p.done[k]}for(const[k,t]of Object.entries(v.on||{}))if(Math.abs(+t||0)>Math.abs(p.on[k]||0))p.on[k]=+t;for(const k of['added','gone','seen'])if((+v[k]||0)>(p[k]||0)){p[k]=+v[k];if(k==='seen'){p.at=v.at;p.pos={...p.pos,...v.pos}}}p.pos={...v.pos,...p.pos};p.fill={...v.fill,...p.fill}}
 for(const[k,n]of Object.entries(r.won||{}))wons()[k]=Math.max(wons()[k]||0,+n||0);
 for(const[k,o]of Object.entries(r.kept||{}))if(o&&(+o.at||0)>(keptOf()[k]?.at||0))keptOf()[k]=o}}

/* ---------- words ---------- */
let bookWords=null;
/* the first lesson a word is taught in */
function whereOf(w){if(!bookWords){bookWords=new Map();for(const b of BOOKS)for(const l of b.lessons)if(!l.soon)for(const s of partsOf(l))for(const x of s.words||[])if(!bookWords.has(vocabId(x)))bookWords.set(vocabId(x),{b,l,s})}return bookWords.get(vocabId(w))}
const partsOf=l=>[...l.d.map((d,i)=>({k:'d'+(i+1),no:i+1,title:d.title,sub:`Dialogue ${i+1}`,words:d.words,d,steps:[['listen','聽對話','Listen'],['words','學單字','Words'],['gram','學文法','Grammar'],['role','練習','Try a role']]})),
 {k:'r',no:l.d.length+1,title:l.r.zh,en:l.r.en,sub:'Reading',words:l.r.words,steps:[['read','讀短文','Read'],['words','學單字','Words'],['write','寫漢字','Write']]},
 {k:'s',icon:'flagUp',title:l.s.title,sub:'Speaking',steps:[['say','開口說','Speak']]},{k:'v',icon:'tick',title:'Review and earn rewards',sub:'Lesson challenge',steps:[['cards','複習單字','Flashcards'],['quiz','小測驗','Quiz'],['exam','模擬考','Mock exam']]}];
P.flagUp='<path d="M6 21V4.500" stroke-width="2.600"/><path fill="currentColor" d="M7 5c4-2 6 1.500 12 0-1.500 2.500-1.500 4.500 0 7-6 1.500-8-2-12 0z"/>';
const partBy=(l,k)=>partsOf(l).find(p=>p.k===k),wordsIn=(l,k)=>k?partBy(l,k).words||[]:partsOf(l).flatMap(p=>p.words||[]);
const lexOf=(b,w)=>{const x=b.lex[w];return x?{p:x[0].split(' '),en:x[1],pos:x[2]}:null};
const joinPy=p=>p.map((s,i)=>i&&/^[aeo]/i.test(bare(s))?'’'+s:s).join('').replace(/’/g,"'");
const pyIn=(b,w)=>lexOf(b,w)?joinPy(lexOf(b,w).p):cardFor(w)?.py||look(w).py,enIn=(b,w)=>lexOf(b,w)?.en||look(w).en;
const begun=w=>S.known.includes(w)||cardFor(w)?.reps>0,mastered=w=>S.known.includes(w)||stage(cardFor(w))>=3;
/* every sentence of a book, to find examples */
const sentCache=new Map();
function sentences(b){if(sentCache.has(b.id))return sentCache.get(b.id);const out=[];for(const l of b.lessons)if(!l.soon){const add=(o,k)=>out.push({o,z:txt(o),en:o.en,n:l.n,k});l.d.forEach((d,i)=>{d.ex.forEach(o=>add(o,'d'+(i+1)));d.lines.forEach(o=>add(o,'d'+(i+1)))});l.r.ex.forEach(o=>add(o,'r'));l.r.text.forEach(o=>add(o,'r'));l.d.forEach((d,i)=>d.grammar.forEach(g=>[g.a,g.b].forEach(o=>add(o,'d'+(i+1)))))}sentCache.set(b.id,out);return out}
function sentencesWith(b,w){const hit=sentences(b).filter(s=>s.o.w.includes(w)),l=hit.length?hit:sentences(b).filter(s=>s.z.includes(w)),at=whereOf(w);return at?.b===b?[...l.filter(s=>s.n===at.l.n&&s.k===at.s.k),...l.filter(s=>s.n!==at.l.n||s.k!==at.s.k)]:l}
function addBookCard(b,w,ex){let c=cardFor(w);const at=whereOf(w);if(!c){const s=ex||sentencesWith(b,w)[0];S.cards.push(c=newCard({zh:w,py:pyIn(b,w),en:enIn(b,w),ex:s?.z||'',expy:s?.o.p.join(' ')||'',exen:s?.en||''}))}
 if(!c.book)Object.assign(c,{book:b.id,les:at?.l.n||+R.n||0});return c}
{const before=act.addWord;act.addWord=(d,b)=>{const c=cardFor(d.w);if(c&&!c.song&&d.s)c.song=d.s;before(d,b)}}
/* words of every song, each with the first line it is in */
let songKey='',songIdx=new Map();
function songsWith(w){const key=S.songs.length+'|'+S.songs.reduce((a,s)=>a+s.lines.length+(s.mod||0),0)+dictOn;if(key!==songKey){songKey=key;songIdx=new Map();const seen=new Set();for(const s of S.songs)s.lines.forEach((l,i)=>{for(const x of seg(l.zh)){if(!x.han)continue;const k=s.id+x.w;if(seen.has(k))continue;seen.add(k);songIdx.has(x.w)?songIdx.get(x.w).push({s,i}):songIdx.set(x.w,[{s,i}])}})}
 return[...songIdx.get(w)||[]].sort((a,b)=>(b.s.played||0)-(a.s.played||0))}
const played=s=>!!(s.played||Object.keys(s.plays||{}).length);
const songBox=(w,py)=>{const l=songsWith(w),x=l[0];return x?`<section class="bkSong"><h3>${ic('notes',21)}${played(x.s)?'You’ve heard this word before!':'This word is in a song'}</h3><p><b lang="zh-Hant">${esc(show(w))}</b> · ${esc(py)}</p><p>Found in <b lang="zh-Hant">${esc(show(x.s.title))}</b> — ${esc(x.s.artist||'Unknown artist')}${l.length>1?` and ${l.length-1} more`:''}</p><button data-a="bkSing" data-id="${x.s.id}" data-i="${x.i}">Practice with song</button></section>`:''};
act.bkSing=d=>{hush();close();go('karaoke',{id:d.id});const s=song(d.id);if(s&&d.i)setTimeout(()=>{if(R.v==='karaoke'&&R.id===d.id)setLine(s,+d.i,true)},60)};
/* the lesson and saved sentences a word is in, on the sheet that songs and cards open */
function placesOf(w){const at=whereOf(w),songs=songsWith(w).slice(0,3),k=Object.values(keptOf()).filter(o=>!o.off&&o.zh?.includes(w)).slice(-3),li=(i,t,s,a='')=>`<${a?'button':'div'} class="bkPlace" ${a}>${ic(i,20)}<span><b lang="zh-Hant">${esc(show(t))}</b><small>${s}</small></span></${a?'button':'div'}>`;
 const out=[at&&li('book',at.b.title,`Lesson ${at.l.n} · ${esc(at.s.sub)}`,`data-a="bkLesson" data-b="${at.b.id}" data-n="${at.l.n}"`),...songs.map(x=>li('notes',x.s.title,esc(x.s.artist||'Song'),`data-a="bkSing" data-id="${x.s.id}" data-i="${x.i}"`)),...k.map(o=>li(o.k==='mine'?'talk':'ribbon',o.zh,o.k==='mine'?'Your own sentence':'Saved sentence'))].filter(Boolean);
 return out.length?`<h3>Where you meet it</h3><div class="bkPlaces">${out.join('')}</div>`:''}
{const before=wordDialog;wordDialog=(w,i)=>{hush();before(w,i);$('#wAsk')?.insertAdjacentHTML('beforebegin',placesOf(w))}}
/* cards show sentences from the book, saved ones and the person's own next to song lines */
{const before=examples;examples=c=>{const l=before(c),out=[],add=x=>{if(x.zh&&!out.some(o=>o.zh===x.zh))out.push(x)},at=whereOf(c.zh);if(l[0]?.zh===c.ex)add(l[0]);for(const o of Object.values(keptOf()))if(!o.off&&o.zh?.includes(c.zh))add({zh:o.zh,en:o.en||''});if(at)for(const s of sentencesWith(at.b,c.zh).slice(0,4))add({zh:s.z,en:s.en});l.forEach(add);return out}}

/* ---------- shells ---------- */
const WINS={talk:[15,'Dialogue complete'],set:[25,'Vocabulary set mastered'],gram:[20,'Grammar complete'],say:[30,'Speaking challenge finished'],test:[50,'Lesson test passed'],perfect:[100,'Perfect score'],lesson:[100,'Lesson mastered'],book:[500,'Book finished'],day:[10,'Daily review']};
function win(key,kind){if(wons()[key])return 0;wons()[key]=WINS[kind][0];return WINS[kind][0]}
/* a lesson passed with the skip test counts as finished. Its words still have to be learned to be mastered */
const testedOut=(b,l)=>!!prog(b.id).done[lessonId(l)+'.v.out'];
const stepDone=(b,l,p,k)=>testedOut(b,l)||(k==='words'?p.words.every(begun):k==='cards'?wordsIn(l).every(begun):!!prog(b.id).done[`${lessonId(l)}.${p.k}.${k}`]);
const allDone=(b,l)=>!l.soon&&partsOf(l).every(p=>p.steps.every(s=>stepDone(b,l,p,s[0])));
/* gives every reward that is due and not given yet, and says so */
function checkWins(quiet){let n=0;const why=[],give=(key,k)=>{const x=win(key,k);if(x){n+=x;why.push(WINS[k][1])}};
 for(const b of BOOKS){const d=prog(b.id).done;for(const l of b.lessons){if(l.soon)continue;const lid=lessonId(l),at=`${b.id}:${lid}.`;for(const p of partsOf(l)){if(p.d){if(d[`${lid}.${p.k}.listen`]&&d[`${lid}.${p.k}.role`])give(at+p.k+'.talk','talk');if(d[`${lid}.${p.k}.gram`])give(at+p.k+'.gram','gram')}if(p.words?.every(mastered))give(at+p.k+'.set','set')}
  if(d[lid+'.s.say'])give(at+'say','say');if(d[lid+'.v.pass'])give(at+'test','test');if(d[lid+'.v.perfect'])give(at+'perfect','perfect');if(allDone(b,l)&&wordsIn(l).every(mastered))give(at+'lesson','lesson')}
  if(b.lessons.every(l=>l.soon&&l.note||wons()[`${b.id}:${l.n}.lesson`]))give(b.id+':book','book')}
 if(n){save();if(!quiet)setTimeout(()=>toast(`+${n} shells · ${why.join(', ')}`),350)}return n}
function finishStep(b,n,k,quiet){const d=prog(b).done,key=lessonId(lessonBy(bookBy(b),n)||{n})+'.'+k;if(!d[key]){d[key]=Date.now();save()}return checkWins(quiet)}
{const before=washUp;washUp=()=>{const f=before();const day=win('day:'+today(),'day');f.shells+=day;f.day=day;checkWins();return f}}

/* ---------- saved pages and sentences ---------- */
const keepBtn=(key,o,c='')=>`<button class="plain bkKeep ${c}" data-a="bkKeep" data-k="${esc(key)}" data-o="${esc(JSON.stringify(o))}" aria-pressed="${!!keptOf()[key]&&!keptOf()[key].off}" aria-label="Bookmark">${ic('ribbon',c?20:26)}</button>`;
act.bkKeep=(d,b)=>{const k=keptOf(),on=k[d.k]&&!k[d.k].off;k[d.k]=on?{off:1,at:Date.now()}:{...JSON.parse(d.o),at:Date.now()};save();b.setAttribute('aria-pressed',!on);if(R.v==='kept')return render(true);toast(on?'Bookmark removed':'Saved in Books')};
const lineKey=z=>'line:'+z,pageBtn=(b,n,k,t)=>keepBtn(`page:${b}:${n}.${k}`,{k:'page',b,n,s:k.split('.')[0],step:k.split('.')[1],t});
V.kept=()=>{const all=Object.entries(keptOf()).filter(([,o])=>!o.off).sort((a,b)=>b[1].at-a[1].at),pages=all.filter(([,o])=>o.k==='page'&&bookBy(o.b)),line=(k,o)=>`<div class="bkSaved"><button class="plain" data-a="rvSay" data-t="${esc(o.zh)}" aria-label="Hear it">${ic('waves',24)}</button><span><b lang="zh-Hant">${esc(show(o.zh))}</b><small>${esc(o.en||'')}</small></span>${keepBtn(k,o,'sm')}</div>`,sec=(t,l)=>l.length?`<h2>${t}</h2>${l.join('')}`:'';
return bkHead('Saved','bkShelf')+(all.length?sec('Pages',pages.map(([,o])=>`<button class="bkGo" data-a="bkStep" data-b="${o.b}" data-n="${o.n}" data-s="${o.s}" data-k="${o.step}">${ic('ribbon',22)}<span><b>${esc(o.t)}</b><small>Lesson ${o.n}</small></span>${ic('right',20)}</button>`))+sec('Sentences',all.filter(([,o])=>o.k==='line').map(([k,o])=>line(k,o)))+sec('Your own sentences',all.filter(([,o])=>o.k==='mine').map(([k,o])=>line(k,o))):'<p>Bookmark a page or a sentence and it shows up here.</p>')};

/* ---------- the Review tab ---------- */
const SHELF={all:()=>true,songs:c=>!!c.song,books:c=>!!c.book};
const dueIn=f=>S.cards.filter(c=>c.reps&&c.due<=Date.now()&&f(c)).sort((a,b)=>a.due-b.due),freshIn=f=>S.cards.filter(c=>!c.reps&&f(c));
act.review=d=>{const f=SHELF[d?.k]||SHELF.all,q=[...dueIn(f),...freshIn(f).slice(0,newLeft())];q.length?startCards(q,false,null):toast('No cards are ready yet.')};
act.bkTab=d=>{bkSet.shelf=d.k;keepSet();go('review')};act.bkShelf=()=>go('shelf');
const shelfPill=(k,t)=>`<button data-a="bkTab" data-k="${k}" aria-pressed="${bkSet.shelf===k}">${t}</button>`;
V.review=()=>{const k=bkSet.shelf in SHELF?bkSet.shelf:'all',f=SHELF[k],mine=S.cards.filter(f),n=dueIn(f).length+Math.min(newLeft(),freshIn(f).length);
return`<div class="flex pHead"><h1>Review</h1><button class="plain" data-a="rvSettings" aria-label="Review settings">${ic('gear',29)}</button></div><div class="bkPills" role="group" aria-label="Which words">${shelfPill('all','All')}${shelfPill('songs','Songs')}${shelfPill('books','Books')}</div>
<section class="bkHero"><div class="bkScene">${ART.hero()}</div><h2>${n?`${n} ${n===1?'word':'words'} due`:mine.length?'All caught up':'No words yet'}</h2>${n?`<button class="primary" data-a="review" data-k="${k}">Review now</button>`:mine.length?`${k==='all'?`<p>${nextBack()||''}</p>`:''}<button class="primary" data-a="practice" data-k="${k}">Review anyway</button>`:k==='books'?BOOKS.length?`<button class="primary" data-a="bkOpen" data-b="${BOOKS[0].id}">Pick a lesson</button>`:'':'<button class="primary" data-a="go" data-v="find">Find words</button>'}</section>${{all:shelfAll,songs:shelfSongs,books:shelfBooks}[k]()}`};
const shelfAll=()=>{const c=[...S.cards].reverse(),count=k=>S.cards.filter(x=>inSet(k,x)).length,extra=(i,t,v,a,x)=>v===0?'':row(i,t,v??'',a,x);
return`<button class="row pWords" data-a="go" data-v="words">${ic('lib',27)}<span><b>My words</b></span><b class="n">${S.cards.length}</b>${ic('right',19)}</button>
<div class="grid pAdd"><button data-a="card">${ic('plus',22)}Add card</button><button data-a="go" data-v="find">${ic('music',22)}From songs</button></div>
${c.slice(0,3).map(x=>`<button class="row pWord" data-a="word" data-w="${esc(x.zh)}"><b lang="zh-Hant">${esc(show(x.zh))}</b><span>${esc(brief(x))}</span>${ic('right',19)}</button>`).join('')}
<h2>Extra review</h2>${row('warn','Mistakes',count('miss')||'','practice','data-k="miss"')}${row('brain','Recall','','recall')}${extra('redo','Tricky words',count('tricky'),'practice','data-k="tricky"')}${extra('ribbon','Bookmarked',count('star'),'practice','data-k="star"')}${extra('layers','All flashcards',S.cards.length,'practice','data-k="all"')}${row('talk','Use it in real life','','talk')}`};
const shelfSongs=()=>{const by=new Map();for(const c of S.cards)if(c.song&&song(c.song))by.set(c.song,(by.get(c.song)||0)+1);const l=[...by].sort((a,b)=>b[1]-a[1]);
return`<button class="bkGo" data-a="go" data-v="find">${ic('look',23)}<span><b>Find words in a song</b></span>${ic('right',20)}</button>${l.length?`<h2>Words by song</h2>${l.map(([id,n])=>`<button class="bkGo" data-a="go" data-v="find" data-id="${id}">${shellNo(song(id))}<span><b lang="zh-Hant">${esc(show(song(id).title))}</b><small>${n} ${n===1?'word':'words'} saved</small></span>${ic('right',20)}</button>`).join('')}`:''}`};
const picker=(html,c,t)=>`<label class="${c}" ${t?`aria-label="${t}"`:''}>${html}<input type="file" data-c="book"></label>`;
/* where to go on: the lesson opened last, or the first one that isn't finished */
const atLesson=b=>{const l=lessonBy(b,prog(b.id).at);return l&&!l.soon&&!allDone(b,l)?l:b.lessons.find(x=>!x.soon&&!allDone(b,x))||b.lessons.filter(x=>!x.soon).at(-1)};
const partOf=(b,l)=>{const s=partsOf(l).flatMap(p=>p.steps.map(x=>stepDone(b,l,p,x[0])));return s.filter(Boolean).length/s.length};
const meter=v=>`<div class="bkBar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v*100)}"><i style="width:${v*100}%"></i></div>`;
/* the book the Book tab opens: the one used last, or the first */
const lastBook=()=>[...BOOKS].sort((a,b)=>(prog(b.id).seen||0)-(prog(a.id).seen||0))[0];
const addBook=()=>picker(ic('plus',31),'bkAdd','Import a book');
const shelfBooks=bare=>{const saved=Object.values(keptOf()).filter(o=>!o.off).length,last=lastBook(),l=last&&atLesson(last);
return`${bare?'':`<div class="flex bkH"><h2>My books</h2>${addBook()}</div>`}${BOOKS.map(b=>`<button class="bkBook" data-a="bkOpen" data-b="${b.id}">${ART.book()}<span><b lang="zh-Hant">${esc(b.title)}</b><small>Lesson ${atLesson(b).n} of ${b.total||b.lessons.length}</small>${meter(b.lessons.reduce((a,x)=>a+(x.soon?0:partOf(b,x)),0)/(b.total||b.lessons.length))}</span></button>`).join('')||'<p>Import a book and its lessons show up here. It stays private to you.</p>'}
${l?`<h2>Continue learning</h2><button class="bkGo" data-a="bkBegin" data-b="${last.id}" data-n="${l.n}"><i class="bkTile">${n2(l.n)}</i><span><b lang="zh-Hant">${esc(show(l.zh))}</b><small>${esc(l.en)}</small></span>${ic('right',22)}</button>`:''}${saved?`<button class="bkGo" data-a="go" data-v="kept">${ic('ribbon',23)}<span><b>Saved</b></span><small>${saved}</small>${ic('right',22)}</button>`:''}${picker(ic('get',25)+'Import a book','bkImport')}<div class="bkShore under">${ART.shore()}</div>`};

/* ---------- the shell path of a book and of a lesson ---------- */
/* one stop: a shell with its text, and what drops down under it. bub is the button on the shell you are at */
const pathStop=(i,{kind,inner,ok,t,sub,zh,open,act,bub='',tag='',drop='',menu=''})=>`<li class="bkStop s-${kind} ${open?'open':''} ${bub?'at':''}" style="--x:${[30,40,22,36][i%4]}px"><div class="bkHd"><button class="bkRow" ${act} ${drop===null?'':`aria-expanded="${!!open}"`}>${ART.stop(kind,inner,ok)}<span class="bkWhat">${tag?`<em>${tag}</em>`:''}<b ${zh?`lang="zh-Hant" style="--n:${[...t].length}"`:''}>${esc(zh?show(t):t)}</b><small ${HAN.test(sub)?'lang="zh-Hant"':''}>${esc(show(sub))}</small></span>${drop===null?'':ic('right',21)}</button>${menu}</div>${bub}${drop===null?'':`<div class="bkFold" ${open?'':'inert'}><div><div class="bkDrop">${drop}</div></div></div>`}</li>`;
/* opens one stop and closes the one that was open, without drawing the page again */
let foldT;
function foldTo(b){const li=b.closest('.bkStop'),on=!li.classList.contains('open');for(const x of document.querySelectorAll('.bkStop')){const o=on&&x===li;if(o===x.classList.contains('open'))continue;x.classList.toggle('open',o);x.querySelector('.bkRow').setAttribute('aria-expanded',o);x.querySelector('.bkFold').inert=!o}
 clearTimeout(foldT);if(on)foldT=setTimeout(()=>li.isConnected&&li.scrollIntoView({block:'nearest',behavior:calmMotion()?'auto':'smooth'}),calmMotion()?0:240);return on}
/* the dotted line goes from shell to shell, behind whatever is open */
function drawPath(){const z=$('.bkPath'),p=z?.querySelector('.bkTrail path');if(!p)return;const o=z.getBoundingClientRect(),at=[...z.querySelectorAll('.bkShell')].map(e=>{const r=e.getBoundingClientRect();return[r.left-o.left+r.width/2,r.top-o.top+r.height/2,r.height/2,e.closest('.open')]});p.parentNode.setAttribute('height',o.height);
 p.setAttribute('d',at.slice(1).map(([x,y,h],i)=>{const[a,b,g,on]=at[i],s=i%2&&!on?1:-1,w=s>0?66:84,far=Math.max(0,y-b-130)*.3,n=v=>Math.max(4,v).toFixed(1);return`M${n(a+s*8)} ${(b+g*.92).toFixed(1)}C${n(a+s*w)} ${(b+g*1.080+far).toFixed(1)} ${n(x+s*w)} ${(y-h*1.120-far).toFixed(1)} ${n(x+s*h*.78)} ${(y-h*.6).toFixed(1)}`}).join(''))}
let pathEye;{const before=render;render=keep=>{before(keep);pathEye?.disconnect();const z=$('.bkPath');if(z){pathEye=new ResizeObserver(drawPath);pathEye.observe(z);drawPath()}}}
const pathOf=(l,c='')=>`<ol class="bkPath ${c}"><svg class="bkTrail" width="100%" height="1" aria-hidden="true"><path/></svg>${l.join('')}</ol>`;
const shellPill=(t,say)=>`<span class="bkPill" role="img" aria-label="${say}">${coin(22)}<b>${t}</b></span>`;

/* ---------- a book ---------- */
const bkHead=(t,a,x='',right='<i></i>',i='chevL',c='',say='Back')=>`<header class="bkHead ${c}"><button class="plain" data-a="${a}" ${x} aria-label="${say}">${ic(i,28)}</button><h1>${t}</h1>${right}</header>`;
act.bkOpen=d=>go('book',{b:d.b});
const inLesson=(b,l)=>{const w=wordsIn(l),c=w.map(cardFor).filter(Boolean),now=Date.now();return{w,due:c.filter(x=>x.reps&&x.due<=now),fresh:c.filter(x=>!x.reps),left:w.filter(x=>!cardFor(x)&&!S.known.includes(x)),begun:w.filter(begun).length}};
/* the big button and the bubble of a lesson: put its words with the new cards the first time, then go to the activity she left */
act.bkBegin=d=>{const b=bookBy(d.b),l=lessonBy(b,d.n),x=resumeAt(b,l);if(!(prog(d.b).on[lessonId(l)]>0))act.bkStart(d);exitTo='book';x?act.bkStep({b:b.id,n:l.n,s:x.p.k,k:x.k}):act.bkLesson(d)};
/* the controls of an open lesson, all counted from what is saved */
function lessonDrop(b,l){const x=inLesson(b,l),steps=partsOf(l).flatMap(p=>p.steps.map(s=>stepDone(b,l,p,s[0]))),n=steps.filter(Boolean).length,at=`data-b="${b.id}" data-n="${l.n}"`,fresh=x.w.length-x.begun,due=x.due.length,some=n>0||prog(b.id).on[lessonId(l)]>0,rev=Math.min(due,5),learn=Math.min(fresh,newLeft()||S.set.perDay||5);
return`<div class="bkProg">${meter(n/steps.length)}<small>${n}/${steps.length} activities</small></div>${n===steps.length?`<button class="primary bkCta" data-a="bkLesson" ${at}>Explore lesson</button>`:`<button class="primary bkCta" data-a="bkBegin" ${at}>${some?'Continue learning':'Start lesson'}</button><div class="bkLooks"><button class="plain bkLook" data-a="bkLesson" ${at}><u>Explore lesson</u></button><button class="plain bkLook" data-a="bkTestOut" ${at} aria-label="Skip lesson ${l.n}"><u>Skip</u></button></div>`}<div class="bkStat">${ic('cards2',25)}<span>${fresh} new · ${due} due</span><button class="plain" data-a="bkCards" ${at} data-from="book" data-c="${due?rev:learn}">${due?`Review ${rev}`:fresh?`Learn ${learn}`:'Practice'}</button></div>`}
P.cards2='<rect x="2.500" y="5.500" width="11" height="15" rx="2.400" transform="rotate(-9 8 13)"/><rect x="10" y="3.500" width="11" height="15" rx="2.400" transform="rotate(9 15.500 11)" fill="var(--bg)"/>';
act.bkMenu=d=>{const b=bookBy(d.b),l=lessonBy(b,d.n),id=lessonId(l),x=`data-b="${b.id}" data-n="${l.n}"`,on=prog(b.id).on[id]>0,any=Object.keys(prog(b.id).done).some(k=>k.startsWith(id+'.'));
openSheet(`<h2>Lesson ${l.n} · <span lang="zh-Hant">${esc(show(l.zh))}</span></h2>${row('layers','Flashcards','','bkCards',x+' data-from="book"')}${row('lib','Word list',wordsIn(l).length,'bkVocab',x)}${on?row('pause','Pause this lesson','','bkPause',x):''}${any?row('redo','Reset progress','','bkReset',x):''}`,'wordSheet')};
act.bkReset=d=>openSheet(`<h2>Reset Lesson ${+d.n}?</h2><p>Its dialogues, grammar, reading, speaking and tests go back to not done. Your flashcards, known words and earned shells stay, so word activities you finished stay ticked.</p><div class="grid"><button data-a="close">Cancel</button><button class="danger" data-a="bkResetGo" data-b="${esc(d.b)}" data-n="${+d.n}">Reset</button></div>`,'wordSheet');
act.bkResetGo=d=>{const p=prog(d.b),id=lessonId(lessonBy(bookBy(d.b),d.n)||{n:+d.n});for(const k in p.done)if(k.startsWith(id+'.'))delete p.done[k];(p.reset??={})[id]=Date.now();delete p.pos?.[id];dropParts(d.b,d.n);save();close();render(true);toast(`Lesson ${+d.n} is reset.`)};
V.shelf=()=>bkHead('My books','go',`data-v="${BOOKS.length?'book':'home'}"`,addBook())+shelfBooks(true);
V.book=()=>{const b=bookBy(R.b)||lastBook();if(!b){R={v:'shelf'};return V.shelf()}R.b=b.id;R.open??=atLesson(b).n;const real=b.lessons.filter(l=>!l.soon),fin=real.filter(l=>allDone(b,l)).length,here=atLesson(b),no=b.title.match(/\d+$/)?.[0];
return bkHead(esc(b.title),'bkShelf','',shellPill(shellCount(),shellCount()+' shells'),'lib','pill','My books')+`<section class="bkTopper">${ART.banner(true)}<h2>${no?'Book '+no:'Lessons'}</h2><p>${fin} / ${real.length} lessons</p>${meter(fin/real.length)}</section>`+pathOf(b.lessons.map((l,i)=>{const open=R.open===l.n&&!l.soon,done=allDone(b,l),on=prog(b.id).on[lessonId(l)]>0,at=l===here&&!done,part=l.soon?0:partOf(b,l),kind=l.soon?'soon':done&&wons()[`${b.id}:${lessonId(l)}.lesson`]?'gold':done?'soft':at?'now':on||part?'some':'line';
return pathStop(i,{kind,ok:kind==='soft',inner:`<b>${n2(l.n)}</b>`,t:l.zh,zh:1,sub:l.en,open,act:`data-a="${l.soon?'bkSoon':'bkFold'}" data-n="${l.n}"`,tag:l.soon?l.note?'Coming later':'Not added yet':'',bub:at?`<button class="bkBub1" data-a="bkBegin" data-b="${b.id}" data-n="${l.n}">${part||on?'Continue':'Start'}${ART.pop()}</button>`:'',
drop:l.soon?null:lessonDrop(b,l),menu:l.soon?'':`<button class="plain bkDots" data-a="bkMenu" data-b="${b.id}" data-n="${l.n}" aria-label="More for lesson ${l.n}">${ic('more',19)}</button>`})}),'side')+`<button class="plain bkRemove" data-a="bkRemove" data-b="${b.id}">Remove this book</button><div class="bkShore under tall">${ART.home()}</div>`};
act.bkFold=(d,b)=>{R.open=foldTo(b)?+d.n:0};act.bkSoon=d=>toast(lessonBy(bookBy(R.b),d.n)?.note||'This lesson isn’t in your book file yet.');
/* starting a lesson puts its words with the new cards. They still come a few at a time */
act.bkStart=d=>{const b=bookBy(d.b),l=lessonBy(b,d.n);for(const w of wordsIn(l)){const c=cardFor(w);if(c){if(!c.book)Object.assign(c,{book:b.id,les:l.n})}else if(!S.known.includes(w))addBookCard(b,w)}const p=prog(b.id);p.on[lessonId(l)]=Date.now();p.at=l.n;p.seen=Date.now();save();checkWins();render(true);toast(`Lesson ${l.n} started. ${S.set.perDay} new words a day.`)};
/* words that were studied, or that came from a song, keep their cards */
act.bkPause=d=>{close();const b=bookBy(d.b),l=lessonBy(b,d.n),w=new Set(wordsIn(l)),n=S.cards.length;S.cards=S.cards.filter(c=>c.reps||c.song||c.star||c.book!==b.id||!w.has(c.zh));prog(b.id).on[lessonId(l)]=-Date.now();save();render(true);toast(`Lesson paused. ${n-S.cards.length} new words put away.`)};
act.bkReview=d=>{const x=inLesson(bookBy(d.b),lessonBy(bookBy(d.b),d.n)),q=[...x.due,...x.fresh.slice(0,newLeft())];if(q.length)startCards(q,false,{v:'book',b:d.b,open:+d.n})};

/* ---------- a lesson's path ---------- */
act.bkLesson=d=>{hush();close();exitTo='lesson';const p=prog(d.b);p.at=+d.n;p.seen=Date.now();save.quiet();go('lesson',{b:d.b,n:+d.n,open:d.s})};
const PARTS={d:['<svg viewBox="0 0 44 36" aria-hidden="true"><path fill="#fff" d="M22 2C33 2 42 8 42 16.500S33 31 22 31Q19 31 16 30.500L7 35 9 27.500Q2 23 2 16.500C2 8 11 2 22 2Z"/><g fill="#f0588a"><circle cx="13" cy="17" r="2.700"/><circle cx="22" cy="17" r="2.700"/><circle cx="31" cy="17" r="2.700"/></g></svg>'],r:['<svg viewBox="0 0 44 36" aria-hidden="true"><path fill="#fff" d="M21 7Q13 2 3 3V29Q13 28 21 33ZM23 7Q31 2 41 3V29Q31 28 23 33Z"/></svg>']};
V.lesson=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n);if(!l||l.soon){R={v:'book'};return V.book()}const nx=resumeAt(b,l),ps=partsOf(l),full=p=>p.steps.every(s=>stepDone(b,l,p,s[0])),fin=ps.filter(full).length,songs=new Set(wordsIn(l).filter(w=>songsWith(w).length));
return bkHead('Lesson '+l.n,'bkOpen',`data-b="${b.id}"`)+`<div class="bkCount"><span>${fin} of ${ps.length}</span>${meter(fin/ps.length)}</div><section class="bkHero les"><div class="bkScene">${ART.sandy()}</div><h1 lang="zh-Hant" style="--n:${l.zh.length}">${esc(show(l.zh))}</h1><p>${esc(l.en)}</p></section>
${pathOf(ps.map((p,i)=>{const open=R.open===p.k,done=full(p),at=nx?.p.k===p.k,some=p.steps.some(s=>stepDone(b,l,p,s[0]));return pathStop(i,{kind:p.k==='v'?'pearl':at?'now':done?'soft':'some',ok:done,inner:p.d?PARTS.d[0]:p.k==='r'?PARTS.r[0]:p.k==='s'?ic('mic',36):'',t:p.sub,sub:p.title,open,act:`data-a="bkPart" data-k="${p.k}"`,
bub:at?`<button class="bkBub1" data-a="bkStep" data-b="${b.id}" data-n="${l.n}" data-s="${p.k}" data-k="${nx.k}">${some?'Continue':'Start'}${ART.pop()}</button>`:'',
drop:`<ol class="bkSteps">${p.steps.map(([k,zh,en])=>{const ok=stepDone(b,l,p,k),now=at&&nx.k===k,w=k==='words'?p.words:k==='cards'?wordsIn(l):null;return`<li class="${ok?'ok':''} ${now?'now':''}"><i class="bkDot">${ok?ic('tick',14):''}</i><button data-a="bkStep" data-b="${b.id}" data-n="${l.n}" data-s="${p.k}" data-k="${k}"><b lang="zh-Hant">${zh}</b><small>${en}${w&&!ok?` · ${w.filter(begun).length}/${w.length}`:''}</small>${ok?`<i class="bkTick" aria-label="Done">${ic('tick',16)}</i>`:now?`<i class="bkGo2">${ic('play',15)}</i>`:''}</button></li>`}).join('')}</ol>`})}))}
<div class="bkMoreOf">${songs.size?`<button class="bkGo" data-a="bkSongs" data-b="${b.id}" data-n="${l.n}">${ic('notes',24)}<span><b>In your songs</b><small>${songs.size} of these words</small></span>${ic('right',22)}</button>`:''}<button class="plain" data-a="bkVocab" data-b="${b.id}" data-n="${l.n}">Word list</button></div><div class="bkShore">${ART.shore()}</div>`};
act.bkPart=(d,b)=>{R.open=foldTo(b)?d.k:''};
act.bkStep=d=>{hush();close();const x={b:d.b,n:+d.n,s:d.s},b=bookBy(d.b),l=lessonBy(b,d.n);if(!l||l.soon)return;const p=prog(b.id);p.at=l.n;p.seen=Date.now();(p.pos??={})[lessonId(l)]=d.s+'.'+d.k;save.quiet();if(resumePart(x,d.k))return;({listen:()=>go('dialog',{...x,i:-1,heard:[]}),words:()=>act.bkCards({...x,k:'words'}),cards:()=>act.bkCards({...x,s:'',back:'v',k:'cards'}),gram:()=>startDrill('gram',x),role:()=>{go('dialog',{...x,i:-1,heard:[]});act.bkRoles()},read:()=>go('read',{...x,q:0,pick:null}),write:()=>go('ink',x),say:()=>go('speakup',{...x,i:0,said:0}),quiz:()=>startDrill('quiz',x),exam:()=>examDoor(x)})[d.k]?.()};
const toLesson=()=>`data-b="${R.b}" data-n="${R.n}" data-s="${R.s||''}"`;
act.bkSongs=d=>{const l=lessonBy(bookBy(d.b),d.n),by=new Map();for(const w of wordsIn(l))for(const x of songsWith(w)){const e=by.get(x.s)||{i:x.i,w:[]};e.w.push(w);by.set(x.s,e)}openSheet(`<h2>In your songs</h2><p>Words you learn in a song count here too.</p>${[...by].sort((a,b)=>b[1].w.length-a[1].w.length).map(([s,e])=>`<button class="bkGo" data-a="bkSing" data-id="${s.id}" data-i="${e.i}"><span><b lang="zh-Hant">${esc(show(s.title))}</b><small>${e.w.length} ${e.w.length===1?'word':'words'} · <span lang="zh-Hant">${esc(show(e.w.slice(0,6).join(' ')))}</span></small></span>${ic('right',22)}</button>`).join('')}`,'wordSheet')};

/* ---------- vocabulary ---------- */
act.bkVocab=d=>{close();go('vocab',{b:d.b,n:+d.n,s:''})};
const BATCH=7;
V.vocab=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n),ps=partsOf(l).filter(p=>p.words&&(!R.s||p.k===R.s)),w=ps.flatMap(p=>p.words),now=Date.now(),due=w.map(cardFor).filter(c=>c?.reps&&c.due<=now).length,fresh=w.filter(x=>!begun(x)).length,n=due||Math.min(BATCH,fresh);
return bkHead(R.s?'Words':'Vocabulary','bkLesson',toLesson())+ps.map(p=>`<h2>${R.s?esc(p.title):esc(p.sub)}</h2><div class="bkVoc">${p.words.map(x=>{const c=cardFor(x),st=S.known.includes(x)?4:stage(c);return`<div class="bkVow"><button data-a="bkWord" data-w="${esc(x)}" data-s="${p.k}"><b lang="zh-Hant">${esc(show(x))}</b><span><em>${esc(pyIn(b,x))}</em>${esc(enIn(b,x))}</span></button>${songsWith(x).length?`<i class="inSong" title="In a song">${ic('notes',17)}</i>`:''}${c||st?`<i class="dot s${st}" title="${STAGES[st]}"></i>`:''}<button class="plain" data-a="rvSay" data-t="${esc(x)}" aria-label="Hear ${esc(x)}">${ic('waves',23)}</button></div>`}).join('')}</div>`).join('')+`<footer class="bkFoot"><button class="primary" data-a="bkLearn">${due?`Review ${n} ${n===1?'word':'words'}`:n?`Learn ${n} ${n===1?'word':'words'}`:'Practice these words'}</button></footer>`};
/* the words of a part, or of the whole lesson, as flashcards: due ones first, then the next few new ones, then all of them again */
function studyWords(id,n,k,ret,many=BATCH,cap=1/0){const b=bookBy(id),l=lessonBy(b,n),w=wordsIn(l,k||undefined),now=Date.now(),due=w.map(cardFor).filter(c=>c?.reps&&c.due<=now),fresh=w.filter(x=>!begun(x)).slice(0,many);ret={...ret,study:[id,n,k,many,cap]};
 if(due.length)return startCards(due.sort((a,b)=>a.due-b.due).slice(0,cap),false,ret);if(fresh.length){const q=fresh.map(x=>addBookCard(b,x));save();return startCards(q,false,ret)}
 const q=shuffle(w.map(cardFor).filter(Boolean));q.length?startCards(q,true,ret):toast('You marked all of these as known.')}
act.bkCards=d=>{hush();close();studyWords(d.b,+d.n,d.s||'',{...d.from==='book'||d.k&&exitTo==='book'?{v:'book',b:d.b,open:+d.n}:{v:'lesson',b:d.b,n:+d.n,open:d.back||d.s},...d.k?{step:[d.back||d.s,d.k]}:{}},+d.c||BATCH,+d.c||1/0)};
act.bkLearn=()=>studyWords(R.b,R.n,R.s,{v:'vocab',b:R.b,n:R.n,s:R.s});
/* after a round, the next new words are one tap away */
act.bkMoreCards=()=>{const{study:[b,n,k,many,cap],...ret}=R.ret;studyWords(b,n,k,ret,many,cap)};
{const before=finishHTML;finishHTML=()=>{let h=before();const s=R.ret?.study,b=s&&bookBy(s[0]);if(!b)return h;const FIN='<button class="primary rvShow" data-a="rvClose">Finish</button>';const ws=wordsIn(lessonBy(b,s[1]),s[2]||undefined),late=Math.min(s[4],ws.filter(w=>{const c=cardFor(w);return c?.reps&&c.due<=Date.now()}).length),n=late||Math.min(s[3],ws.filter(w=>!begun(w)).length);const more=`<button class="primary rvShow" data-a="bkMoreCards">${late?'Review':'Next'} ${n} ${n===1?'word':'words'}</button>`;
 if(R.ret.step&&R.seen?.length){const done=stepDone(b,lessonBy(b,s[1]),partBy(lessonBy(b,s[1]),R.ret.step[0]),R.ret.step[1]);h=h.replace('<div class="finBody">',`<button class="plain finX" data-a="rvClose" aria-label="Close">${ic('x',28)}</button><div class="finBody">`);return h.replace(FIN,done||!n?onward(true,'rvShow'):more+onward(false))}
 return n?h.replace(FIN,`<button class="wide" data-a="rvClose">Finish</button>${more}`):h}}
/* the sheet for a word of the book */
function bookWord(b,w,k,ex){const at=whereOf(w),l=lessonBy(b,at?.l.n||R.n),p=k&&partBy(l,k)||at?.s,s=ex||sentencesWith(b,w)[0],py=pyIn(b,w),c=cardFor(w);BW={b,w,k,ex};
openSheet(`<span class="bkTag">${esc(ex?p?.sub||'':`Lesson ${l.n}`)}</span><div class="center"><div class="bkBig" lang="zh-Hant" style="--n:${[...w].length}">${esc(show(w))}</div><div class="rvSound"><span class="bkPy">${esc(lexOf(b,w)?.p.join(' ')||py)}</span><button class="rvSay" data-a="rvSay" data-t="${esc(w)}" aria-label="Hear it">${ic('waves',24)}</button></div><p class="bkEn">${esc(enIn(b,w))}</p></div>
${s?`<div class="bkEx"><button class="plain" data-a="rvSay" data-t="${esc(s.z)}" aria-label="Hear the sentence">${ic('waves',25)}</button><div><p lang="zh-Hant">${marked(s.z,w)}</p><small>${esc(s.en)}</small></div>${keepBtn(lineKey(s.z),{k:'line',zh:s.z,en:s.en},'sm')}</div>`:''}
${c||S.known.includes(w)?`<button class="wide bkIn" data-a="word" data-w="${esc(w)}">${ic('tick',22)}${S.known.includes(w)?'You know this word':`In your review · ${STAGES[stage(c)]}`}</button>`:`<button class="primary wide" data-a="bkSave">${ic('plus',24)}Add to review</button>`}${songBox(w,py)}<div class="bkTwo"><button class="plain" data-a="speakTest" data-t="${esc(w)}">${ic('mic',19)}Say it</button><button class="plain" data-a="bkInk" data-w="${esc(w)}">${ic('pen',19)}Write it</button></div><button class="plain wide bkBackTo" data-a="close">Back to ${R.v==='dialog'?'dialogue':R.v==='read'?'reading':'words'}</button><div class="bkShore">${ART.shore()}</div>`,'wordSheet bkSheet')}
let BW=null;
act.bkWord=(d,el)=>{const b=bookBy(R.b),o=el.closest('[data-line]'),l=lessonBy(b,R.n);pauseTalk();let ex=null;if(o){const src=R.v==='read'?l.r.text:partBy(l,R.s).d.lines,x=src[+o.dataset.line];if(x)ex={o:x,z:txt(x),en:x.en}}bookWord(b,d.w,d.s||R.s,ex)};
act.bkSave=()=>{const{b,w,k,ex}=BW;addBookCard(b,w,ex);save();bookWord(b,w,k,ex);toast(`${show(w)} is in your review`)};
act.bkInk=d=>{W={w:d.w,line:findLine(d.w,-1),dirty:false};writeView(d.w,0)};

/* ---------- the voice ---------- */
/* hush() makes every line still waiting stop too */
let vRun=0,vNow=null;
function hush(){vRun++;window.speechSynthesis?.cancel()}
const TONE_OF={boy:.92,girl:1.12,bob:1.2,mom:1.02,guoan:.88,jiale:.98,yuanzhen:1.16,teacher:1.06,doctor:.84,clerk:1.08};
/* says one line; true when it was really said to the end */
const sayOut=(t,rate=1,pitch=1)=>new Promise(ok=>{const run=vRun;if(!window.speechSynthesis)return ok(null);speechSynthesis.cancel();const u=vNow=new SpeechSynthesisUtterance(t),vs=speechSynthesis.getVoices(),v=vs.find(v=>/zh[-_]TW/i.test(v.lang))||vs.find(v=>/^zh/i.test(v.lang));if(vs.length&&!v)return ok(null);let spoke=false,over=false;const end=x=>{if(over)return;over=true;clearTimeout(slowT);ok(run===vRun?x:false)};
 u.lang='zh-TW';if(v)u.voice=v;u.rate=rate;u.pitch=pitch;u.onstart=()=>spoke=true;u.onend=()=>end(true);u.onerror=e=>end(/interrupt|cancel/.test(e.error)?false:null);const slowT=setTimeout(()=>end(spoke?true:null),3000+t.length*650/rate);speechSynthesis.speak(u)});
const noVoice=()=>toast('This device has no Chinese voice. You can add one in its settings.');

/* ---------- a dialogue ---------- */
/* o.py puts pinyin over each character; every word can be tapped */
function bookLine(o,hot){let i=0,out='';for(let k=0;k<o.w.length;k++){const w=o.w[k];if(!HAN.test(w)){out+=`<span>${esc(w)}</span>`;continue}
 let end='';while(k+1<o.w.length&&!HAN.test(o.w[k+1]))end+=o.w[++k];/* a comma never starts a line */
 const b=`<button class="bkW ${w===hot?'hot':''}" data-a="bkWord" data-w="${esc(w)}">${[...w].map(x=>`<ruby>${esc(show(x))}<rt>${esc(o.p[i++]||'')}</rt></ruby>`).join('')}</button>`;out+=end?`<span class="nb">${b}${esc(end)}</span>`:b}return out}
/* one new word per line, the longest that wasn't shown yet */
function hotWords(lines,words){const seen=new Set();return lines.map(o=>{const w=o.w.filter(x=>words.includes(x)&&!seen.has(x)).sort((a,b)=>b.length-a.length)[0];if(w)seen.add(w);return w})}
const castOf=(b,who)=>b.cast?.[who]||'other',onLeft=(b,lines,who)=>lines.some(x=>castOf(b,x.by)==='boy')?castOf(b,who)==='boy':who===lines[0].by;
const flags=()=>`<div class="bkFlags"><button data-a="bkFlag" data-k="py" aria-pressed="${bkSet.py}" aria-label="Pinyin" lang="zh-Hant">拼音</button><button data-a="bkFlag" data-k="en" aria-pressed="${bkSet.en}" aria-label="English" lang="zh-Hant">英文</button></div>`;
act.bkFlag=d=>{bkSet[d.k]=!bkSet[d.k];keepSet();render(true)};
const bubble=(b,o,i,left,inner,c='')=>`<div class="bkSay ${left?'':'right'} ${c}" data-line="${i}">${face(castOf(b,o.by))}<div class="bkBub">${ART.pop()}${inner}</div></div>`;
V.dialog=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n),p=partBy(l,R.s),d=p.d,hot=hotWords(d.lines,d.words),stepNo=R.play;
return bkHead(p.sub,'bkExit','',pageBtn(R.b,R.n,R.s+'.listen',`${p.sub} · ${d.title}`))+ART.banner(false)+`<h2 class="bkT">${esc(d.title)}</h2>${flags()}<div class="bkTalk ${bkSet.py?'':'noPy'}">${d.lines.map((o,i)=>bubble(b,o,i,onLeft(b,d.lines,o.by),`<div><p lang="zh-Hant">${bookLine(o,hot[i])}</p>${bkSet.en?`<small>${esc(o.en)}</small>`:''}</div><button class="plain bkHear" data-a="bkLine" data-i="${i}" aria-label="Hear this line">${ic('waves',25)}</button>`,R.i===i&&R.play?'now':'')).join('')}</div>
<footer class="bkFoot"><div class="bkPlayer"><button class="plain" data-a="bkReplay" aria-label="Start again">${ic('replay',34)}</button><button class="bkPlay" data-a="bkPlay" aria-label="${stepNo?'Pause':'Play the dialogue'}">${ic(stepNo?'pause':'play',32)}</button><button class="bkRate" data-a="bkRate" aria-label="Speed ${bkSet.rate}">${bkSet.rate}×</button></div>${stepDone(b,l,p,'listen')?onward(true):`<div class="bkPair"><button class="plain" data-a="bkRoles"><u>Try a role</u></button>${onward(false)}</div>`}<div class="bkShore">${ART.shore()}</div></footer>`};
const talkLines=()=>partBy(lessonBy(bookBy(R.b),R.n),R.s).d.lines;
/* marks the playing line without drawing the page again */
function lineNow(i,on){document.querySelectorAll('.bkSay').forEach(e=>e.classList.toggle('now',on&&+e.dataset.line===i));if(on){const e=$(`.bkSay[data-line="${i}"]`),r=e?.getBoundingClientRect(),low=innerHeight-($('.bkFoot')?.offsetHeight||0);if(r&&(r.bottom>low-8||r.top<60))scrollBy({top:r.top-innerHeight*.3,behavior:calmMotion()?'auto':'smooth'})}}
const playIcon=()=>{const e=$('.bkPlay');if(e){e.innerHTML=ic(R.play?'pause':'play',32);e.ariaLabel=R.play?'Pause':'Play the dialogue'}};
function pauseTalk(){if(!R.play&&!speechSynthesis?.speaking)return;R.play=false;hush();playIcon();lineNow(-1,false)}
function heardLineOf(i){if(!R.heard)return;if(!R.heard.includes(i))R.heard.push(i);if(R.v==='dialog'&&R.heard.length===talkLines().length){finishStep(R.b,R.n,R.s+'.listen');render(true)}}
async function talkFrom(i,only){hush();const me=R,run=vRun,b=bookBy(R.b),lines=talkLines();R.play=!only;playIcon();for(;i<lines.length;i++){R.i=i;lineNow(i,true);const ok=await sayOut(txt(lines[i]),bkSet.rate,TONE_OF[castOf(b,lines[i].by)]||1);if(R!==me||run!==vRun)return;if(ok===null){noVoice();break}if(ok)heardLineOf(i);if(only)break;await new Promise(r=>setTimeout(r,260));if(R!==me||run!==vRun)return}
 R.play=false;if(!only)R.i=-1;playIcon();lineNow(-1,false)}
act.bkLine=d=>talkFrom(+d.i,true);act.bkPlay=()=>{if(R.play){const i=R.i;pauseTalk();R.i=i}else talkFrom(Math.max(0,R.i))};act.bkReplay=()=>talkFrom(0);
act.bkRate=(d,b)=>{bkSet.rate={.6:.8,.8:1,1:.6}[bkSet.rate]||.8;keepSet();b.textContent=bkSet.rate+'×';b.ariaLabel='Speed '+bkSet.rate;if(R.play)talkFrom(R.i)};

/* ---------- taking a role ---------- */
act.bkRoles=()=>{pauseTalk();const b=bookBy(R.b),who=[...new Set(talkLines().map(l=>l.by))];openSheet(`<h2>Who will you be?</h2><p>Shells speaks the other lines. You answer out loud.</p>${who.map(w=>`<button class="bkGo" data-a="bkRole" data-w="${esc(w)}">${face(castOf(b,w))}<span><b lang="zh-Hant">${esc(show(w))}</b><small>${esc(pyIn(b,w))}</small></span>${ic('right',22)}</button>`).join('')}<button class="bkGo" data-a="bkRole" data-w="">${ic('users',30)}<span><b>Practice with me</b><small>Two people, one phone</small></span>${ic('right',22)}</button>`,'wordSheet')};
act.bkRole=d=>{close();const l=lessonBy(bookBy(R.b),R.n);(prog(R.b).pos??={})[lessonId(l)]=R.s+'.role';go('role',{b:R.b,n:R.n,s:R.s,me:d.w,i:0,said:0,res:{}});roleTurn()};
const mineNow=()=>!R.me||talkLines()[R.i]?.by===R.me;
V.role=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n),p=partBy(l,R.s),lines=p.d.lines,o=lines[R.i],mine=o&&mineNow(),end=R.i>=lines.length;
return bkHead(R.me?'Try a role':'Practice with me','bkExit','','<i></i>','x')+`<div class="bkBar top"><i style="width:${100*((R.redo?lines.length:R.i)-skippedLines().length)/lines.length}%"></i></div>${flags()}<div class="bkTalk ${bkSet.py?'':'noPy'}">${lines.slice(0,R.i+1).map((x,i)=>{const me=R.me&&x.by===R.me,now=i===R.i,r=R.res[i];return bubble(b,x,i,onLeft(b,lines,x.by),`<div>${!R.me||me&&now?`<em class="bkWho">${R.me?'Your line':esc(show(x.by))}</em>`:''}${me&&now&&R.hid&&!r?'<p class="bkHid">• • •</p>':`<p lang="zh-Hant">${r?.ok?charMarks(x,r.ok):bookLine(x)}</p>`}${bkSet.en||me&&now?`<small>${esc(x.en)}</small>`:''}</div>`,now?'now':'')}).join('')}</div>
<footer class="bkFoot">${end?`<p class="center"><b>${R.fin}</b></p>${R.good?`${onward(true)}<button class="plain wide" data-a="bkRole" data-w="${esc(R.me)}">Go again</button>`:`${skippedLines().length?`<button class="primary" data-a="bkSkipped">Say the skipped ${skippedLines().length===1?'line':'lines'}</button>`:`<button class="primary" data-a="bkRole" data-w="${esc(R.me)}">Go again</button>`}${onward(false)}`}`:mine?R.me?`${R.res[R.i]?`<p class="center" role="status">${R.res[R.i].msg}</p>`:''}<div class="bkMicRow"><button class="plain" data-a="bkHide">${ic(R.hid?'eye':'eyeOff',22)}${R.hid?'Show':'Hide'}</button>${SR?`<button class="bkMic" data-a="bkSpeak" aria-label="Speak your line">${ic('mic',38)}</button>`:`<button class="primary" data-a="bkSpoke">I said it</button>`}<button class="plain" data-a="bkNext">${R.res[R.i]?'Next':'Skip'}${ic('right',20)}</button></div>`:`<button class="primary" data-a="bkNext">Next line</button>`:'<p class="center">Listen…</p>'}<div class="bkShore">${ART.shore()}</div></footer>`};
/* her lines that were passed without speaking. They keep the step open */
const skippedLines=()=>R.me?talkLines().flatMap((l,i)=>l.by===R.me&&!R.res[i]&&(R.redo||i<R.i)?[i]:[]):[];
act.bkSkipped=()=>{const l=skippedLines();R.redo=l.slice(1);R.i=l[0];roleTurn()};
/* each character green or pink, by whether its sound was understood */
const charMarks=(o,ok)=>{let k=0;return[...txt(o)].map(c=>HAN.test(c)?`<span class="${ok[k++]?'yes':'no'}">${esc(show(c))}</span>`:esc(c)).join('')};
async function roleTurn(){const me=R,lines=talkLines(),b=bookBy(R.b);if(R.i>=lines.length){const mine=lines.filter(l=>l.by===R.me).length,l=lessonBy(b,R.n),miss=skippedLines().length,ok=!R.me||!miss&&R.said>=Math.ceil(mine/2)||stepDone(b,l,partBy(l,R.s),'role');R.fin=!R.me?'Nice conversation!':ok?`You said ${R.said} of ${mine} lines`:miss?`You skipped ${miss} ${miss===1?'line':'lines'}, so this step isn’t finished yet.`:`You said ${R.said} of ${mine} lines. Say at least ${Math.ceil(mine/2)} to finish this step.`;R.good=ok;if(ok)finishStep(R.b,R.n,R.s+'.role');render(true)}else{render(true);if(!mineNow()){hush();const run=vRun,ok=await sayOut(txt(lines[R.i]),bkSet.rate,TONE_OF[castOf(b,lines[R.i].by)]||1);if(R!==me||run!==vRun)return;if(ok===null){noVoice();await new Promise(r=>setTimeout(r,2500));if(R!==me)return}R.i++;return roleTurn()}}
 scrollTo({top:document.body.scrollHeight,behavior:calmMotion()?'auto':'smooth'})}
act.bkNext=()=>{stopRec();hush();R.i=R.redo?R.redo.shift()??talkLines().length:R.i+1;roleTurn()};act.bkHide=()=>{R.hid=!R.hid;render(true)};act.bkSpoke=()=>{if(!R.res[R.i])R.said++;R.res[R.i]={good:true,msg:''};act.bkNext()};
const GOOD=.6,verdict=r=>`<b class="${r.s>=GOOD?'yes':'no'}">${r.s>=.95?'Perfect!':r.s>=GOOD?'Well said!':'Try once more'}</b> ${Math.round(r.s*100)}% was clear`;
const logSay=ok=>{const l=log();l.sing[1]++;if(ok)l.sing[0]++;save()};
act.bkSpeak=(d,b)=>{hush();const me=R,i=R.i,o=talkLines()[i];listen(b,h=>{if(R!==me||R.i!==i)return;const r=score(txt(o),h),was=R.res[i]?.good,good=r.s>=GOOD;R.res[i]={ok:r.ok,good:good||was,msg:verdict(r)};if(good&&!was)R.said++;logSay(good);render(true)})};

/* ---------- reading ---------- */
V.read=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n),r=l.r,q=r.q[R.q],end=!q;
return bkHead('Reading','bkExit','',pageBtn(R.b,R.n,'r.read',`Reading · ${r.zh}`),'x')+`<div class="bkBar top"><i style="width:${100*(R.q+(end?0:.4))/r.q.length}%"></i></div><section class="bkTop"><div class="bkScene">${ART.strip(false,true)}</div><h1 lang="zh-Hant">${esc(show(r.zh))}</h1><p>${esc(r.en)}</p></section>
<div class="flex bkTools"><button class="primary" id="bkRead" data-a="bkRead">${ic(R.play?'pause':'play',20)}${R.play?'Stop':'Listen'}</button><label class="bkSwitch">Pinyin<input type="checkbox" role="switch" class="sw" data-bk="py" ${bkSet.py?'checked':''}></label></div>
<section class="bkPanel ${bkSet.py?'':'noPy'}"><div lang="zh-Hant">${r.text.map((o,i)=>`<span class="bkRun" data-line="${i}">${bookLine(o)}</span>${R.tr?`<small>${esc(o.en)}</small>`:''}`).join('')}</div>${ART.panel()}</section><button class="plain bkTr" data-a="bkTr">${R.tr?'Hide':'Show'} English</button>
${end?`<div class="center bkDone"><h2>${R.right} of ${r.q.length} right</h2></div><footer class="bkFoot">${onward(true)}</footer>`:`<h2 class="bkQ">${esc(q.q)}</h2>${chips(q,R)}<footer class="bkFoot">${after1(R,q)}<button class="primary" data-a="bkReadCheck" ${R.pick==null?'disabled':''}>${R.state?'Next':'Check'}</button></footer>`}`};
const optClass=(x,q,i)=>x.state?i===q.a?'right':i===x.pick?'wrong':'':x.pick===i?'on':'';
const chips=(q,x)=>`<div class="bkChips c${q.o.length}">${q.o.map((t,i)=>`<button data-a="bkPickA" data-i="${i}" class="${optClass(x,q,i)}" aria-pressed="${x.pick===i}" ${x.state?'disabled':''}>${esc(show(t))}</button>`).join('')}</div>`;
const after1=(x,q)=>x.state?`<p class="bkSaid ${x.state}" role="status"><b>${x.state==='ok'?'That’s right!':'Not quite.'}</b> ${x.state==='ok'?'':`<span lang="zh-Hant">${esc(show(q.o[q.a]))}</span>`}</p>`:'';
act.bkPickA=d=>{if(R.state)return;R.pick=+d.i;render(true)};act.bkTr=()=>{R.tr=!R.tr;render(true)};
act.bkReadCheck=()=>{const q=lessonBy(bookBy(R.b),R.n).r.q;if(!R.state){R.state=R.pick===q[R.q].a?'ok':'no';if(R.state==='ok')R.right=(R.right||0)+1;R.right??=0}else{R.state='';R.pick=null;R.q++;if(R.q>=q.length)finishStep(R.b,R.n,'r.read')}render(true)};
act.bkRead=async()=>{if(R.play){R.play=false;hush();return render(true)}hush();R.play=true;const me=R,run=vRun;render(true);for(const[i,o]of lessonBy(bookBy(R.b),R.n).r.text.entries()){document.querySelectorAll('.bkRun').forEach(e=>e.classList.toggle('now',+e.dataset.line===i));const ok=await sayOut(txt(o),bkSet.rate,1.1);if(R!==me||run!==vRun)return;if(ok===null){noVoice();break}}R.play=false;render(true)};
document.addEventListener('change',e=>{if(e.target.dataset?.bk){bkSet[e.target.dataset.bk]=e.target.checked;keepSet();render(true)}});

/* ---------- speaking about yourself ---------- */
const fillOf=()=>prog(R.b).fill,filled=(t,f)=>t.replace(/\{(\w+)\}/g,(_,k)=>f[k]||'').replace(/\|/g,'');
V.speakup=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n),s=l.s,t=s.turns[R.i],f=fillOf();
const n=s.turns.length,skip=R.skip?.length||0,ok=R.ok;
if(!t)return bkHead('Speaking','bkExit','','<i></i>','x')+`<div class="center bkDone"><div class="crabBox">${crab('mic')}</div><h2>${ok?'You introduced yourself out loud!'.replace(/.*/,m=>l.n===1?m:'You said it all out loud!'):`You said ${R.said} of ${s.turns.length}`}</h2><p>${ok?'Your sentences are saved in Books.':skip?`You skipped ${skip}, so this step isn’t finished yet.`:`Say at least ${R.need} out loud to finish.`}</p></div><footer class="bkFoot">${ok?`${onward(true)}<button class="plain wide" data-a="bkSayAgain">Go again</button>`:`${skip?`<button class="primary" data-a="bkSaySkipped">Say the skipped ${skip===1?'one':'ones'}</button>`:'<button class="primary" data-a="bkSayAgain">Go again</button>'}${onward(false)}`}</footer>`;
return bkHead('Speaking','bkExit','',pageBtn(R.b,R.n,'s.say',`Speaking · ${s.title}`),'x')+`<div class="bkBar top"><i style="width:${100*((R.redo?n-R.redo.length-1:R.i)-skip+.35)/n}%"></i></div><section class="bkTop me"><div class="bkScene">${BA.svg(390,150,BA.gulls(306,20,.8)+BA.sea(390,150,72)+BA.sand(390,150,92)+`<g transform="translate(60 128)">${BA.pips}</g>`,'','xMidYMax slice')}${crab('mic')}</div><h1>Your turn</h1><p>${esc(s.title)}</p></section>
<section class="bkCard"><button class="bkAsk" data-a="rvSay" data-t="${esc(txt(t.ask))}" aria-label="Hear the question">${ic('waves',22)}<span><b lang="zh-Hant">${esc(show(txt(t.ask)))}</b><small>${esc(t.ask.en)}</small></span></button><p class="bkSelf ${R.hid&&!R.res?'hid':''}" lang="zh-Hant">${R.res?.ok?charMarks({w:[R.res.z]},R.res.ok):t.say.split('|').map(x=>x.split(/(\{\w+\})/).map(y=>{const k=y.match(/^\{(\w+)\}$/)?.[1];return k?`<button class="bkGap ${f[k]?'':'empty'}" data-a="bkGap" data-k="${k}" aria-label="${esc(s.pick[k].ask)}">${esc(show(f[k]||''))}</button>`:esc(show(y))}).join('')).join('<br>')}</p></section>
<button class="plain bkHide" data-a="bkHide">${ic(R.hid?'eyeOff':'eye',27)}${R.hid?'Show':'Hide'} hints</button><div class="bkMicBig">${SR?`<button class="bkMic big" data-a="bkSelf" aria-label="Tap to record">${ic('mic',58)}</button>`:`<button class="bkMic big" data-a="bkSelfDone" aria-label="I said it">${ic('tick',58)}</button>`}<p role="status">${R.res?R.res.msg:SR?'Tap to record':'Say it, then tap'}</p></div>
<button class="plain ${R.res?.good?'bkNextUp':'bkSkip'}" data-a="bkSelfNext">${R.res?.good?'Next':'Skip for now'}</button>`};
act.bkGap=d=>{const p=lessonBy(bookBy(R.b),R.n).s.pick[d.k],f=fillOf();R.res=null;openSheet(`<h2>${esc(p.ask)}</h2><div class="bkOpts">${p.o.map(o=>`<button data-a="bkFill" data-k="${d.k}" data-o="${esc(o)}" aria-pressed="${f[d.k]===o}" lang="zh-Hant">${esc(show(o))}</button>`).join('')}</div>${p.free?`<form class="songSearch" data-f="bkFill" data-k="${d.k}"><input id="bkOwn" lang="zh-Hant" maxlength="20" aria-label="Your own answer" placeholder="Or type your own" value="${esc(p.o.includes(f[d.k])?'':f[d.k]||'')}"><button class="primary">Use</button></form>`:''}`,'wordSheet')};
const putFill=(k,v)=>{fillOf()[k]=v;save();close();render(true)};act.bkFill=d=>putFill(d.k,d.o);form.bkFill=f=>{const v=toTrad($('#bkOwn').value.trim());if(!HAN.test(v))return toast('Type it in Chinese characters.');putFill(f.dataset.k,v)};
const selfText=()=>{const s=lessonBy(bookBy(R.b),R.n).s,t=s.turns[R.i],f=fillOf(),gap=[...t.say.matchAll(/\{(\w+)\}/g)].find(m=>!f[m[1]]);if(gap){toast('Fill in the blanks first.');return null}return{z:filled(t.say,f),t}};
function selfGood(z){R.said++;const k=keptOf();k['mine:'+z]={k:'mine',zh:z,en:'',at:Date.now()};save()}
act.bkSelf=(d,b)=>{const x=selfText();if(!x)return;hush();const me=R,i=R.i;listen(b,h=>{if(R!==me||R.i!==i)return;const r=score(x.z,h),good=r.s>=GOOD;if(good&&!R.res?.good)selfGood(x.z);R.res={ok:r.ok,z:x.z,good:good||R.res?.good,msg:verdict(r)};logSay(good);render(true)})};
act.bkSelfDone=()=>{const x=selfText();if(!x)return;if(!R.res)selfGood(x.z);R.res={good:true,z:x.z,msg:'Nice!'};render(true)};
act.bkSelfNext=()=>{stopRec();hush();const b=bookBy(R.b),l=lessonBy(b,R.n),n=l.s.turns.length;if(!R.res)(R.skip??=[]).push(R.i);R.i=R.redo?R.redo.shift()??n:R.i+1;R.res=null;R.need=Math.ceil(n/2);if(R.i>=n){R.ok=!R.skip?.length&&R.said>=R.need;if(R.ok)finishStep(R.b,R.n,'s.say');else R.ok=stepDone(b,l,partBy(l,'s'),'say')}render()};
act.bkSaySkipped=()=>{R.redo=R.skip;R.skip=[];R.i=R.redo.shift();R.res=null;render()};

/* ---------- leaving a screen ---------- */
const BOOK_VIEWS=['book','shelf','lesson','vocab','dialog','role','read','speakup','ink','drill','kept','lessonEnd'];
{const before=render;let was=null;render=keep=>{if(was!==R&&was&&BOOK_VIEWS.includes(was.v)){was.play=false;hush();stopRec()}was=R;before(keep);keepPart()}}
$('#dlg').addEventListener('close',()=>{if(['book','lesson','vocab','ink','kept','speakup'].includes(R.v))render(true)});
addEventListener('pagehide',()=>{keepPart();hush()});
