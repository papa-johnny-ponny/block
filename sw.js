// Network-first: always fetch the latest version when online, fall back to cache offline.
const CACHE = 'block-v36';
const FILES = ['./', 'index.html', 'sync.js', 'cal.js', 'videos.js', 'log.js', 'home.js', 'steps.js','exp.js','detmering.js','reg.js','weaklinks.js','rpaz.js','quick.js','run.js','flow.js','stone.js','warm.js','tabs.js','profile.js','calc.js','swipe.js','search.js','book.js','mix.js','import.js','packs.js','clips.js','gen.js','ai.js','chat.js','ui.js','nav.js', 'manifest.webmanifest', 'icon-180-lime.png', 'icon-192-lime.png', 'icon-512-lime.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
