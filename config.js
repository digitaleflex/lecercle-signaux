/* ============================================================
   CONFIGURATION DE LA PAGE
   C'est le seul fichier à modifier pour les réglages courants.
   Le reste de la page se modifie dans src/ (voir README.md).
   Les images, elles, se gèrent dans assets/img/ (voir assets/img/README.md).
   ============================================================ */

window.CERCLE_CONFIG = {
  /* Lien de la vidéo VSL. Colle simplement le lien YouTube ou Vimeo,
     la page le transforme toute seule en lecteur intégré.
     Exemples : "https://youtu.be/XXXXXXXXXXX"
                "https://www.youtube.com/watch?v=XXXXXXXXXXX"
                "https://vimeo.com/123456789"
     Vide ("") = le bouton lecture provisoire reste affiché. */
  vslUrl: "",

  /* Lien du bon de commande (plateforme de paiement avec Mobile Money).
     Il est appliqué à tous les boutons d'achat de la page.
     Tant qu'il n'est pas défini, les boutons ramènent à la section de l'offre. */
  checkoutUrl: "#offre",

  /* Nombre total de places donnant droit aux 7 accélérateurs. */
  placesTotal: 27,

  /* Places restantes sur les 27.
     Exemple : 12 affiche « Plus que 12 places sur 27 ».
     null masque le compteur. À mettre à jour à la main. */
  placesRestantes: null,

  /* Numéro WhatsApp pour le bouton « Une question ? », au format international
     sans « + » ni espaces. Exemple : "22890123456".
     Vide ("") = le bouton n'apparaît pas. */
  whatsappNumber: "",

  /* Message déjà écrit quand le visiteur ouvre WhatsApp. */
  whatsappMessage: "Bonjour, j'ai une question sur le Cercle Signaux X.",

  /* Calculateur de mise : part du capital à risquer au maximum par trade (en %).
     À faire valider par Emerson avant la mise en ligne. */
  risquePct: 1,

  /* Fenêtre « avant de partir » (garantie 14 jours), montrée une seule fois
     par visiteur quand il s'apprête à quitter la page. false = désactivée. */
  popupSortie: true,
};
