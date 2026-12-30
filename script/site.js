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
      menuButton.textContent = open ? "Fechar menu" : "Menu";
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.textContent = "Menu";
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.textContent = "Menu";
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

  // PWA: service worker + botão de instalação quando o navegador oferecer
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(root + "sw.js", { scope: root }).catch(function () {});
    });
  }
  var deferredInstall = null;
  var installButtons = document.querySelectorAll(".install-button");
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredInstall = event;
    installButtons.forEach(function (b) { b.hidden = false; });
  });
  installButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      deferredInstall.userChoice.then(function (choice) {
        track("pwa_install_prompt", { outcome: choice.outcome });
        deferredInstall = null;
        installButtons.forEach(function (b) { b.hidden = true; });
      });
    });
  });
  window.addEventListener("appinstalled", function () {
    track("pwa_installed", {});
    installButtons.forEach(function (b) { b.hidden = true; });
  });

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
