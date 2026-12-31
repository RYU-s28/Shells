'use strict';
/* Google Drive sync. Keeps one library file plus one file per song in a "Shells library" folder in the
   user's own Drive. The folder is found by a hidden tag, so it can be moved anywhere. Writing uses drive.file, which
   covers only files Shells made. drive.readonly is needed to notice songs someone puts in that folder by hand; Google
   has no permission for a single folder, so this code only ever asks for what is inside it. */
const DRIVE='https://www.googleapis.com/drive/v3', UPLOAD='https://www.googleapis.com/upload/drive/v3', SCOPE='https://www.googleapis.com/auth/drive.file',READ='https://www.googleapis.com/auth/drive.readonly';
const cid=window.SHELLS_GOOGLE_CLIENT_ID||'', syncable=!!cid&&!window.claude?.use;
const clean=id=>String(id).replace(/[^\w-]/g,'');
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
let DEV=ls('shells-dev');if(!DEV){DEV=uid();ls('shells-dev',DEV)}

/* ---------- change tracking: every save compares with the last one ---------- */
const LISTS=['songs','cards','playlists'], LOCAL=new Set(['mod','played','dur','plays']);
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
   if(!mine)S[l].push(x);else{const played=Math.max(mine.played||0,x.played||0),plays={...mine.plays};for(const[d,n]of Object.entries(x.plays||{}))plays[clean(d)]=Math.max(plays[clean(d)]||0,+n||0);if((x.mod||0)>(mine.mod||0)){for(const k in mine)delete mine[k];Object.assign(mine,x)}if(played)mine.played=played;if(Object.keys(plays).length)mine.plays=plays}}
  S[l]=S[l].filter(o=>!(S.del[o.id]&&S.del[o.id]>=(o.mod||0)))}
 /* the same word added on two devices becomes one card: the one studied more */
 const by=new Map();for(const c of S.cards){const o=by.get(c.zh);if(!o){by.set(c.zh,c);continue}const keep=c.reps>o.reps||(c.reps===o.reps&&c.id<o.id)?c:o,drop=keep===c?o:c;S.del[drop.id]=Date.now();by.set(c.zh,keep)}
 S.cards=S.cards.filter(c=>by.get(c.zh)===c);
 for(const[w,t]of Object.entries(r.knownAt||{}))if(Math.abs(t)>Math.abs(S.knownAt[w]||0))S.knownAt[w]=t;
 S.known=Object.keys(S.knownAt).filter(w=>S.knownAt[w]>0);
 if((r.setMod||0)>(S.setMod||0)){const look=S.set.look;Object.assign(S.set,r.set);if(!r.set?.lookV)S.set.look=look;S.setMod=r.setMod}
 for(const[d,n]of Object.entries(r.newDone||{}))S.newDone[d]=Math.max(S.newDone[d]||0,n);
 for(const[dev,days]of Object.entries(r.dev||{})){const m=S.dev[dev]??={};for(const d in days)if(!m[d]||days[d].rev>m[d].rev||['flash','sing','recall'].some(k=>days[d][k][1]>m[d][k][1]))m[d]=days[d]}
 const total={};for(const days of Object.values(S.dev))for(const d in days)addLog(total[d]??=blank(),days[d]);for(const d in S.log)delete S.log[d];Object.assign(S.log,total)}

/* ---------- Google sign-in ---------- */
let tok=null,busy=null,again=false,timer=0,client=null,onTok=()=>{},onFail=()=>{},status='';
try{const t=JSON.parse(sessionStorage.getItem('shells-tok')||'null');if(t?.exp>Date.now()+6e4)tok=t}catch{}
const linked=()=>ls('shells-drive')==='1', live=()=>tok&&tok.exp>Date.now()+3e4;
if(syncable){const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;document.head.append(s)}
const signIn=()=>new Promise((ok,no)=>{const g=window.google?.accounts?.oauth2;if(!g)return no(Error('Google sign-in has not loaded. Check your connection and try again.'));
 client??=g.initTokenClient({client_id:cid,scope:SCOPE+' '+READ,callback:r=>onTok(r),error_callback:()=>onFail(Error('Google sign-in was closed.'))});onFail=no;
 onTok=r=>{if(r.error)return no(Error('Google did not allow access.'));if(!g.hasGrantedAllScopes(r,SCOPE))return no(Error('Allow Shells to use its own Drive files, then try again.'));tok={t:r.access_token,all:!!g.hasGrantedAllScopes(r,READ),exp:Date.now()+(+r.expires_in||3600)*1000};try{sessionStorage.setItem('shells-tok',JSON.stringify(tok))}catch{}ls('shells-drive','1');ok()};
 client.requestAccessToken({prompt:linked()?'':'consent'})});
async function api(url,o={}){const r=await fetch(url,{...o,headers:{Authorization:'Bearer '+tok.t,...o.headers}});if(r.status===401){tok=null;try{sessionStorage.removeItem('shells-tok')}catch{}throw Error('Sign in to Google again to keep syncing.')}
 if(!r.ok){let why='';try{why=(await r.json()).error?.errors?.[0]?.reason||''}catch{}const e=Error(/storageQuota/i.test(why)?'Your Google Drive is full.':/accessNotConfigured/i.test(why)?'Turn on the Google Drive API in Google Cloud first.':'Google Drive did not respond as expected ('+r.status+').');e.status=r.status;throw e}return r}
const list=async q=>{let out=[],p='';do{const j=await(await api(`${DRIVE}/files?spaces=drive&pageSize=1000&orderBy=createdTime&fields=nextPageToken,files(id,name,version,mimeType,md5Checksum,appProperties)&q=${encodeURIComponent(q+' and trashed=false')}${p?'&pageToken='+encodeURIComponent(p):''}`)).json();out.push(...j.files);p=j.nextPageToken}while(p);return out};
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
/* songs put in the folder by hand: match each file to its song by name. s.ext marks a file Shells didn't make and so
   can't rename or replace. Files that fit no song on the path are added to Music. */
async function findSongs(dir){if(!tok?.all)return[];const all=(await list(`'${dir}' in parents`)).filter(f=>/^audio\//.test(f.mimeType||'')||/\.(mp3|m4a|wav|flac|aac)$/i.test(f.name)),hand=all.filter(f=>!f.appProperties?.shells),ids=new Set(all.map(f=>f.id));let n=0;
 for(const s of S.songs)if(s.ext&&!ids.has(s.driveId)&&!hasAudio(s)){s.audio=null;delete s.ext;delete s.driveId;delete s.driveV;delete s.audV;n++}
 const free=hand.filter(f=>!S.songs.some(s=>s.driveId===f.id)),pairs=[];for(const f of free)for(const c of PATH){const r=fits(c,f.name.replace(/\.[^.]+$/,''),{title:'',artist:''});if(r.p)pairs.push({f,c,p:r.p})}pairs.sort((a,b)=>b.p-a.p);const used=new Set(),link=(s,f)=>{used.add(f);s.audio=f.name;s.driveId=f.id;s.audV=s.driveV='h'+(f.md5Checksum||f.id);s.ext=1;n++};
 for(const{f,c}of pairs){if(used.has(f))continue;const s=savedOf(c);if(s?.audio){used.add(f);continue}link(ensureSong(c),f)}
 for(const f of free){if(used.has(f))continue;const id='d-'+clean(f.id);if(S.del?.[id]||song(id))continue;const p=parseLyrics('',f.name.replace(/^\d+[ ._-]+/,'')),s={id,title:p.title,artist:p.artist,link:'',lines:[],added:Date.now()};S.songs.push(s);link(s,f)}
 if(n)await save.quiet();return hand}
async function run(){say('Syncing…');const dir=await folder();let libs=await pull();
 const files=await list(prop('shells','audio')),byId=new Map([...files,...await findSongs(dir)].map(f=>[f.id,f]));let n=0;const failed=[];
 for(const s of[...S.songs]){if(!s.audio||s.remote)continue;const have=await get('audv:'+s.id);if(s.ext&&s.driveV===s.audV)continue;
  try{if(have===s.audV&&(s.driveV!==s.audV||!byId.has(s.driveId))){say(`Uploading ${s.title}…`);const b=await get('audio:'+s.id);if(!b)continue;const v=s.audV,id=byId.has(s.driveId)&&!s.ext?s.driveId:null;delete s.ext;const f=await upload({name:driveName(s),appProperties:{shells:'audio',song:s.id},...(id?{}:{parents:[dir]})},b,id);s.driveId=f.id;s.driveV=v;byId.set(f.id,{...f,name:driveName(s)});save.quiet();n++}
  else if(byId.has(s.driveId)&&byId.get(s.driveId).name!==driveName(s))await api(`${DRIVE}/files/${s.driveId}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:driveName(s)})});
  /* a song that isn't here yet is downloaded when it is tapped; one that was replaced elsewhere is refreshed now */
  if(have&&have!==s.audV&&s.driveV===s.audV&&byId.has(s.driveId)){say(`Downloading ${s.title}…`);await getAudio(s);n++}}catch(e){if(!tok||/full/.test(e.message))throw e;failed.push(s.title)}}
 n+=await saveLyricFiles(dir);n+=await syncBooks(dir);
 /* write the library last, merging again if another device wrote meanwhile */
 for(let i=0;i<4;i++){const now=await list(prop('shells','library'));if(now.map(f=>f.id+f.version).join()!==libs.map(f=>f.id+f.version).join()){libs=await pull();continue}break}
 track();await upload({name:'shells-library.json',appProperties:{shells:'library'},...(libs[0]?{}:{parents:[dir]})},new Blob([libraryJSON()],{type:'application/json'}),libs[0]?.id);
 for(const f of libs.slice(1))await trash(f.id);
 for(const f of files){const id=f.appProperties?.song;if(id&&S.del[id]&&!song(id))await trash(f.id)}
 for(const id in S.del)if(!song(id)&&await get('audv:'+id)){await del('audio:'+id);await del('audv:'+id);hereAudio.delete(id)}
 await store();const at=new Date();ls('shells-synced',String(+at));say(failed.length?`Could not sync the audio for ${failed.join(', ')}. It will try again next time.`:'Synced at '+at.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}));return n}
/* every song's lyrics as a plain .lrc file beside the song, so they can be used outside Shells too. The app itself
   reads lyrics from the library file; these are written only when the text or the line times change. */
const lrcText=s=>`[ti:${s.title}]\n[ar:${s.artist||''}]\n`+stampText(s)+'\n',textKey=t=>{let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return String(h)};
async function saveLyricFiles(dir){const files=await list(prop('shells','lyrics')),by=new Map(files.map(f=>[f.appProperties?.song,f]));let n=0;
 for(const s of[...S.songs]){if(!s.audio||s.shared||s.lines.length<3)continue;const text=lrcText(s),key=textKey(text),f=by.get(s.id);if(f?.appProperties.key===key)continue;say(`Saving lyrics for ${s.title}…`);
  try{await upload({name:driveName(s).replace(/\.\w+$/,'')+'.lrc',mimeType:'text/plain',appProperties:{shells:'lyrics',song:s.id,key},...(f?{}:{parents:[dir]})},new Blob([text],{type:'text/plain'}),f?.id);n++}catch(e){if(!tok||/full/.test(e.message))throw e}}
 for(const f of files){const id=f.appProperties?.song;if(id&&S.del[id]&&!song(id))await trash(f.id)}return n}
const trash=id=>api(`${DRIVE}/files/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:'{"trashed":true}'});
const calm=()=>!['edit','tap','sing','session','recall','talk'].includes(R.v)&&!$('#dlg').open&&M.paused&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
async function sync(loud){if(!syncable||!live()||copying)return;if(R.v==='edit'||R.v==='tap'){again=true;return}if(busy){again=true;return busy}clearTimeout(timer);
 busy=(async()=>{try{await run();if(loud)toast('Your library is synced')}catch(e){say(e.message==='Failed to fetch'?'You are offline. Changes are kept here until you sync.':e.message);if(loud)toast(status)}})();await busy;busy=null;if(calm())render(true);if(again){again=false;later()}}
const later=()=>{if(!syncable||!linked()||!live())return;clearTimeout(timer);timer=setTimeout(()=>sync(),4000)};
save.after=later;
act.sync=async()=>{try{if(!live())await signIn();toast('Syncing with Google Drive…');await sync(true)}catch(e){toast(e.message);say(e.message)}};
act.unlink=()=>{const t=tok?.t;tok=null;ls('shells-drive',null);try{sessionStorage.removeItem('shells-tok')}catch{}if(t)window.google?.accounts?.oauth2?.revoke(t);render(true);toast('Drive disconnected. Your songs stay here and in Drive.')};
syncBox=()=>{if(window.claude?.use)return'';if(!cid)return'<h2>Google Drive sync</h2><p>Not set up yet. The README explains how to add a Google client ID.</p>';const at=+ls('shells-synced');
 return`<h2>Google Drive sync</h2><p id="syncState" role="status">${esc(status||(linked()?(at?'Last synced '+new Date(at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}):'Connected'):'Songs you put in your Shells library folder show up by themselves, and your progress is the same on every device.'))}</p><button class="${linked()?'':'primary '}wide" data-a="sync">${linked()?'Sync now':'Connect Google Drive'}</button>${linked()?'<button class="plain wide" data-a="unlink">Disconnect</button>':''}<p><small>Files go in a Shells library folder in your Drive. You can move that folder anywhere, and put songs in it yourself. Google’s permission covers all of your Drive because there is none for a single folder, but Shells only looks inside that one.</small></p><h2>Set up another phone</h2><p>For someone who shouldn’t have to log in. Open Shells on their phone, tap this and sign in once. Shells copies the songs, then signs itself out.</p><button class="wide" data-a="copyPhone">Copy songs to this phone</button>`};
fetchAudio=async s=>{if(!s.driveId||!live())return false;return downloadSong(s)};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&linked()&&live()&&calm()&&Date.now()-(+ls('shells-synced')||0)>6e4)sync()});
afterStart=()=>{if(linked()&&live())sync()};
/* ---------- getting songs ---------- */
act.connect=()=>{if(!syncable)return go('music');openSheet(`<div class="center songCard"><div class="crabBox">${crab('mic')}</div><h2 style="--n:9">Get your songs</h2><button class="primary wide" data-a="connectMine">This is my phone</button><p class="tight"><small>Stays connected. New songs in your folder show up by themselves.</small></p><button class="wide" data-a="copyPhone">Set up someone else’s phone</button><p class="tight"><small>Sign in once with the account that has the songs. Shells copies them here and signs out.</small></p></div>`,'wordSheet songSheet')};
act.connectMine=async(d,b)=>{if(b)b.disabled=true;try{if(!live()||!tok.all)await signIn();if(!tok.all)toast('Shells can’t see songs you added by hand. Tick the box to view your Drive files next time.');close();toast('Finding your songs…');await sync(true)}catch(e){toast(e.message);if(b)b.disabled=false}};
/* songs, lyrics and timing only: no cards, streaks or settings from the account's owner */
let copying=false;
act.copyPhone=async()=>{if(copying||!syncable)return;copying=true;const was=linked(),draw=(t,p)=>{if(!$('#copyBox')&&$('#dlg').open===false)return;if(!$('#copyBox'))openSheet('<div class="center songCard" id="copyBox"></div>','wordSheet songSheet');$('#copyBox').innerHTML=`<div class="crabBox">${crab('mic')}</div><h2 style="--n:9">${t}</h2>${p==null?'':`<div class="dlBar"><i style="transform:translateX(${p*100-100}%)"></i></div><p><small>Keep this page open.</small></p>`}`};
 try{await signIn();openSheet('<div class="center songCard" id="copyBox"></div>','wordSheet songSheet');draw('Finding songs…',0);const dir=await folder();
  for(const l of await list(prop('shells','library'))){const r=await(await api(`${DRIVE}/files/${l.id}?alt=media`)).json();merge({songs:(r.songs||[]).map(({played,plays,fav,...s})=>s)})}await findSongs(dir);await syncBooks(dir,true).catch(()=>{});await store();
  const want=S.songs.filter(s=>s.driveId&&!s.remote&&!hasAudio(s));let n=0;const bad=[];for(const s of want){draw(`${n+1} of ${want.length}`,n/want.length);try{await getAudio(s,p=>{const i=$('#copyBox .dlBar i');if(i&&p!=null)i.style.transform=`translateX(${(n+p)/want.length*100-100}%)`})}catch(e){if(e.name==='QuotaExceededError')throw Error('This phone is out of space. The songs copied so far are ready.');bad.push(s.title)}n++}
  await save.quiet();try{navigator.storage?.persist?.()}catch{}const got=S.songs.filter(hasAudio).length;if($('#dlg').open){draw(bad.length?`${got} songs ready`:'All set!');$('#copyBox').insertAdjacentHTML('beforeend',`<p>${got} ${got===1?'song is':'songs are'} on this phone. No login needed from now on.${bad.length?` These didn’t copy: ${bad.map(esc).join(', ')}.`:''}</p><button class="primary wide" data-a="copyDone">Start singing</button>`)}}
 catch(e){toast(e.message==='Failed to fetch'?'You seem to be offline.':e.message);if($('#copyBox'))close()}
 /* forget the login here without cutting off the owner's other devices */
 finally{copying=false;if(!was){tok=null;ls('shells-drive',null);ls('shells-synced',null);try{sessionStorage.removeItem('shells-tok')}catch{}}}};
act.copyDone=()=>{close();go('home');prepAll()};
