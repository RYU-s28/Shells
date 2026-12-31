'use strict';
/* Two accounts linked with a code, so a used voucher or a hug shows up in the other one's Shells.
   S.shop.pair = {id: the code, u: whose account, wait: nobody typed it yet, name: the partner's, at, t}. Online it is pairs/{code} with
   the alerts under it (firestore.rules). An alert is deleted once the sender knows it was seen, so few are ever kept. */
const PA_DAY=864e5,PA_SET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const paGet=()=>{const p=S.shop?.pair;return acIn()&&p?.id&&p.u===acWho.uid?p:null},paOn=()=>{const p=paGet();return p&&!p.wait?p:null};
const paKeep=x=>{shopS().pair={...x,t:Math.max(Date.now(),(S.shop.pair?.t||0)+1)};save()};
const paName=p=>p?.name&&p.name!=='Shell'?p.name:'Your partner',paWho=p=>paName(p).replace(/^Your p/,'your p'),paMine=()=>meName().slice(0,40);
const paCode=c=>c.slice(0,4)+'-'+c.slice(4);
const paDocs=c=>`${AC_ROOT}/pairs/${c}`,str=v=>({stringValue:v});
async function paAsk(path,body){const t=await acToken();let r;try{r=await fetch(AC_BASE+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+t,...body?{'Content-Type':'application/json'}:{}},body:body&&JSON.stringify(body)})}catch{throw acErr('You seem to be offline.',{offline:true})}
 if(r.status===401)acTok=null;if(r.ok)return r.json();if(r.status===404&&!body)return null;throw acErr('That didn’t work. Try again in a little while.',{no:r.status===403,gone:[400,403,404,409].includes(r.status)})}
const paWrite=(...writes)=>paAsk(AC_ROOT+':commit',{writes}),paNow=[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}];
const paRead=async c=>{const d=await paAsk(paDocs(c)),f=d?.fields;return f?{a:f.a?.stringValue,b:f.b?.stringValue,an:f.an?.stringValue||'',bn:f.bn?.stringValue||'',at:Date.parse(f.at?.timestampValue)}:null};

/* ---------- linking ---------- */
const paBody=()=>{const p=paGet();
 if(!acIn())return`<p>You both log in, then link your accounts. A hug or used voucher then shows up in your partner’s Shells.</p><button class="primary wide" data-a="acLogin">Log in</button>`;
 if(!p)return`<p>A hug or used voucher shows up in your partner’s Shells.</p><button class="primary wide" data-a="paNew">Get a code</button><form data-f="paJoin"><label>Or type your partner’s code<input id="paIn" required maxlength="12" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="ABCD-2345"></label><p class="acBad" id="paBad" role="alert"></p><button class="wide">Link us</button></form>`;
 if(p.wait)return`<p>Type this on your partner’s phone, in the same place.</p><output class="paCode" aria-label="Code ${p.id.split('').join(' ')}">${paCode(p.id)}</output><p>It works once, for a day.</p><p class="acBad" id="paBad" role="alert"></p><button class="primary wide" data-a="paShare">Share code</button><button class="plain wide" data-a="paEnd">Cancel code</button>`;
 return`<div class="paPair">${dress(crab(),S.shop.wear)}${ic('heart',30)}${crab()}</div><p>You’re linked with <b>${esc(paWho(p))}</b>. ${puOn?'':' Alerts show when Shells is open.'}</p>${puBox()}<button class="plain wide" data-a="paCut">Unlink</button>`};
act.shAlert=()=>openSheet(`<div class="shBuy center" id="paBox"><h2>Partner alerts</h2>${acOn?paBody():'<p>Linking needs a login, which isn’t set up here.</p>'}</div>`,'wordSheet');
const paDraw=()=>{if($('#dlg').open&&$('#paBox'))act.shAlert();if(calm())render(true)};
const paOne=async(b,f)=>{if(b.disabled)return;b.disabled=true;try{await f()}catch(e){if(e.message)($('#paBad')?t=>$('#paBad').textContent=t:toast)(e.message)}finally{if(b.isConnected)b.disabled=false}};
act.paNew=(d,b)=>paOne(b,async()=>{const u=acWho.uid,id=[...crypto.getRandomValues(new Uint8Array(8))].map(n=>PA_SET[n&31]).join('');
 try{await paWrite({update:{name:paDocs(id),fields:{a:str(u),b:str(''),an:str(paMine()),bn:str('')}},currentDocument:{exists:false},updateTransforms:paNow})}catch(e){throw e.no?acErr('Linking isn’t turned on yet. The new database rules come first.'):e}
 paKeep({id,u,wait:true,name:'',at:Date.now()});paDraw()});
form.paJoin=f=>paOne(f.querySelector('button'),async()=>{const u=acWho.uid,id=$('#paIn').value.toUpperCase().replace(/[^A-Z0-9]/g,''),bad='That code doesn’t work. Ask for a new one.';if(!/^[A-Z2-9]{8}$/.test(id))throw acErr('Check the code. It has 8 letters and numbers.');
 let x;try{x=await paRead(id)}catch(e){throw e.no?acErr(bad):e}if(!x)throw acErr(bad);if(x.a===u)throw acErr('That’s your own code. Type it on your partner’s phone.');
 if(x.b!==u){if(x.at+PA_DAY<Date.now())throw acErr(bad);try{await paWrite({update:{name:paDocs(id),fields:{b:str(u),bn:str(paMine())}},updateMask:{fieldPaths:['b','bn']},currentDocument:{exists:true}})}catch(e){throw e.gone?acErr(bad):e}}
 paKeep({id,u,name:x.an,at:Date.now()});paLinked();puKeep()});
const paLinked=()=>{paDraw();shHearts(20);toast(`You’re linked with ${paWho(paOn())}`)};
act.paShare=async()=>{const p=paGet();if(!p)return;shMsg=`Link with me in Shells 🐚 Open Shell Shop, My vouchers, Partner alerts, and type ${paCode(p.id)}`;await act.shShare()};
act.paCut=()=>openSheet(`<div class="shBuy center"><h2>Unlink?</h2><p>Neither of you gets the other’s alerts in Shells until you link again.</p><p class="acBad" id="paBad" role="alert"></p><button class="primary wide" data-a="paEnd">Unlink</button><button class="plain wide" data-a="shAlert">Cancel</button></div>`,'wordSheet');
act.paEnd=(d,b)=>paOne(b,async()=>{const p=paGet();if(!p)return close();
 if(!p.wait){const l=await Promise.all(['alerts','subs'].map(k=>paAsk(`${paDocs(p.id)}/${k}?pageSize=100`).catch(e=>{if(e.no)return{};throw e}))).then(l=>l.flatMap(d=>d.documents||[]));if(l.length)await paWrite(...l.map(x=>({delete:x.name})))}
 try{await paWrite({delete:paDocs(p.id)})}catch(e){if(!e.no)throw e}paGone();act.shAlert()});
const paGone=()=>{paKeep({id:''});paIn=[];ls('shells-pair-box',null)};

/* ---------- sending ---------- */
/* what still has to go out waits on this phone, in order, so nothing is lost without internet */
const paBox=id=>{try{const b=JSON.parse(ls('shells-pair-box'));if(b?.id===id&&Array.isArray(b.l))return b.l}catch{}return[]},paBoxKeep=(id,l)=>ls('shells-pair-box',l.length?JSON.stringify({id,l}):null);
const paAdd=(...ops)=>{const p=paOn();if(p)paBoxKeep(p.id,[...paBox(p.id),...ops])};
const paOp=(p,o)=>{const name=`${paDocs(p.id)}/alerts/${o.id}`;return o.op==='del'?{delete:name}:o.op==='seen'?{update:{name,fields:{seen:{booleanValue:true}}},updateMask:{fieldPaths:['seen']},currentDocument:{exists:true}}:{update:{name,fields:{by:str(p.u),k:str(o.k),seen:{booleanValue:false}}},currentDocument:{exists:false},updateTransforms:paNow}};
let paJob=null;const paSent=new Map;
/* the await comes first, so paJob is set before it can be cleared */
const paFlush=()=>paJob??=(async()=>{const bad=[];await null;try{for(let p;(p=paOn());){const o=paBox(p.id)[0];if(!o)break;try{await paWrite(paOp(p,o));if(o.op==='add')paSent.set(o.id,puSend(p.id,o.id))}catch(e){if(!e.gone)break;bad.push(o.id)}if(paOn()?.id!==p.id)break;paBoxKeep(p.id,paBox(p.id).slice(1))}}finally{paJob=null}return bad})();
/* 'phone' when it reached their phone, 'sent' when it waits in their Shells, 'later' without internet, or '' when nobody is linked */
async function paTell(k,id){const p=paOn();if(!p)return'';paAdd({op:'add',k,id});let bad=await paFlush();if(paBox(p.id).some(o=>o.id===id))bad=[...bad,...await paFlush()];if(bad.includes(id)){paLook();return''}return paBox(p.id).some(o=>o.id===id)?'later':await paSent.get(id)?'phone':'sent'}
const paId=v=>`${v.id}-${v.ask}`;
/* taken back, or already happened: nothing left to tell */
const paDrop=v=>{if(!v?.ask||!paOn())return;paAdd({op:'del',id:paId(v)});paFlush()};
for(const a of['shUndo','shUsed']){const f=act[a];act[a]=(d,b)=>{const v=voucher(d.id);if(v?.s==='ask')paDrop({...v});return f(d,b)}}

/* ---------- receiving ---------- */
let paIn=[],paAt=0,paBusy=false;const paHid=new Set;
async function paList(c){const d=await paAsk(`${paDocs(c)}/alerts?pageSize=100`);return(d?.documents||[]).map(x=>({id:x.name.split('/').pop(),by:x.fields?.by?.stringValue,k:x.fields?.k?.stringValue,seen:!!x.fields?.seen?.booleanValue,at:Date.parse(x.fields?.at?.timestampValue)||Date.now()}))}
async function paLook(){const p=paGet();if(!p||paBusy)return;paBusy=true;paAt=Date.now();const same=()=>{const q=paGet();return q?.id===p.id&&!!q.wait===!!p.wait};
 try{if(p.wait){const x=await paRead(p.id);if(!same())return;if(x?.b){paKeep({id:p.id,u:p.u,name:x.bn,at:Date.now()});paLinked();puKeep()}else if(!x||x.at+PA_DAY<Date.now()){paGone();paDraw()}return}
  await paFlush();let l;try{l=await paList(p.id)}catch(e){if(!e.no)throw e;const x=await paRead(p.id);if(!x&&same()){paGone();paDraw();toast('You’re not linked any more')}return}
  if(!same())return;const box=paBox(p.id),off=new Set(box.map(o=>o.id));
  paIn=l.filter(x=>x.by!==p.u&&!x.seen&&!off.has(x.id)&&!paHid.has(x.id)&&(x.k==='hug'||SHOP.of(x.k))).sort((a,b)=>a.at-b.at);
  const got=l.filter(x=>x.by===p.u&&x.seen&&!off.has(x.id));if(got.length){for(const x of got){const v=vouchers().find(v=>v.s==='ask'&&paId(v)===x.id);if(v)v.seen=Date.now()}save();paAdd(...got.map(x=>({op:'del',id:x.id})));paFlush();const x=got.at(-1);toast(`${paName(p)} saw your ${x.k==='hug'?'hug':SHOP.of(x.k)?.name||'voucher'} 💗`);if(calm())render(true)}
  paShow()}catch{}finally{paBusy=false}}
/* one at a time, and never over a song, a review or another sheet. Hugs come together */
const paWhen=t=>new Date(t).toLocaleString([],new Date(t).toDateString()===new Date().toDateString()?{timeStyle:'short'}:{dateStyle:'medium',timeStyle:'short'});
function paShow(){const p=paOn();if(!p||!paIn.length||!calm()||$('#hi')||!$('#load')?.hidden||document.hidden)return;
 const x=paIn[0],hug=x.k==='hug',l=hug?paIn.filter(y=>y.k==='hug'):[x],c=SHOP.of(x.k),who=esc(paName(p));paIn=paIn.filter(y=>!l.includes(y));l.forEach(y=>paHid.add(y.id));
 openSheet(`<div class="shBuy center" id="paNews"><div class="shPic got">${hug?hugArt():ticket(c.id)}</div><h2>${hug?`${who} needs a hug!`:`${who} used a voucher!`}</h2><b lang="zh-Hant">${hug?'緊急抱抱':c.zh}</b><p>${hug?'':c.name+' · '}${paWhen(l.at(-1).at)}</p><button class="primary wide" data-a="paOk" data-l="${l.map(y=>y.id).join()}">Got it</button></div>`,'wordSheet');shHearts(hug?24:14)}
act.paOk=d=>{paAdd(...d.l.split(',').map(id=>({op:'seen',id})));close();paFlush();setTimeout(paShow,500)};
/* ---------- notifications on a locked phone ---------- */
/* push/worker.js sends them. This phone's push address is kept under the pair, where only the two can read it. iPhones allow it
   only when Shells was opened from the Home Screen */
const PU=window.SHELLS_PUSH||{},puOn=!!(PU.url&&PU.key)&&!window.claude,puCan='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const puHome=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const puIs=()=>puCan&&Notification.permission==='granted'&&!!ls('shells-push');
const puBox=()=>!puOn?'':`<div class="paPush">${!puCan?`<p>${puHome?'For notifications, add Shells to your Home Screen: tap Share, then Add to Home Screen. Open it from there and log in.':'This browser can’t show notifications. Alerts show when Shells is open.'}</p>`:Notification.permission==='denied'?'<p>Notifications are blocked. Allow them for Shells in this phone’s settings.</p>':puIs()?'<p>Notifications are on for this phone.</p><button class="wide" data-a="puTest">Send me a test</button><button class="plain wide" data-a="puOff">Turn off notifications</button>':'<p>Get a notification here, even when this phone is locked.</p><button class="primary wide" data-a="puOnGo">Turn on notifications</button>'}<p class="acBad" id="paBad" role="status"></p></div>`;
/* ready never settles when the app's helper could not start, so it only gets a while */
const puReg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((r,no)=>setTimeout(()=>no(acErr('')),8000))]);
const puKey=()=>Uint8Array.from(atob(PU.key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const puId=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.endpoint)))].slice(0,16).map(n=>n.toString(16).padStart(2,'0')).join('');
/* only shows as on once the address is saved. A new sender key needs a new address */
async function puSave(){const p=paOn();if(!p)return;const w=await puReg();let s=await w.pushManager.getSubscription();const k=s?.options?.applicationServerKey;if(s&&k&&String(new Uint8Array(k))!==String(puKey())){await s.unsubscribe();s=null}
 s??=await w.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:puKey()});const id=await puId(s),was=ls('shells-push'),now=p.id+' '+id;if(was===now)return;
 await paWrite({update:{name:`${paDocs(p.id)}/subs/${id}`,fields:{by:str(p.u),s:str(JSON.stringify(s))}}});if(paOn()?.id!==p.id)return;ls('shells-push',now);const[pair,old]=(was||'').split(' ');if(pair===p.id&&old!==id)paWrite({delete:`${paDocs(p.id)}/subs/${old}`}).catch(()=>{})}
/* after a new link or a changed address, notifications that were on stay on */
const puKeep=()=>{if(puOn&&puIs()&&paOn())puSave().catch(()=>{})};
async function puStop(){const p=paOn(),[pair,id]=(ls('shells-push')||'').split(' ');ls('shells-push',null);if(!id)return;try{await(await(await puReg()).pushManager.getSubscription())?.unsubscribe()}catch{}if(p&&p.id===pair)await paWrite({delete:`${paDocs(pair)}/subs/${id}`}).catch(()=>{})}
/* how many phones it reached. Addresses that no longer work are cleared away */
async function puAsk(pair,alert){const t=await acToken(),c=new AbortController,x=setTimeout(()=>c.abort(),9000);try{const r=await fetch(PU.url,{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({pair,alert}),signal:c.signal,referrerPolicy:'no-referrer'});if(!r.ok)throw acErr('');const j=await r.json();if(j.gone?.length)paWrite(...j.gone.map(id=>({delete:`${paDocs(pair)}/subs/${id}`}))).catch(()=>{});return j.sent}finally{clearTimeout(x)}}
const puSend=async(pair,alert)=>{if(!puOn)return 0;try{return await puAsk(pair,alert)}catch{return 0}};
act.puOnGo=(d,b)=>{const ask=Notification.requestPermission();paOne(b,async()=>{if(await ask!=='granted')return act.shAlert();try{await puSave()}catch(e){throw acErr(e.offline?e.message:'Notifications could not be turned on. Try again in a little while.')}act.shAlert()})};
act.puOff=(d,b)=>paOne(b,async()=>{await puStop();act.shAlert()});
act.puTest=(d,b)=>paOne(b,async()=>{const p=paOn(),say=(t,bad)=>{const e=$('#paBad');if(e){e.textContent=t;e.className=bad?'acBad':''}};if(!p)return;say('Sending…');let n=0;try{n=await puAsk(p.id)}catch{}say(n?'Sent. It should show up in a moment.':'The test didn’t go through. Turn notifications off and on, then try again.',!n)});
{const out=act.acOutGo;act.acOutGo=async(d,b)=>{if(acIn()&&ls('shells-push')){b.disabled=true;await puStop();b.disabled=false}return out(d,b)}}

if(acOn){const tick=()=>{if(document.hidden)return;const p=paGet();if(!p)return;if(paIn.length)paShow();if(Date.now()-paAt>=(p.wait&&$('#paBox')?4e3:2e4))paLook()};
 const begin=afterStart;afterStart=()=>{begin();setInterval(tick,4000);setTimeout(tick,1500);puKeep()};
 /* coming back to the app shows again what was closed without Got it */
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-paAt>3e3){paHid.clear();paLook()}});addEventListener('online',()=>paLook())}
{const before=merge;merge=r=>{before(r);const o=r.shop?.pair,s=shopS();if(o&&(+o.t||0)>(s.pair?.t||0)&&/^([A-Z2-9]{8})?$/.test(o.id))s.pair={id:o.id,...o.id?{u:String(o.u||'').slice(0,128),...o.wait?{wait:true}:{},name:String(o.name||'').slice(0,40),at:+o.at||0}:{},t:+o.t}}}
