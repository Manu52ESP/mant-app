/* Guarda la puerta de entrada para que abra sin internet. */
var V = "shell-v3";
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
  var u = new URL(r.url);
  if (u.search) { e.respondWith(fetch(r).catch(function () { return caches.open(V).then(function (c) { return c.match(u.pathname.split("/").pop() || "./"); }); })); return; }
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (hit) {
      var red = fetch(r.url, { cache: "no-cache" }).then(function (res) { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(function () { return hit || c.match("index.html"); });
      return hit || red;
    });
  }));
});

/* Avisos al móvil (notificaciones push) */
self.addEventListener("push", function (e) {
  var d = { t: "Aviso", b: "" };
  try { d = e.data.json(); } catch (x) { try { d.b = e.data.text(); } catch (y) { } }
  e.waitUntil(self.registration.showNotification(d.t || "Aviso", { body: d.b || "", tag: "aviso-" + Date.now(), renotify: true, silent: false, vibrate: [200, 100, 200], data: { u: d.u || "./" } }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow(self.registration.scope);
  }));
});
