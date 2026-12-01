/* Guarda la puerta de entrada para que abra sin internet. */
var V = "shell-v2";
var FILES = ["./", "index.html", "manifest.webmanifest"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return Promise.all(FILES.map(function (f) { return fetch(new Request(f, { cache: "reload" })).then(function (r) { if (!r.ok) throw new Error("x"); return c.put(f, r); }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("shell-") === 0 && k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (hit) {
      var red = fetch(r.url, { cache: "no-cache" }).then(function (res) { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(function () { return hit || c.match("index.html"); });
      return hit || red;
    });
  }));
});
