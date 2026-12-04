/* Environnement ---------------------------------------------------
   La classe « motion » est posée sur <html> par le script du <head>,
   sauf si le téléphone demande moins d'animations. */

Cercle.util.motion =
  document.documentElement.classList.contains("motion") && Cercle.util.hasObserver;
