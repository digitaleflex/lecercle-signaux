/* Outils DOM ---------------------------------------------------- */

Cercle.util.$ = function (selector, scope) {
  return (scope || document).querySelector(selector);
};

Cercle.util.$$ = function (selector, scope) {
  return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
};

Cercle.util.hasObserver = "IntersectionObserver" in window;

/* Appelle callback(élément) la première fois que l'élément approche de
   l'écran, puis cesse de l'observer. Sans IntersectionObserver (vieux
   navigateurs), le callback est appelé tout de suite : rien ne manque. */
Cercle.util.onVisible = function (elements, callback, options) {
  if (!Cercle.util.hasObserver) {
    elements.forEach(callback);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      callback(entry.target);
    });
  }, options);

  elements.forEach(function (el) { observer.observe(el); });
};
