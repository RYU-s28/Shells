'use strict';
/* Sing setup: choose a mode, then its settings, in one bottom sheet over the beach.
   The sheet lives inside the stage, not in the dialog, so the arrow and the three dots above it still work. */
Object.assign(P,{tick:'<path d="m4.500 12.500 5 5 10-11"/>',minus:'<path d="M5 12h14"/>'});
/* Karaoke is the scored one; the others are just for fun */
const MODES={karaoke:['mic','Karaoke','Pitch & timing','Start scored run'],along:['mic','Sing along','With the original singer','Start singing'],duet:['duo','Duet','Take turns singing','Start duet']};
const chevR='<svg class="ssChev" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
const ssTog=(k,t,on,sub='')=>`<label class="ssRow"><span>${t}<small ${k==='guide'?'id="ssGuide"':''}>${sub}</small></span><input class="ssSw" type="checkbox" role="switch" data-sg="${k}" ${on?'checked':''}></label>`,
 ssVol=(k,t,v)=>`<div class="ssVol"><label for="ssV">${t}</label><div class="sgRow">${ic('spk',28)}<input id="ssV" type="range" data-sg="${k}" min="0" max="1" step="0.01" value="${v}" style="--v:${v}"><output>${pct(v)}</output></div></div>`,
 ssSeg=(k,t,list)=>`<h3 id="ss-${k}">${t}</h3><div class="ssSeg" role="group" aria-labelledby="ss-${k}">${list.map(([x,h])=>`<button data-a="sgSet" data-k="${k}" data-x="${x}" aria-pressed="${String(SP[k])===String(x)}">${ic('tick',17)}${h}</button>`).join('')}</div>`;
const ssHead=(t,back)=>`<div class="ssHead ${back?'mid':''}">${back?`<button data-a="ssBack" aria-label="Back to modes">${chevR.replace('ssChev','ssBackI').replace('width="24" height="24"','width="28" height="28"')}</button>`:''}<h2 id="ssTitle" tabindex="-1">${t}</h2><button data-a="ssClose" aria-label="Close">${ic('x',26)}</button></div>`;
const ssBest=()=>bestOf(keyOf(G.s));
function ssCard(){const b=ssBest();return`<button class="ssCard" data-a="ssMode" data-m="karaoke" aria-label="Karaoke, scored on pitch and timing. ${b.score?`Personal best ${b.score} out of 100, ${b.stars} of 3 stars`:'No score yet'}">${cardStage()}<span class="ssCardText"><span class="ssTag">${TROPHY(30)}<em>SCORED</em></span><b>Karaoke</b><span>${MODES.karaoke[2]}</span><span class="ssCardBest">${starRow(b.stars,18)}${b.score?`Best ${b.score}/100`:'No score yet'}</span></span>${chevR}</button>`}
function ssPane(k){
 if(k==='pick')return`${ssHead('Choose a mode')}<div class="ssBody ssPickBody">${ssCard()}<h3 class="ssFun">Just for fun</h3>${['along','duet'].map(m=>{const[i,h,d]=MODES[m];return`<button class="ssMode m-${m}" data-a="ssMode" data-m="${m}"><i>${ic(i,34)}</i><span><b>${h}</b><small>${d}</small></span>${chevR}</button>`}).join('')}
<label class="ssMode ssRec"><i>${ic('rec',34)}</i><span><b>Record my voice</b></span><input class="ssSw" type="checkbox" role="switch" data-sg="keepVoice" ${SP.keepVoice?'checked':''}></label></div>`;
 const rec=ssTog('keepVoice','Record my voice',SP.keepVoice),py=ssTog('pinyin','Show pinyin',SP.pinyin),body={
 along:()=>ssVol('voice','Original vocals',SP.voice.along)+py+ssTog('english','English translation',SP.english)+rec,
 karaoke:()=>`<div class="ssPB">${TROPHY(26)}${ssBest().score?`Personal best ${ssBest().score}/100`:'No score yet. Set your first!'}</div>`+ssVol('music','Backing track',SP.music)+`<div class="ssRow ssKey"><span>Key<small id="ssKeyNo"></small></span><div role="group" aria-label="Key"><button data-a="ssKey" data-x="-1" aria-label="Lower the key">${ic('minus',19)}</button><output id="ssKey" aria-live="polite"></output><button data-a="ssKey" data-x="1" aria-label="Raise the key">${ic('plus',19)}</button></div></div>`+ssTog('guide','Pitch guide',SP.guide)+py+rec,
 duet:()=>ssSeg('part','Who’s singing?',[[0,'Both'],[1,'Singer 1'],[2,'Singer 2']])+ssSeg('every','Switch every',[[1,'1 line'],[2,'2 lines'],[4,'4 lines']])+ssSeg('phones','Listening on',[[true,ic('phones',21)+'Headphones'],[false,ic('spk',21)+'Speaker']])+'<p class="ssHelp">Headphones keep the music out of the microphone.</p>'+py+rec}[k]();
 return`${ssHead(k==='duet'?'Duet setup':MODES[k][1],true)}<div class="ssBody b-${k}">${gullScene(k)}${k==='karaoke'&&!graded().length?tip('sing'):''}${body}${k==='karaoke'?'':'<p class="ssHelp" id="sgAdvice" role="status"></p>'}</div><div class="ssFoot">${k==='karaoke'?'<p class="ssHelp" id="sgAdvice" role="status"></p>':''}<button id="sgGo" data-a="sgGo"></button></div>`}
const setupHTML=()=>G?.step?`<div id="sgSetup"><div class="sbSky" aria-hidden="true">${setupBeach()}</div><section class="ssSheet" role="dialog" aria-labelledby="ssTitle"><div class="ssGrab" aria-hidden="true"></div><div class="ssPanes"><div class="ssPane" data-p="${G.step}">${ssPane(G.step)}</div></div></section></div>`:'';
const ssMs=()=>calmMotion()?0:280,EASE='cubic-bezier(.32,.72,.25,1)';

/* open it over a stage that is already there, or fill in what the first render drew */
function setupSheet(){if(!G)return;close();const old=G.step;G.step='pick';G.modeWas=SP.mode;SP.phones??=false;if($('#sgSetup')){if(old!=='pick')ssGo('pick',-1);return}$('#sing').insertAdjacentHTML('beforeend',setupHTML());bindSetup(true)}
function bindSetup(enter){const box=$('#sgSetup');if(!box)return;$('#sing').classList.add('setup');for(const e of $('#sing').children)if(e!==box&&!e.matches('.sgTop'))e.inert=true;setupState();$('#ssTitle').focus({preventScroll:true});
 const sh=$('.ssSheet');if(enter){sh.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:ssMs(),easing:EASE});if(G.started)$('.sbSky').animate([{opacity:0},{opacity:1}],{duration:ssMs()})}
 /* swipe down from anywhere once the page is at its top; a mouse can drag the handle */
 let from=null,dy=0;const move=y=>{dy=Math.max(0,y);sh.style.transform=dy?`translateY(${dy}px)`:''},end=()=>{if(!from)return;const go=from.on&&(dy>110||dy>45&&performance.now()-from.at<260);from=null;if(go)return act.ssClose();if(dy)sh.animate([{transform:sh.style.transform},{transform:'none'}],{duration:Math.min(200,ssMs()),easing:EASE});move(0)};
 sh.addEventListener('touchstart',e=>{from=e.touches.length===1&&!e.target.closest('input')?{x:e.touches[0].clientX,y:e.touches[0].clientY,at:performance.now(),body:e.target.closest('.ssBody')}:null;dy=0},{passive:true});
 sh.addEventListener('touchmove',e=>{if(!from)return;const t=e.touches[0],y=t.clientY-from.y,x=t.clientX-from.x;if(!from.on){if(from.body?.scrollTop>0){from.y=t.clientY;from.at=performance.now();return}if(Math.abs(x)>Math.abs(y)+4||y<-4){from=null;return}if(y<7)return;from.on=true}if(e.cancelable)e.preventDefault();move(y)},{passive:false});
 sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end);
 const g=$('.ssGrab');g.onpointerdown=e=>{if(e.pointerType!=='mouse')return;from={y:e.clientY,at:performance.now(),on:true};dy=0;g.setPointerCapture(e.pointerId)};g.onpointermove=e=>{if(from&&e.pointerType==='mouse')move(e.clientY-from.y)};g.onpointerup=g.onpointercancel=e=>{if(e.pointerType==='mouse')end()}}
/* slide to another page of the same sheet; dir 1 goes in, -1 goes back */
function ssGo(k,dir){const box=$('.ssPanes'),old=box?.querySelector('.ssPane:not(.gone)');if(!old||!G)return;G.step=k;old.classList.add('gone');old.inert=true;old.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
 box.insertAdjacentHTML('beforeend',`<div class="ssPane" data-p="${k}">${ssPane(k)}</div>`);const now=box.lastElementChild,o={duration:ssMs(),easing:EASE};now.animate([{transform:`translateX(${dir*100}%)`},{transform:'none'}],o);
 old.animate([{transform:'none',opacity:1},{transform:`translateX(${-dir*100}%)`,opacity:.6}],{...o,fill:'forwards'});setTimeout(()=>old.remove(),ssMs());setupState();$('#ssTitle').focus({preventScroll:true})}
/* take it away, then run what comes next */
function ssAway(then){const box=$('#sgSetup');if(!box||box.dataset.off)return;box.dataset.off=1;box.inert=true;G.step=null;const sh=$('.ssSheet'),o={duration:ssMs(),easing:'ease-in',fill:'forwards'};sh.animate([{transform:sh.style.transform||'none'},{transform:'translateY(100%)'}],o);if(!then)$('.sbSky').animate([{opacity:1},{opacity:0}],o);
 if(!then){$('#sing').classList.remove('setup');for(const e of $('#sing').children)e.inert=false}const g=G;setTimeout(()=>{if(then){if(G===g)then()}else box.remove()},ssMs())}
act.ssMode=d=>{useMode(d.m);cutWho();applyMix();ssGo(d.m,1);if(SP.english)translateAll(G.s)};
act.ssBack=()=>{if(G?.step&&G.step!=='pick')ssGo('pick',-1)};
/* closing before anything has started goes back to where you came from; otherwise back to the paused song */
act.ssClose=()=>{if(!G?.step)return;useMode(G.modeWas);if(!G.started)return ssAway(()=>act.sgMin());cutWho();applyMix();ssAway();setLines(true);drawNote()};
act.ssKey=d=>{SP.key=Math.max(-6,Math.min(6,SP.key+ +d.x));keepSP();applyMix();setupState()};
/* keeps the open page true: what is still loading, and what this song can't do */
function setupState(){if(!G)return;const set=(e,h)=>{if(e&&e.innerHTML!==h)e.innerHTML=h},m=SP.mode,mono=noInst(),wait=G.tuning!=null||G.tuning===undefined&&!G.notes.length&&!G.bad,/* false only when this song can't be scored at all */can=(wait||G.notes.length>0)&&(!mono||SP.phones);
 const b=$('#sgGo');if(b){b.disabled=!G.ready;set(b,G.bad?'This song can’t play':G.ready?m==='karaoke'?`${ic('mic',27)}${can?MODES.karaoke[3]:'Start karaoke'}`:`${ic('tri',28)}${MODES[m]?.[3]||'Start'}`:'Loading your song…')}
 const v=$('#ssV');if(v&&G.step==='along'){v.disabled=mono;if(mono){v.value=1;v.style.setProperty('--v',1);v.closest('.sgRow').querySelector('output').textContent='100%'}}
 const k=$('#ssKey');if(k){k.textContent=FMT.key(SP.key);const no=!window.AudioWorkletNode;$('#ssKeyNo').textContent=no?'This browser can’t change it':'';for(const q of document.querySelectorAll('[data-a=ssKey]'))q.disabled=no||SP.key===6*q.dataset.x}
 const g=$('.ssPane:not(.gone) [data-sg=guide]');if(g){const can=G.notes.length||wait;g.disabled=!can;g.checked=!!can&&SP.guide;$('#ssGuide').textContent=!can?'No clear melody in this song':G.notes.length?'':G.tuning!=null?`Reading the melody… ${Math.round(100*G.tuning)}%`:G.ready?'Reading the melody…':''}
 for(const q of document.querySelectorAll('#sgSetup .ssSeg button'))q.setAttribute('aria-pressed',String(String(SP[q.dataset.k])===q.dataset.x));
 const min=$('.sgMin'),inner=G.step&&G.step!=='pick';if(min){min.classList.toggle('back',!!inner);min.ariaLabel=inner?'Back to modes':'Make smaller'}
 set($('#sgAdvice'),G.bad?esc(G.note):m==='karaoke'?(!wait&&!G.notes.length?'This song’s melody isn’t clear enough to score.':mono&&!SP.phones?'No instrumental for this song yet, so it’s only scored with headphones. <button data-a="sgSet" data-k="phones" data-x="true">I’m using headphones</button>':SP.speed<1&&!SP.fullSpeed?`Speed is ${SP.speed}×, so this won’t count as a best. <button data-a="ssFull">Use full speed</button>`:'Mic required for scoring'):mono?(m==='along'?'This recording is mono, so the singer can’t be turned down.':'No instrumental for this song yet, so the original singer stays.'):'')}
act.ssFull=()=>{SP.speed=1;keepSP();setupState()};
act.sgGo=()=>{const g=G;if(!g?.ready||!g.step)return;if(!g.started||SP.mode!=='practice'){g.loop=null;g.hard=null}g.started=true;g.noMic=false;if(!SP.keepVoice)take=null;/* slowed only to practice mistakes */if(SP.fullSpeed){SP.speed=SP.fullSpeed;SP.fullSpeed=0}keepSP();ssAway();cutWho();setLines(true);begin(true)};
/* the three dots can change the same settings */
$('#dlg').addEventListener('close',()=>{const p=G?.step&&$('.ssPane:not(.gone)');if(!p)return;p.innerHTML=ssPane(G.step);setupState()});
document.addEventListener('input',e=>{if(e.target.matches('.sgRow input[type=range]'))e.target.style.setProperty('--v',(e.target.value-e.target.min)/(e.target.max-e.target.min))});
