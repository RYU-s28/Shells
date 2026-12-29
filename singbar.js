'use strict';
/* Two small helpers on the Sing screen: the score line for Karaoke, and the button that skips an opening or an ending without words.
   The score line only ever counts notes the microphone heard. It fills as you sing and stops at exactly the score the song ends with. */
Object.assign(P,{ff:'<path d="M4 5.500v13l8-6.500zM12.500 5.500v13l8-6.500z" fill="currentColor"/>'});
const GOALS=[[40,'1 star'],[60,'2 stars'],[80,'3 stars'],[PEARL_AT,'Perfect Pearl']];
const goalStar=()=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="2.200" stroke-linejoin="round" d="m12 2.500 2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9Z"/></svg>';
const goalMark=i=>i<3?goalStar():'<b></b>';
const scoreLine=()=>`<div class="sgGoalBox" id="sgGoalBox" hidden><button class="sgGoal" data-a="sgGoals" aria-expanded="false" aria-controls="sgGoals"><span id="sgPts">0</span><span class="sgRail"><i class="sgFill"></i>${GOALS.map(([v],i)=>`<i class="sgMark ${i<3?'':'sgPearl'}" style="left:${v}%">${goalMark(i)}</i>`).join('')}</span></button><div class="sgGoals" id="sgGoals" role="region" aria-label="Score goals" hidden></div></div>`;
const skipButton=()=>`<button class="sgSkip" id="sgSkip" data-a="sgSkip" hidden></button>`;

/* called a few times a second while Sing is open */
function drawGoal(){const box=$('#sgGoalBox');if(!box||!G)return;const on=SP.mode==='karaoke';if(box.hidden===on)box.hidden=!on;if(!on)return;
 const v=scoreSoFar(G.res,G.notes,G.j),off=G.started&&!G.notes.length||G.on&&!canScore()&&!v,n=Math.round(v),txt=off?'–':String(n),got=GOALS.filter(g=>n>=g[0]).length,key=txt+'|'+off;if(box.dataset.k===key)return;
 const was=box.dataset.k==null?got:+box.dataset.got;box.dataset.k=key;box.dataset.got=got;box.classList.toggle('off',off);$('#sgPts').textContent=txt;box.querySelector('.sgFill').style.transform=`scaleX(${Math.min(1,v/100).toFixed(4)})`;
 box.querySelectorAll('.sgMark').forEach((m,i)=>{const hit=i<got;m.classList.toggle('got',hit);if(hit&&i>=was){m.classList.remove('sgPopIn');void m.offsetWidth;m.classList.add('sgPopIn')}else if(!hit)m.classList.remove('sgPopIn')});
 box.firstElementChild.ariaLabel=off?'No score right now. Show the score goals':`Score ${n} of 100, ${got>3?'Perfect Pearl':Math.min(3,got)+' of 3 stars'}. Show the score goals`;
 if(!$('#sgGoals').hidden)fillGoals()}
function fillGoals(){const e=$('#sgGoals');if(!e||!G)return;const n=Math.round(scoreSoFar(G.res,G.notes,G.j)),l=G.res.filter(Boolean),r=l.length?songScore(l):null,next=GOALS.findIndex(g=>n<g[0]);
 e.innerHTML=GOALS.map(([v,t],i)=>`<div class="${n>=v?'got':i===next?'next':''}"><i class="sgMark ${i<3?'':'sgPearl'} ${n>=v?'got':''}">${goalMark(i)}</i><span><b>${v}</b> ${t}</span><small>${n>=v?'Reached':i===next&&n?`${v-n} to go`:`${runShells(v)} shells`}</small></div>`).join('')+`<p>${rateNow()<1?'Slowed-down songs don’t count toward stars.':r?`So far: pitch ${Math.round(100*r.pitch)}%, timing ${Math.round(100*r.time)}%`:'Fills up with every note you sing.'}</p>`}
function closeGoals(){const e=$('#sgGoals');if(!e||e.hidden)return false;e.hidden=true;$('.sgGoal').setAttribute('aria-expanded','false');return true}
act.sgGoals=()=>{if(closeGoals())return;fillGoals();$('#sgGoals').hidden=false;$('.sgGoal').setAttribute('aria-expanded','true')};
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('#sgGoalBox'))closeGoals()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&closeGoals()){e.stopPropagation();$('.sgGoal').focus()}},true);

/* the part before the first line and the part after the last one; everything between is sung through */
const LEAD=4,WORTH=5;
function skipPart(t){if(!G?.started||G.step||G.ended||!G.ready||SP.mode==='practice'||!G.lines.length)return'';const a=G.lines[0].t,z=Math.max(G.lines.at(-1).e,G.notes.at(-1)?.e||0);
 return t<a-LEAD-3?'intro':t>z+1&&G.dur-t>WORTH?'outro':''}
function drawSkip(t){const b=$('#sgSkip');if(!b||!G)return;const p=skipPart(t);if(b.dataset.p===p)return;b.dataset.p=p;b.hidden=!p;if(p)b.innerHTML=`${p==='intro'?'Skip intro':'Skip outro'}${ic('ff',18)}`}
act.sgSkip=()=>{const p=skipPart(songNow());if(p==='intro')seekTo(G.lines[0].t-LEAD);else if(p==='outro')finish();drawSkip(songNow())};
