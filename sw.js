// Keeps a copy of the app on the phone so it opens without internet.
// Online, it always asks for the newest version first; if the network is slow or gone, it uses the saved copy.
const CACHE = 'body-app';
const FILES = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/body-pixel.ttf', 'icons/icon-180.png', 'icons/icon-192.png',
  'js/app.js', 'js/rules.js', 'js/store.js', 'js/stage.js', 'js/pictures.js', 'data/sections.js',
  'art/pixel.js', 'art/tissue.js', 'art/body.js',
  ...['neck', 'shoulders', 'upperBack', 'chest', 'arms', 'hands', 'core', 'lowerBack', 'hips', 'thighs', 'knees', 'ankles'].flatMap((id) => [`art/${id}.js`, `data/steps/${id}.js`]),
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then((r) => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    fresh.catch(() => {});
    return Promise.race([fresh.then((r) => (r.ok ? r : saved)), new Promise((ok) => setTimeout(ok, 2500, saved))]).catch(() => saved);
  })());
});
