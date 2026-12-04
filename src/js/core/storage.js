/* Stockage local ---------------------------------------------------
   Le stockage peut être bloqué (navigation privée, réglages) :
   on renvoie null au lieu de casser la page. */

Cercle.util.storage = {
  get: function (key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },

  set: function (key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* rien : la fonction concernée se comportera comme au premier passage */
    }
  },
};
