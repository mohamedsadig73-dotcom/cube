// Keeps the whole game on the phone so it opens without internet.
// After changing any file, raise the number so phones fetch the new copy.
const CACHE = 'cube-trainer-12';
const FILES = ['./', 'index.html', 'coach.js', 'course.js', 'scan.js', 'solver.js', 'three.min.js', 'fonts.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Other apps on the same github.io address have their own caches: remove only this game's old ones.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('cube-trainer-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok && e.request.url.startsWith(self.registration.scope)) c.put(e.request, r.clone()); // refill if the copy was cleared
    return r;
  }));
});
