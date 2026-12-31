'use strict';
/* The rules of Shell Shop, without any screen: what a coupon costs, how often it can be had, and how two devices are joined.
   Test: node tests/shop.test.js. Weeks and months are Taiwan's, wherever the phone is. */
const SHOP=(()=>{
 const TW=288e5,DAY1=864e5;
 /* [id, name, Chinese name, shells, how many, per what]. per: week, month, or two (once, then two months off) */
 const COUPONS=[
  ['pats','Head Pats','摸摸頭券',200],
  ['kiss','Forehead Kiss','親額頭券',300],
  ['snack','Snack of her choice','零食任選券',300,2,'week'],
  ['cuddle','Cuddle Time','抱抱時光券',500],
  ['boba','Boba','珍珠奶茶券',800,1,'week'],
  ['carry','Carry Me','背我券',1000,1,'week'],
  ['spot','She picks the date spot','約會地點她選券',2000,2,'month'],
  ['dinner','Dinner date','晚餐約會券',4000,1,'month'],
  ['day','Full date day','整天約會券',8000,1,'two']
 ].map(([id,name,zh,cost,max=0,per=''])=>({id,name,zh,cost,max,per}));
 const of=id=>COUPONS.find(c=>c.id===id);
 const tw=t=>new Date(t+TW),at=(y,m,d)=>Date.UTC(y,m,d)-TW;
 const start=(per,t)=>{const x=tw(t);return per==='week'?at(x.getUTCFullYear(),x.getUTCMonth(),x.getUTCDate()-(x.getUTCDay()+6)%7):at(x.getUTCFullYear(),x.getUTCMonth(),1)};
 const next=(per,t)=>{const s=start(per,t),x=tw(s);return per==='week'?s+7*DAY1:at(x.getUTCFullYear(),x.getUTCMonth()+1,1)};
 /* the start of the same day two months on. A day that month doesn't have becomes its last */
 const twoOn=t=>{const x=tw(t),y=x.getUTCFullYear(),m=x.getUTCMonth()+2,last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return at(y,m,Math.min(x.getUTCDate(),last))};
 /* v is one voucher: {id, k, cost, at, s: new|ask|used|void, ask, used, t}. Void ones were given back and count for nothing */
 const live=(l,k)=>l.filter(v=>v.k===k&&v.s!=='void');
 /* can this coupon be had now? left is how many, when is the day it is back, hold means one is waiting to be used first */
 function can(list,k,now=Date.now()){const c=of(k);if(!c)return{ok:false,left:0};if(!c.max)return{ok:true,left:Infinity};const mine=live(list,k),held=mine.filter(v=>v.s==='new').length;
  if(c.per==='two'){const last=Math.max(0,...mine.map(v=>Math.max(v.at,v.ask||0))),back=last?twoOn(last):0;if(held)return{ok:false,left:0,hold:true};return back>now?{ok:false,left:0,when:back}:{ok:true,left:1}}
  const from=start(c.per,now),bought=mine.filter(v=>v.at>=from).length,gone=mine.filter(v=>v.ask>=from).length,left=Math.max(0,c.max-Math.max(bought,gone+held));
  return left?{ok:true,left}:held&&bought<c.max?{ok:false,left:0,hold:true}:{ok:false,left:0,when:next(c.per,now)}}
 /* a coupon kept from last week still counts toward the week it is used in */
 function canUse(list,k,now=Date.now()){const c=of(k);if(!c?.max||c.per==='two')return{ok:true};const from=start(c.per,now);return live(list,k).filter(v=>v.ask>=from).length<c.max?{ok:true}:{ok:false,when:next(c.per,now)}}
 const spent=(list,own={})=>list.reduce((n,v)=>n+(v.s==='void'?0:v.cost),0)+Object.values(own).reduce((n,o)=>n+(+o.cost||0),0);
 /* one voucher from two devices: the later change wins, and used stays used */
 const pick=(a,b)=>a.s==='used'&&b.s!=='used'?a:b.s==='used'&&a.s!=='used'?b:(b.t||0)>(a.t||0)?b:a;
 /* seen is when the partner saw it. It stays with that use of the voucher */
 const newer=(a,b)=>{const v=pick(a,b),l=[a,b].filter(x=>x.seen&&x.ask===v.ask).map(x=>x.seen);return l.length?{...v,seen:Math.min(...l)}:v};
 const clean=v=>{const c=of(v?.k),n=x=>Number.isFinite(+x)&&+x>0?+x:0;return c&&/^[a-z0-9]{6,24}$/.test(v.id)&&n(v.at)&&['new','ask','used','void'].includes(v.s)?{id:v.id,k:c.id,cost:Math.min(1e5,n(v.cost)),at:n(v.at),s:v.s,t:n(v.t),...n(v.ask)?{ask:n(v.ask)}:{},...n(v.used)?{used:n(v.used)}:{},...n(v.ask)&&n(v.seen)?{seen:n(v.seen)}:{}}:null};
 /* Two phones that were offline can each buy the last one. Every device comes to the same answer: the later, unused one is given back.
    earned is every shell ever earned. Returns the vouchers that were given back */
 function settle(list,own,earned,now=Date.now()){const back=[],off=v=>{v.s='void';v.t=Math.max(now,(v.t||0)+1);back.push(v)},by=(a,b)=>a.at-b.at||(a.id<b.id?-1:1);
  for(const c of COUPONS){if(!c.max)continue;const kept=[];for(const v of live(list,c.id).sort(by)){const over=c.per==='two'?kept.some(o=>v.at<twoOn(Math.max(o.at,o.ask||0))):kept.filter(o=>start(c.per,o.at)===start(c.per,v.at)).length>=c.max;if(over&&v.s==='new')off(v);else kept.push(v)}}
  for(const v of list.filter(v=>v.s==='new').sort((a,b)=>by(b,a))){if(spent(list,own)<=earned)break;off(v)}return back}
 return{COUPONS,of,can,canUse,spent,newer,clean,settle,start,next,twoOn,tw}})();
if(typeof module!=='undefined')module.exports=SHOP;
