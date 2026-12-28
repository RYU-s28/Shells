'use strict';
/* Sharing a recording you made yourself. The MP3 stays in your Drive and only that one file is opened to
   the public. Everyone else streams it through the Drive API with a site-restricted key, without a login. */
const API_KEY=window.SHELLS_GOOGLE_API_KEY||'';
const canOwn=s=>!!(SHARED_URL&&API_KEY&&syncable&&linked()&&s.audio&&!s.remote);
ownRows=s=>!canOwn(s)?'':s.own?`<button class="row" data-a="stopOwn" data-id="${s.id}"><span>Stop sharing my recording</span></button>`:`<button class="row" data-a="own" data-id="${s.id}"><span>Share my own recording</span></button>`;
act.own=d=>{const s=song(d.id);openSheet(`<h2>Share your recording of ${esc(show(s.title))}?</h2><p>Once it is approved, anyone can play this audio file and read its lyrics without logging in. Playing a file also makes it possible to save it. The rest of your Drive stays private.</p>
<label class="keepStarts"><input id="ownOk" type="checkbox">I made this recording and its lyrics, or I have permission to share them</label><p id="ownNote" role="status"></p><div class="grid"><button data-a="close">Cancel</button><button class="primary" id="ownGo" data-a="ownNow" data-id="${s.id}" disabled>Share</button></div>`);$('#ownOk').onchange=e=>$('#ownGo').disabled=!e.target.checked};
/* does a released song have this title and artist, or these lyrics? */
const plain=t=>t2s(String(t||'')).toLowerCase().replace(/[(（\[【].*?[)）\]】]/g,'').replace(/[^\p{L}\p{N}]/gu,'');
async function releasedMatch(s){const mine=new Set(s.lines.map(l=>plain(l.zh)).filter(l=>l.length>3)),name=plain(s.title),by=plain(s.artist),bare=t=>t2s(String(t||'')).replace(/[(（\[【].*?[)）\]】]/g,'').trim(),seen=new Map();
 const file=bare((s.audio||'').replace(/\.\w+$/,''));for(const q of new Set([bare(s.title),bare(s.artist),bare(s.title+' '+s.artist),file].filter(Boolean))){for(const x of await lrclib({q}))seen.set(x.id,x);await pause(250)}
 for(const x of seen.values()){const t=plain(x.trackName),a=plain(x.artistName);if(by&&a&&(a.includes(by)||by.includes(a))&&t===name||by&&t===by&&a===name)return x;
  if(mine.size){const theirs=new Set(parseLyrics(x.syncedLyrics||x.plainLyrics||'').lines.map(l=>plain(l.zh)));let n=0;for(const l of mine)if(theirs.has(l))n++;if(n>=3&&n/mine.size>=.3)return x}}return null}
const openFile=id=>api(`${DRIVE}/files/${clean(id)}/permissions`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"type":"anyone","role":"reader"}'});
const closeFile=id=>api(`${DRIVE}/files/${clean(id)}/permissions/anyoneWithLink`,{method:'DELETE'}).catch(e=>{if(e.status!==404)throw e});
act.ownNow=async(d,b)=>{const s=song(d.id),say2=t=>{const e=$('#ownNote');if(e)e.textContent=t};if(!$('#ownOk')?.checked)return;b.disabled=true;let opened=false;
 try{if(!live())await signIn();say2('Checking that this isn’t a released song…');let hit;try{hit=await releasedMatch(s)}catch{throw Error('The check could not finish. Try again in a minute.')}
  if(hit)throw Error(`This matches a released song: ${show(toTrad(hit.trackName))} by ${hit.artistName}. Add its YouTube link and use Suggest for everyone instead.`);
  if(!s.driveId||s.driveV!==s.audV){say2('Saving the file to your Drive…');await sync();if(!s.driveId||s.driveV!==s.audV)throw Error('The file is not in your Drive yet. Sync, then try again.')}
  say2('Sharing…');await openFile(s.driveId);opened=true;
  const r=await(await fetch(SHARED_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({own:true,audio:s.driveId,title:s.title,artist:s.artist||'',words:songWords(s).sort(),times:[],lyrics:s.lines.map(l=>[l.zh,l.en||'',l.t??null,l.e??null]),web:''})})).json();
  if(!r.ok&&r.error!=='exists')throw Error({full:'Too many songs are waiting right now. Try again tomorrow.',long:'These lyrics are too long to share.'}[r.error]||'The song could not be sent. Try again.');
  s.own=true;await save();close();toast('Sent. It appears for everyone once it is approved.')}
 catch(e){if(opened)await closeFile(s.driveId).catch(()=>{});say2(e.message==='Failed to fetch'?'You seem to be offline. Nothing was shared.':e.message);b.disabled=false}};
act.stopOwn=async d=>{const s=song(d.id);try{if(!live())await signIn();await closeFile(s.driveId);s.own=false;await save();close();toast('Your recording is private again. Untick it in your Sheet to remove it from the list.')}catch(e){toast(e.message)}};
/* playing someone's shared recording */
function openOwn(x){let s=S.songs.find(o=>o.driveId===x.audio||o.remote===x.audio);if(!s){s={id:uid(),title:x.title,artist:x.artist,link:'',audio:'Shared recording',remote:x.audio,shared:x.id,est:false,lines:x.lyrics.map(([zh,en,t,e])=>({zh,en,t,e}))};S.songs.push(s);save()}go('karaoke',{id:s.id})}
const fromMyDrive=fetchAudio;
fetchAudio=async s=>{if(!s.remote)return fromMyDrive(s);if(!API_KEY)return false;toast('Loading the recording…');
 try{const r=await fetch(`${DRIVE}/files/${clean(s.remote)}?alt=media&key=${encodeURIComponent(API_KEY)}`);if(!r.ok)throw 0;const b=new Blob([await r.arrayBuffer()],{type:'audio/mpeg'});remoteAudio.clear();remoteAudio.set(s.id,b);if(!s.cover){await useFileCover(s,b);save()}return true}catch{toast('This recording is not available right now.');return false}};
