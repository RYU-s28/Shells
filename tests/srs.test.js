/* node tests/srs.test.js — checks when review cards come back */
const R=require('../srs.js'),A=require('assert'),now=new Date(2026,11,29,21,30).getTime(),card=x=>({reps:0,lapses:0,ease:2.5,ivl:0,due:0,last:null,...x}),shorts=c=>[0,1,2,3].map(g=>R.short(R.plan(c,g,now))).join(' ');
A.equal(shorts(card()),'1m 6m 10m 4d');
{const c=card();R.apply(c,2,now);A.deepEqual([c.ivl,c.reps,c.step,c.due-now],[0,1,1,6e5]);A.equal(shorts(c),'1m 10m 1d 4d');R.apply(c,2,now);A.equal(c.ivl,1);A.equal(new Date(c.due).getHours(),4);A.equal(new Date(c.due).getDate(),30);A.equal(c.hist.length,2)}
/* cards from before the learning steps */
A.equal(shorts(card({reps:3,last:0})),'1m 10m 1d 4d');A.equal(shorts(card({reps:3,ivl:4})),'10m 5d 10d 13d');
/* forgetting is counted once, not again while relearning */
{const c=card({reps:4,ivl:9});R.apply(c,0,now);R.apply(c,0,now);A.equal(c.lapses,1);A.equal(c.ease,2.3);A(R.learning(c))}
/* a better grade never comes back sooner, and nothing gets stuck */
for(let ivl=1;ivl<900;ivl++)for(const ease of[1.3,1.7,2.5,3.2]){const c=card({reps:5,ivl,ease}),d=[1,2,3].map(g=>R.plan(c,g,now).ivl);A(d[0]>=ivl&&d[1]>ivl&&d[1]>=d[0]&&d[2]>d[1],[ivl,ease,d].join());A(R.plan(c,1,now).ease>=1.3)}
/* looking at the plan changes nothing */
{const c=card({reps:2,ivl:3}),b=JSON.stringify(c);for(const g of[0,1,2,3])R.plan(c,g,now);A.equal(JSON.stringify(c),b)}
A(R.tricky(card({lapses:2})));A(!R.tricky(card()));A(R.tricky(card({hist:[[0,0],[0,1],[0,2],[0,0]]})));
{const c=card();for(let i=0;i<60;i++)R.apply(c,2,now);A.equal(c.hist.length,40)}
A.equal(R.long({ivl:1,mins:0}),'1 day');A.equal(R.long({ivl:0,mins:10}),'10 minutes');A.equal(R.short({ivl:45}),'1.5mo');
console.log('all good');
