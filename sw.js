// Мінімальний service worker: потрібен, щоб браузер дозволив "Установити застосунок".
// Сторінка завжди береться з мережі; кеш лише на випадок відсутності інтернету.
const CACHE = "chat-shell-v23";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "index.html", "icon-192.png"])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

// Сповіщення про дзвінок
self.addEventListener("push", function (e) {
  var d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || "Наш чат", { body: d.body || "", icon: "icon-192.png" }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    return list.length ? list[0].focus() : clients.openWindow("./");
  }));
});
