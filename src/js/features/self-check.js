/* « C'est pour toi si » : le visiteur coche ce qui lui ressemble ------------
   Chaque case cochée est un petit « oui » : le compte s'affiche dessous. */

Cercle.define("self-check", function () {
  var boxes = Cercle.util.$$(".who input");
  var result = document.getElementById("who-result");
  if (!boxes.length || !result) return;

  function update() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    result.hidden = n === 0;
    result.textContent = n + " case" + (n > 1 ? "s" : "") + " sur " + boxes.length +
      " · Le Cercle a été pensé pour toi.";
  }

  boxes.forEach(function (b) { b.addEventListener("change", update); });
});
