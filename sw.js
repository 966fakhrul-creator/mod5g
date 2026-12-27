const CACHE = 'mod5g-v3';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('mod5g-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Rangkaian dahulu, simpanan jika luar talian. Ujian kelajuan tidak disimpan.
self.addEventListener('fetch', e => {
  if (e.request.url.endsWith('.apk')) return;
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) {
        const copy = r.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      }
      return r;
    }).catch(async () =>
      (await caches.match(e.request, { ignoreSearch: true })) ||
      (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});
