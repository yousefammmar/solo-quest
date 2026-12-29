// Keeps the app opening without internet. tool/release_web.sh fills in the two
// lines below; a changed version makes phones fetch the new app in the
// background; the open page keeps running and the next start is the new one.
const VERSION = '6e5e125f7513';
const FILES = ["./", "assets/AssetManifest.bin", "assets/AssetManifest.bin.json", "assets/FontManifest.json", "assets/NOTICES", "assets/assets/fonts/Cairo.ttf", "assets/assets/fonts/Fredoka.ttf", "assets/assets/fonts/Nunito.ttf", "assets/assets/sounds/night.wav", "assets/assets/sounds/rain.wav", "assets/assets/sounds/soft_chime.wav", "assets/fonts/MaterialIcons-Regular.otf", "assets/fonts/fallback/Roboto-Regular.ttf", "assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js", "assets/packages/material_ui/shaders/ink_sparkle.frag", "assets/shaders/ink_sparkle.frag", "assets/shaders/stretch_effect.frag", "canvaskit/canvaskit.js", "canvaskit/canvaskit.wasm", "drift_worker.js", "favicon.png", "flutter.js", "flutter_bootstrap.js", "icon-180.png", "icon-512.png", "main.dart.js", "manifest.json", "sqlite3.wasm", "version.json"];
const CACHE = 'solo-quest-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('solo-quest-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (VERSION === 'dev' || e.request.method !== 'GET' || ![location.origin, 'https://fonts.gstatic.com'].includes(u.origin)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const key = e.request.mode === 'navigate' ? './' : e.request;
    const hit = await c.match(key, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.status === 200) e.waitUntil(c.put(key, r.clone()));
    return r;
  })());
});
