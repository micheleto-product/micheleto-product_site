// Micheleto Growth PWA v25: páginas rede-primeiro, ativos cache-primeiro com atualização.
const CACHE = "micheleto-growth-v25";
const CORE = [
  "./", "index.html", "offline.html",
  "style/site.css?v=8", "script/site.js?v=8", "manifest.webmanifest",
  "assets/logo-m.svg", "assets/logo-m-light.svg", "assets/logo-m-pwa.svg", "assets/logo-mark.svg", "assets/logo-maskable.svg", "assets/logo-horizontal.svg", "assets/icon.svg", "assets/hero-growth.svg", "assets/app-growth.svg",
  "assets/experiments.svg", "assets/data-dashboard.svg", "assets/retention.svg", "assets/academy.svg",
  "roots/servicos/index.html", "roots/academy/index.html", "roots/micheleto/index.html",
  "roots/contato/index.html", "roots/noticias/index.html",
  "roots/noticias/pilares-de-growth-marketing.html", "roots/noticias/google-analytics-ga4.html", "roots/noticias/onboarding-que-ativa.html", "roots/noticias/retencao-de-usuarios.html", "roots/noticias/gtm-produto-digital.html", "roots/noticias/seo-para-produtos-digitais.html", "roots/noticias/testes-ab-cro.html", "roots/noticias/metricas-de-growth.html", "roots/noticias/como-reduzir-cac.html", "roots/noticias/growth-para-aplicativos.html", "roots/noticias/o-que-e-growth-marketing.html", "roots/noticias/aso-otimizacao-lojas-de-aplicativos.html","roots/noticias/landing-page-que-converte.html","roots/noticias/trafego-pago-que-vende.html","roots/noticias/product-led-growth.html","roots/noticias/funil-de-growth-aarrr.html","roots/noticias/precificacao-e-monetizacao.html","roots/noticias/email-marketing-que-vende.html","roots/noticias/community-led-growth.html","roots/noticias/parcerias-e-canais-de-aquisicao.html","roots/noticias/programa-de-indicacao-referral.html","roots/noticias/north-star-metric-metrica-norte.html","roots/noticias/conteudo-seo-clusters-de-topicos.html","roots/noticias/plano-de-growth-90-dias.html","roots/noticias/como-contratar-consultor-de-growth.html","roots/noticias/growth-loops-ciclos-de-crescimento.html","roots/noticias/churn-como-reduzir-cancelamento.html","roots/noticias/copywriting-que-vende.html","roots/noticias/whatsapp-business-para-vendas.html","roots/noticias/remarketing-retargeting-sem-perseguir.html","roots/noticias/crm-para-pequenas-empresas.html","roots/noticias/pesquisa-com-cliente-entrevistas.html","roots/noticias/google-ads-para-pequenas-empresas.html","roots/noticias/growth-para-ecommerce.html","roots/noticias/ativacao-de-usuarios-primeira-semana.html","roots/noticias/meta-ads-para-pequenas-empresas.html","roots/noticias/seo-local-perfil-da-empresa-no-google.html","roots/noticias/growth-para-saas-b2b.html","roots/noticias/automacao-de-marketing.html","roots/noticias/video-curto-reels-e-tiktok-para-empresas.html","roots/noticias/ltv-valor-do-cliente-ao-longo-do-tempo.html","roots/noticias/upsell-e-cross-sell.html","roots/noticias/marketing-de-influencia-para-empresas.html","roots/noticias/nps-pesquisa-de-satisfacao.html","roots/noticias/isca-digital-captura-de-leads.html","roots/noticias/prova-social-e-depoimentos.html","roots/noticias/branding-e-posicionamento-de-marca.html","roots/noticias/inteligencia-artificial-no-marketing.html","roots/noticias/sucesso-do-cliente-customer-success.html","roots/noticias/jornada-do-cliente.html","roots/noticias/diagnostico-de-growth.html","roots/palestras/index.html"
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
