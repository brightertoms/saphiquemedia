(function () {
  "use strict";
  var C = window.SAPHIQUE || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Bandeau maquette */
  if (C.mockupBanner === false) {
    var bar = document.querySelector(".mockbar");
    if (bar) bar.remove();
  }

  /* Liens réseaux et e-mail depuis la config */
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var k = a.getAttribute("data-link");
    if (k === "email" && C.email) a.href = "mailto:" + C.email;
    else if (C[k]) a.href = C[k];
  });
  document.querySelectorAll("[data-email-text]").forEach(function (el) { if (C.email) el.textContent = C.email; });

  /* Emplacements photo : si le fichier n'existe pas encore, on montre l'étiquette */
  document.querySelectorAll(".ph img").forEach(function (img) {
    var box = img.closest(".ph");
    function empty() { box.classList.add("is-empty"); }
    function full() { box.classList.remove("is-empty"); }
    if (img.complete) { if (!img.naturalWidth) empty(); }
    img.addEventListener("error", empty);
    img.addEventListener("load", full);
  });

  /* En-tête qui se pose sur fond papier au défilement */
  var head = document.querySelector(".site-head");
  function onScroll() { if (head) head.classList.toggle("is-scrolled", window.scrollY > 12); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Menu téléphone */
  var drawer = document.querySelector(".drawer");
  var burger = document.querySelector(".burger");
  var lastFocus = null;
  function openMenu() {
    lastFocus = document.activeElement;
    drawer.classList.add("is-open");
    burger.setAttribute("aria-expanded", "true");
    var first = drawer.querySelector("a,button");
    if (first) first.focus();
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    drawer.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  if (drawer && burger) {
    burger.addEventListener("click", openMenu);
    drawer.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", closeMenu); });
    drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    drawer.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
      if (e.key === "Tab") {
        var f = drawer.querySelectorAll("a,button");
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* Apparitions au défilement : chaque élément vient se poser comme un collage */
  var revealEls = document.querySelectorAll(".reveal, .deck");
  if ("IntersectionObserver" in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          if (en.target.classList.contains("deck")) en.target.classList.add("is-playing");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Filtres (actus, films & séries) */
  document.querySelectorAll("[data-filters]").forEach(function (group) {
    var target = document.querySelector(group.getAttribute("data-filters"));
    if (!target) return;
    var chips = group.querySelectorAll(".chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var f = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
        target.querySelectorAll("[data-cat]").forEach(function (item) {
          var cats = item.getAttribute("data-cat").split(" ");
          item.classList.toggle("is-hidden", f !== "tout" && cats.indexOf(f) === -1);
        });
      });
    });
  });

  /* Recherche dans le lexique */
  var search = document.querySelector("[data-search]");
  if (search) {
    var terms = document.querySelectorAll(".term");
    var none = document.querySelector("[data-noresult]");
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
    search.addEventListener("input", function () {
      var q = norm(search.value.trim()), shown = 0;
      terms.forEach(function (t) {
        var ok = !q || norm(t.textContent).indexOf(q) !== -1;
        t.classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });
      if (none) none.classList.toggle("is-hidden", shown > 0);
    });
  }

  function loadScript(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    var s = document.createElement("script");
    s.async = true; s.src = src;
    document.body.appendChild(s);
  }

  /* TikTok : profil officiel, avec ses dernières vidéos, mis à jour par TikTok */
  document.querySelectorAll("[data-tiktok]").forEach(function (box) {
    if (!C.tiktokLive || !C.tiktokHandle) return;
    var h = C.tiktokHandle;
    var bq = document.createElement("blockquote");
    bq.className = "tiktok-embed";
    bq.setAttribute("cite", "https://www.tiktok.com/@" + h);
    bq.setAttribute("data-unique-id", h);
    bq.setAttribute("data-embed-type", "creator");
    bq.style.maxWidth = "780px"; bq.style.minWidth = "288px";
    var sec = document.createElement("section");
    var a = document.createElement("a");
    a.target = "_blank"; a.rel = "noopener";
    a.href = "https://www.tiktok.com/@" + h + "?refer=creator_embed";
    a.textContent = "@" + h;
    sec.appendChild(a); bq.appendChild(sec);
    // l'image d'attente reste visible tant que TikTok n'a pas chargé son lecteur
    var holder = box.firstElementChild;
    box.appendChild(bq);
    loadScript("https://www.tiktok.com/embed.js");
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (box.querySelector("iframe")) { if (holder) holder.remove(); clearInterval(t); }
      else if (tries > 24) { bq.remove(); clearInterval(t); }
    }, 500);
  });

  /* Instagram : le post choisi dans config.js */
  document.querySelectorAll("[data-instagram]").forEach(function (box) {
    if (!C.instagramPost) return;
    var bq = document.createElement("blockquote");
    bq.className = "instagram-media";
    bq.setAttribute("data-instgrm-permalink", C.instagramPost);
    bq.setAttribute("data-instgrm-version", "14");
    bq.style.margin = "0"; bq.style.width = "100%"; bq.style.minWidth = "0";
    var holder = box.firstElementChild;
    box.appendChild(bq);
    loadScript("https://www.instagram.com/embed.js");
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (box.querySelector("iframe")) { if (holder) holder.remove(); clearInterval(t); }
      else if (tries > 24) { bq.remove(); clearInterval(t); }
    }, 500);
  });

  /* Playlist : titres depuis config.js, lecteurs Spotify et Apple Music */
  if (Array.isArray(C.playlistTracks) && C.playlistTracks.length) {
    document.querySelectorAll("[data-tracks]").forEach(function (ol) {
      ol.innerHTML = "";
      C.playlistTracks.forEach(function (t) {
        var li = document.createElement("li");
        var b = document.createElement("b"); b.textContent = t[0];
        var i = document.createElement("i"); i.textContent = t[1] || "";
        li.appendChild(b); li.appendChild(i); ol.appendChild(li);
      });
    });
  }
  function frame(src, h, title) {
    var f = document.createElement("iframe");
    f.src = src; f.width = "100%"; f.height = String(h); f.loading = "lazy"; f.title = title;
    f.style.border = "0"; f.style.borderRadius = "14px"; f.style.display = "block"; f.style.marginBottom = "18px";
    f.allow = "autoplay *; clipboard-write; encrypted-media *; fullscreen *; picture-in-picture";
    f.setAttribute("sandbox", "allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation");
    return f;
  }
  document.querySelectorAll("[data-players]").forEach(function (box) {
    var sp = (C.spotifyPlaylist || "").match(/playlist\/([A-Za-z0-9]+)/);
    var am = (C.appleMusicPlaylist || "").match(/music\.apple\.com\/(.+)$/);
    if (!sp && !am) return;
    box.innerHTML = "";
    if (sp) box.appendChild(frame("https://open.spotify.com/embed/playlist/" + sp[1] + "?utm_source=generator&theme=0", 380, "Playlist du mois sur Spotify"));
    if (am) box.appendChild(frame("https://embed.music.apple.com/" + am[1].split("?")[0], 450, "Playlist du mois sur Apple Music"));
  });

  /* Vidéos Instagram (micro-trottoirs) : elles se lisent directement sur le site */
  var reelModal = null;
  function openReel(url, title) {
    if (!reelModal) {
      reelModal = document.createElement("dialog");
      reelModal.className = "reel-modal";
      reelModal.setAttribute("aria-label", "Vidéo");
      reelModal.innerHTML = '<div class="reel-sheet"><span class="tape"></span>' +
        '<button class="reel-close" type="button" aria-label="Fermer la vidéo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="reel-box"></div><div class="reel-foot"><span class="reel-title"></span><a target="_blank" rel="noopener">Voir sur Instagram</a></div></div>';
      document.body.appendChild(reelModal);
      reelModal.querySelector(".reel-close").addEventListener("click", function () { reelModal.close(); });
      reelModal.addEventListener("click", function (e) { if (e.target === reelModal) reelModal.close(); });
      reelModal.addEventListener("close", function () { reelModal.querySelector(".reel-box").innerHTML = ""; });
    }
    var box = reelModal.querySelector(".reel-box");
    box.innerHTML = '<p class="reel-wait">La vidéo arrive…</p>';
    var bq = document.createElement("blockquote");
    bq.className = "instagram-media";
    bq.setAttribute("data-instgrm-permalink", url);
    bq.setAttribute("data-instgrm-version", "14");
    box.appendChild(bq);
    reelModal.querySelector(".reel-title").textContent = title || "";
    reelModal.querySelector(".reel-foot a").href = url;
    if (typeof reelModal.showModal === "function") reelModal.showModal(); else reelModal.setAttribute("open", "");
    if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
    else loadScript("https://www.instagram.com/embed.js");
    var tries = 0, t = setInterval(function () {
      tries++;
      if (box.querySelector("iframe")) { var w = box.querySelector(".reel-wait"); if (w) w.remove(); clearInterval(t); }
      else if (tries > 20) { var w2 = box.querySelector(".reel-wait"); if (w2) w2.textContent = "La vidéo ne se charge pas ici. Regarde-la sur Instagram !"; clearInterval(t); }
    }, 500);
  }
  document.querySelectorAll("[data-reel]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var h = a.querySelector("h3");
      openReel(a.getAttribute("data-reel"), h ? h.textContent : "");
    });
  });

  /* Newsletter */
  document.querySelectorAll("[data-newsletter]").forEach(function (form) {
    var msg = form.parentNode.querySelector(".nl-msg");
    form.addEventListener("submit", function (e) {
      if (C.newsletterAction) { form.action = C.newsletterAction; form.method = "post"; return; }
      e.preventDefault();
      if (msg) msg.textContent = "Les inscriptions ouvrent très bientôt. En attendant, rejoins-nous sur Instagram !";
    });
  });

  /* Année du pied de page */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
