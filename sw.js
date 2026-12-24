/* Tech Kadak service worker v31 — stale-while-revalidate: repeat load instant,
   background mein fresh copy. Navigation network-first (fresh HTML), offline fallback. */
const CACHE = 'techkadak-v35';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'data.js', 'assets.js', 'privacy.html','terms.html','offline.html','manifest.json','glass.css','glass.js','dock.css','dock.js','pro.css','kadak.css','icon.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('index.html', copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('index.html').then(h => h || caches.match('offline.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => {
    const net = fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
