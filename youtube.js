'use strict';
/* YouTube search inside the Music tab, through the YouTube Data API. It needs "YouTube Data API v3" turned on for
   the site's API key. Google allows 100 searches a day for the whole site, so it searches only on submit and
   remembers answers until the page closes. */
const YT_KEY=window.SHELLS_GOOGLE_API_KEY||'',YT_API='https://www.googleapis.com/youtube/v3/',ytSeen=new Map();
let ytNow={q:'',state:'',items:[]};
const plainText=h=>new DOMParser().parseFromString(String(h||''),'text/html').documentElement.textContent;
const isoSecs=d=>{const m=String(d||'').match(/^P(?:\d+D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0};
async function ytGet(path,params){const r=await fetch(YT_API+path+'?'+new URLSearchParams({...params,key:YT_KEY}));if(r.ok)return r.json();
 const j=await r.json().catch(()=>({})),why=j.error?.errors?.[0]?.reason||'';throw Object.assign(Error('youtube'),{full:r.status===429||/quota|limit/i.test(why)})}
async function searchYT(q){const key=q.toLowerCase();if(ytSeen.has(key))return ytSeen.get(key);
 const a=await ytGet('search',{part:'snippet',type:'video',videoEmbeddable:'true',maxResults:12,relevanceLanguage:'zh-Hant',q});
 let items=(a.items||[]).filter(x=>/^[\w-]{11}$/.test(x.id?.videoId||'')).map(x=>({id:x.id.videoId,title:plainText(x.snippet?.title),channel:plainText(x.snippet?.channelTitle),secs:0}));
 try{const v=await ytGet('videos',{part:'contentDetails',id:items.map(x=>x.id).join(',')}),len=new Map((v.items||[]).map(x=>[x.id,isoSecs(x.contentDetails?.duration)]));for(const x of items)x.secs=len.get(x.id)||0}catch{}
 ytSeen.set(key,items);return items}
/* song title and artist from a video title, e.g. "陶喆 David Tao - 流沙 (Reimagined) Official Music Video" */
function guessSong(x){const junk=/official|\bm\/?v\b|music video|lyrics?|\bvideo\b|\baudio\b|\bhd\b|\b4k\b|官方|完整|高清|高音質|高音质|動態|动态|歌詞|歌词|拼音|pinyin|字幕|\bktv\b|伴奏/i,squash=s=>t2s(s).toLowerCase().replace(/\s+/g,'');
 const chan=x.channel.replace(/ - Topic$/i,'').replace(/\bofficial\b|\bchannel\b|\bVEVO\b|VEVO$|官方(頻道|频道)?/gi,'').trim();
 const raw=x.title.replace(/[(（][^)）]*[《「『][^)）]*[)）]/g,' ');let t=raw.replace(/[(（\[【][^)）\]】]*[)）\]】]/g,m=>junk.test(m)&&!/ - |[《「『]/.test(m)?' ':/^[【\[]/.test(m)?' '+m.slice(1,-1)+' ':m),title,artist;
 /* Artist【Song】, unless the brackets hold something else */
 const tag=raw.match(/^[^【]*[^【\s][^【]*(?=【)/)&&!/ - /.test(raw.split('【')[0])&&!junk.test(raw.match(/【(.+?)】/)?.[1]||'video')&&!/ - /.test(raw.match(/【(.+?)】/)[1])?raw.match(/【(.+?)】/):null;
 const own=t.match(/[《「『](.+?)[》」』]/)||tag;if(own){title=own[1];artist=(own===tag?raw:t).slice(0,own.index).trim()}
 else{t=t.replace(/official\s*(music|lyrics?|hd)?\s*(video|audio|mv)?|music video|lyrics? video|\bm\/?v\b|\b(hd|4k)\b|官方|完整版|高清|高音質|高音质|動態歌詞|动态歌词|歌詞版|歌词版/gi,' ');const p=t.split(/\s+[-–—|｜]+\s+|[|｜]/).map(s=>s.trim()).filter(Boolean);
  if(p.length>1){const c=squash(chan),near=s=>{const w=t2s(s).toLowerCase().split(/[\s·&,、]+/).filter(k=>k.length>1);return w.some(k=>c.includes(k))},flip=near(p[1])&&!near(p[0]);[artist,title]=flip?[p[1],p[0]]:p}else title=p[0]||x.title}
 /* "愛情怎麼了嗎 Self-complacent" is easier to find as just the Chinese title */
 title=title.trim();const paren=title.match(/\s*[(（][^)）]*[)）]\s*$/)?.[0]||'',core=title.slice(0,title.length-paren.length);if(HAN.test(core))title=core.replace(/\s+[A-Za-z][A-Za-z'’.,!?\s-]*$/,'').trim()+(paren?' '+paren.trim():'');
 return{title:toTrad(title).slice(0,80),artist:(artist?.replace(/[-–—|｜:：\s]+$/,'')||chan).slice(0,80)}}
const mineOf=id=>S.songs.find(s=>ytOf(s.link)===id);
const ytLink=q=>`<a class="link wide" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}">Search on YouTube instead</a>`;
const ytList=()=>{const{q,state,items}=ytNow;if(state==='busy')return'<p role="status">Searching YouTube…</p>';if(state==='full')return`<p>Shells has used its YouTube searches for today. They come back after midnight Pacific time.</p>${ytLink(q)}`;if(state==='off')return`<p>YouTube search isn’t available right now.</p>${ytLink(q)}`;if(state==='offline')return'<p>YouTube did not load. Check your connection and search again.</p>';
 return items.map(x=>{const m=mineOf(x.id);return`<button class="ytHit" data-a="${m?'open':'ytPick'}" data-id="${m?m.id:x.id}"><span class="ytThumb"><img alt="" loading="lazy" src="https://i.ytimg.com/vi/${x.id}/mqdefault.jpg">${x.secs?`<i>${clock(x.secs)}</i>`:''}</span><span class="ytText"><b>${esc(x.title)}</b><small>${esc(x.channel)}</small>${m?'<em class="src mine">In My songs</em>':''}</span></button>`}).join('')||'<p>No YouTube videos match.</p>'};
ytBox=q=>!q||!YT_KEY?'':`<section class="ytFound"><h2>${ytMark} YouTube</h2><div id="ytList">${ytNow.q===q?ytList():''}</div></section>`;
ytFind=async q=>{const mine=ytNow={q,state:'busy',items:[]},draw=()=>{const e=$('#ytList');if(e&&ytNow===mine)e.innerHTML=ytList()};if(!YT_KEY)return;draw();try{mine.items=await searchYT(q);mine.state='done'}catch(e){mine.state=e instanceof TypeError?'offline':e.full?'full':'off'}draw()};
act.ytPick=d=>{const x=ytNow.items.find(i=>i.id===d.id);if(!x)return;const g=guessSong(x);openSheet(`<h2>Add this song?</h2><p>${esc(x.title)}<br><small>${ytMark} ${esc(x.channel)}${x.secs?' · '+clock(x.secs):''}</small></p><form data-f="ytAdd" data-id="${x.id}"><label>Song title<input id="yaTitle" required maxlength="80" value="${esc(g.title)}"></label><label>Artist<input id="yaArtist" maxlength="80" value="${esc(g.artist)}"></label><small>These are used to find the lyrics, so fix them if they look wrong.</small>${window.SHELLS_SHARED_URL?'<label class="keepStarts"><input id="yaShare" type="checkbox">Add it to the Tide Pool</label>':''}<button class="primary wide">Add and sing</button></form>`)};
form.ytAdd=f=>{const id=f.dataset.id,title=toTrad($('#yaTitle').value.trim()),artist=$('#yaArtist').value.trim(),share=$('#yaShare')?.checked;if(!title)return;close();addVideo(id,title,artist,share)};
