/* ============================================================
   NOYAU · espace de noms partagé par tous les modules
   Le build enveloppe tout le JavaScript dans une seule fonction :
   rien ne fuit dans la page, sauf window.CERCLE_CONFIG (config.js).

   Chaque fichier de features/ ou motion/ déclare un module :
     Cercle.define("nom", function (config) { … });
     Cercle.define("nom", function (config) { … }, { motion: true });
   { motion: true } = ne tourne que si les animations sont autorisées.
   app.js les lance tous, chacun isolé : une erreur dans un module
   n'empêche jamais les autres de fonctionner.
   ============================================================ */

var Cercle = {
  config: window.CERCLE_CONFIG || {},
  util: {},
  modules: [],

  define: function (name, init, options) {
    Cercle.modules.push({
      name: name,
      init: init,
      motion: Boolean(options && options.motion),
    });
  },
};
