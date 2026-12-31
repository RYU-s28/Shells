'use strict';
/* Shells, stars, best scores and the daily quest. Everything is kept in S.game, so backups and Drive sync carry it.
   Amounts are stored per device and only grow, so two devices can be merged without losing or doubling anything. */
const QUEST_LINES=5,QUEST_SHELLS=20;
/* common song words with their pinyin; the quest picks one that is really in a playable song */
const QUEST_WORDS=[['愛','ài'],['你','nǐ'],['我','wǒ'],['心','xīn'],['天','tiān'],['想','xiǎng'],['風','fēng'],['夢','mèng'],['人','rén'],['來','lái'],['海','hǎi'],['月','yuè'],['說','shuō']],QUEST_SPARE=[['有','yǒu'],['一','yī'],['不','bù'],['的','de']];
const game=()=>{const g=S.game??={};g.best??={};g.dev??={};g.quest??={};return g};
const mineG=()=>{const d=game().dev[DEV]??={};d.shells??=0;d.spent??=0;d.xp??=0;return d};
const shellsEarned=()=>{const g=game();let n=0;for(const d of Object.values(g.dev))n+=(d.shells||0)-(d.spent||0);for(const q of Object.values(g.quest))if(q.done)n+=QUEST_SHELLS;for(const v of Object.values(S.won||{}))n+=v;return n};
/* what is left after Shell Shop */
const shellCount=()=>Math.max(0,shellsEarned()-SHOP.spent(Array.isArray(S.shop?.list)?S.shop.list:[],S.shop?.own));
/* best results are kept by song: stars 0 to 3 and score 0 to 100 */
const starsFor=v=>v>=80?3:v>=60?2:v>=40?1:0;
const bestOf=key=>{const b=game().best[key];return b?{...b,stars:Math.max(b.stars||0,starsFor(b.score||0))}:{stars:0,score:0}};
/* only Karaoke is scored. A finished run earns shells, more with stars, and a Perfect Pearl from 95 up. A duet earns a few for finishing. */
const PEARL_AT=95,PEARL_SHELLS=20,DUET_SHELLS=5,runShells=v=>v<1?0:5+5*starsFor(v)+(v>=PEARL_AT?PEARL_SHELLS:0);
const praise=v=>['Keep practicing!','Nice start!','Great singing!','Amazing!'][starsFor(v)];
const questCount=q=>Object.values(q.by||{}).reduce((a,b)=>a+b,0);
const linesWith=ch=>S.songs.reduce((n,s)=>n+(hasAudio(s)?s.lines.filter(l=>l.t!=null&&l.zh.includes(ch)).length:0),0);
function quest(){const g=game(),day=today(),q=g.quest[day];if(q&&(q.done||linesWith(q.ch)))return q;
 const some=l=>l.filter(([ch])=>linesWith(ch)>=2),good=some(QUEST_WORDS),can=good.length?good:some(QUEST_SPARE);if(!can.length)return null;const pick=can[[...day].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%Math.min(can.length,9)];
 for(const d of Object.keys(g.quest))if(!g.quest[d].done&&d!==day)delete g.quest[d];return g.quest[day]={ch:pick[0],py:pick[1],by:q?.by||{}}}
/* a line counts once it has played from near its start to near its end */
let hl=null;
function heardLine(s,i,t){if(i<0||M.paused)return;const l=s.lines[i],e=endOf(s,i),p=(t-l.t)/Math.max(.3,e-l.t);if(!hl||hl.s!==s.id||hl.i!==i||t<hl.t-1){hl={s:s.id,i,t,ok:p<.35,done:false}}if(t-hl.t>1.5)hl.ok=false;hl.t=t;if(hl.ok&&!hl.done&&p>.8){hl.done=true;questLine(l.zh)}}
function questLine(zh){const q=quest();if(!q||q.done||!zh.includes(q.ch))return;q.by[DEV]=(q.by[DEV]||0)+1;if(questCount(q)>=QUEST_LINES){q.done=1;toast(`Quest done! +${QUEST_SHELLS} shells`)}save()}
/* joining another device's copy */
{const before=merge;merge=r=>{before(r);const o=r.game;if(!o||typeof o!=='object')return;const g=game();
 for(const[k,v]of Object.entries(o.best||{})){const m=g.best[k]??={stars:0,score:0};m.stars=Math.max(m.stars||0,Math.min(3,+v.stars||0));m.score=Math.max(m.score||0,Math.min(100,+v.score||0));if(v.crowns)m.crowns={...m.crowns,...v.crowns}}
 for(const[d,v]of Object.entries(o.dev||{})){const m=g.dev[d]??={};for(const k of['shells','spent','xp'])m[k]=Math.max(m[k]||0,+v[k]||0)}
 for(const[d,v]of Object.entries(o.quest||{})){const m=g.quest[d];if(!m)g.quest[d]=v;else if(m.ch===v.ch){for(const k in v.by||{})m.by[k]=Math.max(m.by[k]||0,+v.by[k]||0)}else if(!m.done&&(v.done||questCount(v)>questCount(m)))g.quest[d]=v;if(v.done||questCount(g.quest[d])>=QUEST_LINES)g.quest[d].done=1}}}
