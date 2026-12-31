// Micheleto Growth — interações leves, sem dependências.
(function () {
  "use strict";
  var root = document.documentElement.getAttribute("data-root") || "./";

  function track(name, params) {
    if (typeof window.gtag === "function") window.gtag("event", name, params || {});
  }

  // Menu mobile acessível
  var menuButton = document.querySelector(".menu-button");
  var nav = document.getElementById("main-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menu");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menu");
        menuButton.focus();
      }
    });
  }

  // Abas do sistema de Growth (teclado: setas, Home, End)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(item.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") next = tabs[0];
      if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) { event.preventDefault(); selectTab(next, true); }
    });
  });

  // Cliques de conversão no GA existente
  document.querySelectorAll("[data-track]").forEach(function (el) {
    el.addEventListener("click", function () {
      track(el.getAttribute("data-track"), { page_path: location.pathname });
    });
  });

  // Formulário de contato -> WhatsApp (sem backend, sem guardar dados)
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var lines = [
        "Olá, Guilherme. Quero conversar sobre Growth.",
        "",
        "Nome: " + (data.get("nome") || ""),
        "Produto ou empresa: " + (data.get("empresa") || ""),
        "Objetivo: " + (data.get("objetivo") || ""),
        "Momento atual: " + (data.get("momento") || "")
      ];
      track("generate_lead", { method: "whatsapp_form" });
      window.open("https://api.whatsapp.com/send?phone=5511910725225&text=" +
        encodeURIComponent(lines.join("\n")), "_blank", "noopener");
    });
  }

  // Barra inferior: marca a página atual mesmo em rotas equivalentes
  var here = location.pathname.replace(/index\.html$/, "");
  document.querySelectorAll(".app-bar__item").forEach(function (item) {
    var target = new URL(item.getAttribute("href"), location.href).pathname.replace(/index\.html$/, "");
    if (target === here) item.setAttribute("aria-current", "page");
    else if (item.getAttribute("aria-current") === "page" && here !== target) item.removeAttribute("aria-current");
  });

  // PWA: service worker + instalação com botão visível e instrução clara
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(root + "sw.js", { scope: root }).catch(function () {});
    });
  }
  var deferredInstall = null;
  var installButtons = document.querySelectorAll("[data-install]");
  var installNotes = document.querySelectorAll("[data-install-note]");
  var installHelps = document.querySelectorAll("[data-install-help]");
  var isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function markInstalled() {
    installButtons.forEach(function (b) { b.hidden = true; });
    installNotes.forEach(function (n) { n.textContent = "Você já está usando o aplicativo instalado do Micheleto Growth."; });
    installHelps.forEach(function (h) { h.hidden = true; });
  }
  if (isStandalone) markInstalled();
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredInstall = event;
    track("pwa_install_available", { page_path: location.pathname });
  });
  installButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (deferredInstall) {
        deferredInstall.prompt();
        deferredInstall.userChoice.then(function (choice) {
          track("pwa_install_prompt", { outcome: choice.outcome });
          deferredInstall = null;
          if (choice.outcome === "accepted") markInstalled();
        });
        return;
      }
      // Sem prompt do navegador (iPhone ou já oferecido): mostra o passo a passo.
      track("pwa_install_help", { platform: isIOS ? "ios" : "other", page_path: location.pathname });
      var help = document.querySelector("[data-install-help]");
      if (help) {
        help.open = true;
        help.scrollIntoView({ behavior: "smooth", block: "center" });
        var summary = help.querySelector("summary");
        if (summary) summary.focus({ preventScroll: true });
      }
    });
  });
  window.addEventListener("appinstalled", function () {
    track("pwa_installed", {});
    markInstalled();
  });


  // Diagnóstico rápido: tudo local, nada é enviado sem o clique do visitante.
  var diagForm = document.querySelector("[data-diagnostico]");
  if (diagForm) {
    var RECS = {
      aquisicao: { titulo: "Seu gargalo provável: aquisição", texto: "Pouca gente certa chegando limita tudo o resto. O primeiro passo é escolher um ou dois canais com custo sob controle (SEO, tráfego pago, ASO, parcerias) e medir o que acontece depois do clique, não só o clique.", ancora: "aquisicao", rotulo: "Aquisição" },
      ativacao: { titulo: "Seu gargalo provável: ativação", texto: "A pessoa chega, mas não alcança o primeiro valor rápido o bastante. Onboarding curto, primeira experiência guiada e uma ação inicial clara costumam destravar mais que campanha nova.", ancora: "conversao", rotulo: "Ativação" },
      conversao: { titulo: "Seu gargalo provável: conversão", texto: "Interesse existe, decisão não. Página clara, oferta com contexto, prova perto do botão e teste A/B com hipótese atacam exatamente esse vazamento.", ancora: "conversao", rotulo: "Conversão" },
      retencao: { titulo: "Seu gargalo provável: retenção", texto: "Você paga para trazer quem depois some. Acompanhamento pós-venda, CRM e automação com consentimento fazem o cliente voltar e indicar, baixando o custo de crescer.", ancora: "retencao", rotulo: "Retenção" },
      dados: { titulo: "Seu gargalo provável: dados para decidir", texto: "Sem saber qual canal traz cliente, qualquer investimento vira aposta. GA4 bem configurado, eventos certos e um painel simples mostram onde o dinheiro trabalha.", ancora: "dados-produto", rotulo: "Dados e analytics" }
    };
    var progress = diagForm.querySelector("[data-diag-progress]");
    var result = diagForm.querySelector("[data-diag-result]");
    var resetBtn = diagForm.querySelector("[data-diag-reset]");
    function answered() {
      var n = 0;
      for (var i = 1; i <= 5; i++) if (diagForm.querySelector('input[name="diag-q' + i + '"]:checked')) n++;
      return n;
    }
    diagForm.addEventListener("change", function () {
      progress.textContent = answered() + " de 5 respondidas";
    });
    diagForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (answered() < 5) {
        progress.textContent = "Responda as 5 perguntas para ver o resultado (" + answered() + " de 5).";
        var missing = diagForm.querySelector("fieldset:not(:has(input:checked)) input");
        if (missing) missing.focus();
        return;
      }
      var scores = {};
      diagForm.querySelectorAll("input:checked").forEach(function (input) {
        scores[input.value] = (scores[input.value] || 0) + 1;
      });
      var best = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; })[0];
      var rec = RECS[best];
      var msg = encodeURIComponent("Olá, Guilherme. Fiz o diagnóstico rápido no Micheleto Growth e meu gargalo provável é " + rec.rotulo.toLowerCase() + ". Quero conversar sobre Growth para meu aplicativo ou empresa.");
      result.innerHTML = "<h3>" + rec.titulo + "</h3><p>" + rec.texto + "</p>" +
        '<div class="actions"><a class="btn btn--light" href="https://api.whatsapp.com/send?phone=5511910725225&amp;text=' + msg + '" data-track="click_diag_whatsapp">Conversar sobre esse gargalo</a>' +
        '<a class="btn btn--outline-light" href="roots/servicos/index.html#' + rec.ancora + '">Ver o serviço dessa etapa</a></div>';
      result.hidden = false;
      resetBtn.hidden = false;
      track("diagnostico_resultado", { gargalo: best });
      result.focus({ preventScroll: false });
    });
    resetBtn.addEventListener("click", function () {
      diagForm.reset();
      result.hidden = true; result.innerHTML = "";
      resetBtn.hidden = true;
      progress.textContent = "0 de 5 respondidas";
      track("diagnostico_refazer", {});
    });
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
