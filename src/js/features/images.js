/* Images ---------------------------------------------------------------
   Chaque emplacement porte data-img="assets/img/dossier/nom".
   - Sans extension : la page essaie .webp, puis .jpg, .jpeg et .png.
   - Avec extension (ex. "…/emerson-mentor.jpg") : un seul essai, aucune
     requête perdue. À privilégier une fois les images définitives en place.
   Si le fichier existe, il remplace le cadre [NEED] ; sinon le cadre reste.
   Les images ne sont cherchées qu'à l'approche de leur section (600 px
   avant), pour ne pas ralentir l'ouverture de la page sur mobile. */

Cercle.define("images", function () {
  var EXTENSIONS = ["webp", "jpg", "jpeg", "png"];
  var HAS_EXTENSION = /\.(webp|jpe?g|png|gif|avif|svg)$/i;

  function load(slot) {
    var base = slot.getAttribute("data-img");
    var alt = slot.getAttribute("data-alt") || "";
    var candidates = HAS_EXTENSION.test(base)
      ? [base]
      : EXTENSIONS.map(function (ext) { return base + "." + ext; });
    var i = 0;

    function tryNext() {
      if (i >= candidates.length) return; // aucune image : le cadre reste
      var img = new Image();
      img.alt = alt;
      img.decoding = "async";
      img.onload = function () {
        slot.innerHTML = "";
        slot.appendChild(img);
        slot.classList.add("has-img");
      };
      img.onerror = tryNext;
      img.src = candidates[i++];
    }

    tryNext();
  }

  // data-img-pending : le build (sur Vercel) a vu que l'image n'existe pas encore,
  // on ne la cherche pas (aucune requête perdue sur les forfaits mobiles)
  Cercle.util.onVisible(Cercle.util.$$("[data-img]:not([data-img-pending])"), load, { rootMargin: "600px 0px" });
});
