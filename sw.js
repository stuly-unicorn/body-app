// Keeps a complete copy of the app on the phone, so it opens instantly and without internet.
// Each version has its own copy. A new version is used only once every file of it has arrived, never half old and half new.
const VERSION = '6f82ba6148'; // set by: npm run stamp
const CACHE = `body-app-${VERSION}`;
const FILES = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/body-pixel.ttf', 'icons/icon-180.png', 'icons/icon-192.png',
  'js/app.js', 'js/shooting-stars.js', 'js/log.js', 'js/body-rules.js', 'js/link-rules.js', 'js/link.js', 'js/lungs-rules.js', 'js/sports-rules.js', 'js/sports-screen.js', 'js/moves-screen.js', 'js/kidneys-screen.js', 'js/kidneys-rules.js', 'js/heart-rules.js', 'js/heart-screen.js', 'js/gut-rules.js', 'js/gut-screen.js', 'js/micro.js', 'js/learn.js', 'js/brain-rules.js', 'js/old-grades.js', 'js/brain-screen.js', 'js/checkin-rules.js', 'js/checkin-screen.js', 'js/liver-rules.js', 'js/liver-screen.js', 'js/goals-rules.js', 'js/goals-screen.js', 'js/saved.js', 'js/store.js', 'js/stage.js', 'js/pictures.js', 'data/sections.js', 'data/recovery.js', 'data/moves-by.js', 'data/moves-arms.js', 'data/moves-trunk.js', 'data/moves-chest-core.js', 'data/moves-legs.js', 'data/kidneys.js', 'data/learn-brain.js', 'data/learn-gut.js', 'data/learn-heart.js', 'data/learn-kidneys.js', 'data/learn-kit.js', 'data/learn-liver.js', 'data/learn-lungs.js', 'data/heart.js', 'data/sports.js', 'data/lungs.js', 'data/titanium.js', 'data/gut.js', 'data/brain.js', 'data/liver.js', 'data/goals.js',
  'art/pixel.js', 'art/tissue.js', 'art/section.js', 'art/scan.js', 'art/body.js', 'art/lungs.js', 'art/kit.js', 'art/extras.js', 'art/fine/kit.js', 'art/fine/lungs.js', 'art/metal.js', 'art/titanium.js', 'art/titanium-more.js', 'art/titanium-biceps.js', 'art/titanium-elbows.js', 'art/titanium-knees.js', 'art/titanium-shoulders.js', 'art/titanium-hips.js', 'art/titanium-glutes.js', 'art/titanium-calves.js', 'art/jiujitsu.js', 'art/running.js', 'art/swimming.js', 'art/cycling.js',
  'art/gut.js', 'art/gut-kit.js', 'art/gut-city.js', 'art/gut-towers.js', 'art/gut-life.js', 'art/gut-settle.js', 'art/gut-rise.js', 'art/gut-finale.js', 'art/gut-microbe.js', 'art/micro-kit.js', 'art/airways.js', 'art/alveolus.js', 'art/liver-lobule.js', 'art/nephron.js', 'art/tubule-cell.js', 'art/learn/brain-neuron.js', 'art/learn/brain-organ.js', 'art/learn/brain-receptors.js', 'art/learn/brain-synapse.js', 'art/learn/filter.js', 'art/learn/gut-acid.js', 'art/learn/gut-enterocyte.js', 'art/learn/gut-secretion.js', 'art/learn/gut-villi.js', 'art/learn/heart-artery.js', 'art/learn/heart-cell.js', 'art/learn/heart-chambers.js', 'art/learn/heart-coronary.js', 'art/learn/liver-cell.js', 'art/learn/liver-lobule.js', 'art/learn/liver-organ.js', 'art/learn/liver-simple.js', 'art/learn/lungs-airways.js', 'art/learn/lungs-alveolus.js', 'art/learn/lungs-match.js', 'art/learn/map.js', 'art/learn/nephron.js', 'art/learn/wall.js', 'art/gut-villi.js', 'art/gut-brush.js', 'art/gut-guests.js', 'art/brain.js', 'art/brain-shape.js', 'art/brain-folds.js', 'art/brain-tissue.js', 'art/brain-cells.js', 'art/brain-lights.js', 'art/brain-storm.js', 'art/neuron.js', 'art/nerves.js', 'art/liver.js', 'art/heart.js', 'art/artery.js', 'art/liver-shape.js', 'art/liver-cell.js', 'art/fine/kidneys.js', 'art/blocks.js', 'art/table.js', 'art/hologram.js', 'art/figure.js', 'art/turn.js', 'art/figure/kit.js', 'art/figure/front.png', 'art/figure/back.png', 'art/figure/front-under.png', 'art/figure/back-under.png', 'art/figure/damage.js', 'art/space.png', 'art/space-wide.png',
  ...['geometry', 'figure', 'poses', 'ink', 'plate', 'shoulders', 'shoulders-sides', 'hips', 'hips-sides', 'knees', 'hamstrings', 'ankles', 'ankles-outer', 'ankles-sides', 'arms', 'trunk', 'chest-core', 'legs'].map((id) => `art/moves/${id}.js`),
  ...['shapes', 'closeup', 'ankle', 'knee', 'hip', 'shoulder', 'elbow', 'hand', 'arm', 'neck', 'upper-back', 'lower-back', 'chest', 'core', 'torso', 'glute', 'thigh', 'calf'].map((id) => `art/joints/${id}.js`),
  ...['neck', 'shoulders', 'upperBack', 'chest', 'biceps', 'elbows', 'hands', 'core', 'lowerBack', 'hips', 'glutes', 'quads', 'hamstrings', 'knees', 'calves', 'ankles'].flatMap((id) => [`art/${id}.js`, `art/fine/${id}.js`, `art/figure/${id}.js`, `data/steps/${id}.js`]),
];
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map((f) => new Request(`${f}?v=${VERSION}`, { cache: 'reload' }))); // all or nothing
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('body-app') && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(e.request, { ignoreSearch: true })) ?? fetch(e.request))());
});
