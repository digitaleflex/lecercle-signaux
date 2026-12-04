/* Barre de progression de lecture, léger relief du téléphone ---------------
   Un seul écouteur de défilement, recalculé au plus une fois par image. */

Cercle.define("scroll-progress", function () {
  var bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  var slot = Cercle.util.$(".slot");
  var wide = window.matchMedia("(min-width: 821px)");
  var ticking = false;

  function update() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";

    if (slot && wide.matches) {
      var r = slot.getBoundingClientRect();
      var offset = (r.top + r.height / 2 - window.innerHeight / 2) * -0.06;
      slot.style.transform = "translateY(" + offset.toFixed(1) + "px)";
    }
  }

  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });

  update();
}, { motion: true });
