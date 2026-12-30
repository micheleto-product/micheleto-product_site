
// Micheleto Growth: menu acessível, instalação PWA e service worker
function toggleMenu() {
  var sidebar = document.getElementById('sidebar');
  var button = document.querySelector('.menu-toggle');
  if (!sidebar) return;
  var open = sidebar.classList.toggle('open');
  sidebar.style.width = '';
  if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
}
document.addEventListener('click', function (event) {
  var sidebar = document.getElementById('sidebar');
  if (!sidebar || !sidebar.classList.contains('open')) return;
  if (sidebar.contains(event.target) || event.target.closest('.menu-toggle')) return;
  toggleMenu();
});
document.addEventListener('keydown', function (event) {
  var sidebar = document.getElementById('sidebar');
  if (event.key === 'Escape' && sidebar && sidebar.classList.contains('open')) toggleMenu();
});
(function () {
  var script = document.currentScript;
  var root = script ? script.src.replace(/script\/growth\.js.*$/, '') : './';
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(root + 'sw.js', { scope: root }).catch(function () {});
    });
  }
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferred = event;
    document.querySelectorAll('.install-button').forEach(function (b) { b.hidden = false; });
  });
  document.querySelectorAll('.install-button').forEach(function (button) {
    button.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; button.hidden = true; });
    });
  });
})();
