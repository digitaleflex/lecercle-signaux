/* ============================================================
   DÉMARRAGE
   Lance chaque module dans l'ordre du manifeste (scripts/build.mjs).
   Les modules { motion: true } sont sautés si les animations sont
   coupées. Chaque module est isolé : s'il plante, les autres tournent.
   ============================================================ */

Cercle.modules.forEach(function (module) {
  if (module.motion && !Cercle.util.motion) return;

  try {
    module.init(Cercle.config);
  } catch (error) {
    if (window.console) console.error("[Cercle] module « " + module.name + " » :", error);
  }
});
