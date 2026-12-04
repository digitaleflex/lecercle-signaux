/* Bordereau du hero : la ligne vide « Copié par toi » se remplit au toucher --
   La coche s'y inscrit, puis la page descend jusqu'à l'offre. Le visiteur a
   terminé la ligne lui-même : un premier petit « oui » (micro-engagement).
   Sans JavaScript, la ligne reste un simple lien vers l'offre. */

Cercle.define("slip", function () {
  var link = Cercle.util.$(".slip__cta");
  if (!link) return;

  var slip = link.closest(".slip");
  var text = Cercle.util.$(".slip__foot-text", slip);
  var target = Cercle.util.$(link.getAttribute("href"));

  link.addEventListener("click", function (e) {
    if (!target || slip.classList.contains("is-filled")) return; // déjà remplie : simple lien
    e.preventDefault();

    slip.classList.add("is-filled");
    if (text) text.textContent = "C'est noté. Voici ta place.";

    // Le temps de voir la coche s'inscrire, puis on descend à l'offre
    setTimeout(function () {
      location.hash = link.getAttribute("href");
    }, Cercle.util.motion ? 650 : 0);
  });
});
