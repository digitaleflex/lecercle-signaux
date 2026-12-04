/* Barre d'achat collante (mobile) -----------------------------------------
   Visible dès que le bouton du hero est passé (au-dessus de l'écran), et non
   plus seulement à la fin du hero : le visiteur a toujours un bouton sous la
   main. La classe has-sticky sur <body> remonte le bouton WhatsApp pour qu'il
   ne passe pas sous la barre. */

Cercle.define("sticky-bar", function () {
  var sticky = document.getElementById("sticky");
  var anchor = Cercle.util.$(".hero .cta") || Cercle.util.$(".hero");
  if (!sticky || !anchor || !Cercle.util.hasObserver) return;

  new IntersectionObserver(function (entries) {
    var entry = entries[0];
    var passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    sticky.classList.toggle("is-visible", passed);
    document.body.classList.toggle("has-sticky", passed);
  }).observe(anchor);
});
