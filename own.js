'use strict';
/* Recordings people shared earlier. Shells plays them, and can make your own private again. It never makes a
   Drive file public. */
const API_KEY=window.SHELLS_GOOGLE_API_KEY||'';
ownRows=s=>s.own&&syncable&&linked()?`<button class="row" data-a="stopOwn" data-id="${s.id}"><span>Stop sharing my recording</span></button>`:'';
const closeFile=id=>api(`${DRIVE}/files/${clean(id)}/permissions/anyoneWithLink`,{method:'DELETE'}).catch(e=>{if(e.status!==404)throw e});
act.stopOwn=async d=>{const s=song(d.id);try{if(!live())await signIn();await closeFile(s.driveId);s.own=false;await save();close();toast('Your recording is private again. Untick it in your Sheet to remove it from the list.')}catch(e){toast(e.message)}};
/* playing someone's shared recording */
function openOwn(x){let s=S.songs.find(o=>o.driveId===x.audio||o.remote===x.audio);if(!s){s={id:uid(),title:x.title,artist:x.artist,link:'',audio:'Shared recording',remote:x.audio,shared:x.id,est:false,lines:x.lyrics.map(([zh,en,t,e,c])=>({zh,en,t,e,...(c?{c}:{})}))};S.songs.push(s)}useSharedCover(s,x);save();go('karaoke',{id:s.id})}
const fromMyDrive=fetchAudio;
fetchAudio=async s=>{if(!s.remote)return fromMyDrive(s);
 /* your own linked songs stay on this device after the first download; other people's stay in memory only */
 const keep=!s.shared&&'linked:'+s.remote,had=keep&&await get(keep).catch(()=>null);if(had){remoteAudio.clear();remoteAudio.set(s.id,had);return true}
 if(!API_KEY)return false;toast('Loading the recording…');
 try{const r=await fetch(`${DRIVE}/files/${clean(s.remote)}?alt=media&key=${encodeURIComponent(API_KEY)}`);if(!r.ok)throw 0;const b=new Blob([await r.arrayBuffer()],{type:'audio/mpeg'});remoteAudio.clear();remoteAudio.set(s.id,b);if(keep)put(keep,b).catch(()=>{});if(!s.cover){await useFileCover(s,b);save()}return true}catch{toast('This recording is not available right now.');return false}};
