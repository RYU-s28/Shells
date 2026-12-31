'use strict';
/* The song path, the Home screen, and the sheet that opens when a song is tapped. */
const PATH=[
 ['yueliang','月亮代表我的心','Yuèliàng dàibiǎo wǒ de xīn','鄧麗君','Teresa Teng','shore','The Moon Represents My Heart'],
 ['tianmimi','甜蜜蜜','Tián mìmì','鄧麗君','Teresa Teng','shore','Sweet Honey'],
 ['tonghua','童話','Tónghuà','光良','Guang Liang','shore','Fairy Tale','Michael Wong'],
 ['houlai','後來','Hòulái','劉若英','Rene Liu','shallows','Later'],
 ['tebiederen','特別的人','Tèbié de rén','方大同','Khalil Fong','shallows','Special Person'],
 ['liusha','流沙','Liúshā','陶喆','David Tao','shallows','Quicksand'],
 ['shuixingji','水星記','Shuǐxīng jì','郭頂','Guo Ding','shallows','Mercury Records'],
 ['gaobaiqiqiu','告白氣球','Gàobái qìqiú','周杰倫','Jay Chou','deep','Love Confession'],
 ['niyaodeai','你要的愛','Nǐ yào de ài','戴佩妮','Penny Tai','deep','The Love You Want'],
 ['qingfeideyi','情非得已','Qíng fēi dé yǐ','庾澄慶','Harlem Yu','deep','Qing Fei De Yi'],
 ['ruguokeyi','如果可以','Rúguǒ kěyǐ','韋禮安','WeiBird','more','Medium','William Wei'],
 ['balidezhou','巴黎德州','Bālí Dézhōu','椅子樂團','The Chairs','more','Medium'],
 ['nihaobuhao','你，好不好？','Nǐ, hǎo bu hǎo?','周興哲','Eric Chou','more','Medium'],
 ['turanhaoxiangni','突然好想你','Tūrán hǎo xiǎng nǐ','五月天','Mayday','more','Medium'],
 ['putongpengyou','普通朋友','Pǔtōng péngyou','陶喆','David Tao','more','Hard'],
 ['yongqi','勇氣','Yǒngqì','梁靜茹','Fish Leong','more','Easy'],
 ['jiandanai','簡單愛','Jiǎndān ài','周杰倫','Jay Chou','more','Easy'],
 ['aihenjiandan','愛很簡單','Ài hěn jiǎndān','陶喆','David Tao','more','Easy'],
 ['kexi','可惜沒如果','Kěxī méi rúguǒ','林俊傑','JJ Lin','more','Medium'],
 ['naxienian','那些年','Nàxiē nián','胡夏','Hu Xia','more','Medium'],
 ['youdiantian','有點甜','Yǒu diǎn tián','汪蘇瀧、BY2','Silence Wang, BY2','more','Medium'],
 ['xiaojiuwo','小酒窩','Xiǎo jiǔwō','林俊傑、蔡卓妍','JJ Lin, Charlene Choi','more','Medium'],
 ['aiaiai','愛愛愛','Ài ài ài','方大同','Khalil Fong','more','Medium'],
 ['qilixiang','七里香','Qī lǐ xiāng','周杰倫','Jay Chou','more','Hard'],
 ['xiangjianni','想見你想見你想見你','Xiǎng jiàn nǐ xiǎng jiàn nǐ xiǎng jiàn nǐ','八三夭','831','more','Hard'],
 ['duimian','對面的女孩看過來','Duìmiàn de nǚhái kàn guòlái','任賢齊','Richie Jen','more','Easy'],
 ['hongdou','紅豆','Hóngdòu','王菲','Faye Wong','more','Medium'],
 ['xiaobaima','陽光彩虹小白馬','Yángguāng cǎihóng xiǎo báimǎ','大張偉','Wowkie Zhang','more','Hard'],
 ['reai105','熱愛105°C的你','Rè’ài yì bǎi líng wǔ dù de nǐ','阿肆','A Si','more','Medium'],
 ['yijianmei','一剪梅','Yì jiǎn méi','費玉清','Fei Yu-Ching','more','Medium'],
 ['bafanglaicai','八方來財','Bā fāng lái cái','攬佬','SKAI ISYOURGOD','more','Hard']
].map(([key,title,py,artist,en,zone,x,also],i)=>({key,title,py,artist,en:en||artist,zone,n:i+1,level:zone==='more'?x:{shore:'Easy',shallows:'Medium',deep:'Hard'}[zone],alt:zone==='more'?'':x,names:[artist,en,also].filter(Boolean).flatMap(x=>x.split(/[、,]\s*/))}));
const AUDIO_TYPES='audio/*,.mp3,.m4a,.wav';
// Only the selected Drive recordings are linked here. Never list the sync folder by default.
// dur is the recording's real length in seconds; lrc is the LRCLIB entry timed for that same recording.
const homeRecordings=[
 {
  "id": "1yJuKLuWra8DCxvDoSKIelg1gpHEM0BK_",
  "name": "01 月亮代表我的心.mp3",
  "dur": 205.73,
  "lrc": 29360264
 },
 {
  "id": "1g2kO8ASVS0qDkCDdBRL4RCO8E5mGO95i",
  "name": "02 甜蜜蜜.mp3",
  "dur": 193.04,
  "lrc": 32300036
 },
 {
  "id": "181sDWOJYTAicGADsW8HHQG63XV9vk7fq",
  "name": "03 童話.mp3",
  "dur": 246.04,
  "lrc": 13255112
 },
 {
  "id": "1A5NyR1nPKjJOoZ9xU0CIC5yeI9X3kYDq",
  "name": "04 後來.mp3",
  "dur": 338.2,
  "lrc": 33304707
 },
 {
  "id": "1bZd36JtfjuBLoxonc_o8jXB2UVNVyqC8",
  "name": "05 特別的人.mp3",
  "dur": 260.72,
  "lrc": 13708999
 },
 {
  "id": "1fQsL5NHusA2zRj0CoJNbcm1fBVwINpqp",
  "name": "06 流沙.mp3",
  "dur": 242.67,
  "lrc": 14091776
 },
 {
  "id": "1pzFGHjA31PvGNw5ZB-F7j8RNipANbxmx",
  "name": "07 水星記.mp3",
  "dur": 318.11,
  "lrc": 31883519
 },
 {
  "id": "1cY4R6lMcgXPdKPElnvHxSmGv1s9-hBop",
  "name": "08 告白氣球.mp3",
  "dur": 215.6,
  "lrc": 26968670
 },
 {
  "id": "1L6-YmOqC9Bw23nZCqhXi7avRUDh1A2CQ",
  "name": "09 你要的愛.mp3",
  "dur": 208.39,
  "lrc": 11105239
 },
 {
  "id": "16hC0Y-7BLsrVRbejmMhet6NC3Q2D_mp8",
  "name": "10 情非得已.mp3",
  "dur": 274.0,
  "lrc": 3735869
 },
 {
  "id": "1TanVm_UlDZRol-Qd44r8Xn4DqiauWeW1",
  "name": "11 如果可以.mp3",
  "dur": 274.81,
  "lrc": 13545749
 },
 {
  "id": "1CHEsN9xlpGdqgWsSXdjc6PVLxDqYpv6n",
  "name": "12 巴黎德州.mp3",
  "dur": 273.39,
  "lrc": 13749531
 },
 {
  "id": "1jOGHt9tmjfplIMrlQlOyZwhkQVdwVXIP",
  "name": "13 你，好不好？.mp3",
  "dur": 288.67,
  "lrc": 35455731
 },
 {
  "id": "1qauazckfWQpaua9_Hy99FpBrtizCsGjN",
  "name": "14 突然好想你.mp3",
  "dur": 260.36,
  "lrc": 30622682
 },
 {
  "id": "1sZAcF054-UpDmQ34Ap1Hy9fEwsfd8lrN",
  "name": "15 普通朋友.mp3",
  "dur": 252.45,
  "lrc": 41207000
 },
 {
  "id": "1lQhkIkIItnA0h8tlBgZ6iEpNvqVqdy9G",
  "name": "16 勇氣.mp3",
  "dur": 358.19,
  "lrc": 30042205
 },
 {
  "id": "1r66iYydYZD2YIDry6JVCvkCI78I97xyh",
  "name": "17 簡單愛.mp3",
  "dur": 269.14,
  "lrc": 16161154
 },
 {
  "id": "1degPSnuOT7b1CyQJeSg32joSORQcWLTd",
  "name": "18 愛很簡單.mp3",
  "dur": 260.83,
  "lrc": 7976438
 },
 {
  "id": "1SFY4u44-mMbVrlDMGHqDngwFRDFO-KiR",
  "name": "19 可惜沒如果.mp3",
  "dur": 301.01,
  "lrc": 33739803
 },
 {
  "id": "1y68mXXaKNi2KIIu5IMUzl1dhw1yVLWFR",
  "name": "20 那些年.mp3",
  "dur": 368.8,
  "lrc": 14439063
 },
 {
  "id": "1DFr_e707RRFOcXi6bTgmPaJlWHmcgdjb",
  "name": "21 有點甜.mp3",
  "dur": 228.9,
  "lrc": 34987061
 },
 {
  "id": "1w7GLf_RQU5EJuYria8VoW8IXPNqWSkMj",
  "name": "22 小酒窩.mp3",
  "dur": 238.89,
  "lrc": 30597254
 },
 {
  "id": "1n-eGX3v2Oum0AjxXltZ5YBr9P8srk2iV",
  "name": "23 愛愛愛.mp3",
  "dur": 222.17,
  "lrc": 33360347
 },
 {
  "id": "1AcmJ6Xz4O3Kuda1xx1MkUenkKGSkKPc4",
  "name": "24 七里香.mp3",
  "dur": 303.88,
  "lrc": 16363
 },
 {
  "id": "1hUcMImzXpXe3Zo0d36ZlVxqp1dk-xe1P",
  "name": "25 想見你想見你想見你.mp3",
  "dur": 256.03,
  "lrc": 37812934
 },
 {
  "id": "1TVvJaSrjh0whs9NCHCPg3uKER1jJP5nN",
  "name": "26 對面的女孩看過來.mp3",
  "dur": 195.06,
  "lrc": 16286878
 },
 {
  "id": "1plzlDbS_-0DJ7s0tB-D3mmwPZiSd9FWq",
  "name": "27 紅豆.mp3",
  "dur": 259.58,
  "lrc": 31460804
 },
 {
  "id": "1V7pWUog659Y8SZDir31NIfSSBPhZ1RXv",
  "name": "28 陽光彩虹小白馬.mp3",
  "dur": 258.88,
  "lrc": 33738456
 },
 {
  "id": "1cE9E2cBtFMV5vPUOr1rZT9DD_A-MdZGy",
  "name": "29 熱愛105°C的你.mp3",
  "dur": 195,
  "lrc": 37324163
 },
 {
  "id": "1gOB4x_i3P9O_HFesnWkuAiWAjX07mM0T",
  "name": "30 一剪梅.mp3",
  "dur": 221.01,
  "lrc": 36228377
 },
 {
  "id": "1jl6oNPlrMCZEtV80fr-f-J5-zT1SbpyH",
  "name": "31 八方來財.mp3",
  "dur": 173.13,
  "lrc": 22113386
 }
];
/* which songs have their sound on this device */
const hereAudio=new Set();
async function findAudio(){hereAudio.clear();let ks=[];try{ks=idb?await kv('readonly',s=>s.getAllKeys()):Object.keys(mem)}catch{}for(const k of ks)if(String(k).startsWith('audio:'))hereAudio.add(String(k).slice(6));
 // Resolve the Home cards before the first render, even on a new device.
 attachFolderSongs(homeRecordings,true);
}
const hasAudio=s=>!!s&&!!s.audio&&(!!s.remote||hereAudio.has(s.id)),inDrive=s=>!!s&&!!s.audio&&!hasAudio(s)&&!!s.driveId;
const flat=z=>t2s(String(z||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
const byArtist=(c,a)=>{const k=flat(a);return!!k&&c.names.some(n=>k.includes(flat(n)))};
/* the saved song that belongs to a place on the path, however it was added */
function savedOf(c){const t=flat(c.title),l=S.songs.filter(s=>s.id==='p-'+c.key||flat(String(s.title).replace(/[(（\[].*$/,''))===t&&(!s.artist||byArtist(c,s.artist)));return l.sort((a,b)=>hasAudio(b)-hasAudio(a)||!!b.audio-!!a.audio||b.lines.length-a.lines.length)[0]||null}
const placeOf=s=>PATH.find(c=>savedOf(c)===s)||null;
function ensureSong(c){let s=savedOf(c);if(!s){s={id:'p-'+c.key,title:c.title,artist:c.artist===c.en?c.artist:`${c.artist} · ${c.en}`,link:'',lines:[]};S.songs.push(s)}return s}
/* a song that left the list keeps the scores saved under its old place */
const keyOf=s=>placeOf(s)?.key||(/^p-/.test(s.id)?s.id.slice(2):s.id);

/* ---------- drawings ---------- */
const SHAPE='M17 40 3 25Q-1 16 7 14Q8 7 15 8Q20 1 24 6Q29 1 33 8Q40 7 41 14Q49 16 45 25L31 40Q24 45 17 40Z';
const starRow=(n,size=19)=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"><path class="${i<=n?'won':''}" stroke-width="2" stroke-linejoin="round" d="m12 2.500 2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9Z"/></svg>`).join('')}</span>`;
const coin=(s=20)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 48 48"><path fill="currentColor" d="${SHAPE}"/></svg>`;
/* The one hermit crab. Each part is its own group, so other scenes can move the claws, eyes and shell. */
/* the little fan shell on the sand beside the crab on Home */
const shoreShell=(()=>{const each=f=>[[-50,.86],[50,.86],[-26,.98],[26,.98],[0,1.040]].map(([a,k],i)=>`<g transform="rotate(${a}) scale(${k})">${f(i)}</g>`).join('');return`<svg class="hShell" viewBox="0 0 104 96" aria-hidden="true"><ellipse cx="52" cy="90" rx="46" ry="6" fill="#8a4a2c" opacity=".2"/><g transform="translate(53 82) rotate(-4)">${each(i=>`<path fill="${i<2?'#dd5f70':i<4?'#e76b7a':'#ee7884'}" d="M-9 2-17-54A17.200 17.200 0 0 1 17-54L9 2Z"/>`)}${each(()=>'<path d="M0-15V-55" stroke="#ffc6c6" stroke-width="4.600" stroke-linecap="round"/>')}<path fill="#dd5f70" d="M-15-2Q-13-10 0-10T15-2Q13 6 0 6T-15-2Z"/></g></svg>`})();
const crab=(prop='')=>`<svg class="crab" viewBox="-14 -6 306 250" role="img" aria-label="${prop==='mic'?'A hermit crab holding a microphone':prop==='book'?'A hermit crab reading a book':'A hermit crab'}">
<ellipse cx="160" cy="222" rx="118" ry="13" fill="#7a3b1c" opacity=".16"/>
<g class="cLegs" fill="#e4483f"><path d="M176 156C196 160 204 184 199 206C196 219 186 216 186 206C187 190 178 176 168 170Z"/><path d="M196 150C220 154 231 176 228 200C226 212 216 210 215 200C214 184 204 172 188 166Z"/><path d="M82 160C70 166 64 184 68 204C71 214 80 211 79 202C78 190 84 180 94 174Z"/></g>
<path fill="#cf3a3d" d="M128 92C160 88 200 122 216 164C200 186 160 188 134 180Z"/>
<g class="cShell"><path fill="#ffb3bf" d="M86 92C84 40 128 2 182 2C242 2 284 48 282 98C281 136 256 166 226 170C200 158 172 124 140 100C122 88 100 84 86 92Z"/><path fill="#ff8fa3" d="M86 88C92 66 108 58 134 60C176 64 214 104 238 166L226 170C200 158 172 124 140 100C122 88 100 84 86 92Z"/><path fill="#ffc6cf" d="M112 38C150 20 206 42 226 82L214 104C190 64 150 42 100 52Z"/><path fill="#ff8fa3" d="M156 6C196 4 240 26 262 52L238 56C216 34 186 18 138 16Z"/><path fill="#ffb3bf" d="M206 76C214 46 262 40 278 76C284 120 262 158 232 166C214 146 200 106 206 76Z"/><path fill="none" stroke="#f26d88" stroke-width="13" stroke-linecap="round" d="M236 160C210 130 200 98 210 78C220 54 258 52 266 80C272 104 240 116 236 94C234 84 246 78 250 86"/></g>
<g class="cHead"><path stroke="#5a1626" stroke-width="9" stroke-linecap="round" d="M86 104 90 118M134 104 130 118"/><path fill="#fb6d4c" d="M74 128C74 98 98 90 118 92C146 94 160 112 158 134C156 158 134 168 112 166C88 164 74 152 74 128Z"/><path fill="#ff8a63" opacity=".6" d="M84 116C90 102 104 98 118 98C132 98 142 104 148 114C128 106 104 106 84 116Z"/>
<g class="cEyes"><ellipse cx="82" cy="92" rx="13" ry="17" fill="#3d0f1c"/><ellipse cx="134" cy="91" rx="13" ry="17" fill="#3d0f1c"/><ellipse cx="78" cy="86" rx="5" ry="6" fill="#fff"/><ellipse cx="130" cy="85" rx="5" ry="6" fill="#fff"/></g>
<path fill="#7c1628" d="M96 132Q110 128 124 132Q122 150 110 150Q98 150 96 132Z"/><path fill="#ff8f94" d="M102 145Q110 138 118 145Q114 150 110 150Q105 150 102 145Z"/><ellipse cx="84" cy="136" rx="8" ry="5.500" fill="#f4503f" opacity=".55"/><ellipse cx="143" cy="136" rx="8" ry="5.500" fill="#f4503f" opacity=".55"/></g>
${prop==='mic'?`<g class="cProp"><path stroke="#3d0f1c" stroke-width="13" stroke-linecap="round" d="M34 178 52 136"/><circle cx="56" cy="124" r="19" fill="#5b2038"/><path fill="none" stroke="#a86a86" stroke-width="3" stroke-linecap="round" d="M46 116Q56 110 66 116M43 126Q56 120 69 126"/></g>`:prop==='book'?`<g class="cProp"><path fill="#0e7c74" d="M20 164 88 180 158 166 156 228 90 243 24 226Z"/><path fill="#fff8ea" d="M28 159Q62 154 89 174 118 156 150 160L149 172 89 186 28 172Z"/><path fill="#17978c" d="M22 166Q60 166 89 184V241Q60 224 26 225Z"/><path fill="#128478" d="M156 167Q118 167 89 184V241Q118 226 154 227Z"/><path fill="none" stroke="#7fd6c9" stroke-width="3" stroke-linecap="round" opacity=".7" d="M50 181Q66 184 79 192M128 182Q112 185 100 192"/></g>`:''}
<g class="cClawL"><path fill="#ef4d42" d="M78 140C62 132 50 138 42 146L52 162C62 156 72 156 82 158Z"/><path fill="#f45b4b" d="M50 138C22 142 4 164 4 188C6 206 18 212 30 210C24 198 28 190 36 184C40 194 40 202 48 206C64 200 72 180 68 160C66 148 60 140 50 138Z"/><path fill="none" stroke="#ff8a78" stroke-width="5" stroke-linecap="round" d="M16 178C20 164 30 154 42 150"/></g>
<g class="cClawR"><path fill="#ef4d42" d="M144 146C160 140 172 148 176 158L164 172C156 166 148 164 138 166Z"/><path fill="#f45b4b" d="M160 158C132 156 108 170 104 194C104 208 112 216 122 214C120 204 126 196 136 192C136 204 132 212 138 220C158 220 174 202 176 182C176 168 170 160 160 158Z"/><path fill="none" stroke="#ff8a78" stroke-width="5" stroke-linecap="round" d="M116 188C120 176 132 168 146 168"/></g></svg>`;

/* ---------- Home ---------- */
/* what to sing next: the first song without 3 stars that can play, then songs of your own */
function nextUp(){const can=PATH.filter(c=>hasAudio(savedOf(c))),lyr=c=>savedOf(c).lines.some(l=>l.t!=null)?0:1,c=can.sort((a,b)=>lyr(a)-lyr(b)||(bestOf(a.key).stars||0)-(bestOf(b.key).stars||0)||a.n-b.n)[0];if(c)return{c,s:savedOf(c)};
 const own=S.songs.filter(hasAudio).sort((a,b)=>b.lines.length-a.lines.length)[0];if(own)return{s:own};const far=PATH.find(c=>inDrive(savedOf(c)));return far?{c:far,s:savedOf(far)}:{c:PATH[2]}}
/* what a selected song offers, right under or beside it: no pop-up in between */
const songActs=(s,c)=>hasAudio(s)?`<button class="aSing" data-a="singNow" data-id="${s.id}">${ic('mic',24)}Sing</button><button class="aLearn" data-a="open" data-id="${s.id}">${ic('book',24)}Practice</button>`:`<button class="aSing" data-a="needSong" data-id="${s?.id||''}" data-k="${c?.key||''}">${ic('cloud',24)}Get song</button>${s?.lines.length?`<button class="aLearn" data-a="open" data-id="${s.id}">${ic('book',24)}Practice</button>`:''}`;
/* the open song on the path; only one at a time */
let picked=null;P.book='<path d="M12 6.500C10 4.800 7.200 4 3 4v14.500c4.200 0 7 .8 9 2.500 2-1.700 4.800-2.500 9-2.500V4c-4.200 0-7 .8-9 2.500ZM12 6.500V21"/>';
act.pickSong=(d,b)=>{picked=picked===d.k?null:d.k;for(const m of document.querySelectorAll('[data-a=pickSong]')){const on=m.dataset.k===picked,r=m.closest('.stop');r.classList.toggle('on',on);m.setAttribute('aria-expanded',on);r.querySelector('.stopActs').inert=!on}
 if(picked)setTimeout(()=>{if(b.isConnected&&picked===d.k)b.closest('.stop').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},230)};
/* The dotted trail is drawn through wherever the shells are, so it follows along while a row opens. */
function drawTrail(z){const svg=z.querySelector('.zPath'),h=z.clientHeight,mid=88,rows=[...z.querySelectorAll('.stop')];if(!svg||!h||!rows.length)return;
 const bay=z.matches('.bay'),low=innerWidth<600?62:76,top=bay?low:mid,end=bay||z.matches('.z-deep')?low:mid,at=rows.map(r=>{const s=r.querySelector('.shellNo').parentNode;return[parseFloat(getComputedStyle(s).paddingLeft)+38,r.offsetTop+s.offsetTop+s.offsetHeight/2]}),first=z.matches('.z-shore'),tail=z.matches('.z-midnight')?70:0;
 let d=first?`M${at[0]}`:bay?`M${top} 0C${top+22} ${at[0][1]*.3} ${top+18} ${at[0][1]*.55} ${at[0]}`:`M${mid} 0C${mid} ${at[0][1]*.45} ${at[0][0]} ${at[0][1]*.6} ${at[0]}`;at.forEach(([x,y],i)=>{if(!i)return;const[a,b]=at[i-1],m=(y-b)/2,w=bay?i%2?9:-9:0;d+=`C${a-w} ${b+m} ${x+w} ${y-m} ${x} ${y}`});{const[x,y]=at.at(-1),m=(h-y)*.5;d+=bay?`C${x-16} ${y+m} ${end-9} ${h-m*.6} ${end} ${h}`:`C${x} ${y+m} ${end} ${h-m} ${end} ${h}`;if(tail)d+=`q9 18 11 ${tail}`}
 svg.setAttribute('height',h);svg.firstChild.setAttribute('d',d);
 /* when the buttons sit under the song, the trail stops at the card instead of running behind them */
 const on=z.querySelector('.stop.on'),hide=on&&innerWidth<600;svg.style.clipPath=hide?`path(evenodd,"M0 0H200V${h+tail}H0ZM0 ${on.offsetTop+5}H200V${on.offsetTop+on.offsetHeight-5}H0Z")`:''}
let trail;function watchPath(){trail?.disconnect();trail=new ResizeObserver(l=>l.forEach(e=>drawTrail(e.target.closest('.zone'))));for(const z of document.querySelectorAll('.z-shore,.z-shallows,.z-deep,.bay')){drawTrail(z);trail.observe(z);z.querySelectorAll('.stop').forEach(r=>trail.observe(r))}}
/* songs 11 to 31, in four more areas below Deep water: [id, name, first song, last song, picture] */
const BAYS=[
 ['sunset','Sunset Bay',11,15,'<svg width="77" height="38" viewBox="0 0 77 38"><path fill="#cc6478" d="M19 22a20.500 20.500 0 0 1 41 0Z"/><path fill="#cc6478" d="M0 22.200 19 21H60L77 22.200 60 23.200H19Z"/><path stroke="#cc6478" stroke-width="2" stroke-linecap="round" d="M24 29.500H56M34 35.500H46"/></svg>'],
 ['lagoon','Moonlight Lagoon',16,20,'<svg width="52" height="41" viewBox="0 0 52 41"><path fill="#a974ae" d="M23 1.500A12 12 0 1 0 37 18.600 12.500 12.500 0 0 1 23 1.500Z"/><path stroke="#a974ae" stroke-width="2" stroke-linecap="round" d="M2 28.500H50M14 34H38M21 39H31"/></svg>'],
 ['pearl','Pearl Paradise',21,25,'<svg width="52" height="46" viewBox="0 0 52 46" fill="none" stroke="#b578ad" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M8 29C4 24 1 20 2 15.500 3 11.500 7 10 10 11.500 10 6.500 15 4 19 6.500 21 1 31 1 33 6.500 37 4 42 6.500 42 11.500 45 10 49 11.500 50 15.500 51 20 48 24 44 29M11 15 18 25M20 10 23 21M32 10 29 21M41 15 34 25M3 31Q26 37 49 31 45 45 26 45T3 31Z"/><path d="M3 31Q12 27.500 19 28M49 31Q40 27.500 33 28"/><circle cx="26" cy="27.500" r="5.500" fill="#fff0f8" stroke="none"/></svg>'],
 ['midnight','Midnight Ocean',26,31,'<svg width="54" height="24" viewBox="0 0 54 24"><path stroke="#aab0ff" stroke-width="1.300" stroke-linecap="round" d="M10 12Q20 5 32 1M31 17Q41 10 52 7"/><path fill="#aab0ff" stroke="#aab0ff" stroke-width="1.200" stroke-linejoin="round" d="m4.700 11.400 1.800 2.500 3-.4-1.700 2.500 1.300 2.800-3-.9-2.200 2.100-.1-3L1 15.500l2.900-1.100ZM26.500 16.600l1.400 2 2.400-.3-1.400 2 1 2.200-2.300-.7-1.800 1.700v-2.400l-2.200-1.200 2.300-.9Z"/></svg>']];
/* the colored water at the top and bottom of each of them, with the trail running over it */
const bayWave=at=>`<svg class="bWave ${at}" viewBox="0 0 390 28" preserveAspectRatio="none" aria-hidden="true"><path d="${at==='top'?'M0 20C60 6 100 28 165 28S270 12 310 14 360 22 390 20V0H0Z':'M0 9C60-3 100 13 165 13S270-3 310 1 360 7 390 5V28H0Z'}"/></svg>`;
function homeView(){const up=nextUp(),s=up.s,c=up.c,title=c?.title||s.title,sub=c?`${c.py}, ${c.en}`:s.artist||'Your own song',n=[...title].length,q=quest();
 const stops=list=>list.map(c=>{const s=savedOf(c),b=bestOf(c.key),on=c.key===picked,bay=c.zone==='more',by=bay&&/,/.test(c.en)?show(c.artist):c.en;return`<div class="stop ${bay||c.n%2?'':'rt'} ${on?'on':''}" style="--n:${[...c.title].length};--p:${[...c.py].reduce((w,x)=>w+(/[ijlīíǐì ’]/.test(x)?.27:.62),0).toFixed(1)}"><button class="stopMain" data-a="pickSong" data-k="${c.key}" aria-expanded="${on}" aria-controls="acts-${c.key}"><svg class="shellNo" width="76" height="76" viewBox="-2 -1 52 48" aria-hidden="true"><path stroke-width="2.400" d="${SHAPE}"/><text x="24" y="31" text-anchor="middle">${c.n}</text></svg><span class="stopText"><b lang="zh-Hant">${esc(show(c.title))}</b><span>${c.py}</span><span class="stopEnd">${starRow(b.stars)}${b.score?`<em>Best ${b.score}</em>`:''}<i>${esc(by)}</i></span></span></button>
<div class="stopActs" id="acts-${c.key}" ${on?'':'inert'}><div>${songActs(s,c)}</div></div></div>`}).join('');
 const zone=(id,name,level)=>`<section class="zone z-${id}">${id==='shore'?'':'<svg class="zWave" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24Q50 2 110 20T230 18T330 16T390 12V41H0Z"/></svg>'}<svg class="zPath" width="200" height="1" aria-hidden="true"><path/></svg><div class="zName"><h2>${name}</h2><span>${level}</span></div>
${stops(PATH.filter(c=>c.zone===id))}${id==='deep'?bayWave('low'):''}</section>`,bay=([id,name,a,z,art])=>`<section class="zone bay z-${id}">${bayWave('top')}${bayWave('low')}<svg class="zPath" width="200" height="1" aria-hidden="true"><path/></svg><div class="zName"><h2>${name}</h2><span>Songs ${a}–${z}</span><div class="bArt" aria-hidden="true">${art}</div></div>
${stops(PATH.slice(a-1,z))}</section>`;
 queueMicrotask(watchPath);
 return`<div class="hero"><svg class="hSky" viewBox="0 0 390 384" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#pStars"/></svg><div class="hSun" aria-hidden="true"></div><svg class="hLand" viewBox="0 0 390 384" preserveAspectRatio="none" aria-hidden="true"><path class="h1" d="M0 232Q70 200 150 226T300 212T390 206V384H0Z"/><path class="h2" d="M0 262Q90 232 190 258T390 240V384H0Z"/><path class="h3" d="M0 338Q60 318 130 336T270 334T390 328V384H0Z"/><path class="h4" d="M0 348Q60 328 130 346T270 344T390 338V385H0Z"/></svg>
<div class="hTop"><h1 class="brand">${SHELL}Shells</h1><div class="hCount"><b class="cFire" role="img" aria-label="${streak()} day streak"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 2-2 0-6 2-10Z"/></svg><span>${streak()}</span></b><button class="hShop" data-a="shOpen" aria-label="Shell Shop, ${shellCount()} shells">${ic('bag',25)}<span>${shellCount()}</span></button></div></div>
<div class="hNext"><div class="up">Next up</div><h2 lang="zh-Hant" style="--n:${n}">${esc(show(title))}</h2><div class="py2" style="--l:${[...sub].length}">${esc(sub)}</div></div>
${hasAudio(s)?`<button class="bigSing" data-a="singNow" data-id="${s.id}">${ic('mic',24)}Sing</button>`:inDrive(s)?`<button class="bigSing" data-a="getSong" data-id="${s.id}">${ic('cloud',24)}Get song</button>`:`<button class="bigSing" data-a="connect">${ic('cloud',24)}Get songs</button>`}
<div class="hCrab">${shoreShell}${dress(crab('mic'),S.shop?.wear)}</div><button class="hStall" data-a="shStall" aria-label="Shell Shop">${stall()}</button></div>
<section class="zone z-quest">${q?`<div class="quest"><b class="qWord" lang="zh-Hant">${q.ch}</b><div><strong>${q.done?'Quest done!':`Sing ${QUEST_LINES} lines with ${q.py}`}</strong><div class="qBar"><span><i style="width:${Math.min(100,100*questCount(q)/QUEST_LINES)}%"></i></span>${Math.min(QUEST_LINES,questCount(q))} of ${QUEST_LINES}</div></div><b class="qPay" aria-label="${QUEST_SHELLS} shells">+${QUEST_SHELLS}${coin(17)}</b></div>`:`<div class="quest"><b class="qWord" lang="zh-Hant">歌</b><div><strong>Your first quest is waiting</strong><p>Start a song to practice your first lines.</p></div></div>`}</section>
${zone('shore','Shore','Easy')}${zone('shallows','Shallows','Medium')}${zone('deep','Deep water','Hard')}
${BAYS.map(bay).join('')}<div class="zEnd"></div>`}

/* ---------- getting a song that isn't here yet ---------- */
act.needSong=d=>{const c=PATH.find(c=>c.key===d.k),s=song(d.id)||(c?savedOf(c):null);getSheet(s,c||(s?placeOf(s):null))};
function getSheet(s,c){const title=c?.title||s.title,far=inDrive(s);openSheet(`<div class="center songCard" data-id="${s?.id||''}"><h2 lang="zh-Hant" style="--n:${[...title].length}">${esc(show(title))}</h2><div id="dlBox">${far?dlBox(s):noSong(s)}</div></div>`,'wordSheet songSheet');if(far&&live()&&!dl.has(s.id))act.getSong({id:s.id})}
/* show a song selected in its list, with Sing and Learn ready */
function showPicked(s){const k=R.v==='home'?placeOf(s)?.key||s.id:s.id;picked=k;close();render(true);$(`[data-a=pickSong][data-k="${k}"]`)?.scrollIntoView({block:'center'})}
/* what to do about a song that has no sound anywhere yet */
const noSong=s=>!syncable?'<p>This song isn’t on this phone yet.</p><button class="primary wide" data-a="go" data-v="import">Import songs</button>':linked()||live()?`<p>${s?.audio?'This song is only on your other device. Sync there first.':'This song isn’t in your Shells library folder yet. Put it there and it shows up here.'}</p><button class="primary wide" data-a="connectMine">Check my Drive again</button>`:'<button class="primary wide" data-a="connect">'+ic('cloud',22)+'Get songs</button>';

/* ---------- bringing a song from Drive ---------- */
const dl=new Map();
const dlBox=s=>{const x=dl.get(s.id);return x?`<p role="status">Downloading your song…</p><div class="dlBar ${x.p==null?'free':''}" role="progressbar" aria-label="Download"><i style="transform:translateX(${x.p==null?0:x.p*100-100}%)"></i></div>`:`${live()?'':'<p>This song is in your Google Drive.</p>'}<button class="primary wide" data-a="getSong" data-id="${s.id}">${ic('cloud',22)}Download song</button>`};
async function downloadSong(s){if(dl.has(s.id))return dl.get(s.id).job;const x={p:null};dl.set(s.id,x);const draw=()=>{const b=$('#dlBox');if(b)b.innerHTML=dlBox(s)};draw();let at=0;
 return x.job=(async()=>{try{await getAudio(s,p=>{x.p=p;if(performance.now()-at>120){at=performance.now();const i=$('#dlBox .dlBar i');if(i&&p!=null){i.parentNode.classList.remove('free');i.style.transform=`translateX(${p*100-100}%)`}}});return true}catch(e){toast(e.name==='QuotaExceededError'?'There is not enough space for this song on your device.':e.message==='Failed to fetch'||e instanceof TypeError?'You seem to be offline. Try again when you have internet.':e.message||'The song did not download. Try again.');return false}finally{dl.delete(s.id);draw()}})()}
act.getSong=async d=>{const s=song(d.id);try{if(!live())await signIn()}catch(e){return toast(e.message)}if(!$('#dlg').open&&R.v==='home')getSheet(s,placeOf(s));if(await downloadSong(s)){prepAll();if($('#dlg').open&&$('#dlBox'))showPicked(s);else if(R.v==='karaoke'&&R.id===s.id){R.gone=false;render()}}};

/* A #folder=… link selects a Drive library on this device. No OAuth or sync document needed.
   Keep local imports and existing study data. Only request media through the player on tap. */
async function readSongFolder(folder){
 if(!API_KEY||!AUDIO_ID.test(folder))throw Error('Missing Drive configuration');
 const files=[];
 let pageToken;
 do{
  const query=new URLSearchParams({q:"'"+folder+"' in parents and trashed=false and mimeType contains 'audio/'",
   fields:'nextPageToken,files(id,name)',orderBy:'name',pageSize:'100',key:API_KEY});
  if(pageToken)query.set('pageToken',pageToken);
  const response=await fetch(DRIVE+'/files?'+query,{credentials:'omit',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Drive listing failed');
  const page=await response.json();
  files.push(...page.files.filter(f=>AUDIO_ID.test(f.id)&&/\.(mp3|m4a|wav)$/i.test(f.name)));
  pageToken=page.nextPageToken;
 }while(pageToken);
 return files;
}
function attachFolderSongs(files,home=false){
 let changed=false;
 for(const file of files){
  const title=file.name.replace(/\.[^.]+$/,'').replace(/^\s*\d{1,3}[\s._-]+/,'').trim();
  if(!title)continue;
  const c=PATH.find(item=>flat(item.title)===flat(title));
  const id=c?'p-'+c.key:'folder-'+file.id;
  let s=S.songs.find(item=>item.remote===file.id||item.driveId===file.id)
    ||(c?savedOf(c):S.songs.find(item=>item.id===id));
  if(!s){
   if(!home&&S.del?.[id])continue;
   s=c?ensureSong(c):{id,title,artist:title==='愛愛愛'?'方大同 · Khalil Fong':'',link:'',lines:[]};
   if(!c)S.songs.push(s);
  }
  if(s.remote===file.id&&file.dur&&(home||!s.dur))s.dur=file.dur;
  if(hereAudio.has(s.id)||s.remote||(!home&&s.audio&&s.driveId!==file.id))continue;
  s.remote=file.id;
  s.audio=s.audio||file.name;
  if(file.dur)s.dur=file.dur;
  changed=true;
 }
 return changed;
}
async function refreshSongFolder(){
 const key='shells-song-folder';
 const requested=new URLSearchParams(location.hash.slice(1)).get('folder');
 const folder=requested||ls(key);
 if(!folder||!AUDIO_ID.test(folder))return;
 try{
  const files=await readSongFolder(folder);
  if(!files.length){toast('No accessible audio files found in the linked folder.');return}
  ls(key,folder);
  if(attachFolderSongs(files)){
   await save();
   if(['home','music'].includes(R.v)&&calm())render(true);
  }
 }catch{toast('Could not refresh the song folder. Check the connection and Drive link access.')}
}
{
 const previousStart=afterStart;
 afterStart=()=>{previousStart();refreshSongFolder()};
}
