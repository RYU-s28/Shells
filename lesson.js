'use strict';
/* Exercises for a textbook lesson: grammar, the quiz, the mock exam and writing. One screen, V.drill, shows them all.
   An item is {k,q,o,a}: pick and fill choose from o, order builds a sentence from t, hear plays z first, say is spoken. */
const PASS=80,SKIP_AT=95;
const mix=(o,a)=>{const v=o[a],l=shuffle(o);return{o:l,a:l.indexOf(v)}};
/* wrong answers never share a meaning word with the right one, so only one answer fits */
const gist=t=>new Set(t.toLowerCase().match(/[a-z’']{3,}/g)||[t]);
function foils(all,w,f,n=3){const own=gist(f(w)),out=[];for(const x of shuffle(all)){const g=gist(f(x));if(x===w||f(x)===f(w)||[...g].some(y=>own.has(y))||out.some(o=>f(o)===f(x)||[...gist(f(o))].some(y=>g.has(y))))continue;out.push(x);if(out.length===n)break}return out}
const lessonGrammar=l=>l.d.flatMap(d=>d.grammar.flatMap(g=>g.ex));
function askWords(b,l){const all=wordsIn(l),en=w=>enIn(b,w),weak=shuffle(all).sort((x,y)=>(stage(cardFor(x))>=3)-(stage(cardFor(y))>=3));
 return{mean:w=>({k:'pick',part:'Vocabulary',q:'What does it mean?',big:w,...mix([en(w),...foils(all,w,en).map(en)],0)}),say:w=>({k:'pick',part:'Vocabulary',q:en(w),...mix([w,...foils(all,w,en)],0),zh:1}),hear:w=>({k:'hear',part:'Listening',q:'What did you hear?',z:w,...mix([w,...foils(all,w,en)],0),zh:1}),weak}}
function askLines(b,l){const all=sentences(b).filter(s=>s.n===l.n&&s.z.length>4),one=[...new Map(all.map(s=>[s.en,s])).values()];return n=>shuffle(one).slice(0,n).map(s=>({k:'hear',part:'Listening',q:'What does it mean?',z:s.z,...mix([s.en,...shuffle(one.filter(x=>x!==s&&x.z!==s.z)).slice(0,2).map(x=>x.en)],0)}))}
const askGram=(l,k,n)=>shuffle(lessonGrammar(l).filter(x=>x.k===k)).slice(0,n).map(x=>({...x,part:'Grammar',...k==='fill'?mix(x.o,x.a):{}}));
function buildQuiz(b,l){const w=askWords(b,l),[a,c,d,e,f]=w.weak;return shuffle([w.mean(a),w.mean(c),w.say(d),w.hear(e),w.hear(f),...askGram(l,'fill',3),...askGram(l,'order',2)])}
function buildExam(b,l){const w=askWords(b,l),x=w.weak;return[...x.slice(0,3).map(w.hear),...askLines(b,l)(3),...x.slice(3,6).map(w.mean),...x.slice(6,9).map(w.say),...askGram(l,'fill',3),...askGram(l,'order',3),...l.r.q.map(q=>({...q,part:'Reading',text:1,zh:1,...mix(q.o,q.a)}))]}
function startDrill(kind,x){const b=bookBy(x.b),l=lessonBy(b,x.n);let items;
 if(kind==='gram')items=partBy(l,x.s).d.grammar.flatMap((g,gi)=>g.ex.map((e,i)=>({...e,g:gi,first:!i})));else items=kind==='quiz'?buildQuiz(b,l):buildExam(b,l);
 go('drill',{...x,kind,items,all:items.length,i:0,pick:null,tray:[],state:'',right:0,miss:[],t0:Date.now()});hearItem()}
/* a place that was kept goes on without asking again */
const examDoor=x=>openSheet(`<div class="center"><h2>Mock exam</h2><p>Listening, vocabulary, grammar and reading for the whole lesson. No hints, and the answers come at the end.</p><button class="primary wide" data-a="exGo" data-b="${x.b}" data-n="${x.n}">Start the exam</button></div>`,'wordSheet');
act.exGo=d=>{close();startDrill('exam',{b:d.b,n:+d.n,s:'v'})};
/* the skip test: the mock exam, taken before the lesson. SKIP_AT or more finishes the lesson, less changes nothing */
act.bkTestOut=d=>openSheet(`<div class="center"><h2>Already know Lesson ${+d.n}?</h2><p>Pass the mock exam to complete it.</p><button class="primary wide" data-a="bkOutGo" data-b="${esc(d.b)}" data-n="${+d.n}">Take the test</button><button class="plain wide" data-a="close">Not now</button></div>`,'wordSheet');
act.bkOutGo=d=>{close();exitTo='book';const x={b:d.b,n:+d.n,s:'v'};if(!resumePart(x,'out'))startDrill('exam',{...x,out:1})};
const hearItem=()=>{const q=R.items?.[R.i];if(q?.k==='hear'){hush();sayOut(q.z,bkSet.rate).then(ok=>ok===null&&noVoice())}};
act.exHear=()=>hearItem();
const markIn=(z,m)=>m&&z.includes(m)?esc(show(z)).replace(esc(show(m)),x=>`<mark>${x}</mark>`):esc(show(z));
const zhPart=t=>esc(t).replace(/[\u3400-\u9fff]+/g,z=>`<span lang="zh-Hant">${show(z)}</span>`);

/* ---------- the screen ---------- */
const ruleCard=g=>`<section class="bkRule"><span class="bkPat">${zhPart(g.pat).replace(esc(show(g.mark)),m=>`<mark>${m}</mark>`)}</span><p class="a" lang="zh-Hant">${esc(show(txt(g.a)))}</p><small>${esc(g.a.en)}</small><div class="bkHow">${ic('arrowD',28)}<span>${zhPart(g.how)}</span></div><div class="flex"><p class="a" lang="zh-Hant">${markIn(txt(g.b),g.mark)}</p><button class="rvSay" data-a="rvSay" data-t="${esc(txt(g.b))}" aria-label="Hear it">${ic('waves',24)}</button></div><p class="py">${esc(g.b.p.join(' '))}</p><small>${esc(g.b.en)}</small><p class="bkNote">${zhPart(g.note)}</p>${ART.tea()}</section>`;
const optRows=(q,mark)=>`<div class="bkOptions" role="group">${q.o.map((t,i)=>`<button data-a="exPick" data-i="${i}" class="${optClass(R,q,i)}" aria-pressed="${R.pick===i}" ${R.state?'disabled':''}><i></i><span ${HAN.test(t)?'lang="zh-Hant"':''}>${HAN.test(t)?markIn(t,mark):esc(t)}</span></button>`).join('')}</div>`;
const answerOf=q=>q.k==='order'?q.t.join('')+q.end:q.k==='fill'?q.zh.replace('___',q.o[q.a]):q.k==='say'?txt(q):q.o[q.a];
/* a sentence as tiles, with the gap where the answer goes */
const tiles=(t,lex)=>{let out='';for(let i=0;i<t.length;){let n=1;if(!HAN.test(t[i])){while(i+n<t.length&&!HAN.test(t[i+n]))n++;out+=`<span>${esc(t.slice(i,i+n))}</span>`}else{for(let k=5;k>1;k--)if(lex[t.slice(i,i+k)]){n=k;break}out+=`<i>${esc(show(t.slice(i,i+n)))}</i>`}i+=n}return out};
function itemHTML(q,g){if(q.k==='fill'){const[a,z]=q.zh.split('___');return`<h2 class="bkQ">Fill in the blank</h2><p class="bkWant">${esc(q.en)}</p><div class="bkTiles" lang="zh-Hant">${tiles(a,bookBy(R.b).lex)}<b class="bkSlot ${R.pick==null?'empty':R.state}">${R.pick==null?'':esc(show(q.o[R.pick]))}</b>${tiles(z,bookBy(R.b).lex)}</div>${chips(q,R).replace(/bkPickA/g,'exPick').replace('bkChips','bkChips tile')}`}
 if(q.k==='order')return`<h2 class="bkQ">Put it in order</h2><p class="bkWant">${esc(q.en)}</p><div class="bkTray" lang="zh-Hant">${R.tray.map((t,i)=>`<button data-a="exBack" data-i="${i}" ${R.state?'disabled':''}>${esc(show(q.t[t]))}</button>`).join('')||'<b class="bkSlot empty"></b>'}<span>${esc(q.end)}</span></div><div class="bkBits" lang="zh-Hant">${R.bits.map(t=>`<button data-a="exAdd" data-i="${t}" ${R.tray.includes(t)||R.state?'disabled':''} class="${R.tray.includes(t)?'used':''}">${esc(show(q.t[t]))}</button>`).join('')}</div>`;
 if(q.k==='say')return`<h2 class="bkQ">Say it in Chinese</h2><p class="bkWant">${esc(q.en)}</p>${R.tip||R.state?`<p class="bkLine" lang="zh-Hant">${R.heard?charMarks(q,R.heard):esc(show(txt(q)))}</p><p class="py">${esc(q.p.join(' '))}</p>`:`<button class="plain bkHide" data-a="exTip">${ic('bulb',22)}Show hint</button>`}<div class="bkMicBig small">${SR?`<button class="bkMic" data-a="exSay" aria-label="Speak">${ic('mic',40)}</button>`:`<button class="bkMic" data-a="exSaid" aria-label="I said it">${ic('tick',40)}</button>`}<p role="status">${R.said||(SR?'Tap and say it':'Say it, then tap')}</p></div>`;
 return`${q.text?`<section class="bkPanel noPy"><div lang="zh-Hant">${lessonBy(bookBy(R.b),R.n).r.text.map(o=>esc(show(txt(o)))).join('')}</div></section>`:''}<h2 class="bkQ">${esc(q.q)}</h2>${q.big?`<div class="bkBig" lang="zh-Hant" style="--n:${[...q.big].length}">${esc(show(q.big))}</div>`:''}${q.k==='hear'?`<button class="bkMic hear" data-a="exHear" aria-label="Hear it again">${ic('waves',42)}</button>`:''}${optRows(q,g?.mark)}`}
V.drill=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n);if(!R.items||!l)return R={v:'book'},V.book();if(R.end)return drillEnd(b,l);const q=R.items[R.i],p=partBy(l,R.s),g=R.kind==='gram'?p.d.grammar[q.g]:null,exam=R.kind==='exam',can=q.k==='order'?R.tray.length===q.t.length:q.k==='say'?R.state:R.pick!=null;if(q.k==='order'&&R.bitsOf!==R.i){R.bitsOf=R.i;do R.bits=shuffle(q.t.map((_,i)=>i));while(R.bits.every((x,i)=>x===i))}
/* a new pattern gets a page of its own before its first question */
const meet=g&&q.first&&!q.again&&R.met!==R.i,at=`${R.b}:${R.n}.`,pay=g?wons()[at+R.s+'.gram']?0:WINS.gram[0]:(wons()[at+'test']?0:WINS.test[0])+(wons()[at+'perfect']?0:WINS.perfect[0]);
return`<header class="bkHead drill"><button class="plain" data-a="exLeave" aria-label="Back">${ic('x',28)}</button><div><small>${R.i+1} / ${R.items.length}</small>${meter((R.i-(R.skips?.length||0)+(R.state?1:.4))/R.items.length)}</div>${R.kind!=='quiz'&&pay?shellPill('+'+pay,`Worth up to ${pay} shells`):shellPill(shellCount(),shellCount()+' shells')}</header>
<div class="bkTitle"><h1>${g?zhPart(g.title):R.out?'Skip test':{quiz:'Quiz',exam:'Mock exam'}[R.kind]}${ART.pop()}</h1>${g?pageBtn(R.b,R.n,R.s+'.gram',`Grammar · ${p.d.title}`):`<span class="bkChip part">${q.part}</span>`}</div>
${meet?`${ruleCard(g)}<footer class="bkFoot"><button class="primary" data-a="exMeet">Try it</button></footer>`:`${g?R.rule?ruleCard(g):`<button class="plain bkRuleBtn" data-a="exRule">${ic('book',20)}See the pattern</button>`:''}<div class="bkItem">${itemHTML(q,q.first?g:null)}</div>
<footer class="bkFoot drill">${R.state&&!exam?niceBox(q,g):''}<button class="primary" data-a="exCheck" ${can?'':'disabled'}>${R.state||q.k==='say'?'Continue':exam?'Next':'Check'}</button>${q.k==='say'&&!R.state?'<button class="plain wide bkSkip" data-a="exSkip">Skip for now</button>':''}<div class="bkShore">${ART.star()}</div></footer>`}`};
/* the crab says why, or what it should have been */
const niceBox=(q,g)=>`<div class="bkNice ${R.state}" role="status"><h3>${R.state==='ok'?'Nice work!':'Not quite'}${R.state==='ok'?ART.pop():''}</h3>${crab()}<div>${R.state==='no'||!g?`<b lang="zh-Hant">${esc(show(answerOf(q)))}</b>`:''}${q.p&&q.k!=='say'?`<small class="py">${esc(q.p.join(' '))}</small>`:''}${g?`<p>${zhPart(brief1(g.note)).replace(esc(show(g.mark)),m=>`<mark>${m}</mark>`)}</p>`:q.big||q.zh&&q.k==='pick'?`<p>${esc(q.big?show(q.big):q.q)}</p>`:q.k==='hear'?`<p lang="zh-Hant">${esc(show(q.z))}</p>`:''}</div></div>`;
/* the first sentence of a note */
const brief1=t=>t.match(/^.{12,}?[.!?](?=\s|$)/)?.[0]||t;
act.exMeet=()=>{R.met=R.i;render()};
act.exRule=()=>{R.rule=true;render(true)};act.exPick=d=>{if(R.state)return;R.pick=+d.i;render(true)};
act.exAdd=d=>{if(!R.tray.includes(+d.i))R.tray.push(+d.i);render(true)};act.exBack=d=>{R.tray.splice(+d.i,1);render(true)};act.exTip=()=>{R.tip=true;render(true)};
const isRight=q=>q.k==='order'?[q.t.join(''),...q.alt||[]].includes(R.tray.map(i=>q.t[i]).join('')):R.pick===q.a;
act.exSay=(d,b)=>{hush();const me=R,i=R.i,q=R.items[i];listen(b,h=>{if(R!==me||R.i!==i)return;const r=score(txt(q),h);R.heard=r.ok;R.said=verdict(r);R.tip=true;logSay(r.s>=GOOD);if(r.s>=GOOD)R.state='ok';render(true)})};
act.exSaid=()=>{R.state='ok';R.said='Nice!';render(true)};act.exSkip=()=>{(R.skips??=[]).push(R.items[R.i]);nextItem()};
/* only the spoken questions that were skipped */
act.exSkipped=()=>{Object.assign(R,{items:R.skips,skips:[],i:0,end:null,met:null,bitsOf:null});render()};
act.exCheck=()=>{const q=R.items[R.i];if(R.state)return nextItem();const ok=isRight(q),yours=q.k==='order'?R.tray.map(i=>q.t[i]).join('')+q.end:q.o[R.pick];if(ok){if(!q.again)R.right++}else{if(!q.again)R.miss.push({q,yours});if(R.kind==='gram')R.items.push({...q,again:1,first:false,...q.k==='order'?{}:mix(q.o,q.a)})}
 if(R.kind==='exam')return nextItem();R.state=ok?'ok':'no';if(q.k==='order'||q.k==='fill'){hush();sayOut(answerOf(q),bkSet.rate)}render(true)};
function nextItem(){stopRec();hush();Object.assign(R,{i:R.i+1,pick:null,tray:[],state:'',tip:false,said:'',heard:null,rule:false});if(R.i>=R.items.length)endDrill();render();hearItem()}
function endDrill(){const x=R,score100=Math.round(100*x.right/x.all),lid=lessonId(lessonBy(bookBy(x.b),x.n));let shells=0;if(x.kind==='gram'){if(!x.skips?.length)shells=finishStep(x.b,x.n,x.s+'.gram',true)}else if(!x.out||score100>=SKIP_AT){const d=prog(x.b).done;if(x.out)d[lid+'.v.out']??=Date.now();if(score100>=PASS)d[lid+'.v.pass']??=Date.now();if(score100===100)d[lid+'.v.perfect']??=Date.now();const best=prog(x.b).best??={},k=lid+'.'+x.kind;best[k]=Math.max(best[k]||0,score100);save();shells=finishStep(x.b,x.n,'v.'+x.kind,true)}
 x.end={score:score100,shells,secs:Math.round((Date.now()-x.t0)/1000)}}
function drillEnd(b,l){const e=R.end,gram=R.kind==='gram',skip=gram&&!stepDone(b,l,partBy(l,R.s),'gram')&&R.skips?.length||0,out=R.out,passed=out&&e.score>=SKIP_AT,need=out?SKIP_AT:PASS,cell=(v,t)=>`<div><b>${v}</b><span>${t}</span></div>`,parts=['Listening','Vocabulary','Grammar','Reading'].map(p=>[p,R.items.filter(q=>q.part===p).length,R.miss.filter(m=>m.q.part===p).length]).filter(p=>p[1]);
return bkHead(gram?'Grammar':R.kind==='quiz'?'Quiz':out?'Skip test':'Mock exam','bkExit','','<i></i>','x')+`<section class="bkHero end"><div class="bkScene">${ART.hero()}</div><h1>${skip?'Almost done!':gram?'Grammar done!':passed?'You know this lesson!':out?'Not yet':e.score===100?'Perfect!':e.score>=PASS?'You passed!':'Good practice'}</h1></section><div class="finGrid">${gram?'':cell(e.score+'%','score')}${cell(`${Math.floor(e.secs/60)}:${pad(e.secs%60)}`,'time')}${cell(`${coin(21)}+${e.shells}`,'shells')}</div>
${R.kind==='exam'?`<div class="bkBreak">${parts.map(([p,n,m])=>`<div><span>${p}</span>${meter((n-m)/n)}<b>${n-m}/${n}</b></div>`).join('')}</div>`:''}${skip?`<p>You skipped ${skip} speaking ${skip===1?'question':'questions'}, so this step isn’t finished yet.</p>`:passed?`<p>Lesson ${l.n} is marked as completed.</p>`:!gram&&e.score<need?`<p>${out?'You didn’t pass this time, so nothing has changed.':`You need ${need}% to pass.`}</p>`:''}
${R.miss.length&&!gram?`<h2>To look at again</h2>${R.miss.map(({q,yours})=>`<div class="bkMiss"><small>${esc(q.big?show(q.big):q.k==='hear'?q.zh?'What you heard':show(q.z):q.k==='fill'||q.k==='order'?q.en:q.q)}</small><p class="yes" ${HAN.test(answerOf(q))?'lang="zh-Hant"':''}>${esc(show(answerOf(q)))}</p><p class="no">${esc(show(yours))}</p></div>`).join('')}`:''}
<footer class="bkFoot">${skip?`<button class="primary" data-a="exSkipped">Say the skipped ${skip===1?'one':'ones'}</button>${onward(false)}`:out&&!passed?`<button class="primary" data-a="bkBegin" data-b="${b.id}" data-n="${l.n}">Learn this lesson</button>`:onward(true)}${gram||passed?'':`<button class="plain wide" data-a="exAgain">Try again</button>`}</footer>`}
act.exAgain=()=>startDrill(R.kind,{b:R.b,n:R.n,s:R.s,...R.out?{out:1}:{}});
act.exLeave=()=>act.bkExit();

/* ---------- writing ---------- */
V.ink=()=>{const l=lessonBy(bookBy(R.b),R.n),lid=lessonId(l),c=[...l.write],d=prog(R.b).done,ok=x=>d[`${lid}.w.${x}`],nx=c.find(x=>!ok(x));
return bkHead('Writing','bkExit','',pageBtn(R.b,R.n,'r.write','Writing'))+ART.banner(false)+`<h2>Write each one, stroke by stroke</h2><div class="bkInk">${c.map(x=>`<button data-a="bkInk" data-w="${esc(x)}" class="${ok(x)?'ok':''}" lang="zh-Hant">${esc(show(x))}${ok(x)?`<i class="bkTick">${ic('tick',14)}</i>`:''}</button>`).join('')}</div><footer class="bkFoot">${nx?`<button class="primary" data-a="bkInk" data-w="${esc(nx)}">${c.some(ok)?'Keep writing':'Start writing'}</button>${onward(false)}`:onward(true)}</footer>`};
wroteChar=ch=>{if(R.v!=='ink')return;const l=lessonBy(bookBy(R.b),R.n),lid=lessonId(l),x=[...l.write].find(c=>c===ch||show(c)===ch);if(!x)return;const d=prog(R.b).done;d[`${lid}.w.${x}`]??=Date.now();save();if([...l.write].every(c=>d[`${lid}.w.${c}`]))finishStep(R.b,R.n,'r.write');
 /* the next character comes by itself */
 const me=R,left=[...l.write].find(c=>!d[`${lid}.w.${c}`]);setTimeout(()=>{if(R!==me||!$('#dlg').open||W?.w!==x)return;left?act.bkInk({w:left}):close()},1300)};

/* ---------- one activity after another ---------- */
/* where the cross leads: back to the book, or to the lesson's shells when she came from there */
let exitTo='lesson';
const lessonSteps=(b,l)=>partsOf(l).flatMap(p=>p.steps.map(s=>({p,k:s[0],key:p.k+'.'+s[0],en:{role:'Roleplay',words:'Vocabulary',say:'Speaking',read:'Reading',write:'Writing'}[s[0]]||s[2],ok:stepDone(b,l,p,s[0])})));
/* the activity she left, or the next one that isn't finished */
function resumeAt(b,l){const a=lessonSteps(b,l),i=Math.max(0,a.findIndex(x=>x.key===prog(b.id).pos?.[lessonId(l)]));return[...a.slice(i),...a.slice(0,i)].find(x=>!x.ok)||null}
/* which activity is on the screen */
function hereNow(){if(R.v==='session'){const s=R.ret?.study,k=R.ret?.step;return s&&k?{b:s[0],n:s[1],key:k.join('.')}:null}
 const k={dialog:R.s+'.listen',role:R.s+'.role',read:'r.read',ink:'r.write',speakup:'s.say',drill:R.kind==='gram'?R.s+'.gram':R.out?'v.out':'v.'+R.kind}[R.v];return k?{b:R.b,n:R.n,key:k}:null}
const afterThis=h=>{const b=bookBy(h.b),a=lessonSteps(b,lessonBy(b,h.n));return a.slice(a.findIndex(x=>x.key===h.key)+1).find(x=>!x.ok)||null};
/* the way on, under every activity. Not finished yet: a quiet way past it */
function onward(done,c=''){const h=hereNow();if(!h)return'';if(!done)return`<button class="plain bkPast" data-a="bkOn"><u>Skip for now</u></button>`;const x=afterThis(h);return`<p class="bkUp">Next: <b>${x?`${x.p.d?x.p.sub+' · ':''}${x.en}`:'Lesson '+h.n+' finish'}</b></p><button class="primary ${c}" data-a="bkOn">Continue</button>`}
act.bkOn=()=>{const h=hereNow();if(!h)return;const x=afterThis(h);if(R.v==='session'){dropBit();settle()}x?act.bkStep({b:h.b,n:h.n,s:x.p.k,k:x.k}):(hush(),go('lessonEnd',{b:h.b,n:h.n}))};
act.bkExit=()=>{const x=R;hush();close();exitTo==='book'?go('book',{b:x.b,open:x.n}):act.bkLesson({b:x.b,n:x.n,s:x.s})};
act.bkSayAgain=()=>go('speakup',{b:R.b,n:R.n,s:R.s,i:0,said:0});

/* half of an activity, kept on this device so she goes on where she stopped */
const PARTS_AT='shells-book-part',partsKept=()=>{try{return JSON.parse(ls(PARTS_AT)||'{}')||{}}catch{return{}}};
const partKey=h=>{const b=bookBy(h.b),l=lessonBy(b,h.n);return`${h.b}:${l?lessonId(l):h.n}.${h.key}`};
function keepPart(){const h=R.v!=='session'&&R.v!=='ink'&&hereNow();if(!h)return;const b=bookBy(h.b),l=lessonBy(b,h.n);if(!l)return;const all=partsKept(),k=partKey(h),was=all[k],over={dialog:()=>stepDone(b,l,partBy(l,R.s),'listen'),role:()=>R.i>=talkLines().length,read:()=>R.q>=l.r.q.length,speakup:()=>R.i>=l.s.turns.length,drill:()=>R.end}[R.v](),begun=R.v==='dialog'?R.heard?.length:R.v==='read'?R.q||R.pick!=null:R.v==='drill'?R.i||R.state||R.met!=null:R.i||R.said;
 if(over||!begun){if(!over||!was)return;delete all[k]}else{const{play,hid,...x}=R;all[k]={at:Date.now(),v:b.v||0,r:{...x,spent:R.t0?Date.now()-R.t0:0}};for(const o of Object.keys(all).sort((x,y)=>all[y].at-all[x].at).slice(8))delete all[o]}
 ls(PARTS_AT,JSON.stringify(all))}
const dropParts=(b,n)=>{const all=partsKept(),l=lessonBy(bookBy(b),n),id=l?lessonId(l):String(+n);for(const k in all)if(k.startsWith(`${b}:${id}.`))delete all[k];ls(PARTS_AT,JSON.stringify(all))};
function resumePart(x,k){const o=partsKept()[partKey({b:x.b,n:x.n,key:x.s+'.'+k})],b=bookBy(x.b);if(!o?.r||k!=='exam'&&stepDone(b,lessonBy(b,x.n),partBy(lessonBy(b,x.n),x.s),k))return false;
 const{v,spent,...r}=o.r;if(v==='dialog')r.i=-1;if(r.t0)r.t0=Date.now()-spent;go(v,r);if(v==='role')roleTurn();if(v==='drill')hearItem();return true}

/* ---------- the end of a lesson ---------- */
V.lessonEnd=()=>{const b=bookBy(R.b),l=lessonBy(b,R.n);if(!l)return R={v:'book'},V.book();const a=lessonSteps(b,l),left=a.filter(x=>!x.ok),nx=b.lessons.find(x=>x.n>l.n&&!x.soon),w=wordsIn(l),best=prog(b.id).best?.[lessonId(l)+'.exam'],at=n=>`data-b="${b.id}" data-n="${n}"`,cell=(v,t)=>`<div><b>${v}</b><span>${t}</span></div>`;
return bkHead('Lesson '+l.n,'bkOpen',at(l.n),'<i></i>','x')+`<section class="bkHero les"><div class="bkScene">${ART.sandy()}</div><h1 lang="zh-Hant" style="--n:${l.zh.length}">${esc(show(l.zh))}</h1><p>${esc(l.en)}</p></section><div class="bkEndAll"><h2>${left.length?'Almost there!':'Lesson complete!'}${ART.pop()}</h2>${left.length?`<p>${left.length} ${left.length===1?'activity':'activities'} left: ${[...new Set(left.map(x=>x.en.toLowerCase()))].join(', ')}</p>`:''}</div>
<div class="finGrid">${cell(`${a.length-left.length}/${a.length}`,'activities')}${cell(`${w.filter(begun).length}/${w.length}`,'words met')}${best==null?'':cell(best+'%','best exam')}</div>${nx&&!left.length?`<div class="bkNextUpL">${ART.stop('line',`<b>${n2(nx.n)}</b>`)}<span><small>Up next</small><b lang="zh-Hant">${esc(show(nx.zh))}</b><small>${esc(nx.en)}</small></span></div>`:''}
<footer class="bkFoot">${left.length?`<button class="primary" data-a="bkLeft" ${at(l.n)}>Finish what’s left</button>`:''}${nx?`<button class="${left.length?'plain wide':'primary'}" data-a="bkBegin" ${at(nx.n)}>${allDone(b,nx)?'Go':'Continue'} to Lesson ${nx.n}${ic('right',21)}</button>`:''}<button class="${nx||left.length?'plain wide':'primary'}" data-a="bkOpen" data-b="${b.id}">Back to the book</button><div class="bkShore">${ART.star()}</div></footer>`};
act.bkLeft=d=>{const b=bookBy(d.b),x=lessonSteps(b,lessonBy(b,d.n)).find(x=>!x.ok);if(x)act.bkStep({b:b.id,n:+d.n,s:x.p.k,k:x.k})};
