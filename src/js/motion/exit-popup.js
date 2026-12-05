/* Fenêtre « avant de partir » -------------------------------------------------
   Une seule fois par visiteur, jamais dans les 8 premières secondes,
   jamais après un clic sur un bouton d'achat. popupSortie: false la coupe.
   - Ordinateur : la souris sort par le haut de la fenêtre.
   - Téléphone : remontée rapide après avoir lu plus d'un tiers de la page.
   Elle n'est pas une animation décorative : elle tourne même sans « motion ». */

Cercle.define("exit-popup", function (config) {
  var dialog = document.getElementById("exit");
  var storage = Cercle.util.storage;
  var KEY = "cx-exit";
  var DELAY = 8000;      // ms avant de pouvoir s'ouvrir
  var SPEED = 3;         // px/ms de remontée sur téléphone
  var READ = 0.35;       // part de la page déjà lue

  if (!dialog || config.popupSortie === false || typeof dialog.showModal !== "function") return;
  if (storage.get(KEY)) return;

  var armed = false;
  var done = false;
  setTimeout(function () { armed = true; }, DELAY);

  function open() {
    if (!armed || done || Cercle.util.$("dialog[open]")) return;
    done = true;
    storage.set(KEY, "1");
    dialog.showModal();
  }

  function close() {
    dialog.close();
  }

  // Bouton d'achat ou ligne du bordereau : il s'est engagé, on ne le dérange plus
  Cercle.util.$$(".js-cta, .slip__cta").forEach(function (link) {
    link.addEventListener("click", function () {
      done = true; // il a déjà cliqué pour acheter : on ne le dérange plus
      if (dialog.open) close();
    });
  });

  Cercle.util.$$(".exit__close, .exit__no", dialog).forEach(function (b) {
    b.addEventListener("click", close);
  });

  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) close(); // clic sur le fond sombre
  });

  document.addEventListener("mouseout", function (e) {
    if (!e.relatedTarget && e.clientY <= 0) open();
  });

  var lastY = window.scrollY;
  var lastT = Date.now();

  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    var t = Date.now();
    var speed = (lastY - y) / Math.max(t - lastT, 1); // positif en remontant
    var read = y / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    if (speed > SPEED && read > READ) open();
    lastY = y;
    lastT = t;
  }, { passive: true });
});
