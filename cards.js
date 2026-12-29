'use strict';
/* The Practice tab and its flashcards: the summary, full-screen review, swiping, undo and the finish screen.
   srs.js decides when a card comes back. Buttons, keys and swipes all end in rateCard(), so they can't disagree. */
Object.assign(P,{bulb:'<path d="M9 18h6M10 21.500h4M12 2.500a6.500 6.500 0 0 0-4 11.600c.7.6 1 1.400 1 2.200h6c0-.8.300-1.600 1-2.200a6.500 6.500 0 0 0-4-11.600z"/>',undo:'<path d="M4 9h10a6 6 0 0 1 0 12H9M8 4.500 3.500 9 8 13.500"/>',another:'<path d="M20 11a8 8 0 0 0-14.300-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.300 4l2.700-2.500M21 20v-5.500h-5.500"/>',flag:'<path d="M6 3.500h12v17l-6-4.500-6 4.500z"/>',swipe:'<path d="M12 3v18M3 12h18M9.500 5.500 12 3l2.500 2.500M9.500 18.500 12 21l2.500-2.500M5.500 9.500 3 12l2.500 2.500M18.500 9.500 21 12l-2.500 2.500"/>',
 waves:'<path d="M3 9.500v5h3.500L11 18.500v-13L6.500 9.500z"/><path class="w1" d="M14.500 9a4.200 4.200 0 0 1 0 6"/><path class="w2" d="M17.500 6.500a8 8 0 0 1 0 11"/>'});
const NEW_A_DAY=[0,3,5,10,15,20,30],GRADES=['Again','Hard','Good','Easy'],PEARL_RUN=5,PEARL_BONUS=5,UNDO_MS=5000;
const cardOf=id=>S.cards.find(c=>c.id===id),motion=n=>calmMotion()?0:n,inSet=(k,c)=>k==='miss'?c.last===0:k==='tricky'?SRS.tricky(c):k==='star'?c.star:true;

/* ---------- beach ---------- */
const FAN='<path d="M0 29-11 24C-35 14-47-3-43-18-41-26-33-28-28-26-26-36-16-40-10-36-6-44 6-44 10-36 16-40 26-36 28-26 33-28 41-26 43-18 47-3 35 14 11 24Z" fill="var(--sh,#ffa6bf)" stroke="var(--shL,#ee7a9c)" stroke-width="2.500" stroke-linejoin="round"/><path d="M-3 22-27-24M3 22 27-24M-1.500 21-10-34M1.500 21 10-34M-6 23-40-10M6 23 40-10" fill="none" stroke="var(--shL,#ee7a9c)" stroke-width="2.300" stroke-linecap="round"/><path d="M-17 27C-10 20 10 20 17 27 12 34-12 34-17 27Z" fill="var(--shB,#e2597f)"/>';
/* the shells a finished review can wash up */
const FINDS=[['pink','Pink scallop','#ffa6bf','#ee7a9c','#e2597f'],['coral','Coral scallop','#ffb199','#f07d5e','#d95a3d'],['mint','Mint scallop','#a9e6d2','#55b89a','#349678'],['sky','Sky scallop','#b3dcff','#62a5e0','#3f80c2'],['lilac','Lilac scallop','#d9c2ff','#a07fe0','#7f5cc4'],['gold','Golden scallop','#ffd98a','#e0a52e','#bd8213']];
const fanOf=k=>{const f=FINDS.find(x=>x[0]===k)||FINDS[0];return`<g style="--sh:${f[2]};--shL:${f[3]};--shB:${f[4]}">${FAN}</g>`};
const MOONY='<g class="bMoon"><circle r="4.500" cx="-9" cy="-7"/><circle r="6" cx="8" cy="5"/><circle r="3" cx="-6" cy="11"/></g>';
/* o.shells: how many small ones the sea has left, o.pearl: a pearl is there, o.gull: Shelly visits */
function beach(o={}){const wash=[[214,112,.17,'coral'],[196,121,.15,'lilac'],[262,120,.15,'gold'],[168,122,.16,'sky']];
 return`<svg class="beach" viewBox="${o.box||'0 0 400 136'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="translate(${o.sun||'142 34'})"><g class="bSun"><circle r="30"/>${MOONY}</g></g>
<g class="bWave a"><path class="sea" d="M-40 42C10 26 60 34 110 44S190 52 240 36 340 18 440 40V136H-40Z"/><path class="foam" d="M-40 42C10 26 60 34 110 44S190 52 240 36 340 18 440 40"/></g>
<g class="bWave b"><path class="foam thin" d="M10 74C40 60 66 78 96 70S140 68 158 74M182 62C206 52 222 66 246 58"/></g>
<path class="sand" d="M-10 122C50 118 100 106 160 90S290 58 410 62V140H-10Z"/><g class="bWave c"><path class="foam" d="M-10 121C50 117 100 105 160 89S290 57 410 61"/></g>
<g class="dots"><ellipse cx="238" cy="103" rx="4" ry="2.500"/><ellipse cx="222" cy="118" rx="3" ry="2"/><ellipse cx="256" cy="112" rx="3" ry="2"/><ellipse cx="205" cy="107" rx="2.500" ry="1.800"/><ellipse cx="368" cy="96" rx="3.500" ry="2.200"/></g>
${o.gull?`<g transform="translate(82 126) scale(.52)"><g class="bGull gull">${gull({eye:-2})}</g></g>`:''}
${wash.slice(0,o.shells||0).map(([x,y,s,k])=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(-14)"><g class="bWash">${fanOf(k)}</g></g>`).join('')}
<ellipse class="shade" cx="318" cy="117" rx="44" ry="6"/><g transform="translate(308 88) rotate(-9)">${FAN}</g>
${o.pearl?'<g transform="translate(262 100)"><g class="bPearl"><circle r="8" fill="#fff6fa" stroke="#e6bfd2" stroke-width="1.500"/><circle cx="-2.500" cy="-3" r="2.300" fill="#fff"/><path d="M4.500 2.500A5 5 0 0 1 0 5.500" stroke="#f0c4d8" stroke-width="1.800" fill="none" stroke-linecap="round"/></g></g>':''}
<path class="bSpark" d="M338 50 340.500 57 347.500 59.500 340.500 62 338 69 335.500 62 328.500 59.500 335.500 57Z"/><path class="bSpark two" d="M277 63 278.500 67.500 283 69 278.500 70.500 277 75 275.500 70.500 271 69 275.500 67.500Z"/></svg>`}

/* ---------- Practice tab ---------- */
const brief=c=>meanings(c.zh).head.join('; ')||c.en||'No meaning yet';
function readyCounts(){const now=Date.now(),back=S.cards.filter(c=>c.reps&&c.due<=now),learn=back.filter(SRS.learning).length,fresh=Math.min(newLeft(),S.cards.filter(c=>!c.reps).length);return{fresh,learn,due:back.length-learn,all:back.length+fresh}}
/* when the next card comes back, in plain words */
function nextBack(){const t=Math.min(...S.cards.filter(c=>c.reps&&c.due>Date.now()).map(c=>c.due));if(!isFinite(t))return'';const m=Math.ceil((t-Date.now())/6e4);if(m<60)return`Next card in ${m} ${m===1?'minute':'minutes'}`;if(dayOf(new Date(t))===today())return`Next card in ${Math.round(m/60)} h`;const d=Math.round((new Date(dayOf(new Date(t))+'T12:00')-new Date(today()+'T12:00'))/DAY);return d===1?'Next card tomorrow':`Next card in ${d} days`}
V.review=()=>{const n=readyCounts(),c=[...S.cards].reverse(),count=k=>S.cards.filter(x=>inSet(k,x)).length,extra=(i,t,v,a,x)=>v===0?'':row(i,t,v??'',a,x),left=S.cards.filter(x=>!x.reps).length;
return`<div class="flex pHead"><h1>Practice</h1><button class="plain" data-a="rvSettings" aria-label="Review settings">${ic('slid',27)}</button></div>
<section class="pHero"><div class="pArt">${beach({box:'120 -34 280 170',sun:'296 0'})}</div><h2>${n.all?`${n.all} ${n.all===1?'card':'cards'} ready`:S.cards.length?'All caught up':'No cards yet'}</h2>
<p>${n.all?`${n.fresh} new · ${n.learn} learning · ${n.due} due`:S.cards.length?nextBack()||(left?'No new cards left for today':''):'Pick words from a song to begin'}</p>
${n.all?'<button class="primary" data-a="review">Start review</button>':S.cards.length?'<button class="primary" data-a="practice" data-k="all">Practice anyway</button>':'<button class="primary" data-a="go" data-v="find">Find words</button>'}</section>
<button class="row pWords" data-a="go" data-v="words">${ic('lib',27)}<span><b>My words</b></span><b class="n">${S.cards.length}</b>${ic('right',19)}</button>
<div class="grid pAdd"><button data-a="card">${ic('plus',22)}Add card</button><button data-a="go" data-v="find">${ic('music',22)}From songs</button></div>
${c.slice(0,3).map(x=>`<button class="row pWord" data-a="word" data-w="${esc(x.zh)}"><b lang="zh-Hant">${esc(show(x.zh))}</b><span>${esc(brief(x))}</span>${ic('right',19)}</button>`).join('')}
<h2>Extra practice</h2>${row('warn','Mistakes',count('miss')||'','practice','data-k="miss"')}${row('brain','Recall','','recall')}${extra('redo','Tricky words',count('tricky'),'practice','data-k="tricky"')}${extra('flag','Bookmarked',count('star'),'practice','data-k="star"')}${extra('layers','All flashcards',S.cards.length,'practice','data-k="all"')}${row('talk','Use it in real life','','talk')}`};

/* ---------- a review ---------- */
const startCards=(q,free)=>{dropBit();go('session',{q:q.map(c=>c.id),free:!!free,done:0,flip:false,hint:false,ex:0,seen:[],missed:[],run:0,pearl:0,undo:[],t0:Date.now(),fin:null,rise:true})};
act.review=()=>{const q=ready();q.length?startCards(q):toast('No cards are ready yet.')};
act.practice=d=>{const q=shuffle(S.cards.filter(c=>inSet(d.k,c)));q.length?startCards(q,true):toast('Nothing here to practice yet.')};
act.rvMistakes=()=>{const q=R.missed.map(cardOf).filter(Boolean);if(q.length)startCards(q,true)};
const total=()=>R.done+R.q.length,sceneOf=n=>beach({shells:Math.min(4,Math.floor(n/5)),pearl:R.pearl>0,gull:n%6===2});
const swipeOn=()=>S.set.swipe!=='off';

/* lines this word really appears in: the card's own first, then every song */
let exKey='',exList=[];
function examples(c){const key=[c.id,c.ex,c.exen,S.songs.reduce((n,s)=>n+s.lines.length+(s.mod||0),0)].join('|');if(key===exKey)return exList;const out=[],add=x=>{if(x.zh&&!out.some(o=>o.zh===x.zh))out.push(x)};
 const songs=[song(c.song),...S.songs].filter((s,i,a)=>s&&a.indexOf(s)===i);
 if(c.ex){let at={};for(const s of songs){const i=s.lines.findIndex(l=>l.zh===c.ex);if(i>=0){at={s:s.id,i,en:s.lines[i].en};break}}add({zh:c.ex,...at,en:c.exen||at.en||''})}
 for(const s of songs)s.lines.forEach((l,i)=>{if(out.length<12&&l.zh.includes(c.zh)&&hasWord(l,c.zh))add({zh:l.zh,en:l.en||'',s:s.id,i})});
 exKey=key;return exList=out}
const marked=(zh,w)=>zh.split(w).map(x=>esc(show(x))).join(`<mark>${esc(show(w))}</mark>`);
function exampleHTML(c){const l=examples(c),x=l[(R.ex||0)%Math.max(1,l.length)];if(!x)return`<div class="rvEx none"><p>No example yet</p><button class="plain" data-a="card" data-id="${c.id}">Add one</button></div>`;const s=song(x.s),can=s?.audio&&s.lines[x.i]?.t!=null;
 return`<div class="rvEx"><div><p class="zh" lang="zh-Hant">${marked(x.zh,c.zh)}</p>${x.en?`<p>${esc(x.en)}</p>`:''}<button class="plain rvPlay" data-a="${can?'rvLine':'rvSay'}" ${can?`data-s="${s.id}" data-i="${x.i}"`:`data-t="${esc(x.zh)}"`}>${can?ic('play',15):ic('waves',18)}<span>${can||s?esc(show(s.title)):'Hear the sentence'}</span></button></div>${l.length>1?`<button class="plain rvMore" data-a="rvMore" aria-label="Another example">${ic('another',25)}</button>`:''}</div>`}
/* one syllable at a time, so it lines up with the characters */
const pyOf=c=>{const s=sylsOf(c.zh);return s.length>1&&s.every(Boolean)?s.join(' '):c.py||look(c.zh).py};
/* the clue never gives the meaning away */
const hintOf=c=>S.set.first==='zh'?`<p class="rvPy">${esc(pyOf(c))}</p>`:`<p class="rvPy">${[...c.zh].length>1?`<span lang="zh-Hant">${esc(show([...c.zh][0]))}</span> ${'＿'.repeat([...c.zh].length-1)}`:esc((c.py||look(c.zh).py).slice(0,1)+'…')}</p>`;
function faceHTML(c,flip,hint){const zh=S.set.first==='zh',n=[...c.zh].length,word=`<div class="rvZh" lang="zh-Hant" style="--n:${n}" ${flip?'tabindex="-1"':''}>${esc(show(c.zh))}</div>`,ask=`<p class="rvAsk">${zh?'What does it mean?':'How do you say it?'}</p>`;
 if(!flip)return`${ask}${zh?word:`<div class="rvEn big">${esc(brief(c))}</div>`}${S.set.hint==='off'?'':hint?hintOf(c):`<button class="rvHint" data-a="rvHint">${ic('bulb',22)}Hint</button>`}`;
 const py=esc(pyOf(c));
 return`${ask}${word}<div class="rvSound">${S.set.pinyin==='hide'&&!R.py?'<button class="plain" data-a="rvPy">Show pinyin</button>':`<span class="rvPy">${py}</span>`}<button class="rvSay" data-a="rvSay" data-t="${esc(c.zh)}" aria-label="Hear it">${ic('waves',24)}</button></div><div class="rvEn rise1">${esc(brief(c))}</div><hr><div class="rise1">${exampleHTML(c)}</div>`}
const badgeOf=c=>`<span class="rvBadge s${stage(c)}">${STAGES[stage(c)]}</span>`;
const markBtn=c=>`<button class="plain rvMark" data-a="rvMark" data-id="${c.id}" aria-pressed="${!!c.star}" aria-label="Bookmark">${ic('flag',29)}</button>`;
/* n is how many cards come before this one. The card underneath only ever gets its front */
const cardHTML=(c,n,top,flip)=>`<article class="rvCard ${top?'':'under'} ${flip?'back':''}" ${top?'id="rvCard" data-a="flip"':'inert aria-hidden="true"'} data-id="${c.id}"><div class="rvTint"></div><div class="rvTop">${badgeOf(c)}${markBtn(c)}</div><div class="rvFace">${faceHTML(c,flip,top&&R.hint)}</div><div class="rvBeach">${sceneOf(n)}</div><div class="rvRate" aria-hidden="true"><b></b><span></span></div></article>`;
function footHTML(c){if(!R.flip)return`<button class="primary rvShow" data-a="flip">Show answer</button>`;
 if(R.free)return`<p class="rvHow">Did you remember it?</p><div class="rvGrades two">${[[0,'Again'],[2,'Remembered']].map(([g,t])=>`<button class="g${g}" data-a="grade" data-g="${g}"><b>${t}</b></button>`).join('')}</div>`;
 return`<p class="rvHow">How well did you remember?</p><div class="rvGrades">${GRADES.map((t,g)=>{const p=SRS.plan(c,g);return`<button class="g${g}" data-a="grade" data-g="${g}" aria-label="${t}, back in ${SRS.long(p)}"><small>${SRS.short(p)}</small><b>${t}</b></button>`}).join('')}</div>`}
const stackHTML=()=>'<i></i>'.repeat(Math.min(2,Math.max(0,R.q.length-1)));
V.session=()=>{if(!R.q)return'';R.q=R.q.filter(cardOf);const c=cardOf(R.q[0]);if(!c)return finishHTML();const nx=cardOf(R.q[1]);
return`<section class="rv" style="--sun:${R.done/total()}"><header class="rvHead"><button class="plain" data-a="rvClose" aria-label="Close review">${ic('x',30)}</button><b id="rvCount">${R.done+1} of ${total()}</b><button class="plain" data-a="rvMenu" aria-label="More options">${ic('more',30)}</button></header>
<div class="rvBar" role="progressbar" aria-label="Review progress" aria-valuemin="0" aria-valuemax="${total()}" aria-valuenow="${R.done}"><i style="width:${100*(R.done+1)/total()}%"></i></div>
<div class="rvStage ${R.rise?'rise':''}"><div class="rvStack">${stackHTML()}</div>${nx?cardHTML(nx,R.done+1,false,false):''}${cardHTML(c,R.done,true,R.flip)}</div><footer class="rvFoot" id="rvFoot">${footHTML(c)}</footer></section>`};
/* longer answers scroll inside the card; there an up or down swipe has to start outside the text */
const fitCard=()=>{const f=$('#rvCard .rvFace');if(!f)return;const c=f.parentElement.classList,over=()=>f.scrollHeight>f.clientHeight+3;c.remove('snug','long');if(over()){c.add('snug');if(over())c.add('long')}};
{const before=render;render=keep=>{endDrag();before(keep);if(R.v!=='session')return;R.rise=false;fitCard();if(R.flip&&!R.fin)teach()}}
$('#dlg').addEventListener('close',()=>{if(R.v==='session'&&!turning)render(true)});
addEventListener('resize',()=>R?.v==='session'&&fitCard());

/* ---------- showing the answer ---------- */
let turning=false;
const after=(n,f)=>n?setTimeout(f,n):f();
act.flip=()=>{const el=$('#rvCard'),c=cardOf(R.q?.[0]);if(!el||!c||R.flip||turning)return;R.flip=true;turning=true;dropBit();const me=R,half=motion(150),turn=(a,b,e)=>half&&el.animate([{transform:`perspective(1200px) rotateY(${a}deg)`},{transform:`perspective(1200px) rotateY(${b}deg)`}],{duration:half,easing:e,fill:a?'none':'forwards'});
 const out=turn(0,90,'ease-in');sayCard();
 after(half,()=>{if(R!==me)return void(turning=false);el.classList.add('back');el.querySelector('.rvFace').innerHTML=faceHTML(c,true);$('#rvFoot').innerHTML=footHTML(c);fitCard();turn(-90,0,'ease-out');out&&out.cancel?.();
  after(half,()=>{turning=false;if(R!==me)return;el.querySelector('.rvZh')?.focus({preventScroll:true});teach()})})};
act.rvHint=()=>{R.hint=true;const e=$('#rvCard .rvFace');if(e)e.innerHTML=faceHTML(cardOf(R.q[0]),false,true)};
act.rvPy=()=>{R.py=true;const e=$('#rvCard .rvFace');if(e)e.innerHTML=faceHTML(cardOf(R.q[0]),true)};
act.rvMore=(d,b)=>{dropBit();R.ex=(R.ex||0)+1;const box=b.closest('.rise1');box.classList.remove('rise1');void box.offsetWidth;box.classList.add('rise1');box.innerHTML=exampleHTML(cardOf(R.q[0]));fitCard();box.querySelector('.rvMore')?.focus({preventScroll:true})};
act.rvMark=(d,b)=>{const c=cardOf(d.id);if(!c)return;if(c.star)delete c.star;else c.star=1;save();b.setAttribute('aria-pressed',!!c.star);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')};

/* ---------- sound ---------- */
let sayT=0,bit=null;
/* the arcs move for as long as the voice is speaking */
function watchVoice(b){clearInterval(sayT);if(!b||!window.speechSynthesis)return;const t0=Date.now();b.classList.add('on');sayT=setInterval(()=>{if(!b.isConnected||Date.now()-t0>600&&!speechSynthesis.speaking||Date.now()-t0>15000){b.classList.remove('on');clearInterval(sayT)}},120)}
act.rvSay=(d,b)=>{dropBit();speak(d.t);watchVoice(b)};
{const before=sayCard;sayCard=()=>{const was=R.heard;before();if(!was&&R.heard)setTimeout(()=>watchVoice($('#rvCard .rvSay')),motion(170))}}
function dropBit(){if(!bit)return;clearInterval(bit.t);M.pause();bit.b.innerHTML=bit.html;bit=null}
act.rvLine=async(d,b)=>{if(bit)return dropBit();const s=song(d.s),i=+d.i,l=s?.lines[i];if(!l)return;window.speechSynthesis?.cancel();const me=bit={b,html:b.innerHTML,t:0};b.innerHTML=ic('pause',15)+`<span>${esc(show(s.title))}</span>`;
 const ok=await loadAudio(s.id)||await fetchAudio(s)&&await loadAudio(s.id);if(bit!==me)return;if(!ok){dropBit();speak(l.zh);return toast('A voice is reading this, because the song’s audio isn’t here.')}
 loop=false;looped=null;const start=Math.max(0,l.t-.08),end=endOf(s,i)+.15,t0=performance.now();let ran=false;M.t=start;M.play();
 me.t=setInterval(()=>{const t=M.t;if(!M.paused&&t>=start-.3)ran=true;if(!b.isConnected||ran&&(t>=end||t<start-1||M.paused&&performance.now()-t0>1500))dropBit()},40)};

/* ---------- grading ---------- */
const OUT=(g,w,h)=>[`translate(${-w*1.25}px,20px) rotate(-16deg)`,`translate(0,${h*1.15}px)`,`translate(${w*1.25}px,20px) rotate(16deg)`,`translate(0,${-h*1.25}px) scale(.94)`][g];
let settleT=0;
/* Drive only hears about an answer once it can no longer be undone from the message */
const settle=()=>{if(!settleT)return;clearTimeout(settleT);settleT=0;$('.rvToast')?.remove();save()};
function rateCard(g){const c=cardOf(R.q?.[0]),el=$('#rvCard');if(!c||!el||!R.flip||turning)return;if(R.free)g=g?2:0;closeTeach();dropBit();turning=true;clearTimeout(settleT);settleT=0;$('.rvToast')?.remove();
 const me=R,u={id:c.id,card:JSON.stringify(c),g,day:today(),isNew:!c.reps,q:[...R.q],done:R.done,seen:[...R.seen],missed:[...R.missed],run:R.run,pearl:R.pearl,ex:R.ex,py:R.py};let p=null;
 if(!R.free){if(u.isNew)S.newDone[u.day]=(S.newDone[u.day]||0)+1;p=SRS.apply(c,g);const l=log(u.day);l.rev++;l.flash[1]++;if(g)l.flash[0]++}
 R.q.shift();R.done++;if(!R.seen.includes(c.id))R.seen.push(c.id);if(!g&&!R.missed.includes(c.id))R.missed.push(c.id);
 R.run=g>1?R.run+1:0;if(!R.free&&R.run&&R.run%PEARL_RUN===0)R.pearl++;
 /* a forgotten word is asked again a few cards later; learning cards whose minutes are up join the end */
 if(!g)R.q.splice(Math.min(3,R.q.length),0,c.id);
 if(!R.free)for(const x of S.cards)if(SRS.learning(x)&&x.due<=Date.now()&&!R.q.includes(x.id))R.q.push(x.id);
 Object.assign(R,{flip:false,hint:false,py:false,heard:false,ex:0});if(!R.q.length&&!R.free)u.fin=washUp();R.undo.push(u);if(!R.free)save.quiet();
 /* the graded card leaves on top while the next one settles into its place */
 const time=motion(g===3?250:220),w=el.offsetWidth,h=el.offsetHeight,from=getComputedStyle(el).transform;el.removeAttribute('id');el.removeAttribute('data-a');el.inert=true;el.classList.add('gone');paint(el,g,1);
 if(g===3&&time)el.insertAdjacentHTML('beforeend','<div class="rvSparks">'+'<i></i>'.repeat(7)+'</div>');
 if(time)el.animate([{transform:from==='none'?'translate(0,0)':from,opacity:1},{transform:OUT(g,w,h),opacity:g===3?0:.6}],{duration:time,easing:'cubic-bezier(.45,.05,.75,.6)',fill:'forwards'});
 if(R.q.length)advance();
 after(time,()=>{el.remove();turning=false;if(R!==me)return;if(!R.q.length)render();
  if(p)undoNote(`${GRADES[g]} · Review in ${SRS.long(p)}`);else if(!R.q.length||!g)undoNote(g?'Remembered':'Again · Later in this round')})}
act.grade=d=>rateCard(+d.g);
function advance(){const st=$('.rvStage'),c=cardOf(R.q[0]);let nx=st.querySelector('.under');if(!nx||nx.dataset.id!==c.id){nx?.remove();st.insertAdjacentHTML('afterbegin',cardHTML(c,R.done,false,false));nx=st.querySelector('.under');void nx.offsetWidth}
 /* a pearl or shell earned just now may be missing from the picture drawn earlier */
 if(R.pearl&&!nx.querySelector('.bPearl'))nx.querySelector('.rvBeach').innerHTML=sceneOf(R.done);
 nx.style.cssText='';nx.classList.remove('under');nx.id='rvCard';nx.dataset.a='flip';nx.inert=false;nx.removeAttribute('aria-hidden');
 const n2=cardOf(R.q[1]);if(n2)st.insertAdjacentHTML('afterbegin',cardHTML(n2,R.done+1,false,false));let k=st.querySelector('.rvStack');k.innerHTML=stackHTML();st.prepend(k);
 $('.rv').style.setProperty('--sun',R.done/total());$('#rvCount').textContent=`${R.done+1} of ${total()}`;const b=$('.rvBar');b.setAttribute('aria-valuemax',total());b.setAttribute('aria-valuenow',R.done);b.firstElementChild.style.width=100*(R.done+1)/total()+'%';$('#rvFoot').innerHTML=footHTML(c);sayCard()}

/* ---------- undo ---------- */
function undoNote(t){$('.rvToast')?.remove();clearTimeout(settleT);const v=$('.rv');if(!v)return;v.insertAdjacentHTML('beforeend',`<div class="rvToast" role="status">${ic('tick',19)}<span>${t}</span><button class="plain" data-a="rvUndo">Undo</button></div>`);settleT=setTimeout(settle,UNDO_MS)}
act.rvUndo=()=>{if(turning)return;const u=R.undo?.pop();if(!u)return toast('Nothing to undo.');close();dropBit();clearTimeout(settleT);settleT=0;const c=cardOf(u.id);if(!c)return toast('That card was deleted.');
 if(!R.free){for(const k in c)delete c[k];Object.assign(c,JSON.parse(u.card));const l=log(u.day);l.rev=Math.max(0,l.rev-1);l.flash[1]=Math.max(0,l.flash[1]-1);if(u.g)l.flash[0]=Math.max(0,l.flash[0]-1);if(u.isNew)S.newDone[u.day]=Math.max(0,(S.newDone[u.day]||0)-1);
  /* shell totals only ever grow, so a taken back reward counts as spent */
  if(u.fin){const m=mineG();m.spent+=u.fin.shells;if(m.finds?.[u.fin.find])m.finds[u.fin.find]--}}
 Object.assign(R,{q:u.q,done:u.done,seen:u.seen,missed:u.missed,run:u.run,pearl:u.pearl,ex:u.ex,py:u.py,flip:true,hint:false,heard:true,fin:null});save();render();
 const el=$('#rvCard'),t=motion(250);if(el&&t)el.animate([{transform:OUT(u.g,el.offsetWidth,el.offsetHeight),opacity:.6},{transform:'none',opacity:1}],{duration:t,easing:'cubic-bezier(.2,.9,.3,1.1)'})};

/* ---------- swiping ---------- */
let drag=null,noClick=0;
const TINT=['Again','Hard','Good','Easy'];
function paint(el,g,k){el.dataset.g=g??'';el.style.setProperty('--k',k);const r=el.querySelector('.rvRate');if(g!=null&&r.dataset.g!==String(g)){r.dataset.g=g;const c=cardOf(el.dataset.id);r.firstElementChild.textContent=R.free&&g===2?'Remembered':TINT[g];if(!el.classList.contains('gone'))r.lastElementChild.textContent=R.free||!c?'':SRS.short(SRS.plan(c,g))}
 for(const b of document.querySelectorAll('.rvGrades button'))b.classList.toggle('hot',!el.classList.contains('gone')&&k>.25&&+b.dataset.g===g)}
function endDrag(){if(drag){drag.el.style.transition='';drag=null}}
/* which way, and how close to counting: 1 is a quarter of the card, or a quick flick */
function reading(d){const w=d.el.offsetWidth,h=d.el.offsetHeight,ax=Math.abs(d.x),ay=Math.abs(d.y),side=ax>=ay;if(R.free&&!side)return{g:null,k:0};const need=side?w*.25:Math.min(h*.25,130);return{g:side?d.x<0?0:2:d.y>0?1:3,k:Math.min(1,(side?ax:ay)/need),side}}
document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('#rvCard');if(!el||drag||!R.flip||turning||!swipeOn()||!e.isPrimary||e.button)return;drag={el,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0,on:false,past:false,pts:[[e.timeStamp,e.clientX,e.clientY]]}});
document.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;d.x=e.clientX-d.x0;d.y=e.clientY-d.y0;d.pts.push([e.timeStamp,e.clientX,e.clientY]);if(d.pts.length>8)d.pts.shift();
 if(!d.on){if(Math.hypot(d.x,d.y)<8)return;d.on=true;d.el.classList.add('held');try{d.el.setPointerCapture(d.id)}catch{}}
 const r=reading(d);d.el.style.transform=`translate(${d.x}px,${R.free&&!r.side?d.y*.25:d.y}px) rotate(${Math.max(-14,Math.min(14,d.x/22))}deg)`;paint(d.el,r.g,r.k);
 const nx=$('.rvCard.under');if(nx)nx.style.setProperty('--near',r.k);$('.rvTeach')?.setAttribute('data-g',r.k>.25?r.g:'');
 const past=r.k>=1;if(past&&!d.past)navigator.vibrate?.(12);d.past=past});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;if(!d.on)return;noClick=Date.now();d.el.classList.remove('held');
 const r=reading(d),a=d.pts.find(p=>e.timeStamp-p[0]<110)||d.pts.at(-1),dt=Math.max(1,e.timeStamp-a[0]),v=(r.side?(e.clientX-a[1])*Math.sign(d.x):(e.clientY-a[2])*Math.sign(d.y))/dt,far=r.side?Math.abs(d.x):Math.abs(d.y);
 if(n==='pointerup'&&r.g!=null&&(r.k>=1&&v>-.3||v>.55&&far>32)){if(!$('.rvTeach'))return rateCard(r.g);$(`.rvTeach [data-w="${r.g}"]`)?.classList.add('did')}
 const nx=$('.rvCard.under');nx?.style.setProperty('--near',0);$('.rvTeach')?.setAttribute('data-g','');const from=d.el.style.transform;d.el.style.transform='';paint(d.el,null,0);if(motion(1))d.el.animate([{transform:from},{transform:'none'}],{duration:250,easing:'cubic-bezier(.3,1.5,.5,1)'})});
/* letting go after a drag must not press what is under the finger */
document.addEventListener('click',e=>{if(Date.now()-noClick<350&&e.target.closest?.('.rvStage')&&!e.target.closest('.rvTeach')){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('dragstart',e=>{if(e.target.closest?.('.rv'))e.preventDefault()});
document.addEventListener('keydown',e=>{if(R?.v!=='session'||!R.q?.length||$('#dlg').open||e.metaKey||e.ctrlKey||e.altKey||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const btn=e.target.tagName==='BUTTON';
 if((e.key===' '||e.key==='Enter')&&!R.flip&&!btn){e.preventDefault();return act.flip()}
 const g={ArrowLeft:0,ArrowDown:1,ArrowRight:2,ArrowUp:3,1:0,2:1,3:2,4:3}[e.key];if(g!==undefined&&R.flip){e.preventDefault();if(!(R.free&&/ArrowUp|ArrowDown/.test(e.key)))rateCard(g)}else if(e.key==='z'||e.key==='Backspace')act.rvUndo();else if(e.key==='Escape')act.rvClose()});

/* ---------- how swiping works ---------- */
function teach(force){if(!force&&(S.set.swipeSeen||!swipeOn()||R.free)||!R.flip||$('.rvTeach'))return;const st=$('.rvStage');if(!st)return;const arrows=['←','↓','→','↑'];
 st.insertAdjacentHTML('beforeend',`<div class="rvTeach" data-g="">${(R.free?[0,2]:[0,1,2,3]).map(g=>`<span class="t${g}" data-w="${g}">${arrows[g]} ${R.free&&g?'Remembered':TINT[g]}</span>`).join('')}<div><b>Swipe to grade</b><p>Try it now. Nothing is graded yet.</p><button class="primary" data-a="rvGot">Got it</button></div></div>`)}
const closeTeach=()=>{const t=$('.rvTeach');if(!t)return;t.remove();if(!S.set.swipeSeen){S.set.swipeSeen=1;save.quiet()}};
act.rvGot=closeTeach;
act.rvTeach=()=>{if(R.v!=='session'||!R.q?.length||!swipeOn()){S.set.swipe='on';delete S.set.swipeSeen;save();close();return toast('It will show on your next answer.')}close();setTimeout(()=>{if(R.flip)return teach(true);act.flip();setTimeout(()=>teach(true),motion(320))},30)};

/* ---------- menu and settings ---------- */
act.rvClose=()=>{dropBit();window.speechSynthesis?.cancel();settle();go('review')};
act.rvMenu=()=>{const c=cardOf(R.q?.[0]);if(!c)return;const it=(i,t,a,x='')=>row(i,t,'',a,x),py=R.flip||S.set.first==='zh';openSheet(`<h2>${R.flip||S.set.first==='zh'?esc(show(c.zh)):'This card'}</h2>${R.undo.length?it('undo','Undo last answer','rvUndo'):''}${py?it('mic','Practice saying it','speakTest',`data-t="${esc(c.zh)}"`):''}${R.flip?it('book','Word details','word',`data-w="${esc(c.zh)}"`)+it('edit','Edit card','card',`data-id="${c.id}"`):''}${it('swipe','How swiping works','rvTeach')}${it('slid','Review settings','rvSettings')}`,'wordSheet')};
act.rvSettings=()=>{const sw=(k,t,sub)=>`<label class="loRow"><span>${t}<small>${sub}</small></span><input type="checkbox" role="switch" class="sw" data-rs="${k}" ${S.set[k]!=='off'&&S.set[k]!=='hide'?'checked':''}></label>`,days=[...new Set([...NEW_A_DAY,S.set.perDay])].sort((a,b)=>a-b);
 openSheet(`<div class="loHead"><h2>Review settings</h2><button class="plain" data-a="close">Done</button></div><h3>Cards</h3><label class="loRow"><span>New cards a day<small>${S.newDone[today()]||0} started today</small></span><select data-rs="perDay">${opts(days.map(x=>[x,x]),S.set.perDay)}</select></label>
<div class="loRow stack"><span>Show first</span><div class="seg" role="group" aria-label="Show first">${[['zh','Chinese'],['en','English']].map(([v,t])=>`<button data-a="rvFirst" data-v="${v}" aria-pressed="${S.set.first===v}">${t}</button>`).join('')}</div></div>
${sw('pinyin','Pinyin on answers','Off hides it until you tap.')}${sw('hint','Hint button','A clue before you see the answer.')}${sw('aloud','Say words aloud','Reads each card as it appears.')}<h3>Swiping</h3>${sw('swipe','Swipe to grade','The buttons always work too.')}<button class="plain loLink" data-a="rvTeach">Show how swiping works</button>`,'wordSheet learnSheet rvSheet')};
act.rvFirst=d=>{S.set.first=d.v;save();for(const b of document.querySelectorAll('[data-a=rvFirst]'))b.setAttribute('aria-pressed',b.dataset.v===d.v)};
document.addEventListener('change',e=>{const k=e.target.dataset?.rs;if(!k)return;S.set[k]=k==='perDay'?+e.target.value:e.target.checked?k==='pinyin'?'fade':'on':k==='pinyin'?'hide':'off';save()});

/* ---------- the finish ---------- */
const findsOf=()=>{const n={};for(const d of Object.values(game().dev))for(const[k,v]of Object.entries(d.finds||{}))n[k]=(n[k]||0)+v;return n};
function washUp(){const m=mineG(),have=findsOf(),fresh=FINDS.filter(f=>!have[f[0]]),pool=fresh.length?fresh:FINDS,find=pool[fresh.length?0:Math.floor(Math.random()*pool.length)][0],shells=R.seen.length+PEARL_BONUS*R.pearl;
 m.shells+=shells;m.finds??={};m.finds[find]=(m.finds[find]||0)+1;return R.fin={shells,find,first:!have[find],secs:Math.round((Date.now()-R.t0)/1000)}}
/* another device's shells join by the larger count, like every other total in game.js */
{const before=merge;merge=r=>{before(r);for(const[d,v]of Object.entries(r.game?.dev||{}))if(v?.finds&&typeof v.finds==='object'){const m=game().dev[d]??={};m.finds??={};for(const[k]of FINDS)if(+v.finds[k]>0)m.finds[k]=Math.max(m.finds[k]||0,+v.finds[k])}}}
function finishHTML(){const f=R.fin,n=R.seen?.length||0,miss=R.missed.filter(cardOf).length,ok=n-miss,name=f&&FINDS.find(x=>x[0]===f.find)[1],have=findsOf(),secs=f?.secs??(R.secs??=Math.round((Date.now()-R.t0)/1000)),st=streak(),soon=S.cards.filter(c=>SRS.learning(c)&&c.due>Date.now()&&c.due<Date.now()+36e5).length;
 if(!n)return`<section class="rv fin"><div class="finBody"><h1>No cards here</h1><p>These cards are no longer in your words.</p></div><footer class="rvFoot"><button class="primary rvShow" data-a="rvClose">Back to Practice</button></footer></section>`;
 const cell=(v,t)=>`<div><b>${v}</b><span>${t}</span></div>`;
 return`<section class="rv fin ${f?'':'plain'}"><div class="finBody"><h1>${f?'Review done!':'Practice done!'}</h1>${f?`<p class="finFind">You found a <b>${name.toLowerCase()}</b>${f.first?' · New!':''}</p>`:'<p class="finFind">Extra practice doesn’t change when cards come back.</p>'}
<div class="finGrid">${cell(n,n===1?'word reviewed':'words reviewed')}${cell(ok,'remembered')}${cell(miss,'to practice more')}${cell(`${Math.floor(secs/60)}:${String(secs%60).padStart(2,'0')}`,'time')}${f?cell(`${ic('fire',22)}${st}`,'day streak')+cell(`${coin(21)}+${f.shells}`,R.pearl?'shells with pearl bonus':'shells'):''}</div>
${f?`<div class="finSet" role="img" aria-label="${FINDS.filter(x=>have[x[0]]).length} of ${FINDS.length} kinds of shell found">${FINDS.map(x=>`<svg viewBox="-48 -48 96 88" class="${have[x[0]]?'':'no'}" aria-hidden="true">${fanOf(x[0])}</svg>`).join('')}</div>`:''}
${f&&soon?`<p>${soon} ${soon===1?'word comes':'words come'} back within the hour.</p>`:''}</div>
<div class="finShore" aria-hidden="true"><svg viewBox="0 0 400 290" preserveAspectRatio="xMidYMax slice"><path class="sand" d="M-10 60C70 34 160 44 230 40S350 30 410 44V300H-10Z"/><g class="dots"><ellipse cx="70" cy="96" rx="4" ry="2.500"/><ellipse cx="110" cy="80" rx="3" ry="2"/><ellipse cx="322" cy="88" rx="4" ry="2.500"/><ellipse cx="290" cy="74" rx="3" ry="2"/></g>${f?`<ellipse class="shade" cx="204" cy="106" rx="48" ry="7"/><g transform="translate(200 74)"><g class="finShell">${fanOf(f.find)}</g></g>`:`<g transform="translate(200 108) scale(.75)"><g class="gull">${gull({eye:-2})}</g></g>`}<g class="finWave"><path class="sea" d="M-40 22C20 2 70 30 130 18S240 4 300 20 400 8 440 18V420H-40Z"/><path class="foam" d="M-40 22C20 2 70 30 130 18S240 4 300 20 400 8 440 18"/></g></svg></div>
<footer class="rvFoot">${miss?`<button class="wide" data-a="rvMistakes">Review mistakes</button>`:''}<button class="primary rvShow" data-a="rvClose">Finish</button></footer></section>`}
