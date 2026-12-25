// 電波がないときも開けるように、アプリ一式を端末に保存する
const PRE='unit-calc-',CACHE=PRE+'ed6d73d4f9',FONT=PRE+'font';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!=CACHE&&x!=FONT).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 画面本体：つながれば最新版、3秒待っても来なければ保存版
const page=async req=>{const c=await caches.open(CACHE),net=fetch(req,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});net.catch(()=>{});
 const saved=await c.match('./');if(!saved)return net;
 return Promise.race([net.then(r=>r.ok?r:saved).catch(()=>saved),new Promise(f=>setTimeout(()=>f(saved),3000))])};
const keep=async(req,name)=>{const c=await caches.open(name),hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(e.request.mode=='navigate')e.respondWith(page(e.request));
 else if(u.origin==location.origin&&u.href.startsWith(self.registration.scope))e.respondWith(keep(e.request,CACHE));
 else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(keep(e.request,FONT))});
