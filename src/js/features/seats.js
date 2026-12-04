/* Les 27 places : une case par place, pleine si elle est prise -----------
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
    var fragment = document.createDocumentFragment();

    for (var i = 0; i < total; i++) {
      var li = document.createElement("li");
      if (i < taken) li.className = "is-taken";
      li.style.animationDelay = i * 30 + "ms"; // les cases se posent une à une
      fragment.appendChild(li);
    }
    seats.appendChild(fragment);
  }

  if (!counter || !known) return;

  counter.textContent = left > 0
    ? "Plus que " + left + " place" + (left > 1 ? "s" : "") + " sur " + total
    : "Les " + total + " places sont prises : les accélérateurs reviennent à la prochaine vague";
  counter.hidden = false;
});
