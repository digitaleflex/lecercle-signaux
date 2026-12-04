/* Boutons d'achat ---------------------------------------------------------
   checkoutUrl (config.js) est appliqué à tous les liens .js-cta. */

Cercle.define("checkout-links", function (config) {
  if (!config.checkoutUrl) return;

  Cercle.util.$$(".js-cta").forEach(function (link) {
    link.href = config.checkoutUrl;
  });
});
