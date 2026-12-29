'use strict';
/* One loading screen with different scenes. The first scene is written in index.html; the others are here.
   load.show(scene) waits 0.3 s before it appears, so short waits show nothing. Every moving part is its own <svg>
   layer and only moves, turns or fades, so phones keep it smooth while big files load. */
const layer=(cls,inner,box='0 0 390 360')=>`<svg class="ly ${cls}" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
/* the big shell on the shore, used again for rewards later */
const bigShell=(()=>{const N=11,hx=214,hy=300,P=k=>{const a=Math.PI*(1.09-1.18*k/N);return[hx+88*Math.cos(a)*(1-.03*Math.cos(2*a)),242-60*Math.sin(a)]},f=n=>n.toFixed(1);let edge='',ribs='';
 for(let k=0;k<N;k++){const[a,b]=P(k),[c,d]=P(k+1),mx=(a+c)/2,my=(b+d)/2,l=Math.hypot(mx-hx,my-242)||1,ox=mx+(mx-hx)/l*9,oy=my+(my-242)/l*9;edge+=(k?'':`M${f(hx-16)} ${hy}L${f(a)} ${f(b)}`)+`Q${f(ox)} ${f(oy)} ${f(c)} ${f(d)}`;
  if(k%2)ribs+=`<path fill="${k<5?'#fbb0bc':'#fdc3cb'}" d="M${f(hx-14+28*k/N)} ${hy}L${f(a)} ${f(b)}Q${f(ox)} ${f(oy)} ${f(c)} ${f(d)}L${f(hx-14+28*(k+1)/N)} ${hy}Z"/>`}
 return`<path fill="#e8728f" d="M190 292L178 312Q186 318 200 311L230 311Q244 318 252 312L239 292Z"/><path fill="#f58ea2" stroke="#fff" stroke-width="4" stroke-linejoin="round" d="${edge}L${hx+16} ${hy}Q${hx} 312 ${hx-16} ${hy}Z"/>${ribs}<path fill="#d95f80" opacity=".55" d="M${f(P(0)[0])} ${f(P(0)[1])}C140 284 170 298 198 302L190 288C168 280 144 268 ${f(P(0)[0])} ${f(P(0)[1])}Z"/><g fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".7"><path d="M172 204L178 222M206 190L207 208M246 196L241 212"/></g>`})();
const smallShell=(x,y,c,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="13" rx="33" ry="6" fill="#0000001a"/><path fill="${c[0]}" d="M-31 10C-30 -6 -14 -15 2 -14C20 -13 32 0 31 11C12 16 -14 16 -31 10Z"/><path fill="none" stroke="${c[1]}" stroke-width="2.800" stroke-linecap="round" d="M-20 10C-19 1 -14 -6 -9 -9M-7 12C-7 2 -5 -7 0 -12M7 12C8 3 9 -5 11 -10M20 10C21 4 21 -1 20 -4"/></g>`;
const spark=(x,y,r)=>`<path fill="#fff" d="M${x} ${y-r}Q${x+r*.12} ${y-r*.12} ${x+r} ${y}Q${x+r*.12} ${y+r*.12} ${x} ${y+r}Q${x-r*.12} ${y+r*.12} ${x-r} ${y}Q${x-r*.12} ${y-r*.12} ${x} ${y-r}Z"/>`;
const PINKS=['#f7a3b0','#e57d94'],CREAM=['#fcd9b8','#f0b78d'];
const SCENES={
dict:{title:'Loading your dictionary…',caps:['One shell at a time.','Alphabetizing the seaweed…','Counting to a hundred thousand words…','Drying off the wet pages…','Checking the letter “sea”…','The crab is holding the bookmark…'],
 art:()=>layer('',`<path style="fill:var(--sand)" d="M-400 96H800V300H-400Z"/><path fill="url(#gSand)" d="M-400 220H800V360H-400Z"/><path style="fill:var(--wet)" opacity=".5" d="M390 176C340 184 330 206 366 216C390 222 420 214 420 214V176Z"/>`)
 +[[72,308,PINKS,1,2],[76,262,CREAM,.8,1],[330,262,CREAM,.55,3],[336,308,PINKS,.7,4]].map(([x,y,c,k,n])=>layer('aLeft n'+n,smallShell(x,y,c,k))).join('')
 +layer('aLeft n0',`<ellipse cx="216" cy="310" rx="96" ry="12" fill="#c9705f" opacity=".26"/>`+bigShell)+layer('aSpark',spark(290,190,17)+spark(274,206,8)+spark(112,240,9)+spark(304,206,7))
 +layer('aTide',`<path style="fill:var(--wet)" opacity=".6" d="M-500 -300H900V14L256 118C262 132 300 134 330 138C372 142 392 158 354 172C300 186 214 178 164 192C112 204 110 206 128 218C150 232 124 250 80 260C36 270 0 276 -500 310Z"/><path style="fill:var(--foam)" d="M-500 -300H900V10L250 112C250 126 290 126 318 130C360 134 378 148 344 161C292 174 204 167 154 181C96 193 94 200 116 211C138 223 114 239 72 249C30 259 0 265 -500 296Z"/><path style="fill:var(--seaC)" d="M-500 -300H900V6L232 112C226 130 268 136 300 140C334 143 344 146 318 151C270 160 190 154 140 168C82 180 72 196 92 210C108 222 88 230 54 237C20 244 0 248 -500 276Z"/><path style="fill:var(--seaA)" d="M-500 -300H900V2L212 112C204 132 240 142 262 144C240 150 176 142 118 156C62 168 52 188 66 204C76 218 50 222 -500 252Z"/><path fill="none" style="stroke:var(--seaC)" stroke-width="3" stroke-linecap="round" d="M-30 150Q50 134 118 141M20 118Q90 108 176 116M-20 200Q10 194 30 186M-60 60Q40 48 130 58M10 20Q80 10 150 18"/>`)
 +layer('',`<path style="fill:var(--sky)" d="M-400 -400H800V99H-400Z"/><use href="#pStars"/><use href="#pSun" transform="translate(265 62) scale(.76)"/><path style="fill:var(--hillA)" d="M-400 99V92C-200 80 -60 96 0 86C60 76 100 92 140 90C190 66 240 86 280 88C320 44 360 48 450 56H800V99Z"/><path style="fill:var(--hillB)" d="M110 99C180 98 240 92 268 88C310 82 340 66 400 68H800V99Z"/><path style="fill:var(--seaA)" d="M-400 98H800V114C500 114 330 110 262 116C200 110 0 110 -400 110Z"/>`)
 +layer('aBirds',`<use href="#pBirds" x="66" y="12"/>`)}
};
const load={on:null,want:null,timer:0,first:true,
 /* progress: 0 to 1, or null when it can't be known, which shows a moving bar */
 show(name,{retry,out,wait=300}={}){if(this.want===name)return;this.want=name;clearTimeout(this.timer);this.timer=setTimeout(()=>{if(this.want!==name)return;const c=SCENES[name],box=$('#load'),sc=$('#lScene'),was=!box.hidden&&!box.classList.contains('off');this.on=name;
   const put=()=>{sc.innerHTML=c.art();sc.dataset.s=name;sc.classList.remove('fade');$('#lWord').hidden=!c.word;BOOT.ok(c.title);BOOT.bar(this.p??null);BOOT.cycle(c.caps)};
   if(was&&sc.dataset.s!==name){sc.classList.add('fade');setTimeout(put,280)}else put();box.hidden=false;requestAnimationFrame(()=>box.classList.remove('off'));$('#main').inert=$('#nav').inert=true;
   this.stuck=setTimeout(()=>this.fail(retry,out),15000)},wait)},
 progress(p){this.p=p;if(this.on)BOOT.bar(p);if(this.stuck&&p!=null){/* still arriving, so it is slow but not stuck */clearTimeout(this.stuck);const a=this.again,o=this.out;this.stuck=setTimeout(()=>this.fail(a,o),15000)}},
 fail(retry,out,text){clearTimeout(this.timer);clearTimeout(this.stuck);if(!this.on)return;BOOT.fail('The tide got stuck',text||(navigator.onLine?'This is taking longer than it should.':'You seem to be offline.'),[out?.[0]||'Close',()=>{this.hide();out?.[1]?.()}],()=>{this.want=null;this.on=null;BOOT.ok('');retry?.()})},
 hide(){clearTimeout(this.timer);clearTimeout(this.stuck);clearInterval(BOOT.t);this.want=this.on=null;this.p=null;const b=$('#load');$('#main').inert=$('#nav').inert=false;if(b.hidden)return;b.classList.add('off');setTimeout(()=>{if(b.classList.contains('off')){b.hidden=true;$('#lScene').innerHTML='';$('#lScene').dataset.s=''}},300)}};

/* ---------- the dictionary ---------- */
const DICT_CHARS=6015046;let dictJob=null,dictP=0;
async function readDict(){const r=await fetch('dict.js');if(!r.ok)throw Error('dict');let text='';
 if(r.body?.getReader){const rd=r.body.getReader(),dec=new TextDecoder();for(;;){const{done,value}=await rd.read();if(done)break;text+=dec.decode(value,{stream:true});dictP=Math.min(.99,text.length/DICT_CHARS);load.on==='dict'&&load.progress(dictP)}text+=dec.decode()}else text=await r.text();
 const a=text.indexOf('window.DICT=')+12;return JSON.parse(text.slice(a,text.lastIndexOf('"')+1))}
/* where a page may not read its own files, a plain script tag still works */
const tagDict=()=>new Promise((ok,no)=>{const e=document.createElement('script');e.src='dict.js';e.onload=()=>{const t=window.DICT;window.DICT=null;t?ok(t):no(Error('dict'))};e.onerror=()=>no(Error('dict'));document.head.append(e)});
function getDict(){return dictJob??=(async()=>{try{fillDict(await readDict())}catch{dictP=null;fillDict(await tagDict())}})().catch(e=>{dictJob=null;throw e})}
/* someone opened a screen that needs words before the dictionary is here */
let waiting4=false;
function waitDict(){if(waiting4)return;waiting4=true;const home=()=>{waiting4=false;go('home')},again=()=>{waiting4=false;waitDict()};load.p=dictP||null;load.again=again;load.out=['Back to Home',home];load.show('dict',{retry:again,out:load.out});
 getDict().then(()=>{if(!waiting4)return;waiting4=false;load.hide();render()},()=>{if(!waiting4)return;clearTimeout(load.timer);load.on='dict';if($('#lScene').dataset.s!=='dict'){$('#lScene').innerHTML=SCENES.dict.art();$('#lScene').dataset.s='dict'}$('#load').hidden=false;$('#load').classList.remove('off');load.fail(again,load.out,'The dictionary didn’t arrive. Check your connection.')})}

/* ---------- opening ---------- */
/* night runs from 6 PM to 6 AM on this device's own clock */
const nightHour=(h=new Date().getHours())=>h>=18||h<6;
const nightNow=()=>{const l=S.set.look;return l==='dark'||l==='time'&&nightHour()||l==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches};
function keepLook(){const n=nightNow(),e=document.documentElement;n?e.dataset.night='':delete e.dataset.night;document.body.classList.toggle('dark',n);try{localStorage.setItem('shells-look',S.set.look)}catch{}const m=$('meta[name=theme-color]');if(m)m.content=n?'#1b0b1e':R.v==='home'?'#fbdce7':'#ffffff';const g=$('#sing');if(g)g.dataset.t=beachNow()}
/* only colors change, so this is safe in the middle of a song or a review */
const lookAgain=()=>{if(nightNow()!==('night'in document.documentElement.dataset))keepLook()};
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',lookAgain);setInterval(lookAgain,20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lookAgain()});addEventListener('pageshow',lookAgain);
/* the opening beach stays for SHOW_MS even when everything is already here. A tap skips the rest, except on the word, which says it */
const SHOW_MS=4000;
function openApp(){BOOT.css.then(()=>{BOOT.open=true;clearTimeout(BOOT.slow);getDict().catch(()=>{});const box=$('#load'),left=SHOW_MS-(performance.now()-BOOT.at);
 if(!load.want){if(left<150)load.hide();else{$('#main').inert=$('#nav').inert=true;const bar=$('#lBar i');bar.style.transition=`transform ${left}ms ease-in-out`;BOOT.bar(1);
  const done=()=>{clearTimeout(t);box.removeEventListener('click',tap);bar.style.transition='';if(!load.want)load.hide()},tap=e=>{if(!e.target.closest('button'))done()},t=setTimeout(done,left);box.addEventListener('click',tap)}}
 /* lets the app and downloaded songs open without internet */
 if('serviceWorker'in navigator&&!window.claude&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})})}
