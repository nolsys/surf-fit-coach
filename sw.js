// Caches the app shell so it opens fast and offline. The pose model is cached by the browser on first use.
const C = "surf-fit-v53";
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(["./", "index.html", "app.js", "manifest.json", "icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "coaches.js", "demo.js", "account.js", "pathway.js", "clips.js", "pick.js", "videos.js", "img/coach-tia-1.jpg", "img/coach-tia-2.jpg", "img/coach-tia-3.jpg", "img/coach-tia-4.jpg", "img/coach-tia-5.jpg", "img/coach-kai-1.jpg", "img/coach-kai-2.jpg", "img/coach-kai-3.jpg", "img/coach-kai-4.jpg", "img/coach-dave-1.jpg", "img/coach-aroha-1.jpg", "img/coach-nutz-1.jpg", "img/coach-sarge-1.jpg", "img/coach-unit7-1.jpg"]))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin && !/jsdelivr|fonts\.(googleapis|gstatic)\.com/.test(e.request.url)) return;
  const same = new URL(e.request.url).origin === location.origin;
  // Same-site files are always rechecked with the server, so updates show on the next open.
  e.respondWith((same ? fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(e.request)).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)).catch(() => {}); return r; }).catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" })
    // Offline and opened from the home screen: fall back to the cached app page.
    .then(hit => hit || (e.request.mode === "navigate" ? caches.match("./") : undefined))));
});
