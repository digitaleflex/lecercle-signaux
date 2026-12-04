/* Apparition au défilement ---------------------------------------------------
   Chaque bloc listé reçoit .reveal, puis .is-in en entrant à l'écran.
   Le CSS (src/css/motion/) décide du geste : monter, s'imprimer, tamponner…
   Les voisins apparaissent en cascade (80 ms d'écart, 5 au plus). */

Cercle.define("reveal", function () {
  var REVEAL = [
    ".head", "section h2", ".pull", ".phone", ".day li", ".who label",
    ".needs", ".ledger li", ".say", ".quote", ".until", ".debt", ".shift",
    ".steps li", ".signature", ".calc", ".offer__item", ".receipt", ".slip",
    ".acc li", ".compare", ".equation p", ".stamp", ".timeline li",
    ".facts div", ".testi > *", ".faq details", ".scarcity", ".final",
    ".choice p", ".cta",
  ].join(",");

  // Ces blocs ont leur propre animation, même dans un bloc qui apparaît déjà
  var STANDALONE = ".phone, .receipt, .slip, .stamp, .scarcity";

  function staggerIndex(el) {
    var i = 0;
    var prev = el.previousElementSibling;
    while (prev && i < 5) {
      if (prev.matches(REVEAL)) i++;
      prev = prev.previousElementSibling;
    }
    return i;
  }

  // Ordre du document : un parent reçoit .reveal avant ses enfants, qui sont
  // alors laissés tranquilles (sauf les blocs autonomes).
  var targets = Cercle.util.$$(REVEAL).filter(function (el) {
    if (el.closest("dialog")) return false; // la fenêtre de sortie a sa propre animation
    if ((el.closest(".hero") || el.closest(".reveal")) && !el.matches(STANDALONE)) return false;

    var i = staggerIndex(el);
    if (i) el.style.setProperty("--d", (i * 0.08).toFixed(2) + "s");
    el.classList.add("reveal");
    return true;
  });

  Cercle.util.onVisible(targets, function (el) {
    el.classList.add("is-in");
  }, { rootMargin: "0px 0px -8% 0px" });
}, { motion: true });
