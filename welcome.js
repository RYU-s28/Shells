'use strict';
/* The first time: three welcome screens, and tips that show where they matter until they are used or closed.
   S.seen = {name: when}. It is kept apart from the settings, so it never counts as changing one. */
const seen=k=>!!S.seen?.[k],sawIt=k=>{if(seen(k))return;(S.seen??={})[k]=Date.now();save.quiet()};
{const before=merge;merge=r=>{before(r);for(const[k,t]of Object.entries(r.seen||{}))if(/^\w{1,12}$/.test(k)&&+t>0)(S.seen??={})[k]??=+t}}

/* ---------- tips ---------- */
const HINTS={skip:'Already know this lesson? Tap Skip to take the test.',sing:'Wear headphones so the mic hears you, not the song.',use:'Tap Use it when you want it. It waits in Pending until it happens.'};
const tip=k=>seen(k)?'':`<div class="tip" role="note" data-tip="${k}">${dress(crab(),S.shop?.wear)}<p>${HINTS[k]}</p><button class="plain" data-a="tipOff" data-k="${k}" aria-label="Close this tip">${ic('x',19)}</button></div>`;
const tipDone=k=>{sawIt(k);document.querySelector(`[data-tip=${k}]`)?.remove()};
act.tipOff=d=>tipDone(d.k);
/* doing what a tip is about ends it */
for(const[a,k]of[['bkTestOut','skip'],['bkBegin','skip'],['bkLesson','skip'],['shUse','use']]){const f=act[a];act[a]=(d,b)=>{tipDone(k);return f(d,b)}}
{const f=act.sgGo;act.sgGo=(d,b)=>{if(SP.mode==='karaoke')sawIt('sing');return f(d,b)}}

/* ---------- welcome ---------- */
const hiArt=(x,k)=>BA.svg(390,300,`<circle class="hiSun" cx="${x}" cy="104" r="${k}"/>`+BA.gulls(x>200?70:270,54,1)+BA.sea(390,300,148)+BA.sand(390,300,196),'','xMidYMid slice').replace('</svg>','').replace('class="bkArt "','');
const HI=[
 ['Sing songs you love','Karaoke scores your singing. Practice goes line by line.',()=>hiArt(290,52)+BA.shell(62,218,.5)+`<g transform="translate(118 72) scale(.72)">${BA.inner(crab('mic'))}</g><g class="hiNote"><path d="M74 120v-34l22-6v34"/><circle cx="68" cy="120" r="7"/><circle cx="90" cy="114" r="7"/></g></svg>`],
 ['Learn the words','Save words from songs and the book, then review them each day.',()=>hiArt(98,46)+`<g transform="translate(108 72) scale(.72)">${BA.inner(crab('book'))}</g>`+[['愛','ài',56,-9],['海','hǎi',318,8]].map(([z,p,x,r])=>`<g transform="translate(${x} ${z==='海'?66:122}) rotate(${r})"><rect class="hiCard" x="-31" y="-36" width="62" height="72" rx="13"/><text class="hiZh" y="7" text-anchor="middle" lang="zh-Hant">${z}</text><text class="hiPy" y="26" text-anchor="middle">${p}</text></g>`).join('')+'</svg>'],
 ['Earn shells','Singing, reviews and lessons earn them. Spend them in Shell Shop.',()=>hiArt(300,44)+`<g transform="translate(126 74) scale(.7)">${BA.inner(dress(crab(),{shell:'lilac',on:'hat'}))}</g>`+[[52,206,1.500,-12],[92,226,1.100,10],[56,118,.9,8],[98,84,.7,-10]].map(([x,y,k,r])=>`<g class="hiCoin" transform="translate(${x} ${y}) rotate(${r}) scale(${k}) translate(-24 -22)"><path d="${SHAPE}"/></g>`).join('')+'</svg>']];
let hiAt=0;
function hello(){if($('#hi'))return;hiAt=0;document.body.insertAdjacentHTML('beforeend',`<section id="hi" role="dialog" aria-modal="true" aria-label="Welcome to Shells"><header><b class="hiBrand">${SHELL}Shells</b><button class="plain" data-a="hiSkip">Skip</button></header><div class="hiPages" tabindex="-1">${HI.map(([t,p,art])=>`<article><div class="hiArt">${art()}</div><h2>${t}</h2><p>${p}</p></article>`).join('')}</div><div class="hiDots" aria-hidden="true">${HI.map((x,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div><footer><button class="primary wide" data-a="hiNext">Next</button>${acOn&&!acIn()?'<button class="plain wide" data-a="hiLogin">I have an account</button>':''}</footer></section>`);
 $('#main').inert=$('#nav').inert=true;const pg=$('.hiPages');pg.addEventListener('scroll',()=>{const i=Math.max(0,Math.min(HI.length-1,Math.round(pg.scrollLeft/pg.clientWidth)));if(i===hiAt)return;hiAt=i;hiDraw()},{passive:true});hiDraw()}
function hiDraw(){const last=hiAt===HI.length-1;document.querySelectorAll('.hiDots i').forEach((e,i)=>e.classList.toggle('on',i===hiAt));document.querySelectorAll('.hiPages article').forEach((e,i)=>e.setAttribute('aria-hidden',i!==hiAt));$('[data-a=hiNext]').textContent=last?'Start singing':'Next';$('[data-a=hiSkip]').style.visibility=last?'hidden':''}
function hiBye(then){const h=$('#hi');if(!h||h.classList.contains('off'))return;sawIt('welcome');h.classList.add('off');h.inert=true;$('#main').inert=$('#nav').inert=false;setTimeout(()=>h.remove(),calmMotion()?0:260);then?.()}
act.hiNext=()=>{if(hiAt===HI.length-1)return hiBye(()=>{if(R.v!=='home')go('home')});const p=$('.hiPages');p.scrollTo({left:(hiAt+1)*p.clientWidth,behavior:calmMotion()?'auto':'smooth'})};
act.hiSkip=()=>hiBye();act.hiLogin=()=>hiBye(()=>acSheet('in'));act.hiAgain=()=>hello();
/* only for someone new: no progress here, no account and no Drive. It waits behind the opening beach */
{const begin=afterStart;afterStart=()=>{begin();if(!seen('welcome')&&!acHas()&&!acIn()&&!linked())hello()};
 const f=load.hide;load.hide=function(){f.call(this);if($('#hi:not(.off)')){$('#main').inert=$('#nav').inert=true;$('.hiPages').focus({preventScroll:true})}}}
