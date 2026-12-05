# Le Cercle Signaux X · Page de vente

Page de vente du **Cercle Signaux X** (15 000 FCFA, accès à vie), construite sur le format de la page Freedom Cash IA. Le texte suit le document « Scripts VSL & pages · V2 ».

Site statique : HTML, CSS et JavaScript, sans framework ni dépendance. Le code est rangé par rôle dans `src/`, puis assemblé en deux fichiers dans `assets/dist/` : le dossier se publie tel quel.

## Structure

```
.
├── index.html                 # La page : 22 sections (S1 à S22)
├── pages/                     # Pages légales : mentions, confidentialité, CGV, remboursement (modèles à faire valider)
├── config.js                  # ⚙️ Réglages : vidéo, bon de commande, 27 places, WhatsApp… (seul fichier à modifier au quotidien)
├── src/                       # Code source, un fichier par rôle
│   ├── css/
│   │   ├── settings/             # Polices hébergées (fonts.css) et variables de la charte (tokens.css)
│   │   ├── base/                 # Reset, typographie (trois voix), mise en page et pièces
│   │   ├── components/           # Bouton, registre, téléphone, calculateur, ticket, tampon, 27 places, FAQ, barre mobile…
│   │   ├── sections/             # Un fichier par section, dans l'ordre de la page (hero, offre, garantie…)
│   │   ├── pages/                # Mise en forme des pages légales
│   │   └── motion/               # Animations : intro du logo, apparitions, ticket imprimé, tampon, fenêtre de sortie
│   └── js/
│       ├── core/                 # Espace de noms Cercle, outils DOM, stockage, format des nombres, lien WhatsApp
│       ├── features/             # Vidéo, images, liens d'achat, 27 places, barre mobile, calculateur, WhatsApp, cases à cocher
│       ├── motion/               # Apparitions, chiffres animés, barre de progression, fenêtre de sortie
│       └── app.js                # Démarrage : lance chaque module, isolé des autres
├── assets/
│   ├── dist/                  # ⚠️ Généré par « npm run build » : app.css et app.js, ne pas modifier à la main
│   ├── fonts/                 # Polices hébergées avec le site (voir assets/fonts/README.md)
│   ├── brand/                 # Logo, symbole, favicons (SVG + PNG)
│   └── img/                   # Images : voir assets/img/README.md
│       ├── mockups/           # Visuels du produit (téléphone, mockups 3D)
│       ├── emerson/           # Photos d'Emerson
│       ├── temoignages/       # Captures des témoignages
│       └── partage.jpg        # Aperçu des partages WhatsApp / Facebook (aux couleurs de la marque)
├── scripts/
│   ├── build.mjs              # Assemble src/ dans assets/dist/ (sans dépendance, Node 18+)
│   └── test.mjs               # Vérifie la page dans Chromium (erreurs, débordements, fonctions)
├── docs/
│   ├── charte-graphique.html  # Charte graphique + guide photo et vidéo
│   └── charte-graphique.pdf   # La même, à envoyer au commanditaire et au vidéaste
├── package.json               # Raccourcis npm : build, watch, check, test
└── README.md
```

## Réglages courants

Tout se fait dans `config.js` :

| Réglage | Rôle | Valeur actuelle |
| --- | --- | --- |
| `vslUrl` | Lien YouTube ou Vimeo de la VSL, transformé automatiquement en lecteur | `""` (vide) |
| `checkoutUrl` | Lien du bon de commande, appliqué à tous les boutons d'achat | `#offre` (provisoire) |
| `placesTotal` | Nombre de places donnant droit aux 7 accélérateurs | `27` |
| `placesRestantes` | Remplit les cases prises dans la grille des 27 et affiche « Plus que X places sur 27 » ; `null` laisse les 27 cases vides, sans chiffre | `null` |
| `whatsappNumber` | Numéro du bouton « Une question ? » (ex. `"22890123456"`) ; vide = bouton masqué | `""` |
| `whatsappMessage` | Message déjà écrit à l'ouverture de WhatsApp | texte par défaut |
| `risquePct` | Pourcentage du capital utilisé par le calculateur de mise (à valider par Emerson) | `1` |
| `popupSortie` | Fenêtre « avant de partir » (garantie 14 jours), une fois par visiteur ; `false` la désactive | `true` |

## Animations

- **Intro** : le logo se dessine (0,9 s, le titre monte pendant qu'il s'efface), une seule fois par visite.
- **Hero** : la rature « Apprendre à trader pendant des années » se trace, puis le bordereau du signal s'imprime, les coches tombent une à une et un curseur clignote sur la ligne vide « Copié par toi ». Un toucher sur cette ligne y inscrit la coche, puis mène à l'offre.
- **Barre d'achat (mobile)** : elle apparaît dès que le bouton du hero est passé.
- **Défilement** : les filets se tracent, les blocs apparaissent, les chiffres défilent, le signal arrive dans le téléphone comme une notification, le ticket s'imprime puis sa valeur se barre, le tampon de garantie s'appose, les 27 cases se posent une à une.
- **Finitions** : bandeau défilant sous le haut de page, reflet sur les boutons d'achat, barre de progression en haut de l'écran, léger relief du téléphone sur ordinateur.
- **Fenêtre « avant de partir »** : une seule fois par visiteur, jamais dans les 8 premières secondes ni après un clic sur un bouton d'achat. Sur ordinateur quand la souris sort par le haut, sur téléphone lors d'une remontée rapide après avoir lu plus d'un tiers de la page.

Aucune bibliothèque : toute la page pèse 47 Ko de CSS et 18 Ko de JavaScript (11 Ko et 6,5 Ko une fois compressés par l’hébergeur). Si le téléphone demande moins d'animations, tout est désactivé, sauf la fenêtre de sortie. Si le JavaScript ne se charge pas, la page reste entièrement visible.

## Identité visuelle : le système « Le Registre »

La charte complète est dans [`docs/charte-graphique.html`](docs/charte-graphique.html) (et en PDF). En bref :

- **Matière** : la page emprunte au produit lui-même, le registre public des trades (papier, filets fins, chiffres alignés) et le terminal de trading (fond Nuit). Aucun coin arrondi, aucune ombre portée, des filets à la place des cartes.
- **Couleurs** (variables dans `src/css/settings/tokens.css`) : Papier `#F4F1EA`, Nuit `#0A1628`, Signal `#19C37D` réservé aux boutons d'achat (texte Nuit dessus), Ambre `#FFB547` réservé à l'urgence, Corail `#B3312E` pour les pertes et les ratures.
- **Trois polices** : Archivo condensée pour affirmer (titres, chiffres, boutons), Instrument Serif italique pour la voix humaine (le mot qui touche, les citations), IBM Plex Mono pour la preuve (numéros de rubrique, heures, valeurs, tickets).
- **Logo** : `assets/brand/`, en version claire (`logo.svg`) et pour fond sombre (`logo-blanc.svg`), avec le symbole et les favicons.

La structure de la page reste celle de Freedom Cash IA. Les principes de neuromarketing et de copywriting appliqués à chaque bloc sont détaillés dans la partie 05 de la charte.

## Ajouter les images

Dépose chaque image dans `assets/img/`, dans le bon sous-dossier et avec le nom prévu : la page l'affiche toute seule, sans toucher au HTML. La liste des noms est dans [`assets/img/README.md`](assets/img/README.md), et chaque cadre `[NEED]` de la page affiche aussi le chemin attendu.

## Compatibilité

- **Mobile d'abord** : vérifiée sur 22 profils de téléphones (iPhone SE à 15 Pro Max, Galaxy S8 à S24, Pixel, Android d'entrée de gamme 360×640, Galaxy Z Fold plié à 280 px, paysage, iPad) : aucun débordement, aucun texte sous 11,5 px, aucun zoom automatique d'iOS sur les champs. Le bouton du hero tient dans le premier écran de 16 profils ; sur les autres (très petits écrans, paysage), la barre d'achat du bas prend le relais dès que ce bouton n'est pas visible.
- **iPhone à encoche et Android plein écran** : `viewport-fit=cover` et marges de sécurité (`safe-area-inset`) ; numéros non transformés en liens d'appel ; thème clair imposé (le mode sombre du téléphone ne casse pas les couleurs).
- **Anciens navigateurs** (Android 7-9, iOS 12-13) : le build ajoute une valeur de secours avant chaque `clamp()` et `inset`, et `overflow: clip`, `aspect-ratio` et `<dialog>` ont un repli.
- **Survol** : les effets de survol ne s'appliquent qu'aux appareils qui ont une souris (pas d'état « collé » après un toucher).
- **Connexions lentes** : aucun framework, images chargées à la demande, polices hébergées sur le site (aucune connexion à Google), allégées aux seules variantes utilisées et préchargées, texte affiché immédiatement.
- **Hors connexion de tiers** : la page ne contacte aucun autre service tant que la vidéo n'est pas lancée.
- **Sans JavaScript** (Opera Mini en mode extrême, par exemple) : la page reste lisible et les boutons mènent à la section de l'offre. Seuls la vidéo, les images, le compteur et la barre mobile dépendent du JavaScript.
- **Accessibilité** : contour visible au clavier, icônes décoratives masquées aux lecteurs d'écran, tableau comparatif lu « Oui / Non », zones de clic d'au moins 44 px, animations réduites si le téléphone le demande.
- **Partage** : titre, description et image d'aperçu pour WhatsApp et Facebook (voir `partage.jpg` dans `assets/img/README.md`).

## Voir la page en local

Lancer un petit serveur, puis ouvrir <http://localhost:8000> (ouvrir `index.html` directement fonctionne aussi, mais certains navigateurs y bloquent les polices) :

```bash
python3 -m http.server 8000
```

## Modifier le code

Les styles et les scripts se modifient dans `src/`, jamais dans `assets/dist/`. Après une modification :

```bash
npm run build
```

Pendant un travail plus long, `npm run watch` reconstruit à chaque enregistrement. Le build met aussi à jour la version des fichiers dans `index.html` et les pages légales (`app.css?v=…`) : après une mise en ligne, les visiteurs reçoivent la nouvelle version au lieu de l'ancienne gardée en cache. Node 18 ou plus suffit, aucune installation n'est nécessaire.

- **Ajouter un fichier** : le créer dans le bon dossier de `src/`, puis l'inscrire dans la liste de `scripts/build.mjs`. L'ordre de cette liste est l'ordre de la cascade CSS. Le build refuse un fichier oublié ou introuvable.
- **Ajouter un comportement** : créer un module dans `src/js/features/` (ou `motion/` pour une animation) :

  ```js
  Cercle.define("nom-du-module", function (config) {
    // config = les réglages de config.js
  });
  ```

  Avec `{ motion: true }` en troisième argument, le module ne tourne pas si le téléphone demande moins d'animations. Chaque module est isolé : s'il plante, les autres continuent.
- **Outils partagés** (`Cercle.util`) : `$`, `$$`, `onVisible`, `storage`, `formatNumber`, `formatFcfa`, `whatsappLink`, `motion`.

### Vérifier

```bash
npm test
```

Vérifie que `assets/dist/` est à jour, puis ouvre la page dans Chromium : aucune erreur JavaScript, aucun débordement de 320 à 1440 px, 27 places, calculateur, cases à cocher, animations, page statique quand les animations sont coupées. Demande Playwright (`npm i -D playwright && npx playwright install chromium`). Sur GitHub, chaque envoi vérifie aussi que `assets/dist/` correspond bien à `src/`.

## Mise en ligne

Le site est déployé sur **Vercel**, branché sur le dépôt GitHub :

- **Production** : chaque envoi sur `main` met le site à jour automatiquement.
- **Prévisualisation** : chaque autre branche reçoit sa propre adresse de test (visible dans Vercel et sur GitHub). On regarde la nouveauté avant de la fusionner dans `main`.
- **Réglages** (`vercel.json`) :
  - à chaque déploiement, Vercel lance `node scripts/build.mjs --public`. Le build reconstruit `assets/dist/`, puis copie dans `public/` uniquement ce que le visiteur doit recevoir : `index.html`, `config.js`, `pages/` et `assets/`, sans les README ;
  - `src/`, `scripts/` et la charte (`docs/`) ne sont donc jamais publiés ;
  - `assets/dist/` et `assets/fonts/` sont gardés un an en cache par les navigateurs : ils sont versionnés, une mise à jour change leur adresse ;
  - quelques en-têtes de sécurité sont ajoutés.
- **Vérifier l'export en local** : `npm run export`, puis `SITE_ROOT=public npm test`.
- **Dans Vercel**, lors de l'import du projet : laisser « Framework Preset » sur « Other ». Ne rien changer d'autre, `vercel.json` s'en charge.
- **Référencement** (ajouté par le build dans `public/`, à partir de l'adresse du site Vercel ou de la variable `SITE_URL`) : adresse canonique, image de partage en adresse complète, données structurées (organisation, produit à 15 000 XOF, FAQ reprise des questions de la page), `robots.txt` et `sitemap.xml`. Les pages légales restent hors de Google (`noindex`).
- **Images** : le build repère les images pas encore déposées et la page ne les cherche pas (aucune requête perdue sur les forfaits mobiles).
- **Domaine** : une fois le domaine branché dans Vercel, l'ajouter comme variable `SITE_URL` (ex. `https://lecercle.com`) dans les réglages du projet Vercel (issue #13).
- **Icône d'écran d'accueil** : `manifest.webmanifest` (nom « Cercle X », couleurs de la marque).
- **Systeme.io** : à garder pour le paiement ou l'e-mailing, la page elle-même restant sur Vercel.

## Avant de publier : éléments à compléter

Les emplacements à remplir sont des cadres en pointillés marqués **[NEED]** dans la page. Le suivi détaillé de chaque élément est dans les [issues du dépôt](https://github.com/digitaleflex/lecercle-signaux/issues).

- [ ] La vidéo VSL (`vslUrl` dans `config.js`)
- [ ] Le mockup du téléphone (`assets/img/mockups/telephone-signal`) : facultatif, un téléphone dessiné en HTML le remplace en attendant
- [ ] Les 2 mockups 3D (`assets/img/mockups/cercle` et `cercle-accelerateurs`)
- [ ] Les 2 photos d'Emerson (`assets/img/emerson/`)
- [ ] Les témoignages, avec accord écrit (`assets/img/temoignages/`)
- [ ] La réponse FAQ « Je suis déjà inscrit chez un autre trader »
- [ ] Le lien du bon de commande (`checkoutUrl`) et la plateforme de paiement Mobile Money
- [ ] Le vrai compteur des 27 places et la règle après la 27e inscription
- [ ] Les pages légales (`pages/`) : hébergeur Vercel renseigné, reste à compléter (passages surlignés) et à faire valider par un juriste, puis retirer la ligne `noindex` et l'encadré « Modèle »
- [ ] La validation de l'avertissement sur les risques du trading (pied de page)
- [x] L'image de partage `assets/img/partage.jpg` (générée aux couleurs de la marque)
- [ ] L'adresse complète de `partage.jpg` dans `og:image`, une fois le domaine choisi
- [ ] La validation des nouveaux textes : bande de chiffres (1 000+, 7 ans, 10+), règle de 1 % du calculateur, « moins de 42 FCFA par jour », moyens de paiement affichés (Wave, carte, crypto)
- [ ] Le numéro WhatsApp (`whatsappNumber`)
- [ ] L'extension réelle dans chaque `data-img`, une fois les images définitives en place
