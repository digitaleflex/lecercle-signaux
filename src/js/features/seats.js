/* Les 27 places : une case par place, pleine si elle est prise -----------
   Les cases sont déjà écrites dans index.html (visibles sans JavaScript) ;
   ce module en ajuste le nombre à placesTotal et remplit celles qui sont prises.
   Sans placesRestantes, toutes les cases restent vides et aucun chiffre
   n'est affiché : on ne montre jamais une rareté inventée. */

Cercle.define("seats", function (config) {
  var total = config.placesTotal || 27;
  var left = config.placesRestantes;
  var known = typeof left === "number";
  var seats = document.getElementById("seats");
  var counter = document.getElementById("counter");

  if (seats) {
    var taken = known ? Math.max(0, Math.min(total, total - left)) : 0;

    while (seats.children.length < total) seats.appendChild(document.createElement("li"));
    while (seats.children.length > total) seats.removeChild(seats.lastElementChild);

    Array.prototype.forEach.call(seats.children, function (li, i) {
      li.classList.toggle("is-taken", i < taken);
      li.style.animationDelay = i * 30 + "ms"; // les cases se posent une à une
    });
  }

  if (!counter || !known) return;

  counter.textContent = left > 0
    ? "Plus que " + left + " place" + (left > 1 ? "s" : "") + " sur " + total
    : "Les " + total + " places sont prises : les accélérateurs reviennent à la prochaine vague";
  counter.hidden = false;
});
