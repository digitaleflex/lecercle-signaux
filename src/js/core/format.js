/* Nombres ----------------------------------------------------------
   Espaces entre les milliers, sans dépendre de la langue du téléphone :
   12500 → « 12 500 », et en FCFA → « 12 500 FCFA ». */

Cercle.util.formatNumber = function (n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

Cercle.util.formatFcfa = function (n) {
  return Cercle.util.formatNumber(n) + " FCFA";
};
