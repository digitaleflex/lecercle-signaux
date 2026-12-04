/* ============================================================
   MOTION · animations au défilement et fenêtre « avant de partir »
   1. Apparition des blocs au défilement
   2. Chiffres qui défilent
   3. Barre de progression, lueur du hero, léger relief du téléphone
   4. Fenêtre « avant de partir »
   Les animations ne tournent que si <html> porte la classe « motion »
   (posée dans le <head>, absente si le téléphone demande moins d'animations).
   ============================================================ */

(function () {
  "use strict";

  var config = window.CERCLE_CONFIG || {};
  var root = document.documentElement;
  var motion = root.classList.contains("motion") && "IntersectionObserver" in window;

  function store(key, value) {
    // Le stockage peut être bloqué (navigation privée) : on ne casse rien
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) {
      return null;
    }
  }

  /* 1. Apparition au défilement --------------------------------- */
  var REVEAL = [
    "section h2", ".sub", ".quote-bubble", ".phone", ".imagine-title",
    ".who", ".prob-box", ".card", ".big-statement", ".step", ".calc",
    ".offer-head", ".item", ".next-steps li", ".price-box", ".acc",
    ".compare", ".result", ".guarantee", ".timeline", ".mentor .ph",
    ".testi-grid > *", ".faq details", ".scarcity", ".final-offer", ".question",
    ".cta"
  ].join(",");

  function setReveal() {
    var els = document.querySelectorAll(REVEAL);
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    els.forEach(function (el) {
      if (el.closest(".hero") || el.closest(".reveal")) {
        if (!el.matches(".phone, .timeline, .price-box")) return;
      }
      // Décalage en cascade entre éléments voisins (cartes, FAQ…)
      var i = 0, prev = el.previousElementSibling;
      while (prev && i < 5) {
        if (prev.matches(REVEAL)) i++;
        prev = prev.previousElementSibling;
      }
      if (i) el.style.setProperty("--d", (i * 0.08).toFixed(2) + "s");
      el.classList.add("reveal");
      observer.observe(el);
    });
  }

  /* 2. Chiffres qui défilent jusqu'à leur valeur ----------------- */
  function formatNumber(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function countUp(el) {
    var m = el.textContent.match(/^(\D*)([\d\s]+?)(\D*)$/);
    if (!m) return;
    var target = parseInt(m[2].replace(/\s/g, ""), 10);
    var start = null;
    var duration = 1400;

    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + formatNumber(Math.round(target * eased)) + m[3];
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function setCounters() {
    var list = document.querySelector(".proof__list");
    if (!list) return;
    var observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      list.querySelectorAll("b").forEach(countUp);
    }, { threshold: 0.6 });
    observer.observe(list);
  }

  /* 3. Barre de progression, lueur, relief ------------------------ */
  function setScrollEffects() {
    var bar = document.createElement("div");
    bar.className = "progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var slot = document.querySelector(".slot");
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
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();

    var hero = document.querySelector(".hero");
    if (!hero) return;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", (e.clientX - r.left) + "px");
      hero.style.setProperty("--my", (e.clientY - r.top) + "px");
      hero.style.setProperty("--glow", "1");
    });
    hero.addEventListener("pointerleave", function () {
      hero.style.setProperty("--glow", "0");
    });
  }

  /* 4. Fenêtre « avant de partir » ---------------------------------
     Une seule fois par visiteur, jamais dans les 8 premières secondes,
     jamais après un clic sur un bouton d'achat.
     - Ordinateur : la souris sort par le haut de la fenêtre.
     - Téléphone : remontée rapide après avoir lu une bonne partie de la page. */
  function setExitPopup() {
    var dialog = document.getElementById("exit");
    if (!dialog || config.popupSortie === false || typeof dialog.showModal !== "function") return;
    if (store("cx-exit")) return;

    var armed = false;
    var done = false;
    setTimeout(function () { armed = true; }, 8000);

    function open() {
      if (!armed || done || document.querySelector("dialog[open]")) return;
      done = true;
      store("cx-exit", "1");
      dialog.showModal();
    }

    function close() {
      dialog.close();
    }

    document.querySelectorAll(".js-cta").forEach(function (link) {
      link.addEventListener("click", function () {
        done = true; // il a déjà cliqué pour acheter : on ne le dérange pas
        if (dialog.open) close();
      });
    });

    dialog.querySelectorAll(".exit__close, .exit__no").forEach(function (b) {
      b.addEventListener("click", close);
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) close(); // clic sur le fond sombre
    });

    // Lien WhatsApp dans la fenêtre, si le numéro est renseigné
    var wa = document.getElementById("exit-wa");
    var number = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (wa && number) {
      wa.href = "https://wa.me/" + number +
        (config.whatsappMessage ? "?text=" + encodeURIComponent(config.whatsappMessage) : "");
      wa.hidden = false;
    }

    document.addEventListener("mouseout", function (e) {
      if (!e.relatedTarget && e.clientY <= 0) open();
    });

    var lastY = window.scrollY;
    var lastT = Date.now();
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      var t = Date.now();
      var speed = (lastY - y) / Math.max(t - lastT, 1); // px par ms, positif en remontant
      var read = y / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      if (speed > 3 && read > 0.35) open();
      lastY = y;
      lastT = t;
    }, { passive: true });
  }

  if (motion) {
    setReveal();
    setCounters();
    setScrollEffects();
  }
  setExitPopup();
})();
