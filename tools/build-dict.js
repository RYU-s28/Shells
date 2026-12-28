// Trims CC-CEDICT to what the app shows: word, numbered pinyin (Taiwan reading if listed), short meanings.
const fs=require('fs');const j=JSON.parse(fs.readFileSync('node_modules/cedict-json/cedict.json'));
const m=new Map();
for(const e of j){const w=e.traditional;if([...w].length>4||!/^[\u3400-\u9fff]+$/.test(w))continue;
 let p=e.pinyin;const tw=e.english.join(' ').match(/Taiwan pr\. \[([^\]]+)\]/);
 const n=[...w].length;if(tw&&tw[1].split(' ').length===n)p=tw[1];
 const proper=/^[A-Z]/.test(e.pinyin);
 const d=e.english.filter(x=>!/^CL:|Taiwan pr\.|^(old |erroneous |archaic )?variant of|^surname |^also pr\.|^see /.test(x)).slice(0,3).map(x=>x.replace(/\|[^\s\[\],;)]+/g,'').replace(/\[[^\]]*\]/g,'').slice(0,80));
 if(!d.length||(proper&&n>3))continue;
 (m.get(w)||m.set(w,[]).get(w)).push([proper?1:0,p.toLowerCase(),d.join('; ')]);}
const out=[];for(const[w,a]of m){a.sort((x,y)=>x[0]-y[0]);out.push([w,...a.slice(0,4).flatMap(x=>[x[1],x[2]])].join('\t'))}
fs.writeFileSync('dict.js','// CC-CEDICT (CC BY-SA 4.0), trimmed by tools/build-dict.js\nwindow.DICT='+JSON.stringify(out.join('\n'))+';');
console.log(out.length);for(const k of['著迷','眼睛','於','和','垃圾','的','了','特別','星期'])console.log(out.find(x=>x.startsWith(k+'\t')));
