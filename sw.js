// 앱 화면을 기기에 보관해 오프라인에서도 연다. 화면은 새 버전 우선, 실패하면 보관본.
const C = "js-diary-v1";
const SHELL = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-180.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("js-diary-") && k !== C).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const keep = r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); } return r; };
  if (u.pathname.includes("/fonts/")) {
    e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(keep)));
  } else {
    e.respondWith(fetch(e.request).then(keep).catch(async () =>
      (await caches.match(e.request)) || (e.request.mode === "navigate" ? caches.match("./") : undefined) || Response.error()));
  }
});
