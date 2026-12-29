'use strict';
/* When each review card comes back. It is the scheduler Shells always had (an ease and an interval in days),
   with short learning steps in front: 1, 6 and 10 minutes before a word gets its first day.
   No page code here, so `node tests/srs.test.js` can check it. */
const SRS=(()=>{
const MIN=6e4,HARD_EASE=1.3,HISTORY=40;
/* day cards come back at 4 in the morning, so a day's cards are all ready together */
const dayAt=(now,n)=>{const d=new Date(now);d.setDate(d.getDate()+n);d.setHours(4,0,0,0);return d.getTime()};
/* what a grade would do: 0 Again, 1 Hard, 2 Good, 3 Easy. Nothing is changed here, so buttons can show it first */
function plan(c,g,now=Date.now()){const ease=c.ease||2.5,soon=(mins,step,e=ease)=>({ivl:0,mins,step,due:now+mins*MIN,ease:e}),days=(ivl,e=ease)=>({ivl,mins:0,step:0,due:dayAt(now,ivl),ease:Math.max(HARD_EASE,e)});
 if(c.reps&&c.ivl>0){if(g===0)return soon(10,1,Math.max(HARD_EASE,ease-.2));
  const hard=Math.max(c.ivl,Math.round(c.ivl*1.2)),good=Math.max(c.ivl+1,hard,Math.round(c.ivl*ease)),easy=Math.max(good+1,Math.round(c.ivl*ease*1.3));return days([0,hard,good,easy][g],ease+[0,-.15,0,.15][g])}
 /* new, still learning, or forgotten. Cards saved before the steps existed are on the last one */
 const step=c.reps?c.step??1:0;
 if(g===0)return soon(1,0);if(g===1)return soon(step?10:6,step);if(g===3)return days(4);return step?days(1):soon(10,1)}
function apply(c,g,now=Date.now()){const p=plan(c,g,now);if(g===0&&c.reps&&c.ivl>0)c.lapses=(c.lapses||0)+1;
 Object.assign(c,{ivl:p.ivl,due:p.due,ease:p.ease,step:p.step,reps:(c.reps||0)+1,last:g});c.hist=[...c.hist||[],[now,g,p.ivl,p.mins]].slice(-HISTORY);return p}
const learning=c=>!!c.reps&&!c.ivl;
/* forgotten twice, or Again or Hard in most of its last five answers */
const tricky=c=>c.lapses>1||(c.hist||[]).slice(-5).filter(h=>h[1]<2).length>=3;
const short=p=>p.ivl?p.ivl<30?p.ivl+'d':p.ivl<365?+(p.ivl/30).toFixed(1)+'mo':+(p.ivl/365).toFixed(1)+'y':p.mins+'m';
const long=p=>{const s=(n,u)=>`${n} ${u}${n===1?'':'s'}`;return p.ivl?p.ivl<30?s(p.ivl,'day'):p.ivl<365?s(+(p.ivl/30).toFixed(1),'month'):s(+(p.ivl/365).toFixed(1),'year'):s(p.mins,'minute')};
return{plan,apply,learning,tricky,short,long}})();
if(typeof module!=='undefined')module.exports=SRS;
