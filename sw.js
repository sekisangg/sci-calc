// 電波がないときも開けるように、アプリ一式を端末に保存する
const PRE='unit-calc-',CACHE=PRE+'eba99c0be1',FONT=PRE+'font';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// 準備が済んだのに交代できずに待っていたら、画面からの合図でもう一度交代をかける
self.addEventListener('message',e=>{if(e.data=='swap')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!=CACHE&&x!=FONT).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 画面本体：いつも保存版をすぐ出す。新しい版は、この sw.js が変わったときにまとめて入れ替える
const page=async req=>await(await caches.open(CACHE)).match('./')||fetch(req);
const keep=async(req,name)=>{const c=await caches.open(name),hit=await c.match(req,{ignoreVary:true});if(hit)return hit;if(!navigator.onLine)return Response.error();const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(e.request.mode=='navigate')e.respondWith(page(e.request));
 else if(u.origin==location.origin&&u.href.startsWith(self.registration.scope))e.respondWith(keep(e.request,CACHE));
 else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(keep(e.request,FONT))});
