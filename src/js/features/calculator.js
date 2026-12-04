/* Calculateur de mise -------------------------------------------------------
   Mise maximale par trade = capital × risquePct (config.js) ÷ 100.
   Le nombre est réécrit avec ses espaces pendant la saisie ; le curseur
   reste à sa place (même nombre de chiffres à sa gauche). */

Cercle.define("calculator", function (config) {
  var input = document.getElementById("calc-capital");
  var output = document.getElementById("calc-result");
  if (!input || !output) return;

  var MAX_DIGITS = 12; // jusqu'à 999 milliards : au-delà, le nombre n'a plus de sens ici
  var pct = typeof config.risquePct === "number" ? config.risquePct : 1;

  Cercle.util.$$(".js-risk").forEach(function (el) {
    el.textContent = String(pct).replace(".", ",");
  });

  function digitsBefore(value, position) {
    return value.slice(0, position).replace(/\D/g, "").length;
  }

  function positionAfter(value, digits) {
    if (!digits) return 0;
    for (var i = 0, seen = 0; i < value.length; i++) {
      if (/\d/.test(value[i]) && ++seen === digits) return i + 1;
    }
    return value.length;
  }

  function update() {
    var raw = input.value;
    var start = input.selectionStart == null ? raw.length : input.selectionStart;
    var caret = digitsBefore(raw, start);
    var digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, MAX_DIGITS);
    var capital = parseInt(digits, 10) || 0;

    input.value = digits ? Cercle.util.formatNumber(capital) : "";
    output.textContent = Cercle.util.formatFcfa((capital * pct) / 100);

    if (document.activeElement === input) {
      var pos = positionAfter(input.value, Math.min(caret, digits.length));
      input.setSelectionRange(pos, pos);
    }
  }

  input.addEventListener("input", update);
  update();
});
