'use strict';
/* The Practice tab: the song with its words. Repeats, pauses, singer fading and shadowing are all decided in tick().
   Preferences live in S.set.learn, so they are kept between visits and on every synced device.
   The view is still called 'karaoke' (and this file 'learn') inside the code, because saved links and other files use that name. */
const LO=()=>({...LEARN_DEF,...S.set.learn});
const SPEEDS=[1,.85,.75,.5];
Object.assign(P,{again:'<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',replay:'<path d="M3.500 4v5.500H9"/><path d="M4 9.500A9 9 0 1 1 3.200 14"/>',
 skipB:'<path fill="currentColor" d="M19 5v14L8 12Z"/><path d="M4.500 5v14"/>',skipF:'<path fill="currentColor" d="M5 5v14l11-7Z"/><path d="M19.500 5v14"/>'});

/* ---------- the screen ---------- */
const hanzi=z=>[...z].filter(c=>HAN.test(c)).length;
/* pinyin gets lighter as a word is learned, when that is turned on */
const lnRuby=(z,fade)=>pieces(z).map(x=>{if(!x.unit)return`<span>${esc(x.w)}</span>`;if(!x.han)return x.py.length?`<ruby class="lyo"><rb>${esc(x.w)}</rb><rt>${esc(x.py.join(' '))}</rt></ruby>`:`<span class="lyo">${esc(x.w)}</span>`;const l=look(x.w),c=cardFor(x.w),g=S.known.includes(x.w)?4:c?stage(c):0,op=fade?[1,.75,.35,0,0][g]:1,u=c?`u${stage(c)===0?0:stage(c)<3?1:2}`:'';
 return`<span class="lyword ${u}" data-a="word" data-w="${esc(x.w)}"><ruby>${[...show(x.w)].map((ch,i)=>`<rb>${esc(ch)}</rb><rt style="opacity:${op}">${esc(l.syls[i]||'')}</rt>`).join('')}</ruby></span>`}).join('');
const savedLine=(s,l)=>!!s.saved?.includes(l.zh);
const lnLine=(s,l,i,fade)=>`<div class="lyric ${savedLine(s,l)?'saved':''}" data-a="line" data-i="${i}" style="--n:${Math.max(6,Math.ceil(lineWide(l.zh)))}"><button class="plain num" data-a="line" data-i="${i}" aria-label="Go to line ${i+1}">${l.t!=null?clock(l.t):i+1}</button><div class="lx">${lnRuby(l.zh,fade)}</div></div>`;
const lnClass=()=>{const o=LO();return`py-${o.pinyin} ${o.english?'':'noEn'} ${o.marks?'':'noHl'}`};
/* song practice has no tab of its own: Back returns to the screen it was opened from */
let lnFrom=null;
{const before=render;let was=null;render=keep=>{if(R.v==='karaoke'&&was&&was!==R&&!['karaoke','tap','fit','edit','import','sing'].includes(was.v))lnFrom=was;was=R;before(keep)}}
act.lnBack=()=>{R=lnFrom?{...lnFrom}:{v:'music'};render()};
V.karaoke=()=>{const s=song(R.id)||(S.last&&song(S.last));if(!s)return`${head('Practice','music')}<div class="box"><h2>Choose a song to practice</h2>${S.songs.map(x=>songRow(x,'learn')).join('')}<button class="primary wide" data-a="go" data-v="import">Import songs</button></div>`;
 R.id=s.id;const can=s.audio&&!R.gone,timed=s.lines.some(l=>l.t!=null),o=LO(),n=s.lines.length;
 return`<div class="learn ${n?'full':''} ${lnClass()}"><div class="lnHead"><button class="plain lnBack" data-a="lnBack" aria-label="Back">${ic('chevL',28)}</button><h1>Practice</h1>${can?`<button class="plain" data-a="singNow" data-id="${s.id}">${ic('mic',26)}Sing it</button>`:''}</div>
<div class="lnSong">${cover(s)}<span class="songInfo"><b lang="zh-Hant">${esc(show(s.title))}</b><small>${esc(show(hanName((s.artist||'').split(/[·|/]/)[0].trim())))}</small></span><button class="plain" data-a="lnMenu" aria-label="More for this song">${ic('more',26)}</button></div>
${can?`<div class="lnSeek"><input id="seek" type="range" min="0" max="${s.dur||100}" step="0.1" value="0" aria-label="Position"><div><span id="lnAt">0:00</span><span id="lnEnd">${s.dur?clock(s.dur):''}</span></div></div>`:`<div class="center">${s.audio&&s.driveId?`<div id="dlBox">${dlBox(s)}</div>`:noSong(s)}</div>`}
${n?`<div id="lyrics">${s.lines.map((l,i)=>lnLine(s,l,i,o.fade)).join('')}</div>`:`<div class="box"><h2>Add your lyrics</h2><p role="status">${lyricsFor===s.id?'Loading synced lyrics…':s.times?.length?`Line timing is ready. Paste ${s.times.length} lines to sing along.`:'Paste them once or import a timed file.'}</p><button class="primary wide" data-a="findLyrics" data-id="${s.id}">Find lyrics</button><button class="wide" data-a="edit" data-id="${s.id}">Add them myself</button></div>`}
${n&&can?hearBox(s):''}${can?`<div class="lnPlay"><button class="lnLoop" data-a="loop" aria-pressed="${loop}" aria-label="Loop this line" ${timed?'':'disabled'}>${ic('again',30)}</button><button data-a="step" data-n="-1" aria-label="Previous line" ${n?'':'disabled'}>${ic('skipB',32)}</button><button class="lnBig" id="playBtn" data-a="play" aria-label="Play">${ic('play',34)}</button><button data-a="step" data-n="1" aria-label="Next line" ${n?'':'disabled'}>${ic('skipF',32)}</button><button data-a="replay" aria-label="Replay this line" ${timed?'':'disabled'}>${ic('replay',32)}</button></div>`:''}
${n?`<div class="lnTools"><button data-a="slow" data-short="1" aria-label="Speed" ${can?'':'disabled'}>${o.speed}×</button><button data-a="study">${ic('book',22)}Study line</button><button data-a="lnOptions">${ic('slid',22)}Options</button></div>`:''}</div>`};

/* ---------- following the song ---------- */
/* round counts from 1. turn is the pause after a line; without a timer it is held. passed is the line shadowing already stopped after. */
let round=1,roundOf='',turn=null,done=false,passed=-1;
const newRound=()=>{round=1;done=false;passed=-1;learnMix()};
function dropTurn(){const ran=!!turn?.timer;clearTimeout(turn?.timer);turn=null;return ran}
const optsOpen=()=>$('#dlg').open&&$('#dlg').classList.contains('learnSheet');
async function startKaraoke(){const s=song(R.id);S.last=s.id;cur=-1;slow=LO().speed;setRate(rateNow());if(turn&&turn.id!==s.id)dropTurn();
 if(s.audio&&!R.gone&&!await loadAudio(s.id)){if(live()||s.remote?await fetchAudio(s)&&R.id===s.id:false)return render();if(R.v==='karaoke'&&R.id===s.id){R.gone=true;render()}return}
 if(R.v!=='karaoke'||R.id!==s.id)return;if(loaded!==s.id)M.pause();const can=s.audio&&!R.gone;if(can&&looped!=null&&!s.lines[looped])looped=null;wantEnglish(s);if(!autoLyrics(s)&&can)wordMatch(s);
 const box=$('#lyrics');if(box)for(const e of['wheel','touchmove'])box.addEventListener(e,()=>userScroll=Date.now(),{passive:true});
 $('#seek')?.addEventListener('input',e=>{dropTurn();M.t=+e.target.value;looped=null;cur=-1;roundOf='';userScroll=0});
 if(s.lines.length)setLine(s,Math.max(0,can&&lineAt(s,M.t)>=0?loop&&looped!=null?looped:lineAt(s,M.t):R.i||0));learnMix();cancelAnimationFrame(raf);tick();if(R.fix&&can){R.fix=false;timingSheet()}}
function scrollLine(jump){const box=$('#lyrics'),el=box?.querySelector('.current');if(!el)return;box.scrollTo({top:optsOpen()?el.offsetTop-4:el.offsetTop-box.clientHeight/2+el.offsetHeight/2,behavior:jump||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function setLine(s,i,force){const first=cur<0;cur=i;R.i=i;if(roundOf!==s.id+i){roundOf=s.id+i;newRound()}const box=$('#lyrics'),el=box?.querySelector(`.lyric[data-i="${i}"]`);if(!el)return;const old=box.querySelector('.current'),l=s.lines[i];
 if(old!==el){/* the open line is taller, so keep the new one where it was before moving to it */const y=el.offsetTop-box.scrollTop;if(old){old.classList.remove('current','vocalRest');old.querySelectorAll('.lnTop,#lineEnglish').forEach(e=>e.remove())}
  el.classList.add('current');el.insertAdjacentHTML('beforeend',`<div class="lnTop"><span id="lnRound"></span><button class="plain" id="lnMark" data-a="lnMark" aria-label="Save this line" aria-pressed="${savedLine(s,l)}">${ic('mark',26)}</button></div><div id="lineEnglish"></div>`);box.scrollTop+=el.offsetTop-box.scrollTop-y}
 if(force||Date.now()-userScroll>3000)scrollLine(first);showEnglish(s,i);drawRound()}
/* a line change by hand; it keeps going if the song was playing or waiting */
function seek(s,i){userScroll=0;const ran=dropTurn();if(loop)looped=i;newRound();if(s.audio&&s.lines[i].t!=null)M.t=s.lines[i].t+.01;setLine(s,i,true);if(ran)M.play()}
function drawRound(){const e=$('#lnRound');if(!e)return;const n=LO().rep,at=n?`${round} of ${n}`:round,h=turn?turn.timer?`${ic('mic',20)}Your turn${loop?` · ${at}`:''}`:'':loop?ic('again',21)+(done?`${n} of ${n} done`:`Loop ${at}`):'';if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
/* the pause after a line, to sing it back */
function wait(sec,next){M.pause();const x=turn={id:R.id,next,timer:setTimeout(()=>{if(turn!==x)return;if(R.v!=='karaoke'||R.id!==x.id){turn=null;return}/* a word or line sheet is open: hold here */if($('#dlg').open&&!optsOpen()){x.timer=0;return drawRound()}turn=null;next();drawRound()},sec*1000)};drawRound()}
function lineOver(s,i){const o=LO(),l=s.lines[i],len=(endOf(s,i)-l.t)/rateNow()+.5;if(!loop){passed=i;return wait(len,()=>M.play())}
 const stop=()=>{done=true;M.pause();drawRound()};let next;
 if(!o.rep||round<o.rep)next=()=>{round++;learnMix();M.t=Math.max(0,l.t-.05);M.play();drawRound()};
 else{const k=o.next?s.lines.findIndex((x,q)=>q>i&&x.t!=null):-1;if(k<0)return stop();next=()=>{looped=k;M.t=Math.max(0,s.lines[k].t-.05);setLine(s,k,true);M.play()}}
 const w=Math.max(o.gap,o.shadow?len:0);w?wait(w,next):next()}
function tick(){const s=song(R.id);if(R.v!=='karaoke'||!s)return;raf=requestAnimationFrame(tick);if(!s.audio||loaded!==s.id)return;const t=M.t,put=(e,v)=>{if(e&&e.textContent!==v)e.textContent=v};if(stemsFor===s.id)stemsFollow();
 const len=M.dur||s.dur||0,k=$('#seek');put($('#lnAt'),clock(t));if(len)put($('#lnEnd'),clock(len));if(k){k.value=t;k.style.setProperty('--v',len?Math.min(1,t/len):0)}
 const pb=$('#playBtn'),st=M.paused&&!turn?.timer?'play':'pause';if(pb&&pb.dataset.s!==st){pb.dataset.s=st;pb.innerHTML=ic(st,34);pb.ariaLabel=st==='play'?'Play':'Pause'}
 if(!s.lines.some(l=>l.t!=null))return;if(loop&&looped==null&&cur>=0&&s.lines[cur]?.t!=null)looped=cur;const held=loop&&looped!=null&&s.lines[looped]?.t!=null;
 if(!clip&&!turn&&!done&&(!M.paused||A.ended)){
  if(held){const l=s.lines[looped],e=endOf(s,looped);if(A.ended||t>=e+.12&&t<e+3)lineOver(s,looped);else if(t<l.t-1||t>=e+3)M.t=l.t}
  else if(LO().shadow&&!loop&&!A.ended&&cur>=0&&cur!==passed&&s.lines[cur].t!=null){const e=endOf(s,cur);if(t>=e-.03&&t<e+.5)lineOver(s,cur)}}
 if(turn)return;const i=held?looped:lineAt(s,t);if(!clip)heardLine(s,i,t);if(i>=0&&i!==cur)setLine(s,i);const tn=$('#tmNow');if(tn&&cur>=0)put(tn,`Line ${cur+1} starts at ${s.lines[cur].t==null?'–':s.lines[cur].t.toFixed(2)+'s'}`);
 const el=$('#lyrics .current');if(!el||i<0)return;const l=s.lines[i],e=endOf(s,i),pos=sungIn(unitStarts(l,e),e-l.t,t-l.t);el.classList.toggle('vocalRest',t>e);
 /* every character and every word of another language, in the order they are sung */
 el.querySelectorAll('.lyword rb,.lyo').forEach((r,q)=>r.style.setProperty('--p',Math.max(0,Math.min(1,pos-q))*100+'%'))}
$('#dlg').addEventListener('close',()=>{if(R.v==='karaoke')setTimeout(scrollLine,30)});

/* ---------- the singer's voice ---------- */
const monoOf=new Map();
/* a mono recording has nothing to separate, unless backing and vocal files were added */
async function checkMono(s){if(monoOf.has(s.id))return;try{const known=(await get('mel:'+s.id))?.stereo;let two=known;if(two==null){const b=await songBlob(s.id);if(!b)return;const buf=await new (window.OfflineAudioContext||webkitOfflineAudioContext)(2,1,8000).decodeAudioData(await b.arrayBuffer());two=false;if(buf.numberOfChannels>1){const L=buf.getChannelData(0),Q=buf.getChannelData(1);let m=0,d=0;for(let i=0;i<L.length;i+=3){m+=(L[i]+Q[i])**2;d+=(L[i]-Q[i])**2}two=d>m*.003}}
  const own=await get(stemKey('inst',s.id))||await get(stemKey('voc',s.id));monoOf.set(s.id,!two&&!own);loSync()}catch{}}
const voiceNow=()=>{if(vocalsLow)return.08;const o=LO();if(!loop||!o.fadeVoc||monoOf.get(R.id))return 1;return Math.max(0,1-(round-1)/((o.rep||5)-1))};
function learnMix(){if(!ctx||R.v!=='karaoke'||G)return;const v=voiceNow(),id=R.id;if(v===1){for(const k of['inst','voc'])if(stems[k])ease(stems[k].gain.gain,0);setVocals(false);return}if(stemsFor!==id)loadStems(id).then(()=>{if(stemsFor===id&&R.id===id)learnMix()});setMix(1,v)}
A.addEventListener('pause',()=>{if(!G&&stemsFor)stemsFollow()});

/* ---------- buttons ---------- */
/* sound tools may only start from a tap, so they are made ready here */
const wakeSound=()=>{if(LO().fadeVoc||vocalsLow){graph();ctx.resume()}};
act.play=()=>{wakeSound();if(turn){if(turn.timer){clearTimeout(turn.timer);turn.timer=0;return drawRound()}const n=turn.next;turn=null;n();return drawRound()}if(!M.paused)return M.pause();const s=song(R.id),l=loop&&looped!=null?s.lines[looped]:null;
 if(l?.t!=null&&(done||M.t>=endOf(s,looped)||M.t<l.t-1)){if(done)newRound();M.t=l.t}learnMix();M.play();drawRound()};
act.step=d=>{const s=song(R.id);seek(s,Math.max(0,Math.min(s.lines.length-1,cur+ +d.n)))};act.line=d=>{if(+d.i!==cur||s_timed(+d.i))seek(song(R.id),+d.i)};
const s_timed=i=>song(R.id).lines[i]?.t!=null;
act.replay=()=>{const s=song(R.id),i=Math.max(0,cur),l=s.lines[i];if(l?.t==null)return;wakeSound();dropTurn();if(done)newRound();passed=-1;M.t=l.t;setLine(s,i,true);M.play()};
act.loop=(d,b)=>{const ran=dropTurn();loop=!loop;looped=loop?Math.max(0,cur):null;b.setAttribute('aria-pressed',loop);wakeSound();newRound();drawRound();if(ran)M.play()};
act.slow=()=>{slow=SPEEDS[(SPEEDS.indexOf(slow)+1)%SPEEDS.length];setRate(rateNow());for(const b of document.querySelectorAll('[data-a=slow]')){if(b.dataset.short)b.textContent=slow+'×';else{b.setAttribute('aria-pressed',slow<1);(b.querySelector('span')||b).textContent=slowText()}}loSave({speed:slow})};
act.lnMark=(d,b)=>{const s=song(R.id),l=s.lines[cur];if(!l)return;const on=!savedLine(s,l);s.saved=on?[...s.saved||[],l.zh]:s.saved.filter(z=>z!==l.zh);save();b.setAttribute('aria-pressed',on);document.querySelectorAll('#lyrics .lyric').forEach(e=>e.classList.toggle('saved',savedLine(s,s.lines[e.dataset.i])));toast(on?'Line saved. Find it in the ••• menu.':'Line removed')};

/* ---------- song menu, saved lines, timing ---------- */
const lnRow=(a,i,t,n='',x='')=>`<button class="row" data-a="${a}" data-id="${R.id}" ${x}>${ic(i,23)}<span><b>${t}</b></span><small>${n}</small></button>`;
act.lnMenu=()=>{const s=song(R.id),has=(s.saved||[]).filter(z=>s.lines.some(l=>l.zh===z)).length;openSheet(`<h2>${esc(show(s.title))}</h2>${lnRow('lnPick','music','Change song')}${lnRow('lnSaved','mark','Saved lines',has)}${s.lines.length?lnRow('lnFind','lib','Find song words'):''}${s.lines.length&&s.audio&&!R.gone?lnRow('lnTiming','slid','Lyric timing'):''}${lnRow('findLyrics','book','Find lyrics online')}${lnRow('edit','pen','Edit song and lyrics')}${lnRow('cover','music','Change cover')}${/^https:\/\//.test(s.link||'')&&!ytOf(s.link)?`<a class="link wide" target="_blank" rel="noopener" href="${esc(s.link)}">Open original link</a>`:''}`,'wordSheet')};
act.lnPick=()=>{close();dropTurn();act.pick()};act.lnFind=()=>{close();go('find',{id:R.id})};
act.lnSaved=()=>{const s=song(R.id),l=(s.saved||[]).map(z=>s.lines.findIndex(x=>x.zh===z)).filter(i=>i>=0).sort((a,b)=>a-b);openSheet(`<h2>Saved lines</h2>${l.length?l.map(i=>`<button class="row" data-a="lnJump" data-i="${i}"><span><b lang="zh-Hant">${esc(show(s.lines[i].zh))}</b><br><small>${esc(s.lines[i].en||'')}</small></span>${ic('right',19)}</button>`).join(''):'<p>Tap the bookmark on a line to keep it here.</p>'}`,'wordSheet')};
act.lnJump=d=>{close();seek(song(R.id),+d.i)};
/* these need the lyrics in view, so the sheet closes first */
act.tmDo=(d,b)=>{close();act[d.do](d,b)};
function timingSheet(){const s=song(R.id);openSheet(`<h2>Lyric timing</h2>${s.est?'<p>Line starts were estimated.</p>':''}<h3>This line</h3><p id="tmNow">Line ${Math.max(0,cur)+1}</p><div class="syncButtons"><button data-a="nudge" data-n="-0.2">−0.2s</button><button data-a="stamp">Starts now</button><button data-a="nudge" data-n="0.2">+0.2s</button></div>
<h3>Every line</h3><button class="wide" data-a="firstNow">First line starts now (moves every line)</button><button class="wide" data-a="tmDo" data-do="tap">Tap along to time every line</button>${s.remote?'':'<button class="wide" data-a="tmDo" data-do="auto">Estimate timing again</button>'}
<h3>Words</h3><small id="timeNote">${timeNote(s)}</small><button class="wide" data-a="tmDo" data-do="autoAll">Time words automatically</button><button class="wide" data-a="tmDo" data-do="fit">Tap each word myself</button>${s.lines.some(l=>l.cc)?'<button class="plain wide" id="unmatch" data-a="tmDo" data-do="unmatch">Remove automatic word timing</button>':''}`,'wordSheet learnSheet plainHead');scrollLine()}
act.lnTiming=()=>timingSheet();

/* ---------- options ---------- */
const loSave=o=>{S.set.learn={...LO(),...o};save()};
const loSw=(k,t,sub,on)=>`<label class="loRow"><span>${t}${sub?`<small ${k==='fadeVoc'?'id="loFadeWhy"':''}>${sub}</small>`:''}</span><input type="checkbox" role="switch" class="sw" data-lo="${k}" ${on?'checked':''}></label>`;
const loSeg=(k,name,list)=>`<div class="seg" role="group" aria-label="${name}">${list.map(([v,t,say])=>`<button data-a="lo" data-k="${k}" data-v="${v}" ${say?`aria-label="${say}"`:''}>${t}</button>`).join('')}</div>`;
const loStep=(a,id,less,more)=>`<div class="loStep"><button data-a="${a}" data-n="-1" aria-label="${less}">${ic('minus',20)}</button><output id="${id}"></output><button data-a="${a}" data-n="1" aria-label="${more}">${ic('plus',20)}</button></div>`;
act.lnOptions=()=>{const o=LO(),s=song(R.id);openSheet(`<div class="loHead"><h2>Practice options</h2><button class="plain" data-a="close">Done</button></div>
<h3>Lyrics</h3><div class="loRow stack"><span>Pinyin</span>${loSeg('pinyin','Pinyin',[['always','Always'],['active','Active line'],['off','Off']])}</div>${loSw('english','English translation','',o.english)}${loSw('marks','Highlight words','',o.marks)}
<h3>Repetition</h3><div class="loRow"><span>Repeats</span>${loSeg('rep','Repeats',[[3,3],[5,5],[10,10],[0,'∞','Keep repeating']])}</div><div class="loRow"><span>Pause between repeats<small>Leave a moment to sing it back.</small></span>${loStep('loGap','loGapV','Shorter pause','Longer pause')}</div>${loSw('fadeVoc','Fade vocals each round','The singer gets quieter each time.',o.fadeVoc)}
<details class="loMore"><summary>Advanced${ic('down',20)}</summary>${loSw('fade','Automatic pinyin fading','Pinyin gets lighter on words you know.',o.fade)}<div class="loRow stack"><span>Characters</span>${loSeg('chars','Characters',[['t','Traditional'],['s','Simplified']])}</div><div class="loRow"><span>Lyric timing<small>Use + if the lyrics are early.</small></span>${loStep('loShift','loShiftV','Lyrics earlier','Lyrics later')}</div><button class="plain loLink" data-a="lnTiming">More timing tools</button>
${loSw('shadow','Shadowing mode','Stops after every line so you can repeat it.',o.shadow)}${loSw('next','Automatically advance','Moves to the next line after the last repeat.',o.next)}${loSw('low','Lower the singer','Keeps the original voice quiet all the time.',vocalsLow)}</details>`,'wordSheet learnSheet');loSync();scrollLine();if(s.audio&&!R.gone)checkMono(s)};
/* shows the current choices without rebuilding the sheet, so focus and scrolling stay put */
function loSync(){if(!$('.loHead'))return;const o=LO(),s=song(R.id),mono=!!monoOf.get(s.id);for(const b of document.querySelectorAll('#dlg [data-a=lo]'))b.setAttribute('aria-pressed',String(b.dataset.k==='chars'?S.set.chars:o[b.dataset.k])===b.dataset.v);
 $('#loGapV').textContent=`${o.gap} s`;$('[data-a=loGap][data-n="-1"]').disabled=o.gap<=0;$('[data-a=loGap][data-n="1"]').disabled=o.gap>=10;const v=s.shift||0;$('#loShiftV').textContent=`${v>0?'+':v<0?'−':''}${Math.abs(v).toFixed(1)} s`;for(const b of document.querySelectorAll('[data-a=loShift]'))b.disabled=!s.lines.some(l=>l.t!=null);
 for(const k of['fadeVoc','low']){const e=$(`[data-lo=${k}]`);e.disabled=mono;if(mono)e.checked=false}$('#loFadeWhy').textContent=mono?'This recording is mono, so the singer can’t be separated.':'The singer gets quieter each time.'}
function loSet(k,v){if(k==='chars')S.set.chars=v;else if(k==='low'){graph();vocalsLow=v}else S.set.learn={...LO(),[k]:v};save();
 if(k==='chars'||k==='fade')render(true);else{const e=$('.learn');if(e)e.className=`learn full ${lnClass()}`}
 if(k==='rep'){if(v&&round>v)round=v;if(done){done=false;round=1}}if(k==='fadeVoc'&&v){graph();ctx.resume()}if(k==='shadow')passed=-1;if(k==='pinyin'||k==='english')scrollLine();learnMix();drawRound();loSync()}
act.lo=d=>loSet(d.k,/^\d+$/.test(d.v)?+d.v:d.v);
act.loGap=d=>loSet('gap',Math.max(0,Math.min(10,LO().gap+ +d.n)));
act.loShift=d=>{const s=song(R.id),n=.2*d.n;for(const l of s.lines){if(l.t!=null)l.t=Math.max(0,+(l.t+n).toFixed(2));if(l.e!=null)l.e=+(l.e+n).toFixed(2)}s.shift=+((s.shift||0)+n).toFixed(1);save();s.lines.forEach((_,i)=>label(s,i));loSync()};
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.lo)loSet(t.dataset.lo,t.checked)});
