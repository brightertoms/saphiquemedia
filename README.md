# Saphique Média

- `index.html` : la page « Le site arrive bientôt » (publique).
- `site/` : le site complet, caché de Google tant qu’il n’est pas lancé (`PREVIEW = True`).
- `site/content/articles.json` et `site/content/reglages.json` : les contenus modifiables dans Pages CMS.
- `.pages.yml` : la configuration de Pages CMS (https://app.pagescms.org).

## Modifier le contenu (Juliette)
1. Aller sur https://app.pagescms.org et se connecter avec GitHub.
2. Ouvrir le projet saphiquemedia.
3. **Articles** : ajouter, modifier ou réordonner les articles. Le premier de la liste est le plus récent.
4. **Réglages** : lien de la newsletter, playlists Spotify et Apple Music, titres de la playlist.
5. Enregistrer. Le site se met à jour tout seul en une ou deux minutes.

## Lancer le site
Quand tout est prêt : passer `PREVIEW = False` dans le générateur, puis remplacer la page « bientôt » par le site.
