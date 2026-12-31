/* node tests/shop.test.js */
const S=require('../shoprules.js'),assert=require('assert');
const T=s=>Date.parse(s+'+08:00'),iso=t=>new Date(t+288e5).toISOString().slice(0,16);
let n=0;const V=(k,at,s='new',x={})=>({id:'v'+String(++n).padStart(7,'0'),k,cost:S.of(k).cost,at:T(at),s,t:T(at),...x});
/* weeks start on Monday and months on the 1st, at midnight in Taiwan */
assert.equal(iso(S.next('week',T('2027-01-03T23:59'))),'2027-01-04T00:00');assert.equal(iso(S.next('week',T('2027-01-04T00:00'))),'2027-01-11T00:00');
assert.equal(iso(S.start('week',T('2027-01-01T08:00'))),'2026-12-28T00:00');assert.equal(iso(S.next('month',T('2026-12-31T23:59'))),'2027-01-01T00:00');assert.equal(iso(S.start('month',Date.parse('2026-12-31T16:00Z'))),'2027-01-01T00:00');
assert.equal(iso(S.twoOn(T('2026-12-31T10:30'))),'2027-02-28T00:00');assert.equal(iso(S.twoOn(T('2027-01-15T09:00'))),'2027-03-15T00:00');
/* no limit */
assert.ok(S.can(Array.from({length:50},()=>V('pats','2027-01-04T10:00')),'pats',T('2027-01-04T11:00')).ok);
/* two a week */
let l=[];const now=T('2027-01-06T12:00');assert.equal(S.can(l,'snack',now).left,2);l.push(V('snack','2027-01-04T10:00'));assert.equal(S.can(l,'snack',now).left,1);l.push(V('snack','2027-01-05T10:00'));
let c=S.can(l,'snack',now);assert.ok(!c.ok&&iso(c.when)==='2027-01-11T00:00');
/* kept ones don't pile up in the next week */
c=S.can(l,'snack',T('2027-01-12T10:00'));assert.ok(!c.ok&&c.hold);l[0].s='used';l[0].ask=T('2027-01-12T11:00');c=S.can(l,'snack',T('2027-01-12T12:00'));assert.ok(!c.ok&&c.hold);
l[1].s='ask';l[1].ask=T('2027-01-12T12:30');c=S.can(l,'snack',T('2027-01-12T13:00'));assert.ok(!c.ok&&iso(c.when)==='2027-01-18T00:00');assert.equal(S.can(l,'snack',T('2027-01-18T00:00')).left,2);
/* a boba kept over Sunday and used on Monday is that week's boba */
l=[V('boba','2027-01-10T22:00','used',{ask:T('2027-01-11T09:00')})];assert.ok(!S.can(l,'boba',T('2027-01-11T10:00')).ok);
/* once a month, twice a month */
assert.ok(!S.can([V('dinner','2027-01-02T10:00','used',{ask:T('2027-01-03T10:00')})],'dinner',T('2027-01-31T23:59')).ok);assert.ok(S.can([V('dinner','2027-01-02T10:00','used',{ask:T('2027-01-03T10:00')})],'dinner',T('2027-02-01T00:00')).ok);
assert.equal(S.can([V('spot','2027-01-02T10:00','used',{ask:T('2027-01-03T10:00')})],'spot',T('2027-01-20T00:00')).left,1);
/* the full day: two months from when it was used */
l=[V('day','2027-01-02T10:00')];assert.ok(S.can(l,'day',T('2027-06-01T00:00')).hold);l[0].s='used';l[0].ask=T('2027-01-20T10:00');c=S.can(l,'day',T('2027-03-10T00:00'));assert.equal(iso(c.when),'2027-03-20T00:00');assert.ok(S.can(l,'day',T('2027-03-20T00:00')).ok);
/* given back ones count for nothing */
assert.ok(S.can([V('boba','2027-01-05T10:00','void')],'boba',now).ok);assert.equal(S.spent([V('boba','2027-01-05T10:00','void'),V('pats','2027-01-05T10:00')],{hat:{cost:50}}),250);
/* two phones each bought the week's boba while offline: both keep the earlier one, whatever the order */
const a=V('boba','2027-01-05T10:00'),b=V('boba','2027-01-05T11:00');for(const o of[[a,b],[b,a]]){const x=o.map(v=>({...v})),r=S.settle(x,{},9999,now);assert.equal(r.length,1);assert.equal(r[0].id,b.id)}
/* spent twice: the newest unused ones go back until the shells are enough, used ones never do */
l=[V('pats','2027-01-04T10:00'),V('kiss','2027-01-05T10:00'),V('cuddle','2027-01-06T10:00','used')];assert.deepEqual(S.settle(l,{},750,now).map(v=>v.k),['kiss']);assert.equal(S.spent(l),700);assert.equal(S.settle(l,{},700,now).length,0);
/* one voucher, two copies */
const v0=V('pats','2027-01-04T10:00'),v1={...v0,s:'ask',ask:5,t:v0.t+5},v2={...v0,s:'used',t:v0.t+2};assert.equal(S.newer(v0,v1),v1);assert.equal(S.newer(v1,v0),v1);assert.equal(S.newer(v1,v2),v2);
assert.equal(S.clean({id:'<b>',k:'pats',at:1,s:'new'}),null);assert.equal(S.clean({id:'abcdefg',k:'yacht',at:1,s:'new'}),null);
/* two kept bobas can't both be used in one week */
l=[V('boba','2027-01-05T10:00','used',{ask:T('2027-01-12T10:00')}),V('boba','2027-01-12T09:00')];assert.ok(!S.canUse(l,'boba',T('2027-01-13T10:00')).ok);assert.ok(S.canUse(l,'boba',T('2027-01-18T00:00')).ok);assert.ok(S.canUse(l,'pats',now).ok);
assert.equal(S.COUPONS.length,9);console.log('all good');
/* seen by the partner: kept from either copy, but not on to the next use */
{const a={id:'v9000001',k:'pats',cost:200,at:1,s:'ask',ask:5,t:5},b={...a,seen:9};assert.equal(S.newer(a,b).seen,9);assert.equal(S.newer(b,a).seen,9);assert.equal(S.clean(b).seen,9);assert.ok(!S.newer(b,{...a,s:'new',ask:undefined,t:12}).seen);assert.ok(!S.newer(b,{...a,ask:20,t:20}).seen)}
