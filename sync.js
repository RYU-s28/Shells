'use strict';
/* Google Drive sync. Keeps one library file plus one file per song in a "Shells library" folder in the
   user's own Drive. Files are found by a hidden tag, so the folder can be moved anywhere. The drive.file scope lets the app see only the files it made itself. */
const DRIVE='https://www.googleapis.com/drive/v3', UPLOAD='https://www.googleapis.com/upload/drive/v3', SCOPE='https://www.googleapis.com/auth/drive.file';
const cid=window.SHELLS_GOOGLE_CLIENT_ID||'', syncable=!!cid&&!window.claude?.use;
const clean=id=>String(id).replace(/[^\w-]/g,'');
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
let DEV=ls('shells-dev');if(!DEV){DEV=uid();ls('shells-dev',DEV)}

/* ---------- change tracking: every save compares with the last one ---------- */
const LISTS=['songs','cards','playlists'], LOCAL=new Set(['mod','played','dur']);
const print=o=>JSON.stringify(Object.keys(o).sort().filter(k=>!LOCAL.has(k)).map(k=>[k,o[k]]));
let snap=null;
const takeSnap=()=>{snap={known:new Set(S.known),set:JSON.stringify(S.set),log:JSON.parse(JSON.stringify(S.log))};for(const l of LISTS)snap[l]=new Map(S[l].map(o=>[o.id,print(o)]))};
const addLog=(to,from,sign=1)=>{to.rev=(to.rev||0)+sign*from.rev;for(const k of['flash','sing','recall']){to[k]??=[0,0];to[k][0]+=sign*(from[k]?.[0]||0);to[k][1]+=sign*(from[k]?.[1]||0)}return to};
const blank=()=>({rev:0,flash:[0,0],sing:[0,0],recall:[0,0]});
track=()=>{if(!snap)return;const now=Date.now();S.del??={};S.knownAt??={};S.dev??={};
 for(const l of LISTS){const ids=new Set();for(const o of S[l]){ids.add(o.id);if(snap[l].get(o.id)!==print(o)){o.mod=now;delete S.del[o.id]}}for(const id of snap[l].keys())if(!ids.has(id))S.del[id]=now}
 const kn=new Set(S.known);for(const w of kn)if(!snap.known.has(w))S.knownAt[w]=now;for(const w of snap.known)if(!kn.has(w))S.knownAt[w]=-now;
 if(JSON.stringify(S.set)!==snap.set)S.setMod=now;
 const mine=S.dev[DEV]??={};for(const d in S.log){const was=snap.log[d];if(JSON.stringify(was)!==JSON.stringify(S.log[d])){const own=mine[d]??=blank();addLog(own,S.log[d]);if(was)addLog(own,was,-1)}}
 takeSnap()};
primeSync=async()=>{const base=fresh(),known=S.dev;S.del??={};S.knownAt??={};S.dev??={};
 for(const l of LISTS)for(const o of S[l])if(o.mod===undefined){const f=base[l].find(x=>x.id===o.id);const same=f&&print({...f,added:0,link:0})===print({...o,added:0,link:0});o.mod=same?0:Date.now()}
 for(const w of S.known)S.knownAt[w]??=Date.now();
 if(!known)S.dev[DEV]=JSON.parse(JSON.stringify(S.log));
 for(const s of S.songs)if(s.audio&&!s.audV&&!s.remote){s.audV=uid();s.mod=Date.now();await put('audv:'+s.id,s.audV)}
 takeSnap()};

/* ---------- merge: newest edit wins per song, card and playlist ---------- */
function merge(r){S.del??={};S.knownAt??={};S.dev??={};
 for(const[id,t]of Object.entries(r.del||{}))S.del[clean(id)]=Math.max(S.del[clean(id)]||0,+t||0);
 for(const l of LISTS){for(const x of r[l]||[]){x.id=clean(x.id);if(l==='playlists')x.songs=(x.songs||[]).map(clean);const mine=S[l].find(o=>o.id===x.id);
   if(!mine)S[l].push(x);else{const played=Math.max(mine.played||0,x.played||0);if((x.mod||0)>(mine.mod||0)){for(const k in mine)delete mine[k];Object.assign(mine,x)}if(played)mine.played=played}}
  S[l]=S[l].filter(o=>!(S.del[o.id]&&S.del[o.id]>=(o.mod||0)))}
 /* the same word added on two devices becomes one card: the one studied more */
 const by=new Map();for(const c of S.cards){const o=by.get(c.zh);if(!o){by.set(c.zh,c);continue}const keep=c.reps>o.reps||(c.reps===o.reps&&c.id<o.id)?c:o,drop=keep===c?o:c;S.del[drop.id]=Date.now();by.set(c.zh,keep)}
 S.cards=S.cards.filter(c=>by.get(c.zh)===c);
 for(const[w,t]of Object.entries(r.knownAt||{}))if(Math.abs(t)>Math.abs(S.knownAt[w]||0))S.knownAt[w]=t;
 S.known=Object.keys(S.knownAt).filter(w=>S.knownAt[w]>0);
 if((r.setMod||0)>(S.setMod||0)){Object.assign(S.set,r.set);S.setMod=r.setMod}
 for(const[d,n]of Object.entries(r.newDone||{}))S.newDone[d]=Math.max(S.newDone[d]||0,n);
 for(const[dev,days]of Object.entries(r.dev||{})){const m=S.dev[dev]??={};for(const d in days)if(!m[d]||days[d].rev>m[d].rev||['flash','sing','recall'].some(k=>days[d][k][1]>m[d][k][1]))m[d]=days[d]}
 const total={};for(const days of Object.values(S.dev))for(const d in days)addLog(total[d]??=blank(),days[d]);for(const d in S.log)delete S.log[d];Object.assign(S.log,total)}

/* ---------- Google sign-in ---------- */
let tok=null,busy=null,again=false,timer=0,client=null,onTok=()=>{},onFail=()=>{},status='';
try{const t=JSON.parse(sessionStorage.getItem('shells-tok')||'null');if(t?.exp>Date.now()+6e4)tok=t}catch{}
const linked=()=>ls('shells-drive')==='1', live=()=>tok&&tok.exp>Date.now()+3e4;
if(syncable){const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;document.head.append(s)}
const signIn=()=>new Promise((ok,no)=>{const g=window.google?.accounts?.oauth2;if(!g)return no(Error('Google sign-in has not loaded. Check your connection and try again.'));
 client??=g.initTokenClient({client_id:cid,scope:SCOPE,callback:r=>onTok(r),error_callback:()=>onFail(Error('Google sign-in was closed.'))});onFail=no;
 onTok=r=>{if(r.error)return no(Error('Google did not allow access.'));if(!g.hasGrantedAllScopes(r,SCOPE))return no(Error('Allow Shells to use its own Drive files, then try again.'));tok={t:r.access_token,exp:Date.now()+(+r.expires_in||3600)*1000};try{sessionStorage.setItem('shells-tok',JSON.stringify(tok))}catch{}ls('shells-drive','1');ok()};
 client.requestAccessToken({prompt:linked()?'':'consent'})});
async function api(url,o={}){const r=await fetch(url,{...o,headers:{Authorization:'Bearer '+tok.t,...o.headers}});if(r.status===401){tok=null;try{sessionStorage.removeItem('shells-tok')}catch{}throw Error('Sign in to Google again to keep syncing.')}
 if(!r.ok){let why='';try{why=(await r.json()).error?.errors?.[0]?.reason||''}catch{}const e=Error(/storageQuota/i.test(why)?'Your Google Drive is full.':/accessNotConfigured/i.test(why)?'Turn on the Google Drive API in Google Cloud first.':'Google Drive did not respond as expected ('+r.status+').');e.status=r.status;throw e}return r}
const list=async q=>{let out=[],p='';do{const j=await(await api(`${DRIVE}/files?spaces=drive&pageSize=1000&orderBy=createdTime&fields=nextPageToken,files(id,name,version,appProperties)&q=${encodeURIComponent(q+' and trashed=false')}${p?'&pageToken='+encodeURIComponent(p):''}`)).json();out.push(...j.files);p=j.nextPageToken}while(p);return out};
const prop=(k,v)=>`appProperties has { key='${k}' and value='${v}' }`;
/* resumable upload, sent in one request; id updates an existing file */
async function upload(meta,blob,id){const type=blob.type||'application/octet-stream',r=await api(`${UPLOAD}/files${id?'/'+id:''}?uploadType=resumable&fields=id,version`,{method:id?'PATCH':'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':type,'X-Upload-Content-Length':String(blob.size)},body:JSON.stringify(meta)});return(await api(r.headers.get('Location'),{method:'PUT',headers:{'Content-Type':type},body:blob})).json()}
async function folder(){const f=await list(prop('shells','folder'));if(f[0])return f[0].id;return(await(await api(`${DRIVE}/files?fields=id`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Shells library',mimeType:'application/vnd.google-apps.folder',appProperties:{shells:'folder'}})})).json()).id}

/* ---------- sync ---------- */
const say=t=>{status=t;const e=$('#syncState');if(e)e.textContent=t};
const store=()=>{takeSnap();return put('state',JSON.parse(JSON.stringify(S)))};
const libraryJSON=()=>{const{last,...x}=S;return JSON.stringify(x)};
async function pull(){const libs=await list(prop('shells','library'));for(const l of libs){const r=await(await api(`${DRIVE}/files/${l.id}?alt=media`)).json();if(!Array.isArray(r.songs)||!Array.isArray(r.cards))throw Error('The library file in Drive could not be read.');track();merge(r);await store()}return libs}
/* reads the file piece by piece so the person can see how far it is */
async function getAudio(s,tell){const r=await api(`${DRIVE}/files/${clean(s.driveId)}?alt=media`),all=+r.headers.get('Content-Length')||0;let b;
 if(tell&&r.body?.getReader){const rd=r.body.getReader(),bits=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;bits.push(value);n+=value.length;tell(all?Math.min(1,n/all):null,n)}b=new Blob(bits,{type:r.headers.get('Content-Type')||'audio/mpeg'})}else b=await r.blob();
 await put('audio:'+s.id,b);await put('audv:'+s.id,s.driveV);hereAudio.add(s.id);if(loaded===s.id&&A.paused)loaded=null}
/* songs on the path are numbered in Drive, like "01 月亮代表我的心.mp3", so they sort in order */
const driveName=s=>{const c=placeOf(s),ext=(String(s.audio).match(/\.\w+$/)||['.mp3'])[0];return(c&&c.zone!=='more'?String(c.n).padStart(2,'0')+' '+c.title:s.title)+ext};
async function run(){say('Syncing…');const dir=await folder();let libs=await pull();
 const files=await list(prop('shells','audio')),byId=new Map(files.map(f=>[f.id,f]));let n=0;const failed=[];
 for(const s of[...S.songs]){if(!s.audio||s.remote)continue;const have=await get('audv:'+s.id);
  try{if(have===s.audV&&(s.driveV!==s.audV||!byId.has(s.driveId))){say(`Uploading ${s.title}…`);const b=await get('audio:'+s.id);if(!b)continue;const v=s.audV,id=byId.has(s.driveId)?s.driveId:null;const f=await upload({name:driveName(s),appProperties:{shells:'audio',song:s.id},...(id?{}:{parents:[dir]})},b,id);s.driveId=f.id;s.driveV=v;byId.set(f.id,{...f,name:driveName(s)});save.quiet();n++}
  else if(byId.has(s.driveId)&&byId.get(s.driveId).name!==driveName(s))await api(`${DRIVE}/files/${s.driveId}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:driveName(s)})});
  /* a song that isn't here yet is downloaded when it is tapped; one that was replaced elsewhere is refreshed now */
  if(have&&have!==s.audV&&s.driveV===s.audV&&byId.has(s.driveId)){say(`Downloading ${s.title}…`);await getAudio(s);n++}}catch(e){if(!tok||/full/.test(e.message))throw e;failed.push(s.title)}}
 /* write the library last, merging again if another device wrote meanwhile */
 for(let i=0;i<4;i++){const now=await list(prop('shells','library'));if(now.map(f=>f.id+f.version).join()!==libs.map(f=>f.id+f.version).join()){libs=await pull();continue}break}
 track();await upload({name:'shells-library.json',appProperties:{shells:'library'},...(libs[0]?{}:{parents:[dir]})},new Blob([libraryJSON()],{type:'application/json'}),libs[0]?.id);
 for(const f of libs.slice(1))await trash(f.id);
 for(const f of files){const id=f.appProperties?.song;if(id&&S.del[id]&&!song(id))await trash(f.id)}
 for(const id in S.del)if(!song(id)&&await get('audv:'+id)){await del('audio:'+id);await del('audv:'+id);hereAudio.delete(id)}
 await store();const at=new Date();ls('shells-synced',String(+at));say(failed.length?`Could not sync the audio for ${failed.join(', ')}. It will try again next time.`:'Synced at '+at.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}));return n}
const trash=id=>api(`${DRIVE}/files/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:'{"trashed":true}'});
const calm=()=>!['edit','tap','session','recall','talk'].includes(R.v)&&!$('#dlg').open&&M.paused&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
async function sync(loud){if(!syncable||!live())return;if(R.v==='edit'||R.v==='tap'){again=true;return}if(busy){again=true;return busy}clearTimeout(timer);
 busy=(async()=>{try{await run();if(loud)toast('Your library is synced')}catch(e){say(e.message==='Failed to fetch'?'You are offline. Changes are kept here until you sync.':e.message);if(loud)toast(status)}})();await busy;busy=null;if(calm())render(true);if(again){again=false;later()}}
const later=()=>{if(!syncable||!linked()||!live())return;clearTimeout(timer);timer=setTimeout(()=>sync(),4000)};
save.after=later;
act.sync=async()=>{try{if(!live())await signIn();toast('Syncing with Google Drive…');await sync(true)}catch(e){toast(e.message);say(e.message)}};
act.unlink=()=>{const t=tok?.t;tok=null;ls('shells-drive',null);try{sessionStorage.removeItem('shells-tok')}catch{}if(t)window.google?.accounts?.oauth2?.revoke(t);render(true);toast('Drive disconnected. Your songs stay here and in Drive.')};
syncBox=()=>{if(window.claude?.use)return'';if(!cid)return'<h2>Google Drive sync</h2><p>Not set up yet. The README explains how to add a Google client ID.</p>';const at=+ls('shells-synced');
 return`<h2>Google Drive sync</h2><p id="syncState" role="status">${esc(status||(linked()?(at?'Last synced '+new Date(at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}):'Connected'):'Keep songs, lyrics, cards and progress the same on every device.'))}</p><button class="${linked()?'':'primary '}wide" data-a="sync">${linked()?'Sync now':'Connect Google Drive'}</button>${linked()?'<button class="plain wide" data-a="unlink">Disconnect</button>':''}<p><small>Files go in a Shells library folder in your Drive. You can move that folder anywhere. Shells can only see files it made.</small></p>`};
syncHint=()=>syncable&&linked()&&!live()?'<button class="wide" data-a="sync">Sync with Google Drive</button>':'';
fetchAudio=async s=>{if(!s.driveId||!live())return false;return downloadSong(s)};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&linked()&&live()&&calm()&&Date.now()-(+ls('shells-synced')||0)>6e4)sync()});
afterStart=()=>{if(linked()&&live())sync()};
