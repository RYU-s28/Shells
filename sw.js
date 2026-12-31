/* Keeps a copy of the app itself so it opens without internet. It always asks the network first, so updates show
   right away, and uses the copy only when the network fails. Songs live in the browser's database, not here. */
const CACHE='shells-app-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(['./','dict.js','assets/books/shidai-1.shellbook','fonts/nunito-latin-600-normal.woff2','fonts/nunito-latin-800-normal.woff2','fonts/nunito-latin-900-normal.woff2'].map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\/vendor\/hear\/|mic-?test/.test(u.pathname))return;
 const key=e.request.mode==='navigate'?'./':u.origin+u.pathname;
 e.respondWith(fetch(e.request.mode==='navigate'?u.href:e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&r.status===200){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)))}return r}).catch(async x=>{const c=await caches.open(CACHE),hit=await c.match(key);if(hit)return hit;throw x}))});
/* a partner's alert, sent by push/worker.js. iPhones need every push to show something */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(String(d.t||'Shells'),{body:String(d.b||''),tag:String(d.id||'shells'),renotify:true,icon:'apple-touch-icon.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>c.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow('./')}))});
