/* ============================================================
   COMPORTEMENTS DE LA PAGE
   1. Vidéo VSL à partir du lien YouTube ou Vimeo
   2. Images : chargées automatiquement depuis assets/img/
   3. Lien du bon de commande sur tous les boutons d'achat
   4. Les 27 places (grille et compteur)
   5. Barre d'achat collante sur mobile
   6. Calculateur de mise
   7. Bouton WhatsApp
   8. Cases « c'est pour toi si »
   ============================================================ */

(function () {
  "use strict";

  var config = window.CERCLE_CONFIG || {};

  /* 1. Vidéo VSL ------------------------------------------------ */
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

  function setVideo() {
    var box = document.getElementById("vsl");
    if (!box || !config.vslUrl) return;

    var iframe = document.createElement("iframe");
    iframe.src = toEmbedUrl(config.vslUrl);
    iframe.title = "Vidéo de présentation du Cercle Signaux X";
    iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    box.innerHTML = "";
    box.appendChild(iframe);
  }

  /* 2. Images ----------------------------------------------------
     Chaque emplacement porte data-img="assets/img/dossier/nom".
     - Sans extension : la page essaie .webp, puis .jpg, .jpeg et .png.
     - Avec extension (ex. "…/emerson-mentor.jpg") : un seul essai, aucune
       requête perdue. À privilégier une fois les images définitives en place.
     Si le fichier existe, il remplace le cadre [NEED] ; sinon le cadre reste.
     Les images ne sont cherchées qu'à l'approche de leur section, pour ne pas
     ralentir l'ouverture de la page sur mobile. */
  var EXTENSIONS = ["webp", "jpg", "jpeg", "png"];
  var HAS_EXTENSION = /\.(webp|jpe?g|png|gif|avif|svg)$/i;

  function loadImage(slot) {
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

  function setImages() {
    var slots = document.querySelectorAll("[data-img]");

    if (!("IntersectionObserver" in window)) {
      slots.forEach(loadImage);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        loadImage(entry.target);
      });
    }, { rootMargin: "600px 0px" }); // commence 600 px avant que la section arrive

    slots.forEach(function (slot) { observer.observe(slot); });
  }

  /* 3. Boutons d'achat ------------------------------------------ */
  function setCheckoutLinks() {
    if (!config.checkoutUrl) return;
    document.querySelectorAll(".js-cta").forEach(function (link) {
      link.href = config.checkoutUrl;
    });
  }

  /* 4. Les 27 places : une case par place, pleine si elle est prise ---
     Sans placesRestantes, toutes les cases restent vides et aucun chiffre
     n'est affiché : on ne montre jamais une rareté inventée. */
  function setCounter() {
    var total = config.placesTotal || 27;
    var left = config.placesRestantes;
    var known = typeof left === "number";
    var seats = document.getElementById("seats");
    var counter = document.getElementById("counter");

    if (seats) {
      var taken = known ? Math.max(0, Math.min(total, total - left)) : 0;
      for (var i = 0; i < total; i++) {
        var li = document.createElement("li");
        if (i < taken) li.className = "is-taken";
        li.style.animationDelay = i * 30 + "ms"; // les cases se posent une à une
        seats.appendChild(li);
      }
    }

    if (!counter || !known) return;
    counter.textContent =
      left > 0
        ? "Plus que " + left + " place" + (left > 1 ? "s" : "") + " sur " + total
        : "Les " + total + " places sont prises : les accélérateurs reviennent à la prochaine vague";
    counter.hidden = false;
  }

  /* 5. Barre collante : visible dès que le hero sort de l'écran -- */
  function setStickyBar() {
    var sticky = document.getElementById("sticky");
    var hero = document.querySelector(".hero");
    if (!sticky || !hero || !("IntersectionObserver" in window)) return;

    new IntersectionObserver(function (entries) {
      var visible = !entries[0].isIntersecting;
      sticky.classList.toggle("is-visible", visible);
      document.body.classList.toggle("has-sticky", visible); // remonte le bouton WhatsApp
    }).observe(hero);
  }

  /* 6. Calculateur de mise -------------------------------------- */
  function formatFcfa(n) {
    // Espaces entre les milliers, sans dépendre de la langue du téléphone
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
  }

  function setCalculator() {
    var input = document.getElementById("calc-capital");
    var output = document.getElementById("calc-result");
    if (!input || !output) return;

    var pct = typeof config.risquePct === "number" ? config.risquePct : 1;
    document.querySelectorAll(".js-risk").forEach(function (el) {
      el.textContent = String(pct).replace(".", ",");
    });

    function update() {
      var capital = parseInt(input.value.replace(/\D/g, ""), 10) || 0;
      // Réaffiche le nombre avec ses espaces, curseur en fin de saisie
      input.value = capital ? formatFcfa(capital).replace(" FCFA", "") : "";
      output.textContent = formatFcfa((capital * pct) / 100);
    }

    input.addEventListener("input", update);
    update();
  }

  /* 7. Bouton WhatsApp ------------------------------------------ */
  function setWhatsApp() {
    var button = document.getElementById("wa");
    var number = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (!button || !number) return;

    button.href = "https://wa.me/" + number +
      (config.whatsappMessage ? "?text=" + encodeURIComponent(config.whatsappMessage) : "");
    button.hidden = false;
  }

  /* 8. « C'est pour toi si » : le visiteur coche ce qui lui ressemble */
  function setSelfCheck() {
    var boxes = document.querySelectorAll(".who input");
    var result = document.getElementById("who-result");
    if (!boxes.length || !result) return;

    function update() {
      var n = 0;
      boxes.forEach(function (b) { if (b.checked) n++; });
      result.hidden = n === 0;
      result.textContent = n + " case" + (n > 1 ? "s" : "") + " sur " + boxes.length +
        " · Le Cercle a été pensé pour toi.";
    }

    boxes.forEach(function (b) { b.addEventListener("change", update); });
  }

  setVideo();
  setImages();
  setCheckoutLinks();
  setCounter();
  setStickyBar();
  setCalculator();
  setWhatsApp();
  setSelfCheck();
})();
