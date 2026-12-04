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
