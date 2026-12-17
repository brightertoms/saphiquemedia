document.documentElement.classList.add("js");
/* ============================================================
   RÉGLAGES DU SITE — c'est le seul fichier à modifier pour
   brancher les réseaux, la playlist et la newsletter.
   Laisse "" (vide) tant que ce n'est pas prêt.
   ============================================================ */
window.SAPHIQUE = {
  // Réseaux
  instagram: "https://www.instagram.com/saphiquemedia",
  tiktok: "https://www.tiktok.com/@saphiquemedia",
  tiktokHandle: "saphiquemedia",

  // Les dernières vidéos TikTok s'affichent toutes seules (lecteur officiel TikTok).
  tiktokLive: true,

  // Dernier post Instagram : colle ici l'adresse du post à mettre en avant,
  // par exemple "https://www.instagram.com/p/ABC123xyz/"
  instagramPost: "",

  // Playlist du mois : colle l'adresse de la playlist Spotify,
  // par exemple "https://open.spotify.com/playlist/37i9dQZF1DX..."
  spotifyPlaylist: "",

  // Newsletter : adresse du formulaire fournie par le service choisi (Brevo, Substack…)
  newsletterAction: "",

  // Contact
  email: "contact@saphiquemedia.com",

  // Bandeau "maquette" en haut de page (mettre false quand le site est officiel)
  mockupBanner: true
};
