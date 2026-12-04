/* Bouton WhatsApp flottant et lien WhatsApp de la fenêtre de sortie ---------
   Ils restent cachés tant que whatsappNumber (config.js) est vide. */

Cercle.define("whatsapp", function (config) {
  var href = Cercle.util.whatsappLink(config);
  if (!href) return;

  ["wa", "exit-wa"].forEach(function (id) {
    var link = document.getElementById(id);
    if (!link) return;
    link.href = href;
    link.hidden = false;
  });
});
