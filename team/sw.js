const CACHE = "cm-team-v43";
const ASSETS = ["./","./index.html","./team.css?v=43","./team.js?v=48","./config.js?v=41","./admin.html?v=50","./admin.js?v=50","./admin.css?v=48","./approve.html?v=11","./widget.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","../assets/logo-mark.png"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS).catch(()=>{})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("cm-team-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith((async () => {
    try {
      const fresh = await fetch(event.request, { cache: "no-store" });
      if (fresh && fresh.ok) { const clone = fresh.clone(); caches.open(CACHE).then((cache) => cache.put(event.request, clone)); return fresh; }
      const cached = await caches.match(event.request);
      return cached || fresh || new Response("", { status: 503 });
    } catch (e) {
      const cached = await caches.match(event.request);
      if (event.request.mode === "navigate") return cached || (await caches.match("./index.html")) || new Response("", { status: 503 });
      return cached || new Response("", { status: 503 });
    }
  })());
});
