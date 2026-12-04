/* Barre d'achat collante (mobile) -----------------------------------------
   Visible dès que le hero sort de l'écran. La classe has-sticky sur <body>
   remonte le bouton WhatsApp pour qu'il ne passe pas sous la barre. */

Cercle.define("sticky-bar", function () {
  var sticky = document.getElementById("sticky");
  var hero = Cercle.util.$(".hero");
  if (!sticky || !hero || !Cercle.util.hasObserver) return;

  new IntersectionObserver(function (entries) {
    var visible = !entries[0].isIntersecting;
    sticky.classList.toggle("is-visible", visible);
    document.body.classList.toggle("has-sticky", visible);
  }).observe(hero);
});
