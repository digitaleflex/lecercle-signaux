/* Le Cercle Signaux X · JavaScript généré par scripts/build.mjs.
   Ne pas modifier ce fichier : modifier src/ puis lancer « npm run build ». */

(function () {
"use strict";

/* --- src/js/core/cercle.js --- */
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

/* --- src/js/core/dom.js --- */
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

/* --- src/js/core/env.js --- */
/* Environnement ---------------------------------------------------
   La classe « motion » est posée sur <html> par le script du <head>,
   sauf si le téléphone demande moins d'animations. */

Cercle.util.motion =
  document.documentElement.classList.contains("motion") && Cercle.util.hasObserver;

/* --- src/js/core/storage.js --- */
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

/* --- src/js/core/format.js --- */
/* Nombres ----------------------------------------------------------
   Espaces entre les milliers, sans dépendre de la langue du téléphone :
   12500 → « 12 500 », et en FCFA → « 12 500 FCFA ». */

Cercle.util.formatNumber = function (n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

Cercle.util.formatFcfa = function (n) {
  return Cercle.util.formatNumber(n) + " FCFA";
};

/* --- src/js/core/whatsapp.js --- */
/* Lien WhatsApp -----------------------------------------------------
   Construit à partir de whatsappNumber et whatsappMessage (config.js).
   Renvoie "" si aucun numéro n'est renseigné : les liens restent cachés. */

Cercle.util.whatsappLink = function (config) {
  var number = String(config.whatsappNumber || "").replace(/\D/g, "");
  if (!number) return "";

  return "https://wa.me/" + number +
    (config.whatsappMessage ? "?text=" + encodeURIComponent(config.whatsappMessage) : "");
};

/* --- src/js/features/video.js --- */
/* Vidéo VSL ----------------------------------------------------------
   vslUrl (config.js) accepte un lien YouTube ou Vimeo ordinaire :
   il est transformé ici en lecteur intégré. Vide = le cadre provisoire reste. */

Cercle.define("video", function (config) {
  var box = document.getElementById("vsl");
  if (!box || !config.vslUrl) return;

  function toEmbedUrl(url) {
    var m;
    if ((m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/))) {
      return "https://www.youtube-nocookie.com/embed/" + m[1] + "?rel=0&modestbranding=1";
    }
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
      return "https://player.vimeo.com/video/" + m[1];
    }
    return url; // autre lecteur : le lien est utilisé tel quel
  }

  var iframe = document.createElement("iframe");
  iframe.src = toEmbedUrl(config.vslUrl);
  iframe.title = "Vidéo de présentation du Cercle Signaux X";
  iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
  iframe.allowFullscreen = true;
  box.innerHTML = "";
  box.appendChild(iframe);
});

/* --- src/js/features/images.js --- */
/* Images ---------------------------------------------------------------
   Chaque emplacement porte data-img="assets/img/dossier/nom".
   - Sans extension : la page essaie .webp, puis .jpg, .jpeg et .png.
   - Avec extension (ex. "…/emerson-mentor.jpg") : un seul essai, aucune
     requête perdue. À privilégier une fois les images définitives en place.
   Si le fichier existe, il remplace le cadre [NEED] ; sinon le cadre reste.
   Les images ne sont cherchées qu'à l'approche de leur section (600 px
   avant), pour ne pas ralentir l'ouverture de la page sur mobile. */

Cercle.define("images", function () {
  var EXTENSIONS = ["webp", "jpg", "jpeg", "png"];
  var HAS_EXTENSION = /\.(webp|jpe?g|png|gif|avif|svg)$/i;

  function load(slot) {
    var base = slot.getAttribute("data-img");
    var alt = slot.getAttribute("data-alt") || "";
    var candidates = HAS_EXTENSION.test(base)
      ? [base]
      : EXTENSIONS.map(function (ext) { return base + "." + ext; });
    var i = 0;

    function tryNext() {
      if (i >= candidates.length) return; // aucune image : le cadre reste
      var img = new Image();
      img.alt = alt;
      img.decoding = "async";
      img.onload = function () {
        slot.innerHTML = "";
        slot.appendChild(img);
        slot.classList.add("has-img");
      };
      img.onerror = tryNext;
      img.src = candidates[i++];
    }

    tryNext();
  }

  // data-img-pending : le build (sur Vercel) a vu que l'image n'existe pas encore,
  // on ne la cherche pas (aucune requête perdue sur les forfaits mobiles)
  Cercle.util.onVisible(Cercle.util.$$("[data-img]:not([data-img-pending])"), load, { rootMargin: "600px 0px" });
});

/* --- src/js/features/checkout-links.js --- */
/* Boutons d'achat ---------------------------------------------------------
   checkoutUrl (config.js) est appliqué à tous les liens .js-cta. */

Cercle.define("checkout-links", function (config) {
  if (!config.checkoutUrl) return;

  Cercle.util.$$(".js-cta").forEach(function (link) {
    link.href = config.checkoutUrl;
  });
});

/* --- src/js/features/seats.js --- */
/* Les 27 places : une case par place, pleine si elle est prise -----------
   Les cases sont déjà écrites dans index.html (visibles sans JavaScript) ;
   ce module en ajuste le nombre à placesTotal et remplit celles qui sont prises.
   Sans placesRestantes, toutes les cases restent vides et aucun chiffre
   n'est affiché : on ne montre jamais une rareté inventée. */

Cercle.define("seats", function (config) {
  var total = config.placesTotal || 27;
  var left = config.placesRestantes;
  var known = typeof left === "number";
  var seats = document.getElementById("seats");
  var counter = document.getElementById("counter");

  if (seats) {
    var taken = known ? Math.max(0, Math.min(total, total - left)) : 0;

    while (seats.children.length < total) seats.appendChild(document.createElement("li"));
    while (seats.children.length > total) seats.removeChild(seats.lastElementChild);

    Array.prototype.forEach.call(seats.children, function (li, i) {
      li.classList.toggle("is-taken", i < taken);
      li.style.animationDelay = i * 30 + "ms"; // les cases se posent une à une
    });
  }

  if (!counter || !known) return;

  counter.textContent = left > 0
    ? "Plus que " + left + " place" + (left > 1 ? "s" : "") + " sur " + total
    : "Les " + total + " places sont prises : les accélérateurs reviennent à la prochaine vague";
  counter.hidden = false;
});

/* --- src/js/features/sticky-bar.js --- */
/* Barre d'achat collante (mobile) -----------------------------------------
   Règle : il y a toujours un bouton d'achat à l'écran, sur tous les téléphones.
   La barre est visible dès que le bouton du hero ne l'est pas :
   - plus bas dans la page, une fois le bouton passé ;
   - en haut de page sur les petits écrans (iPhone SE, Android 360 × 640,
     paysage) où le bouton du hero tombe sous la ligne de flottaison.
   Sur ordinateur, la barre n'existe pas (voir sticky-bar.css).
   La classe has-sticky sur <body> remonte le bouton WhatsApp. */

Cercle.define("sticky-bar", function () {
  var sticky = document.getElementById("sticky");
  var anchor = Cercle.util.$(".hero .cta") || Cercle.util.$(".hero");
  if (!sticky || !anchor || !Cercle.util.hasObserver) return;

  new IntersectionObserver(function (entries) {
    var visible = !entries[0].isIntersecting;
    sticky.classList.toggle("is-visible", visible);
    document.body.classList.toggle("has-sticky", visible);
  }, { threshold: 0.6 }).observe(anchor); // bouton visible aux deux tiers au moins
});

/* --- src/js/features/calculator.js --- */
/* Calculateur de mise -------------------------------------------------------
   Mise maximale par trade = capital × risquePct (config.js) ÷ 100.
   Le nombre est réécrit avec ses espaces pendant la saisie ; le curseur
   reste à sa place (même nombre de chiffres à sa gauche). */

Cercle.define("calculator", function (config) {
  var input = document.getElementById("calc-capital");
  var output = document.getElementById("calc-result");
  if (!input || !output) return;

  var MAX_DIGITS = 12; // jusqu'à 999 milliards : au-delà, le nombre n'a plus de sens ici
  var pct = typeof config.risquePct === "number" ? config.risquePct : 1;

  Cercle.util.$$(".js-risk").forEach(function (el) {
    el.textContent = String(pct).replace(".", ",");
  });

  function digitsBefore(value, position) {
    return value.slice(0, position).replace(/\D/g, "").length;
  }

  function positionAfter(value, digits) {
    if (!digits) return 0;
    for (var i = 0, seen = 0; i < value.length; i++) {
      if (/\d/.test(value[i]) && ++seen === digits) return i + 1;
    }
    return value.length;
  }

  function update() {
    var raw = input.value;
    var start = input.selectionStart == null ? raw.length : input.selectionStart;
    var caret = digitsBefore(raw, start);
    var digits = raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, MAX_DIGITS);
    var capital = parseInt(digits, 10) || 0;

    input.value = digits ? Cercle.util.formatNumber(capital) : "";
    output.textContent = Cercle.util.formatFcfa((capital * pct) / 100);

    if (document.activeElement === input) {
      var pos = positionAfter(input.value, Math.min(caret, digits.length));
      input.setSelectionRange(pos, pos);
    }
  }

  input.addEventListener("input", update);
  update();
});

/* --- src/js/features/whatsapp-button.js --- */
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

/* --- src/js/features/self-check.js --- */
/* « C'est pour toi si » : le visiteur coche ce qui lui ressemble ------------
   Chaque case cochée est un petit « oui » : le compte s'affiche dessous. */

Cercle.define("self-check", function () {
  var boxes = Cercle.util.$$(".who input");
  var result = document.getElementById("who-result");
  if (!boxes.length || !result) return;

  function update() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    result.hidden = n === 0;
    result.textContent = n + " case" + (n > 1 ? "s" : "") + " sur " + boxes.length +
      " · Le Cercle a été pensé pour toi.";
  }

  boxes.forEach(function (b) { b.addEventListener("change", update); });
});

/* --- src/js/features/slip.js --- */
/* Bordereau du hero : la ligne vide « Copié par toi » se remplit au toucher --
   La coche s'y inscrit, puis la page descend jusqu'à l'offre. Le visiteur a
   terminé la ligne lui-même : un premier petit « oui » (micro-engagement).
   Sans JavaScript, la ligne reste un simple lien vers l'offre. */

Cercle.define("slip", function () {
  var link = Cercle.util.$(".slip__cta");
  if (!link) return;

  var slip = link.closest(".slip");
  var text = Cercle.util.$(".slip__foot-text", slip);
  var target = Cercle.util.$(link.getAttribute("href"));

  link.addEventListener("click", function (e) {
    if (!target || slip.classList.contains("is-filled")) return; // déjà remplie : simple lien
    e.preventDefault();

    slip.classList.add("is-filled");
    if (text) text.textContent = "C'est noté. Voici ta place.";

    // Le temps de voir la coche s'inscrire, puis on descend à l'offre
    setTimeout(function () {
      location.hash = link.getAttribute("href");
    }, Cercle.util.motion ? 650 : 0);
  });
});

/* --- src/js/motion/reveal.js --- */
/* Apparition au défilement ---------------------------------------------------
   Chaque bloc listé reçoit .reveal, puis .is-in en entrant à l'écran.
   Le CSS (src/css/motion/) décide du geste : monter, s'imprimer, tamponner…
   Les voisins apparaissent en cascade (80 ms d'écart, 5 au plus). */

Cercle.define("reveal", function () {
  var REVEAL = [
    ".head", "section h2", ".pull", ".phone", ".day li", ".who label",
    ".needs", ".ledger li", ".say", ".quote", ".until", ".debt", ".shift",
    ".steps li", ".signature", ".calc", ".offer__item", ".receipt", ".slip",
    ".acc li", ".compare", ".equation p", ".stamp", ".timeline li",
    ".facts div", ".testi > *", ".faq details", ".scarcity", ".final",
    ".choice p", ".cta",
  ].join(",");

  // Ces blocs ont leur propre animation, même dans un bloc qui apparaît déjà
  var STANDALONE = ".phone, .receipt, .slip, .stamp, .scarcity";

  function staggerIndex(el) {
    var i = 0;
    var prev = el.previousElementSibling;
    while (prev && i < 5) {
      if (prev.matches(REVEAL)) i++;
      prev = prev.previousElementSibling;
    }
    return i;
  }

  // Ordre du document : un parent reçoit .reveal avant ses enfants, qui sont
  // alors laissés tranquilles (sauf les blocs autonomes).
  var targets = Cercle.util.$$(REVEAL).filter(function (el) {
    if (el.closest("dialog")) return false; // la fenêtre de sortie a sa propre animation
    if ((el.closest(".hero") || el.closest(".reveal")) && !el.matches(STANDALONE)) return false;

    var i = staggerIndex(el);
    if (i) el.style.setProperty("--d", (i * 0.08).toFixed(2) + "s");
    el.classList.add("reveal");
    return true;
  });

  Cercle.util.onVisible(targets, function (el) {
    el.classList.add("is-in");
  }, { rootMargin: "0px 0px -8% 0px" });
}, { motion: true });

/* --- src/js/motion/count-up.js --- */
/* Chiffres qui défilent jusqu'à leur valeur (bandeau de preuves) ------------
   « 1 400 traders » part de 0 et ralentit en arrivant (1,4 s). */

Cercle.define("count-up", function () {
  var list = Cercle.util.$(".proof__list");
  if (!list) return;

  function countUp(el) {
    var m = el.textContent.match(/^(\D*)([\d\s]+?)(\D*)$/);
    if (!m) return;

    var target = parseInt(m[2].replace(/\s/g, ""), 10);
    var duration = 1400;
    var start = null;

    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + Cercle.util.formatNumber(target * eased) + m[3];
      if (p < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  Cercle.util.onVisible([list], function () {
    Cercle.util.$$("b", list).forEach(countUp);
  }, { threshold: 0.6 });
}, { motion: true });

/* --- src/js/motion/scroll-progress.js --- */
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

/* --- src/js/motion/exit-popup.js --- */
/* Fenêtre « avant de partir » -------------------------------------------------
   Une seule fois par visiteur, jamais dans les 8 premières secondes,
   jamais après un clic sur un bouton d'achat. popupSortie: false la coupe.
   - Ordinateur : la souris sort par le haut de la fenêtre.
   - Téléphone : remontée rapide après avoir lu plus d'un tiers de la page.
   Elle n'est pas une animation décorative : elle tourne même sans « motion ». */

Cercle.define("exit-popup", function (config) {
  var dialog = document.getElementById("exit");
  var storage = Cercle.util.storage;
  var KEY = "cx-exit";
  var DELAY = 8000;      // ms avant de pouvoir s'ouvrir
  var SPEED = 3;         // px/ms de remontée sur téléphone
  var READ = 0.35;       // part de la page déjà lue

  if (!dialog || config.popupSortie === false || typeof dialog.showModal !== "function") return;
  if (storage.get(KEY)) return;

  var armed = false;
  var done = false;
  setTimeout(function () { armed = true; }, DELAY);

  function open() {
    if (!armed || done || Cercle.util.$("dialog[open]")) return;
    done = true;
    storage.set(KEY, "1");
    dialog.showModal();
  }

  function close() {
    dialog.close();
  }

  // Bouton d'achat ou ligne du bordereau : il s'est engagé, on ne le dérange plus
  Cercle.util.$$(".js-cta, .slip__cta").forEach(function (link) {
    link.addEventListener("click", function () {
      done = true; // il a déjà cliqué pour acheter : on ne le dérange plus
      if (dialog.open) close();
    });
  });

  Cercle.util.$$(".exit__close, .exit__no", dialog).forEach(function (b) {
    b.addEventListener("click", close);
  });

  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) close(); // clic sur le fond sombre
  });

  document.addEventListener("mouseout", function (e) {
    if (!e.relatedTarget && e.clientY <= 0) open();
  });

  var lastY = window.scrollY;
  var lastT = Date.now();

  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    var t = Date.now();
    var speed = (lastY - y) / Math.max(t - lastT, 1); // positif en remontant
    var read = y / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    if (speed > SPEED && read > READ) open();
    lastY = y;
    lastT = t;
  }, { passive: true });
});

/* --- src/js/app.js --- */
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
})();
