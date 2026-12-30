
// Micheleto Growth PWA: cache do essencial, rede primeiro nas páginas
const CACHE = 'micheleto-growth-v1';
const CORE = ['./','index.html','style/style.css','style/growth-pages.css','script/script.js','script/growth.js','manifest.webmanifest','icon.svg','img/menu/logo.svg','img/section-hero/capa.png','img/section-logos/logo-micheleto.png','img/section-biografia/foto1.png','roots/servicos/index.html','roots/academy/index.html','roots/micheleto/index.html','roots/contato/index.html'];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(req, copy));
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('index.html'))));
    return;
  }
  event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((cache) => cache.put(req, copy));
    return res;
  })));
});
