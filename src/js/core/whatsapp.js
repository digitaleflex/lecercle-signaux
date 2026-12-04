/* Lien WhatsApp -----------------------------------------------------
   Construit à partir de whatsappNumber et whatsappMessage (config.js).
   Renvoie "" si aucun numéro n'est renseigné : les liens restent cachés. */

Cercle.util.whatsappLink = function (config) {
  var number = String(config.whatsappNumber || "").replace(/\D/g, "");
  if (!number) return "";

  return "https://wa.me/" + number +
    (config.whatsappMessage ? "?text=" + encodeURIComponent(config.whatsappMessage) : "");
};
