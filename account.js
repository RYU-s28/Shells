'use strict';
/* Log in with an email and password, so progress is kept online and is the same on every phone. It uses Firebase through
   plain web requests, and stays off until config.js has the project's web config. Each person has one document,
   users/{their id}, that only they can open (firestore.rules). Songs and recordings are not in it: those come from Drive. */
const FB=window.SHELLS_FIREBASE||{},acOn=!!(FB.apiKey&&FB.projectId)&&!window.claude?.use;
/* emulator is only for tests: the address of Firebase's own test server */
const AC_EM=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?FB.emulator:null;
const AC_ID=AC_EM?`http://${AC_EM.auth}/identitytoolkit.googleapis.com/v1/accounts`:'https://identitytoolkit.googleapis.com/v1/accounts',AC_TOKEN=AC_EM?`http://${AC_EM.auth}/securetoken.googleapis.com/v1/token`:'https://securetoken.googleapis.com/v1/token',AC_BASE=(AC_EM?`http://${AC_EM.db}`:'https://firestore.googleapis.com')+'/v1/',AC_ROOT=`projects/${FB.projectId}/databases/(default)/documents`,AC_NAME=AC_ROOT+'/users/';
/* {uid, email, rt}: rt keeps this phone logged in. The password is never kept */
let acWho=null,acTok=null,acSay='',acJob=null,acMore=false,acTimer=0,acSeen='',acSent='';
if(acOn)try{acWho=JSON.parse(ls('shells-user')||'null')}catch{}
const acIn=()=>acOn&&!!acWho?.rt,acKeep=()=>ls('shells-user',acWho?JSON.stringify(acWho):null);
const acErr=(m,o={})=>Object.assign(Error(m),o);
const AC_WHY={EMAIL_EXISTS:'That email already has an account. Log in instead.',INVALID_EMAIL:'Check the email address.',MISSING_EMAIL:'Type your email first.',EMAIL_NOT_FOUND:'The email or password is wrong.',INVALID_PASSWORD:'The email or password is wrong.',INVALID_LOGIN_CREDENTIALS:'The email or password is wrong.',WEAK_PASSWORD:'Use at least 6 characters for the password.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'Choose a stronger password.',USER_DISABLED:'This account is turned off.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many tries. Wait a little and try again.',ADMIN_ONLY_OPERATION:'New accounts are turned off here.',OPERATION_NOT_ALLOWED:'Login isn’t turned on yet.'};
async function acPost(url,body,type='application/json'){let r;try{r=await fetch(url+'?key='+encodeURIComponent(FB.apiKey),{method:'POST',headers:{'Content-Type':type},body})}catch{throw acErr('You seem to be offline.',{offline:true})}
 const j=await r.json().catch(()=>({}));if(!r.ok){const code=String(j.error?.message||'').split(/[ :]/)[0];throw acErr(AC_WHY[code]||'The login did not respond as expected. Try again.',{code})}return j}
const acTake=(id,rt,sec)=>{acTok={t:id,exp:Date.now()+(+sec||3600)*1000};acWho.rt=rt;acKeep()};
async function acToken(){if(acTok?.exp>Date.now()+6e4)return acTok.t;const who=acWho;try{const j=await acPost(AC_TOKEN,new URLSearchParams({grant_type:'refresh_token',refresh_token:who.rt}).toString(),'application/x-www-form-urlencoded');if(acWho!==who)throw acErr('');acTake(j.id_token,j.refresh_token,j.expires_in);return acTok.t}
 catch(e){if(acWho===who&&/TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN/.test(e.code||'')){delete acWho.rt;acKeep();throw acErr('Log in again to keep saving.',{out:true})}throw e}}

/* ---------- what is kept online ---------- */
/* songs stay out, and so does S.last, the song this phone had open */
const acPart=()=>{const{songs,last,...x}=S;return x};
/* the same progress always gives the same text, whatever order it was put together in */
const acSame=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):Array.isArray(v)&&v[0]?.id?[...v].sort((a,b)=>String(a.id)<String(b.id)?-1:1):v);
const acPipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
async function acPack(text){if(!window.CompressionStream)return{j:{stringValue:text}};const b=await acPipe(text,new CompressionStream('gzip'));let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return{z:{bytesValue:btoa(s)}}}
async function acOpen(f){let t=f?.j?.stringValue;if(f?.z){if(!window.DecompressionStream)throw acErr('Update this phone’s browser to load your progress.');t=new TextDecoder().decode(await acPipe(Uint8Array.from(atob(f.z.bytesValue),c=>c.charCodeAt(0)),new DecompressionStream('gzip')))}
 let r;try{r=JSON.parse(t)}catch{}if(!r||!Array.isArray(r.cards)||!r.set)throw acErr('The saved progress could not be read.');return r}
async function acDoc(method,q='',body){const t=await acToken(),who=acWho.uid;let r;try{r=await fetch(method==='POST'?AC_BASE+AC_ROOT+':commit':AC_BASE+AC_NAME+encodeURIComponent(who)+q,{method,headers:{Authorization:'Bearer '+t,...body?{'Content-Type':'application/json'}:{}},body})}catch{throw acErr('You seem to be offline.',{offline:true})}
 if(r.status===404&&method==='GET')return null;const j=await r.json().catch(()=>({}));if(r.ok)return j;const s=j.error?.status||'';if(r.status===401)acTok=null;
 throw acErr(s==='PERMISSION_DENIED'?'Saving isn’t allowed yet. Check the database rules.':r.status===429?'Too much was saved today. It will try again later.':'Your progress could not be saved online.',{again:['FAILED_PRECONDITION','ALREADY_EXISTS','ABORTED'].includes(s)})}
/* get what another phone saved, join it, and send the result unless nothing is new. If another phone writes in between, start over */
async function acRun(){const uid=acWho.uid,still=()=>{if(acWho?.uid!==uid)throw acErr('')};
 for(let i=0;i<5;i++){const head=await acDoc('GET','?mask.fieldPaths=at');still();
  if(head&&head.updateTime!==acSeen){const d=await acDoc('GET');still();if(d){const r=await acOpen(d.fields);still();const was=acSame(r);track();merge(r);await store();acSeen=d.updateTime;acSent=was;ls('shells-owner',uid)}}
  if(!head)acSeen=acSent='';track();const x=acPart(),now=acSame(x);if(head&&now===acSent)return;
  const f=await acPack(JSON.stringify(x));if((f.z?.bytesValue.length*.75||f.j.stringValue.length)>1e6)throw acErr('There is too much progress to save online.');still();
  try{const w=await acDoc('POST','',JSON.stringify({writes:[{update:{name:AC_NAME+uid,fields:{...f,at:{integerValue:String(Date.now())}}},currentDocument:head?{updateTime:acSeen}:{exists:false}}]}));acSeen=w.writeResults[0].updateTime;acSent=now;ls('shells-owner',uid);return}catch(e){if(!e.again)throw e}}
 throw acErr('Another phone is saving too. It will try again.')}
const acTell=t=>{acSay=t;const e=$('#acState');if(e)e.textContent=t};
/* true when this phone and the account hold the same */
async function acSync(){if(!acIn())return false;if(['edit','tap'].includes(R.v)){acSoon();return false}if(acJob){acMore=true;return acJob}clearTimeout(acTimer);
 acJob=(async()=>{try{await acRun();ls('shells-saved',String(Date.now()));acTell('');return true}catch(e){if(e.message)acTell(e.message+(e.offline?' It saves once you’re back online.':''));return false}})();
 const ok=await acJob;acJob=null;if(calm())render(true);if(acMore){acMore=false;acSoon()}return ok}
const acSoon=()=>{if(!acIn())return;clearTimeout(acTimer);acTimer=setTimeout(acSync,4000)};
if(acOn){const a=save.after,q=save.quiet;save.after=()=>{a?.();acSoon()};save.quiet=()=>{acSoon();return q()};
 document.addEventListener('visibilitychange',()=>{if(acIn()&&(document.visibilityState==='hidden'||calm()))acSync()});addEventListener('online',()=>acSoon());
 const begin=afterStart;afterStart=()=>{begin();acSync()}}

/* ---------- logging in and out ---------- */
/* has anything been done on this phone yet? */
const acHas=()=>shellsEarned()>0||vouchers().length>0||Object.keys(S.log).length>0||S.known.length>0||S.playlists.length>0||S.cards.some(c=>c.reps||!/^c[0-2]$/.test(c.id))||Object.values(S.books||{}).some(b=>Object.keys(b.done||{}).length);
/* start clean for another person. Songs stay, without what was liked or played */
async function acClear(){S={...fresh(),songs:S.songs.map(({fav,played,plays,saved,...s})=>s),set:readSet({})};
 /* Drive holds the other person's progress too */
 tok=null;ls('shells-drive',null);ls('shells-synced',null);try{sessionStorage.removeItem('shells-tok')}catch{}await primeSync();await writeState()}
const acField=(id,t,x)=>`<label>${t}<input id="${id}" required ${x}></label>`;
function acSheet(m='in',email=''){const up=m==='up';openSheet(`<div class="acBox"><h2>${up?'Create account':'Log in'}</h2><p>${up?'Keeps your progress safe and the same on every phone.':'Your progress comes back on this phone.'}</p><form data-f="acIn" data-m="${m}">${acField('acMail','Email',`type="email" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(email)}"`)}${acField('acPass','Password',`type="password" minlength="6" autocomplete="${up?'new':'current'}-password"`)}<p class="acBad" id="acBad" role="alert"></p><button class="primary wide">${up?'Create account':'Log in'}</button></form><button class="plain wide" data-a="acSwap" data-m="${up?'in':'up'}">${up?'I already have an account':'Create an account'}</button>${up?'':'<button class="plain wide" data-a="acForgot">Forgot password?</button>'}</div>`,'wordSheet')}
act.acLogin=()=>acSheet(ls('shells-owner')||!acHas()?'in':'up',acWho?.email||'');act.acSwap=d=>acSheet(d.m,$('#acMail').value);
const acBad=t=>{const e=$('#acBad');if(e)e.textContent=t};
form.acIn=async f=>{const b=f.querySelector('.primary'),up=f.dataset.m==='up',email=$('#acMail').value.trim(),password=$('#acPass').value,t=b.textContent;if(b.disabled)return;b.disabled=true;b.textContent='One moment…';acBad('');
 try{const j=await acPost(AC_ID+(up?':signUp':':signInWithPassword'),JSON.stringify({email,password,returnSecureToken:true})),me={uid:j.localId,email:j.email||email,rt:j.refreshToken,id:j.idToken,sec:j.expiresIn},owner=ls('shells-owner');
  /* a new phone's settings give way to the account's */
  if(!up&&owner!==me.uid&&!acHas())S.setMod=0;
  if(owner===me.uid||!acHas())return await acEnter(me,!!owner&&owner!==me.uid);
  if(owner)return acAsk(me,'This phone has someone else’s progress','It will be replaced here by yours. Theirs stays in their account.',[['Use mine',true]]);
  if(up)return await acEnter(me,false);
  acAsk(me,'Keep this phone’s progress?','It can be added to your account, or left behind.',[['Add it to my account',false],['Only use my account',true]])}
 catch(e){acBad(e.message)}finally{if(b.isConnected){b.disabled=false;b.textContent=t}}};
let acNext=null;
function acAsk(me,t,p,l){acNext=me;openSheet(`<div class="acBox center"><h2>${t}</h2><p>${p}</p>${l.map(([x,wipe],i)=>`<button class="${i?'':'primary '}wide" data-a="acPick" data-w="${wipe?1:''}">${x}</button>`).join('')}<button class="plain wide" data-a="close">Cancel</button></div>`,'wordSheet')}
act.acPick=async(d,b)=>{const me=acNext;acNext=null;if(!me)return;b.disabled=true;b.textContent='One moment…';await acEnter(me,!!d.w)};
async function acEnter(me,wipe){clearTimeout(acTimer);if(acJob)await acJob;acWho={uid:me.uid,email:me.email};acTake(me.id,me.rt,me.sec);acSeen=acSent='';if(wipe)await acClear();ls('shells-owner',me.uid);const ok=await acSync();try{navigator.storage?.persist?.()}catch{}close();render(true);toast(ok?'You’re logged in. Progress is saved.':'You’re logged in, but nothing is saved online yet.')}
act.acForgot=async(d,b)=>{const email=$('#acMail').value.trim();if(!email)return acBad('Type your email first.');b.disabled=true;try{await acPost(AC_ID+':sendOobCode',JSON.stringify({requestType:'PASSWORD_RESET',email}))}catch(e){if(e.code!=='EMAIL_NOT_FOUND'){acBad(e.message);b.disabled=false;return}}acBad('');b.textContent='Check your email for a reset link'};
act.acOut=()=>openSheet(`<div class="acBox center"><h2>Log out?</h2><p>Your progress stays on this phone and in your account. New progress isn’t saved online until you log in again.</p><button class="primary wide" data-a="acOutGo">Log out</button><button class="plain wide" data-a="close">Cancel</button></div>`,'wordSheet');
act.acOutGo=async(d,b)=>{b.disabled=true;b.textContent='Saving first…';const ok=await acSync();if(!ok&&acIn()&&!d.sure){b.disabled=false;b.dataset.sure=1;b.textContent='Log out anyway';b.previousElementSibling.textContent='The latest progress could not be saved online. It stays on this phone.';return}
 clearTimeout(acTimer);acWho=acTok=null;acSeen=acSent=acSay='';acKeep();ls('shells-saved',null);close();render(true);toast('You’re logged out')};
act.acNow=async()=>{acTell('Saving…');toast(await acSync()?'Progress is saved':acSay||'Not saved yet')};
/* the box in Settings, and the line on Me */
const acWhen=()=>{const t=+ls('shells-saved');return t?'Saved '+new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}):'Not saved yet'};
const acBox=()=>!acOn?'':acIn()?`<h2>Account</h2><p class="acMail">${esc(acWho.email)}</p><p id="acState" role="status">${esc(acSay||acWhen())}</p><button class="wide" data-a="acNow">Save now</button><button class="plain wide" data-a="acOut">Log out</button>`:`<h2>Account</h2><p>${acWho?'Log in again to keep saving your progress online.':'Keep your progress safe and the same on every phone.'}</p><button class="primary wide" data-a="acLogin">Log in or create account</button>`;
const acRow=()=>!acOn||acIn()?'':`<button class="acRow" data-a="acLogin">${ic('cloud',24)}<span><b>Save your progress</b><small>Log in to keep it safe</small></span>${ic('right',19)}</button>`;
