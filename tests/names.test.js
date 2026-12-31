/* Every script shares one global scope, so two functions with the same name replace each other without an error.
   Run: node tests/names.test.js */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]).filter(f=>!f.startsWith('vendor')),seen=new Map();
for(const f of files)for(const m of fs.readFileSync(path.join(root,f),'utf8').matchAll(/^(?:async )?function\*?\s+(\w+)/gm))seen.set(m[1],[...seen.get(m[1])||[],f]);
const twice=[...seen].filter(([,l])=>l.length>1);
for(const[n,l]of twice)console.log(`${n} is declared in ${l.join(' and ')}`);
if(!files.length||twice.length)process.exit(1);
console.log(`all good, ${seen.size} functions`);
