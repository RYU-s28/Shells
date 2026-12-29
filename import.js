'use strict';
/* Import songs: pick many files, check which song each one is, then save them here (and to Drive when connected).
   Lyrics and word times are found one song after another, and the list says which songs still need a hand. */
const tagText=(b,enc)=>{let s;if(enc===1||enc===2){const be=enc===2?!(b[0]===255&&b[1]===254):b[0]===254&&b[1]===255;s=new TextDecoder(be?'utf-16be':'utf-16le').decode(b)}else if(enc===3)s=new TextDecoder().decode(b);
 else{/* old Chinese files often hold GBK or Big5 here while claiming Latin letters */const hi=b.some(x=>x>127);s='';if(hi)for(const c of['utf-8','gb18030','big5'])try{const t=new TextDecoder(c,{fatal:true}).decode(b);if(HAN.test(t)||c==='utf-8'){s=t;break}}catch{}s||=new TextDecoder('latin1').decode(b)}return s.replace(/^\uFEFF/,'').split('\0')[0].trim()};
async function fileTags(f){const out={title:'',artist:''};try{const h=await bytesOf(f,0,12);
 if(chars(h,0,3)==='ID3'){const v=h[3],size=u28(h,6);let b=await bytesOf(f,10,10+Math.min(size,ART_MAX));if(h[5]&128&&v<4)b=resync(b);let i=h[5]&64&&v>2?v===4?u28(b,0):u32(b,0)+4:0;const hd=v===2?6:10;
  while(i+hd<=b.length&&b[i]){const id=chars(b,i,v===2?3:4),n=v===2?b[i+3]<<16|b[i+4]<<8|b[i+5]:v===4?u28(b,i+4):u32(b,i+4);i+=hd;if(!n||i+n>b.length)break;const k={TIT2:'title',TT2:'title',TPE1:'artist',TP1:'artist'}[id];if(k)out[k]=tagText(b.subarray(i+1,i+n),b[i]);i+=n}}
 else if(chars(h,4,4)==='ftyp')for(const[k,n]of[['title','\u00a9nam'],['artist','\u00a9ART']]){let r=[0,f.size];for(const x of['moov','udta','meta','ilst',n,'data']){r=await mp4Box(f,x,...r);if(!r)break;if(x==='meta')r=[r[0]+4,r[1]]}if(r&&r[1]-r[0]<4000)out[k]=tagText(await bytesOf(f,r[0]+8,r[1]),3)}
 else if(chars(h,0,4)==='fLaC'){for(let i=4;i+4<=f.size;){const q=await bytesOf(f,i,i+4),n=q[1]<<16|q[2]<<8|q[3];if((q[0]&127)===4){const t=new TextDecoder().decode(await bytesOf(f,i+4,i+4+n));out.title=t.match(/TITLE=([^\0-\x1f]+)/i)?.[1]||'';out.artist=t.match(/(?:^|[^A-Z])ARTIST=([^\0-\x1f]+)/i)?.[1]||'';break}if(q[0]&128)break;i+=4+n}}}catch{}return out}
/* how well a file fits a song: points, and whether that is sure enough not to ask */
function fits(c,base,tags){const file=flat(base),tt=flat(tags.title),title=flat(c.title),py=flat(c.py),alt=flat(c.alt);let p=0,whole=false;
 if(title&&tt===title){p=12;whole=true}else if(title&&file.replace(/^\d+/,'')===title){p=12;whole=true}else if(title&&tt.includes(title))p=8+title.length/10;else if(title&&file.includes(title))p=7+title.length/10;else if(py.length>5&&(file.includes(py)||tt===py))p=6;else if(alt.length>8&&(file.includes(alt)||tt===alt))p=5;
 if(!p)return{p:0,sure:false};const who=(c.names||[]).some(n=>{const k=flat(n);return k&&(file.includes(k)||flat(tags.artist).includes(k))});if(who)p+=5;else if(tags.artist)p-=3;
 return{p,sure:(who||whole&&!tags.artist)&&!/伴奏|instrumental|karaoke|\bktv\b|cover|翻唱|\blive\b|現場|现场/i.test(base+tags.title)}}
const allPlaces=()=>[...PATH.map(c=>({v:'c:'+c.key,...c})),...S.songs.filter(s=>!s.remote&&!placeOf(s)).map(s=>({v:'s:'+s.id,title:s.title,py:'',alt:'',names:String(s.artist||'').split(/[·|/,&]/).map(x=>x.trim()).filter(Boolean)}))];
let imp=null;
async function startImport(files,fixed){files=files.filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|wav|flac|aac|mp4)$/i.test(f.name));if(!files.length)return toast('Choose MP3, M4A or WAV files.');if(imp?.stage==='work')return toast('Shells is still working on your last import.');
 imp={stage:'read',items:files.map(f=>({f,base:f.name.replace(/\.[^.]+$/,''),tags:{title:'',artist:''},pick:'new',sure:true,state:'',note:''}))};go('import');
 for(const x of imp.items)x.tags=await fileTags(x.f);
 if(fixed)imp.items[0].pick=fixed;
 else{const all=[],places=allPlaces();for(const x of imp.items)for(const c of places){const r=fits(c,x.base,x.tags);if(r.p)all.push({x,c,...r})}all.sort((a,b)=>b.p-a.p);const usedF=new Set(),usedS=new Set();
  for(const m of all){if(usedF.has(m.x))continue;if(usedS.has(m.c.v)){if(!all.some(o=>o.x===m.x&&!usedS.has(o.c.v))){m.x.pick='skip';m.x.sure=false;m.x.why='Same song as another file';usedF.add(m.x)}continue}m.x.pick=m.c.v;m.x.sure=m.sure;m.x.why=m.sure?'':'Check this one';usedF.add(m.x);usedS.add(m.c.v)}}
 for(const x of imp.items)if(x.pick==='new'){const p=parseLyrics('',x.f.name);x.title=toTrad(x.tags.title||p.title).slice(0,80);x.artist=(x.tags.artist||p.artist).slice(0,80);x.why??='Not on your list, so it’s added as a new song'}
 imp.stage='match';if(fixed)return runImport();if(R.v==='import')render(true)}
const pickName=v=>v==='new'||v==='skip'?'':v[0]==='c'?PATH.find(c=>'c:'+c.key===v)?.title:song(v.slice(2))?.title;
function importView(){if(!imp)return head('Import songs','music')+`<div class="box center"><p>Pick your song files to begin.</p><label class="primary link wide pick">${ic('plus',22)}Choose files<input type="file" multiple accept="${AUDIO_TYPES}" data-c="songs"></label></div>`;const n=imp.items.filter(x=>x.pick!=='skip').length,I=imp.items;
 if(imp.stage==='read')return head('Import songs','music')+'<p role="status">Reading your files…</p>';
 if(imp.stage==='match'){const places=allPlaces();return head('Check the matches','music')+`<p>Shells guessed the song for ${I.length===1?'your file':`each of your ${I.length} files`}. Change any that look wrong.</p>${I.map((x,i)=>`<div class="impRow ${x.sure?'':'ask'}"><small>${esc(x.f.name)}</small><select data-imp="${i}" aria-label="Song for ${esc(x.f.name)}">${x.title?`<option value="new" ${x.pick==='new'?'selected':''}>New song: ${esc(x.title)}</option>`:`<option value="new" ${x.pick==='new'?'selected':''}>Add as a new song</option>`}${places.map(c=>`<option value="${esc(c.v)}" ${c.v===x.pick?'selected':''}>${c.n&&c.zone!=='more'?c.n+'. ':''}${esc(show(c.title))}</option>`).join('')}<option value="skip" ${x.pick==='skip'?'selected':''}>Don’t import</option></select>${x.why?`<em>${x.why}</em>`:''}${replaces(x.pick)?'<em>Replaces the audio you have now</em>':''}</div>`).join('')}
<button class="primary wide" data-a="importGo" ${n?'':'disabled'}>Import ${n} ${n===1?'song':'songs'}</button><button class="plain wide" data-a="importStop">Cancel</button>`}
 const hand=I.filter(x=>['hand','nolyrics','later'].includes(x.state)),busy=imp.stage==='work';
 return head(busy?'Importing':'Import finished','music')+`<p role="status" id="impSay">${impSay()}</p><div class="dlBar"><i style="transform:translateX(${impP()*100-100}%)"></i></div>${I.filter(x=>x.pick!=='skip').map(impRow).join('')}
${busy?'<p><small>You can use the app while this runs. Keep it open.</small></p>':`${hand.length?`<div class="box"><b>${hand.length===1?'One song needs':hand.length+' songs need'} a little help</b><p>Tap ${hand.length===1?'it':'one'} above to fix it. The rest are ready.</p></div>`:''}<button class="primary wide" data-a="importDone">Done</button>`}`}
const replaces=v=>{const s=v[0]==='c'&&v[1]===':'?savedOf(PATH.find(c=>'c:'+c.key===v)):v[1]===':'?song(v.slice(2)):null;return hasAudio(s)};
const STATE={wait:'Waiting',save:'Saving…',lyrics:'Finding lyrics…',match:'Fitting the words…',ok:'Ready',hand:'Timing needs a check by hand',nolyrics:'No lyrics found. Add them yourself',later:'No internet. Lyrics are found when you open it',full:'Not enough space on this device',bad:'This file couldn’t be read'};
const impRow=x=>{const s=x.id&&song(x.id),done=!['wait','save','lyrics','match'].includes(x.state);return`<button class="row impDone s-${x.state}" ${s&&done&&!['full','bad'].includes(x.state)?`data-a="open" data-id="${s.id}"`:'disabled'}><span><b>${esc(show(s?.title||pickName(x.pick)||x.title||x.base))}</b><small>${STATE[x.state]||''}${x.state==='hand'&&x.note?`. ${x.note}`:''}</small></span>${x.state==='ok'?'<i aria-hidden="true">✓</i>':done?ic('right',19):''}</button>`};
const impP=()=>{const l=imp.items.filter(x=>x.pick!=='skip');return l.reduce((a,x)=>a+({wait:0,save:.1,lyrics:.3,match:.55}[x.state]??1),0)/Math.max(1,l.length)};
const impSay=()=>{const l=imp.items.filter(x=>x.pick!=='skip'),ok=l.filter(x=>x.state==='ok').length;return imp.stage==='work'?`${l.filter(x=>!['wait','save','lyrics','match'].includes(x.state)).length} of ${l.length} done`:`${ok} of ${l.length} ready to play`};
const impDraw=()=>{if(R.v==='import'&&!$('#dlg').open)render(true)};
document.addEventListener('change',e=>{const i=e.target.dataset?.imp;if(i===undefined||!imp)return;const x=imp.items[+i],v=e.target.value;for(const o of imp.items)if(o!==x&&v[1]===':'&&o.pick===v){o.pick='skip';o.sure=false;o.why='Same song as another file'}x.pick=v;x.sure=true;x.why='';render(true)});
act.importGo=()=>runImport();act.importStop=act.importDone=()=>{imp=null;go(R.v==='import'&&S.songs.some(hasAudio)?'home':'music')};
const songLength=f=>new Promise(r=>{const a=new Audio(),u=URL.createObjectURL(f),end=v=>{clearTimeout(t);URL.revokeObjectURL(u);a.removeAttribute('src');r(v)},t=setTimeout(()=>end(0),5000);a.preload='metadata';a.onloadedmetadata=()=>end(Number.isFinite(a.duration)?a.duration:0);a.onerror=()=>end(-1);a.src=u;a.load()});
/* finds a song's lyrics and fits its words; says what still needs a person */
async function prepSong(s,tell=()=>{}){let how=null;try{if(wants(s)){tried.add(s.id);if(!navigator.onLine)how='offline';else{while(lyricsFor)await pause(300);how=await lookUp(s,false)}}else how='kept'}catch{}
 if(!s.lines.length){if(how==='offline')tried.delete(s.id);return{state:how==='offline'?'later':'nolyrics',note:''}}
 tell('match');try{while(matching)await pause(300);if(dictOn)await autoMatch(s)}catch{}
 const han=s.lines.filter(l=>HAN.test(l.zh)),fit=han.filter(l=>l.c||l.a).length,note=s.est||how==='guess'?'The line times are a guess':how==='near'?'The lyrics are for a different length':han.some(l=>l.t==null)?'Some lines have no time':fit<han.length*.5?'Most words are only estimated':'';return{state:note?'hand':'ok',note}}
/* songs that arrived from Drive get their lyrics one after another, quietly */
let prepping=false;
async function prepAll(){if(prepping)return;prepping=true;try{await getDict();for(const s of[...S.songs]){if(!hasAudio(s)||s.shared||tried.has(s.id)||!wants(s)&&(s.remote||!(s.lines.length&&s.matched!==matchKey(s))))continue;
  /* a linked recording is not on this device yet: get its lyrics now, and fit its words when it is opened */
  if(s.remote&&!remoteAudio.has(s.id)){if(!s.dur||!navigator.onLine)continue;tried.add(s.id);while(lyricsFor)await pause(300);await lookUp(s,false);if(R.v==='home'&&!$('#dlg').open)render(true);continue}
  if(!s.dur){const b=await get('audio:'+s.id);if(b){const n=await songLength(b);if(n>0)s.dur=n}}await prepSong(s);if(R.v==='home'&&!$('#dlg').open)render(true)}}catch{}prepping=false;translateAll()}
{const begin=afterStart;afterStart=()=>{begin();setTimeout(prepAll,600)}}
async function runImport(){const run=imp,list=run.items.filter(x=>x.pick!=='skip');run.stage='work';for(const x of list)x.state='wait';impDraw();let full=false;
 /* save every file first, so nothing is lost if the page is closed */
 for(const x of list){if(full){x.state='full';continue}x.state='save';impDraw();const len=await songLength(x.f);if(len<0){x.state='bad';continue}
  let s=x.pick==='new'?null:x.pick[0]==='c'?ensureSong(PATH.find(c=>'c:'+c.key===x.pick)):song(x.pick.slice(2));const add=!s;if(!s)s={id:uid(),title:x.title||x.base,artist:x.artist||'',link:'',lines:[]};const had=!!s.audio;
  try{await setAudio(s,x.f);if(add)S.songs.push(s);if(len)s.dur=len;/* times found in the old file may not fit the new one */if(had)delete s.matched;x.id=s.id;await save();x.state='lyrics'}catch(e){full=/quota|space|full/i.test(e.name+e.message)||e.name==='UnknownError';x.state='full';if(!add&&!s.lines.length&&!s.audio&&s.id.startsWith('p-'))S.songs=S.songs.filter(o=>o!==s)}impDraw()}
 try{await getDict()}catch{}
 for(const x of list){if(x.state!=='lyrics')continue;const s=song(x.id);if(!s){x.state='bad';continue}impDraw();const r=await prepSong(s,t=>{x.state=t;impDraw()});x.state=r.state;x.note=r.note;impDraw()}
 run.stage='done';impDraw();translateAll();if(R.v!=='import')toast('Your import is finished. See it in Music.');else if(list.length===1&&imp===run&&list[0].state==='ok'){imp=null;R={v:'music'};showPicked(song(list[0].id));toast('Your song is ready')}}
pickFile.songs=f=>startImport(f);
