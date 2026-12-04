/* Calculateur de mise -------------------------------------------------------
   Mise maximale par trade = capital × risquePct (config.js) ÷ 100. */

Cercle.define("calculator", function (config) {
  var input = document.getElementById("calc-capital");
  var output = document.getElementById("calc-result");
  if (!input || !output) return;

  var pct = typeof config.risquePct === "number" ? config.risquePct : 1;

  Cercle.util.$$(".js-risk").forEach(function (el) {
    el.textContent = String(pct).replace(".", ",");
  });

  function update() {
    var capital = parseInt(input.value.replace(/\D/g, ""), 10) || 0;
    // Réaffiche le nombre avec ses espaces pendant la saisie
    input.value = capital ? Cercle.util.formatNumber(capital) : "";
    output.textContent = Cercle.util.formatFcfa((capital * pct) / 100);
  }

  input.addEventListener("input", update);
  update();
});
