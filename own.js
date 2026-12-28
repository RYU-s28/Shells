'use strict';
/* Sharing a recording you made yourself. The MP3 stays in your Drive and only that one file is opened to
   the public. Everyone else streams it through the Drive API with a site-restricted key, without a login. */
const API_KEY=window.SHELLS_GOOGLE_API_KEY||'';
const canOwn=s=>!!(SHARED_URL&&API_KEY&&syncable&&linked()&&s.audio&&!s.remote);
ownRows=s=>!canOwn(s)?'':s.own?`<button class="row" data-a="stopOwn" data-id="${s.id}"><span>Stop sharing my recording</span></button>`:`<button class="row" data-a="own" data-id="${s.id}"><span>Share my own recording</span></button>`;
act.own=d=>{const s=song(d.id);openSheet(`<h2>Share your recording of ${esc(show(s.title))}?</h2><p>Anyone will be able to play this file once it’s approved.</p>
<label class="keepStarts"><input id="ownOk" type="checkbox">I confirm that I own or have permission to share this recording.</label><p id="ownNote" role="status"></p><div class="grid"><button data-a="close">Cancel</button><button class="primary" id="ownGo" data-a="ownNow" data-id="${s.id}" disabled>Share</button></div>`);$('#ownOk').onchange=e=>$('#ownGo').disabled=!e.target.checked};
const openFile=id=>api(`${DRIVE}/files/${clean(id)}/permissions`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"type":"anyone","role":"reader"}'});
const closeFile=id=>api(`${DRIVE}/files/${clean(id)}/permissions/anyoneWithLink`,{method:'DELETE'}).catch(e=>{if(e.status!==404)throw e});
act.ownNow=async(d,b)=>{const s=song(d.id),say2=t=>{const e=$('#ownNote');if(e)e.textContent=t};if(!$('#ownOk')?.checked)return;b.disabled=true;let opened=false;
 try{if(!live())await signIn();
  if(!s.driveId||s.driveV!==s.audV){say2('Saving the file to your Drive…');await sync();if(!s.driveId||s.driveV!==s.audV)throw Error('The file is not in your Drive yet. Sync, then try again.')}
  say2('Sharing…');await openFile(s.driveId);opened=true;
  const r=await(await fetch(SHARED_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({own:true,audio:s.driveId,title:s.title,artist:s.artist||'',cover:await smallCover(s),words:songWords(s).sort(),times:[],lyrics:s.lines.map(l=>[l.zh,l.en||'',l.t??null,l.e??null,l.c||null]),web:''})})).json();
  if(!r.ok&&r.error!=='exists')throw Error({full:'No more songs can be shared right now. Try again tomorrow.',long:'These lyrics are too long to share.'}[r.error]||'The song could not be sent. Try again.');
  s.own=true;await save();close();loadShared();toast(r.error==='exists'?'This recording was already added.':sentNote(r))}
 catch(e){if(opened)await closeFile(s.driveId).catch(()=>{});say2(e.message==='Failed to fetch'?'You seem to be offline. Nothing was shared.':e.message);b.disabled=false}};
act.stopOwn=async d=>{const s=song(d.id);try{if(!live())await signIn();await closeFile(s.driveId);s.own=false;await save();close();toast('Your recording is private again. Untick it in your Sheet to remove it from the list.')}catch(e){toast(e.message)}};
/* playing someone's shared recording */
function openOwn(x){let s=S.songs.find(o=>o.driveId===x.audio||o.remote===x.audio);if(!s){s={id:uid(),title:x.title,artist:x.artist,link:'',audio:'Shared recording',remote:x.audio,shared:x.id,est:false,lines:x.lyrics.map(([zh,en,t,e,c])=>({zh,en,t,e,...(c?{c}:{})}))};S.songs.push(s)}useSharedCover(s,x);save();go('karaoke',{id:s.id})}
const fromMyDrive=fetchAudio;
fetchAudio=async s=>{if(!s.remote)return fromMyDrive(s);if(!API_KEY)return false;toast('Loading the recording…');
 try{const r=await fetch(`${DRIVE}/files/${clean(s.remote)}?alt=media&key=${encodeURIComponent(API_KEY)}`);if(!r.ok)throw 0;const b=new Blob([await r.arrayBuffer()],{type:'audio/mpeg'});remoteAudio.clear();remoteAudio.set(s.id,b);if(!s.cover){await useFileCover(s,b);save()}return true}catch{toast('This recording is not available right now.');return false}};
