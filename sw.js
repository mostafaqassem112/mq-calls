const C = 'mq-calls-v5';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html', './manifest.json', './icon-192.png'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isDoc = e.request.mode === 'navigate' || /\.html?$/.test(url.pathname) || /\/$/.test(url.pathname);
  if (isDoc) {
    e.respondWith(
      fetch(e.request, { cache: 'reload' }).then(res => {
        const cp = res.clone();
        caches.open(C).then(c => c.put(e.request, cp));
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    const cp = res.clone();
    caches.open(C).then(c => c.put(e.request, cp));
    return res;
  }).catch(() => caches.match('./index.html'))));
});
