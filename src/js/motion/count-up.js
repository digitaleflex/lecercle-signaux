/* Chiffres qui défilent jusqu'à leur valeur (bandeau de preuves) ------------
   « 1 400 traders » part de 0 et ralentit en arrivant (1,4 s). */

Cercle.define("count-up", function () {
  var list = Cercle.util.$(".proof__list");
  if (!list) return;

  function countUp(el) {
    var m = el.textContent.match(/^(\D*)([\d\s]+?)(\D*)$/);
    if (!m) return;

    var target = parseInt(m[2].replace(/\s/g, ""), 10);
    var duration = 1400;
    var start = null;

    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + Cercle.util.formatNumber(target * eased) + m[3];
      if (p < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  Cercle.util.onVisible([list], function () {
    Cercle.util.$$("b", list).forEach(countUp);
  }, { threshold: 0.6 });
}, { motion: true });
