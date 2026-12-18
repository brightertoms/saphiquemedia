# Saphique Média, maquette du site

Proposition de site pour **Saphique Média** (@saphiquemedia), le média pop & queer de Juliette.
Site statique : HTML, CSS et un peu de JavaScript, sans outil à installer. Il marche tel quel sur GitHub Pages.

## Les pages

| Fichier | Page |
|---|---|
| `index.html` | Accueil |
| `actus.html` | Les actus pop & queer (avec filtres) |
| `article-grammys-2027.html` | Modèle d'article : « Grammys 2027 : les femmes à l'honneur » |
| `playlist.html` | La playlist du mois |
| `films-series.html` | Films & séries (avec filtres) |
| `portraits.html` | Portraits d'artistes iconiques |
| `lexique.html` | Lexique saphique (avec recherche) |
| `a-propos.html` | Hellooo, moi c'est Juliette |

## Ajouter les photos

Chaque emplacement photo attend un fichier précis dans `img/photos/`.
Tant que le fichier n'existe pas, le site affiche un cadre rose avec son nom.
Dès qu'on dépose une image avec le bon nom, elle s'affiche à sa place, sans toucher au code.

Format conseillé : JPG, environ 1200 px de large, moins de 400 Ko.

Noms attendus :

- **Accueil et actus** : `une.jpg`, `une-1.jpg`, `une-2.jpg`, `une-3.jpg`, `actu-grammys.jpg`, `actu-brit-awards.jpg`, `actu-micro-trottoir.jpg`, `actu-adela.jpg`, `actu-kehlani.jpg`, `actu-ariana-cinema.jpg`, `actu-doechii.jpg`
- **Article Grammys** : `grammys-une.jpg`, `grammys-raye.jpg`, `grammys-beyonce.jpg`, `grammys-rosalia.jpg`, `grammys-dean.jpg`, `grammys-phoebe.jpg`, `grammys-kehlani.jpg`, `grammys-tems.jpg`, `grammys-ariana.jpg`, `grammys-rodrigo.jpg`, `grammys-cardi.jpg`, `grammys-sienna.jpg`
- **Playlist** : `playlist-pochette.jpg`
- **Films & séries** : `film-portrait.jpg`, `film-carol.jpg`, `film-bottoms.jpg`, `serie-feel-good.jpg`, `serie-gentleman-jack.jpg`, `serie-generation-q.jpg`
- **Portraits** : `portrait-doechii.jpg`, `portrait-kehlani.jpg`, `portrait-chappell-roan.jpg`, `portrait-raye.jpg`, `portrait-phoebe-bridgers.jpg`, `portrait-tems.jpg`
- **Juliette** : `juliette-1.jpg`, `juliette-2.jpg`, `juliette-3.jpg`, `juliette-avatar.jpg`

## Brancher les réseaux, la playlist et la newsletter

Tout se règle dans un seul fichier : `assets/js/config.js`.

- **TikTok** : déjà branché. Le site affiche le profil officiel TikTok de @saphiquemedia avec ses dernières vidéos, mises à jour automatiquement par TikTok.
- **Instagram** : colle l'adresse du post à mettre en avant dans `instagramPost`. Instagram ne propose pas de fil automatique officiel. Pour un fil qui se met à jour tout seul, il faudra un service externe.
- **Playlist** : colle le lien Spotify dans `spotifyPlaylist` et/ou le lien Apple Music dans `appleMusicPlaylist`, les lecteurs apparaissent sur la page Playlist. La liste des titres affichés se change dans `playlistTracks`.
- **Vidéos (micro-trottoirs)** : un reel Instagram s'affiche directement dans sa carte et se lit sur place. Pour en ajouter un, mets son adresse dans `reel` pour la carte concernée.
- **Newsletter** : colle l'adresse du formulaire du service choisi dans `newsletterAction`.

## Le logo

`img/logo-saphique.webp` est le logo original de Saphique Média, détouré sur fond transparent.
`img/logo-carre.jpg` est la version carrée d'origine (pastilles rondes, icône du site).
Le nom du média n'est jamais réécrit dans une autre police : partout où il apparaît en grand, c'est le logo.

## Polices

Montserrat, Corinthia, Yellowtail, Oranienbaum, Special Elite et Anton, toutes sous licence libre SIL Open Font License, hébergées dans `assets/fonts/`.
