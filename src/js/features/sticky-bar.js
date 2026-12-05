/* Barre d'achat collante (mobile) -----------------------------------------
   Règle : il y a toujours un bouton d'achat à l'écran, sur tous les téléphones.
   La barre est visible dès que le bouton du hero ne l'est pas :
   - plus bas dans la page, une fois le bouton passé ;
   - en haut de page sur les petits écrans (iPhone SE, Android 360 × 640,
     paysage) où le bouton du hero tombe sous la ligne de flottaison.
   Sur ordinateur, la barre n'existe pas (voir sticky-bar.css).
   La classe has-sticky sur <body> remonte le bouton WhatsApp. */

Cercle.define("sticky-bar", function () {
  var sticky = document.getElementById("sticky");
  var anchor = Cercle.util.$(".hero .cta") || Cercle.util.$(".hero");
  if (!sticky || !anchor || !Cercle.util.hasObserver) return;

  new IntersectionObserver(function (entries) {
    var visible = !entries[0].isIntersecting;
    sticky.classList.toggle("is-visible", visible);
    document.body.classList.toggle("has-sticky", visible);
  }, { threshold: 0.6 }).observe(anchor); // bouton visible aux deux tiers au moins
});
