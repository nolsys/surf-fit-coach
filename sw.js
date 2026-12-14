// Caches the app shell so it opens fast and offline. The pose model is cached by the browser on first use.
const C = "surf-fit-v26";
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(["./", "index.html", "app.js", "manifest.json", "icon.svg", "coaches.js", "demo.js", "img/coach-tia-1.jpg", "img/coach-tia-2.jpg"]))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)).catch(() => {}); return r; }).catch(() => caches.match(e.request)));
});
