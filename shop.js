'use strict';
/* Shell Shop: love coupons, things for the crab to wear, and My vouchers. The rules are in shoprules.js, the drawings in shopart.js.
   S.shop = {list: vouchers, own: {item: {cost, at}}, wear: {shell, on, t}, alert: {url, t}}. Backups and Drive sync carry it. */
const shopS=()=>{let s=S.shop;if(!s||typeof s!=='object')s=S.shop={};if(!Array.isArray(s.list))s.list=[];s.own??={};s.wear??={};return s};
const vouchers=()=>shopS().list,shNum=n=>n.toLocaleString('en-US');
const shBack=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'Asia/Taipei',weekday:'short',day:'numeric',month:'short'}).replace(',','');
const shDay=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'Asia/Taipei',day:'numeric',month:'short',year:'numeric'});
const PER={week:'week',month:'month',two:'2 months'};
const shLimit=c=>c.max?`${c.max} / ${PER[c.per]}`:'Unlimited';
/* what the pill on a card says: the limit, or how many are left, or when it is back */
function shPill(c){const x=SHOP.can(vouchers(),c.id);if(!c.max)return['Unlimited',''];if(x.ok)return x.left<c.max?[`${x.left} left this ${PER[c.per]}`,'']:[shLimit(c),''];return x.hold?['Use yours first','off']:[`Back ${shBack(x.when)}`,'off']}

/* ---------- pages ---------- */
const shHead=(t,a,right='<i></i>')=>`<header class="shHead"><button class="plain" data-a="${a}" aria-label="Back">${ic('chevL',28)}</button><h1>${t}</h1>${right}</header>`;
const shPurse=()=>`<b class="shPurse" role="img" aria-label="${shellCount()} shells">${coin(28)}<span>${shNum(shellCount())}</span></b>`;
const shPrice=n=>`<span class="shPrice">${coin(22)}${shNum(n)}</span>`;
const shTabs=(l,on,a)=>`<div class="shTabs">${l.map(([k,t])=>`<button data-a="${a}" data-k="${k}" aria-pressed="${k===on}">${t}</button>`).join('')}</div>`;
const shCard=c=>{const[p,off]=shPill(c);return`<button class="shCard ${off}" data-a="shAsk" data-k="${c.id}"><span class="shPic">${ticket(c.id)}</span><b>${c.name}</b>${shPrice(c.cost)}<em>${p}</em></button>`};
const wearBox=(w,x={})=>{const[a,b]=w.kind==='shell'?['shell','on']:['on','shell'];return`<span class="shPic wear">${dress(crab(),{[a]:w.id,[b]:x[b]})}</span>`};
const shBodies={
 you:()=>`<h2>Love coupons</h2><div class="shGrid">${SHOP.COUPONS.map(shCard).join('')}</div>`,
 style:()=>[['shell','Shell colors'],['on','To wear']].map(([k,t])=>`<h2>${t}</h2><div class="shGrid">${WEAR.filter(w=>w.kind===k).map(w=>{const own=shopS().own[w.id];return`<button class="shCard ${own?'own':''}" data-a="${own?'shWear':'shAskWear'}" data-k="${w.id}">${wearBox(w)}<b>${w.name}</b>${own?`<em>${shopS().wear[w.kind]===w.id?'Wearing it':'Put it on'}</em>`:shPrice(w.cost)}</button>`}).join('')}</div>`).join(''),
 wardrobe:()=>{const s=shopS(),mine=WEAR.filter(w=>s.own[w.id]);return`<div class="shMirror">${dress(crab(),s.wear)}</div>${mine.length?`<div class="shGrid three">${mine.map(w=>`<button class="shCard" data-a="shWear" data-k="${w.id}" aria-pressed="${s.wear[w.kind]===w.id}">${wearBox(w)}<b>${w.name}</b></button>`).join('')}</div><p class="shNote">Tap to put on or take off. Your crab wears it on Home, Review and lessons.</p>`:`<div class="shNone"><b>Nothing here yet</b><button class="primary" data-a="shTab" data-k="style">See Style</button></div>`}`}};
V.shop=()=>`${shHead('Shell Shop','shHome',shPurse())}<section class="shHug">${hugArt()}<div><h2>Emergency Hug</h2><b lang="zh-Hant">緊急抱抱券</b><em>Always free · Unlimited</em><button class="primary" data-a="shHug">I need a hug ${ic('heart',20)}</button></div></section>
${shTabs([['you','For you'],['style','Style'],['wardrobe','Wardrobe']],R.t||'you','shTab')}<div id="shBody">${shBodies[R.t||'you']()}</div>
<button class="shRow" data-a="go" data-v="vouchers">${ic('book',28)}<b>My vouchers</b>${vouchers().some(v=>v.s==='new')?`<em>${vouchers().filter(v=>v.s==='new').length}</em>`:''}${ic('right',24)}</button>`;
const V_TABS=[['new','Available'],['ask','Pending'],['used','Used']];
V.vouchers=()=>{const on=R.t||'new',l=vouchers().filter(v=>v.s===on).sort((a,b)=>(b.used||b.ask||b.at)-(a.used||a.ask||a.at)),n=k=>vouchers().filter(v=>v.s===k).length;
 return`${shHead('My vouchers','shShop',shPurse())}${shTabs(V_TABS.map(([k,t])=>[k,n(k)?`${t} <i>${n(k)}</i>`:t]),on,'shTab')}${on==='new'&&l.length?tip('use'):''}<div class="shList">${l.map(voucherCard).join('')||`<div class="shNone"><b>${{new:'No vouchers yet',ask:'Nothing pending',used:'Used vouchers stay here'}[on]}</b>${on==='new'?'<button class="primary" data-a="shShop">See coupons</button>':''}</div>`}</div>
<button class="shRow" data-a="shAlert">${ic('heart',26)}<b>Partner alerts</b><em>${paOn()||alertUrl()?'On':'Off'}</em>${ic('right',24)}</button>`};
function voucherCard(v){const c=SHOP.of(v.k),u=v.s==='new'?SHOP.canUse(vouchers(),v.k):{ok:true};
 return`<article class="shVoucher ${v.s}"><div class="shPic">${ticket(v.k)}${v.s==='used'?`<span class="shStamp">Used</span>`:''}</div><div class="shInfo"><h3>${c.name}</h3><b lang="zh-Hant">${c.zh}</b><small>${v.s==='used'?`Used ${shDay(v.used)}`:`Bought ${shDay(v.at)}`}<br>${v.s==='ask'&&v.seen?'Your partner saw it 💗':'No. '+v.id.toUpperCase()}</small></div>${v.s==='new'?`<div class="shActs"><button class="primary" data-a="shUse" data-id="${v.id}" ${u.ok?'':'disabled'}>${u.ok?'Use it':`Ready ${shBack(u.when)}`}</button></div>`:v.s==='ask'?`<div class="shActs"><button data-a="shUndo" data-id="${v.id}">Not yet</button><button class="primary" data-a="shUsed" data-id="${v.id}">It happened</button></div>`:''}</article>`}
act.shHome=()=>go('home');act.shShop=()=>go('shop');act.shOpen=()=>go('shop');
act.shTab=d=>{R.t=d.k;render(true)};

/* ---------- buying ---------- */
/* the other phone may have used the shells or the last coupon, so look there first. It never waits long */
const shFresh=async()=>{if(live()||acIn())await Promise.race([Promise.all([sync(),acSync()]),new Promise(r=>setTimeout(r,6000))])};
const shSum=(cost)=>{const n=shellCount();return`<dl class="shSum"><div><dt>You have</dt><dd>${coin(18)}${shNum(n)}</dd></div><div><dt>${n<cost?'You need':'After this'}</dt><dd>${coin(18)}${n<cost?`${shNum(cost-n)} more`:shNum(n-cost)}</dd></div></dl>`};
const shSheet=(pic,name,zh,cost,line,a,k,ok)=>openSheet(`<div class="shBuy center">${pic}<h2>${name}</h2>${zh?`<b lang="zh-Hant">${zh}</b>`:''}<p>${line}</p>${shSum(cost)}<button class="primary wide" data-a="${a}" data-k="${k}" ${ok&&shellCount()>=cost?'':'disabled'}>Get it for ${coin(20)}${shNum(cost)}</button></div>`,'wordSheet');
act.shAsk=d=>{const c=SHOP.of(d.k),x=SHOP.can(vouchers(),c.id),line=!c.max?'No limit':x.ok?`${x.left} left ${c.per==='two'?'· once every 2 months':'this '+PER[c.per]}`:x.hold?'You already have one. Use it first.':`You can get this again on ${shBack(x.when)}`;
 shSheet(`<div class="shPic">${ticket(c.id)}</div>`,c.name,c.zh,c.cost,line,'shBuy',c.id,x.ok)};
let shBusy=false;
async function shPay(b,again,take){if(shBusy)return;shBusy=true;b.disabled=true;if(live()||acIn())b.textContent='One moment…';try{await shFresh();const no=take();if(no){toast(no);if($('#dlg').open)again()}}finally{shBusy=false}}
act.shBuy=(d,b)=>shPay(b,()=>act.shAsk(d),()=>{const c=SHOP.of(d.k);if(!b.isConnected)return'';if(!SHOP.can(vouchers(),c.id).ok)return'This one was just used up';if(shellCount()<c.cost)return'Not enough shells yet';
 const now=Date.now();vouchers().push({id:uid(),k:c.id,cost:c.cost,at:now,s:'new',t:now});save();
 openSheet(`<div class="shBuy center"><div class="shPic got">${ticket(c.id)}</div><h2>It’s yours!</h2><p>${c.name} is in My vouchers.</p><button class="primary wide" data-a="shSee">See my vouchers</button><button class="plain wide" data-a="close">Keep looking</button></div>`,'wordSheet');render(true);shHearts()});
act.shSee=()=>{close();go('vouchers')};
act.shAskWear=d=>{const w=wearOf(d.k);shSheet(wearBox(w,shopS().wear),w.name,'',w.cost,'Yours to keep','shBuyWear',w.id,true)};
act.shBuyWear=(d,b)=>shPay(b,()=>shopS().own[d.k]?close():act.shAskWear(d),()=>{const w=wearOf(d.k),s=shopS();if(!b.isConnected)return'';if(s.own[w.id])return'You already have this';if(shellCount()<w.cost)return'Not enough shells yet';
 s.own[w.id]={cost:w.cost,at:Date.now()};s.wear={...s.wear,[w.kind]:w.id,t:Date.now()};save();close();R.t='wardrobe';render();shHearts();toast(`Your crab is wearing the ${w.name.toLowerCase()}`)});
act.shWear=d=>{const w=wearOf(d.k),s=shopS();if(!s.own[w.id])return;s.wear={...s.wear,[w.kind]:s.wear[w.kind]===w.id?'':w.id,t:Date.now()};save();render(true)};

/* ---------- using ---------- */
const voucher=id=>vouchers().find(v=>v.id===id);
act.shUse=d=>{const c=SHOP.of(voucher(d.id).k);openSheet(`<div class="shBuy center"><div class="shPic">${ticket(c.id)}</div><h2>Use ${c.name}?</h2><p>It waits in Pending until it happens.</p><button class="primary wide" data-a="shUseGo" data-id="${d.id}">Use it now</button></div>`,'wordSheet')};
act.shUseGo=(d,b)=>shPay(b,close,()=>{const v=voucher(d.id);if(!b.isConnected)return'';if(v?.s!=='new')return'This voucher has changed on your other phone';if(!SHOP.canUse(vouchers(),v.k).ok)return'You already used this one for now';v.s='ask';v.ask=v.t=Date.now();save();R.t='ask';const c=SHOP.of(v.k);shTell(`${c.name} ${c.zh}`,`I’m using my ${c.name} voucher!`,ticket(c.id),c.id,`${v.id}-${v.ask}`);render(true)});
act.shUndo=d=>{const v=voucher(d.id);if(v?.s!=='ask')return;v.s='new';delete v.ask;delete v.seen;v.t=Date.now();save();R.t='new';render(true);toast('Back in Available')};
act.shUsed=d=>{const v=voucher(d.id);if(v?.s!=='ask')return;v.s='used';v.used=v.t=Date.now();save();R.t='used';render(true);shHearts()};

/* ---------- the free hug, and telling your partner ---------- */
/* An alert goes to the linked partner's Shells and the notification address the two of you set, and nowhere else. Without one, the message goes through the phone's share sheet. */
const alertUrl=()=>{const u=S.shop?.alert?.url;return typeof u==='string'&&/^https:\/\/[^\s/]+\/\S+$/.test(u)?u:''};
const shSend=async m=>{const c=new AbortController,t=setTimeout(()=>c.abort(),9000);try{return(await fetch(alertUrl(),{method:'POST',body:m,signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'})).ok}catch{return false}finally{clearTimeout(t)}};
let shMsg='';
const shShare=(c='primary')=>`<button class="${c} wide" data-a="shShare">Send a message</button>`;
/* in their Shells if you are linked (partner.js), and to the notification address if there is one */
function shTell(title,msg,pic,k,id){shMsg=msg;const far=!!alertUrl(),p=paOn(),any=far||p;openSheet(`<div class="shBuy center"><div class="shPic">${pic}</div><h2>${title}</h2><div id="shTold" role="status">${any?'<p>Telling your partner…</p>':'<p>Let your partner know.</p>'+shShare()}</div></div>`,'wordSheet');const box=$('#shTold');
 if(any)Promise.all([paTell(k,id),far&&shSend(msg)]).then(([a,b])=>{if(box.isConnected)box.innerHTML=a==='sent'||b?`<p>${b?'Your partner’s alert was sent.':`${esc(paName(p))} will see it in Shells.`}</p>${shShare('plain')}`:a==='later'?'<p>It goes to their Shells once you’re back online.</p>'+shShare():'<p>The alert didn’t go through.</p>'+shShare()})}
act.shHug=()=>{shHearts(24);shTell('Hug time','I need a hug! 緊急抱抱 🤗',hugArt(),'hug','hug-'+uid())};
act.shShare=async()=>{try{if(navigator.share)await navigator.share({text:shMsg});else{await navigator.clipboard.writeText(shMsg);toast('Message copied')}}catch(e){if(e.name!=='AbortError')toast('This phone could not share it')}};
/* a topic name is enough: ntfy.sh is added. What went wrong is said in the sheet, as a toast would be behind it */
const alertFrom=x=>{x=x.trim().replace(/^http:/i,'https:');if(/^[-\w]{1,64}$/.test(x))return'https://ntfy.sh/'+x;if(/^[a-z\d-]+(\.[a-z\d-]+)+\/\S+$/i.test(x))x='https://'+x;return/^https:\/\/[^\s/]+\/\S+$/i.test(x)?x:''};
act.shAlertSave=async(d,b)=>{const say=t=>{const e=$('#shSay');if(e)e.textContent=t},x=$('#shUrl').value,u=alertFrom(x);if(!u)return say(x.trim()?'Use only letters, numbers, - and _, without spaces.':'Type the topic name first.');shopS().alert={url:u,t:Date.now()};save();$('#shUrl').value=u;b.disabled=true;say('Sending a test…');const ok=await shSend('Shells alerts are on 🐚');if(!b.isConnected)return;b.disabled=false;if(ok){close();if(R.v==='vouchers')render(true);toast('Saved. A test alert was sent')}else say('Saved, but the test didn’t go through. Check your internet and try again.')};
act.shAlertOff=()=>{shopS().alert={url:'',t:Date.now()};save();close();render(true)};
/* hearts rise once, over everything, and never catch a tap */
function shHearts(n=14){if(calmMotion())return;$('.shHearts')?.remove();const d=document.createElement('div'),box=$('#dlg').open?$('#dlg'):document.body;d.className='shHearts';d.setAttribute('aria-hidden','true');d.innerHTML=Array.from({length:n},(_,i)=>`<svg width="26" height="26" viewBox="-13 -12 26 24" style="left:${4+92*((i*.618)%1)}%;--s:${(.7+(i*7%10)/9).toFixed(2)};--r:${(i*37%50)-25}deg;animation-delay:${(i*53%700)}ms">${SA.heart(0,0,1,0,['#ee2f7b','#ff7fa6','#ffb3c9'][i%3])}</svg>`).join('');box.append(d);setTimeout(()=>d.remove(),3000)}

/* ---------- joining another phone's copy ---------- */
{const before=merge;merge=r=>{before(r);const o=r.shop,s=shopS();if(o&&typeof o==='object'){
 const by=new Map(s.list.map(v=>[v.id,v]));for(const x of Array.isArray(o.list)?o.list:[]){const v=SHOP.clean(x);if(v)by.set(v.id,by.has(v.id)?SHOP.newer(by.get(v.id),v):v)}s.list=[...by.values()];
 for(const w of WEAR){const x=o.own?.[w.id];if(x&&!s.own[w.id])s.own[w.id]={cost:Math.min(1e5,Math.max(0,+x.cost||0)),at:+x.at||0}}
 if((+o.wear?.t||0)>(s.wear.t||0))s.wear={shell:wearOf(o.wear.shell)?.id||'',on:wearOf(o.wear.on)?.id||'',t:+o.wear.t};
 if((+o.alert?.t||0)>(s.alert?.t||0))s.alert={url:String(o.alert.url||'').slice(0,300),t:+o.alert.t}}
 const back=SHOP.settle(s.list,s.own,shellsEarned());if(back.length)toast(`${back.length===1?`${SHOP.of(back[0].k).name} was`:`${back.length} vouchers were`} already taken on your other phone. Your shells are back.`)}}
/* when a sheet closes, the page under it shows the new numbers */
$('#dlg').addEventListener('close',()=>{if(['shop','vouchers'].includes(R.v))render(true)});
