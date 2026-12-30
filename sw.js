// Micheleto Growth PWA v5: páginas rede-primeiro, ativos cache-primeiro com atualização.
const CACHE = "micheleto-growth-v5";
const CORE = [
  "./", "index.html", "offline.html",
  "style/site.css?v=5", "script/site.js?v=5", "manifest.webmanifest",
  "assets/logo-mark.svg", "assets/logo-maskable.svg", "assets/logo-horizontal.svg", "assets/icon.svg", "assets/hero-growth.svg", "assets/app-growth.svg",
  "assets/experiments.svg", "assets/data-dashboard.svg", "assets/retention.svg", "assets/academy.svg",
  "roots/servicos/index.html", "roots/academy/index.html", "roots/micheleto/index.html",
  "roots/contato/index.html", "roots/noticias/index.html",
  "roots/noticias/pilares-de-growth-marketing.html", "roots/palestras/index.html"
];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === "navigate" || /\.(?:css|js|webmanifest)(?:\?|$)/.test(req.url)) {
    event.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then((hit) => hit || caches.match("offline.html"))));
    return;
  }
  event.respondWith(caches.match(req).then((hit) => {
    const network = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || network;
  }));
});
