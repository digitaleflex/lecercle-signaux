# Polices

Les polices sont hébergées avec le site, et non chargées depuis Google Fonts. Il y a donc une connexion en moins à l'ouverture, ce qui aide sur les réseaux mobiles lents, et aucun visiteur n'est transmis à un service tiers.

| Fichier | Police | Usage |
| --- | --- | --- |
| `archivo-400-700-*` | Archivo, largeur normale, graisses 400 à 700 | Texte courant |
| `archivo-condensed-700-800-*` | Archivo condensée (75 %), graisses 700 à 800 | Titres, chiffres, boutons |
| `instrument-serif-400-*` | Instrument Serif, romain et italique | La voix humaine : mots clés, citations |
| `ibm-plex-mono-400-*`, `-600-*` | IBM Plex Mono | La preuve : rubriques, heures, valeurs, tickets |

Chaque police existe en deux parties :
- `latin` contient le français ;
- `latin-ext` contient les lettres accentuées plus rares, comme certains noms propres.

Le navigateur ne télécharge que la partie dont la page a besoin. Les déclarations sont dans `src/css/settings/fonts.css`.

**Licence** : ces trois familles sont distribuées sous licence SIL Open Font License 1.1, qui autorise leur usage commercial et leur hébergement : <https://openfontlicense.org>.

**Ajouter une graisse** :
1. Télécharger le fichier depuis l'API Google Fonts, une famille par requête (une requête qui combine deux variantes renvoie le fichier complet, bien plus lourd).
2. Placer le fichier ici et le déclarer dans `src/css/settings/fonts.css`.
3. Lancer `npm run build`.
