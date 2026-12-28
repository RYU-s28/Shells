'use strict';
/* Cover art stored inside an audio file: ID3v2 (MP3), MP4 (M4A) and FLAC. */
const bytesOf=async(f,a,b)=>new Uint8Array(await f.slice(a,b).arrayBuffer());
const u32=(b,i)=>((b[i]<<24)|(b[i+1]<<16)|(b[i+2]<<8)|b[i+3])>>>0,u28=(b,i)=>(b[i]&127)<<21|(b[i+1]&127)<<14|(b[i+2]&127)<<7|b[i+3]&127;
const chars=(b,i,n)=>String.fromCharCode(...b.subarray(i,i+n));
const ART_MAX=30e6;
/* unsynchronised tags carry an extra 00 after every FF */
function resync(b){const o=new Uint8Array(b.length);let n=0;for(let i=0;i<b.length;i++){o[n++]=b[i];if(b[i]===255&&b[i+1]===0)i++}return o.subarray(0,n)}
function id3Picture(b,v2){const enc=b[0];let i=1;if(v2)i=4;else{const m=i;while(i<b.length&&b[i])i++;if(chars(b,m,i-m)==='-->')return null;i++}
 const type=b[i++];if(enc===1||enc===2){while(i+1<b.length&&(b[i]||b[i+1]))i+=2;i+=2}else{while(i<b.length&&b[i])i++;i++}return i<b.length?{type,data:b.subarray(i)}:null}
async function id3Art(f,h){const v=h[3],size=u28(h,6);if(v<2||v>4||size>ART_MAX)return null;let b=await bytesOf(f,10,10+size);if(h[5]&128&&v<4)b=resync(b);
 let i=0;if(h[5]&64&&v>2)i=v===4?u28(b,0):u32(b,0)+4;const head=v===2?6:10;let best=null;
 while(i+head<=b.length&&b[i]){const id=chars(b,i,v===2?3:4),n=v===2?b[i+3]<<16|b[i+4]<<8|b[i+5]:v===4?u28(b,i+4):u32(b,i+4),flag=v===2?0:b[i+9];i+=head;if(!n||i+n>b.length)break;
  if((id==='APIC'||id==='PIC')&&!(flag&(v===4?12:192))){let d=b.subarray(i,i+n);if(v===4){if(flag&1)d=d.subarray(4);if(flag&2)d=resync(d)}const p=id3Picture(d,v===2);if(p&&(!best||p.type===3&&best.type!==3))best=p}i+=n}
 return best?.data||null}
/* finds one box inside another without reading the audio itself */
async function mp4Box(f,name,from,to){for(let i=from;i+8<=to;){const h=await bytesOf(f,i,i+16);let n=u32(h,0),s=8;if(n===1){n=u32(h,8)*2**32+u32(h,12);s=16}else if(n===0)n=to-i;if(n<s)return null;if(chars(h,4,4)===name)return[i+s,Math.min(i+n,to)];i+=n}return null}
async function mp4Art(f){let r=[0,f.size];for(const n of['moov','udta','meta','ilst','covr','data']){r=await mp4Box(f,n,...r);if(!r)return null;if(n==='meta')r=[r[0]+4,r[1]]}return r[1]-r[0]<ART_MAX?bytesOf(f,r[0]+8,r[1]):null}
async function flacArt(f){let best=null;for(let i=4;i+4<=f.size;){const h=await bytesOf(f,i,i+4),n=h[1]<<16|h[2]<<8|h[3];if((h[0]&127)===6){const b=await bytesOf(f,i+4,i+4+n),type=u32(b,0);let k=8+u32(b,4);k+=4+u32(b,k)+16;const d=b.subarray(k+4,k+4+u32(b,k));if(!best||type===3)best=d}if(h[0]&128)break;i+=4+n}return best}
async function embeddedCover(f){try{const h=await bytesOf(f,0,12),d=chars(h,0,3)==='ID3'?await id3Art(f,h):chars(h,4,4)==='ftyp'?await mp4Art(f):chars(h,0,4)==='fLaC'?await flacArt(f):null;if(!d?.length)return null;
  const img=await createImageBitmap(new Blob([d])),c=document.createElement('canvas'),k=Math.max(400/img.width,400/img.height);c.width=c.height=400;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,400,400);x.drawImage(img,(400-img.width*k)/2,(400-img.height*k)/2,img.width*k,img.height*k);return c.toDataURL('image/jpeg',.82)}catch{return null}}
/* a cover the person picked always wins; autoCover marks one taken from the file */
async function useFileCover(s,f){const art=await embeddedCover(f);if(art&&(!s.cover||s.autoCover)){s.cover=art;s.autoCover=true}else if(!art&&s.autoCover){delete s.cover;s.autoCover=false}else if(!art&&s.autoCover==null)s.autoCover=false}
/* songs imported before covers were read from files */
async function fillCovers(){let n=0;for(const s of[...S.songs])if(s.audio&&!s.cover&&s.autoCover==null){const b=await get('audio:'+s.id);if(!b)continue;await useFileCover(s,b);n++}if(n){await save();if(['home','music'].includes(R.v)&&calm())render(true)}}
