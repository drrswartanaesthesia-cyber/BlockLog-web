// Offline support: cache the app shell. Patient records live in IndexedDB, never in this cache.
const CACHE = "blocklog-v2";
// Text-recognition files for sticker scanning are cached too, so scanning works offline after install.
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png",
  "ocr/tesseract.min.js", "ocr/worker.min.js", "ocr/eng.traineddata.gz", "ocr/tesseract-core-simd-lstm.wasm.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Network first so updates arrive when online; fall back to the cache when offline.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match("index.html"))));
});
