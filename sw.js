/* Tech Kadak SW v48 — network-first HTML/CSS/JS (no stale UI), cache fallback offline */
const CACHE='techkadak-v60';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','index.html','offline.html','manifest.json','store.css','kadak-v2.css','store.js','logo-small.jpg','banner-mobile.jpg'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url); if(u.origin!==location.origin)return;
 const put=(req,r)=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c)).catch(()=>{})}return r};
 const fresh=e.request.mode==='navigate'||/\.(css|js|html)$/.test(u.pathname);
 if(fresh){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>put(e.request,r)).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('offline.html'))));return}
 /* cache-first + background revalidate (stale image/icon hamesha ke liye nahi rukta) */
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(h=>{
   const net=fetch(e.request).then(r=>put(e.request,r)).catch(()=>h);
   return h||net;
 }));
});
