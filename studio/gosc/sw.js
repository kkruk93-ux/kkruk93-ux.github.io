/* Service worker wersji dla gości: cache powłoki, offline. Bez logowania i bez zewnętrznych wywołań. */
var CACHE = "gosc-v1";
var FILES = ["./", "./index.html", "./data.js", "./manifest.webmanifest", "../lib/cytoscape.min.js",
  "../assets/rovi-shadow-192.png", "../assets/rovi-shadow-512.png", "../assets/rovi-shadow-banner.webp", "../assets/szum.png", "../assets/articles/cobe.jpg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf("gosc-") === 0 && x !== CACHE; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match("./index.html"); }); }));
});
