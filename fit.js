'use strict';
/* Word-by-word timing. A line keeps l.c: when each character starts, in seconds after the line starts, so
   moving a line moves its characters too. The highlight uses it when present and estimates when it isn't. */
const lineChars=l=>seg(l.zh).filter(x=>x.han).flatMap(x=>[...x.w].map((ch,i)=>({ch,py:look(x.w).syls[i]||''})));
const setRate=r=>{A.defaultPlaybackRate=A.playbackRate=r;if(ytReady)yt.setPlaybackRate?.(r)};
const fitStart=(s,i)=>{const l=s.lines[i];if(l.t!=null)return l.t;for(let k=i-1;k>=0;k--)if(s.lines[k].t!=null)return endOf(s,k);return 0};
const fitCue=s=>{R.k=0;R.tmp=[];M.t=Math.max(0,fitStart(s,R.i)-2.5)};
const nextLine=(s,i)=>{while(i<s.lines.length&&!lineChars(s.lines[i]).length)i++;return i};
V.fit=()=>{const s=song(R.id),l=s.lines[R.i],nx=s.lines[nextLine(s,R.i+1)];return head('Tap each word','karaoke')+`<div class="box center"><p>Line ${R.i+1} of ${s.lines.length}</p><p class="sentence" id="fitLine">${lineChars(l).map((c,i)=>`<ruby class="${i<R.k?'sung':i===R.k?'next':''}"><rb>${esc(show(c.ch))}</rb><rt>${esc(c.py)}</rt></ruby>`).join('')}</p><p><small>${nx?'Next: '+esc(show(nx.zh)):'Last line'}</small></p>
<button class="primary wide" id="fitPad">${R.on?'Tap as each word is sung':'Start'}</button><small>Tap once per character, right when it’s sung. The space bar works too.</small>
<div class="syncButtons"><button data-a="fitBack" ${R.on?'':'disabled'}>Go back</button><button data-a="fitSkip">Skip line</button><button data-a="fitRate" aria-pressed="${R.rate<1}">Slower</button></div><button class="wide" data-a="fitDone">Done</button></div>`};
act.fit=()=>{const s=song(R.id),i=nextLine(s,Math.max(0,cur));if(i>=s.lines.length)return toast('There are no Chinese words to time from here.');M.pause();loop=false;looped=null;go('fit',{id:s.id,i,k:0,tmp:[],rate:1})};
act.fitDone=()=>{const s=song(R.id),i=Math.max(0,R.from??R.i);M.pause();go('karaoke',{id:s.id,i});if(s.lines[i].t!=null)M.t=Math.max(0,s.lines[i].t-1)};
act.fitRate=()=>{R.rate=R.rate<1?1:.75;setRate(R.rate);render(true)};
act.fitSkip=()=>fitMove(song(R.id),true);
act.fitBack=()=>{const s=song(R.id);if(!R.k){let i=R.i-1;while(i>0&&!lineChars(s.lines[i]).length)i--;if(i>=0&&lineChars(s.lines[i]).length)R.i=i}fitCue(s);M.play();render(true)};
function fitMove(s,jump){const i=nextLine(s,R.i+1);if(i>=s.lines.length){toast('That was the last line');return act.fitDone()}R.i=i;R.k=0;R.tmp=[];if(jump&&R.on)fitCue(s);render(true)}
/* keep one finished line, and give the same rhythm to repeats of it that nobody has tapped */
function fitSave(s,i,at){const l=s.lines[i],last=at.at(-1);l.t=at[0];l.c=at.map(t=>+(t-at[0]).toFixed(2));delete l.cc;delete l.h;delete l.a;if(!(l.e>last+.2))l.e=null;
 for(const o of s.lines)if(o!==l&&o.zh===l.zh&&(!o.c||o.cc)){o.c=[...l.c];o.cc=1}
 for(let k=i+1,t=last+.2;k<s.lines.length&&s.lines[k].t!=null&&s.lines[k].t<t;k++,t+=.2)s.lines[k].t=+t.toFixed(2);
 s.est=false;save()}
function fitTap(){const s=song(R.id);if(!R.on){R.on=true;R.from=R.i;fitCue(s);setRate(R.rate);M.play();return render(true)}if(M.paused)return M.play();
 const n=lineChars(s.lines[R.i]).length;R.tmp.push(+Math.max(0,(R.tmp.at(-1)??-1)+.03,M.t-.08*R.rate).toFixed(2));R.k++;
 if(R.k>=n){fitSave(s,R.i,R.tmp);return fitMove(s)}
 document.querySelectorAll('#fitLine ruby').forEach((e,i)=>e.className=i<R.k?'sung':i===R.k?'next':'')}
document.addEventListener('pointerdown',e=>{if(R.v==='fit'&&!e.button&&e.target.closest('#fitPad')){e.preventDefault();fitTap()}});
document.addEventListener('keydown',e=>{if(R.v!=='fit'||$('#dlg').open)return;const pad=e.target.id==='fitPad';if(e.key===' '&&(pad||e.target.tagName!=='BUTTON')||e.key==='Enter'&&pad){e.preventDefault();if(!e.repeat)fitTap()}});
