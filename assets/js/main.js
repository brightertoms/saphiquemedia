(function () {
  "use strict";
  var C = window.SAPHIQUE || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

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
        var empty = target.parentNode.querySelector("[data-empty]");
        if (empty) empty.classList.toggle("is-hidden", !!target.querySelector("[data-cat]:not(.is-hidden)"));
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
  function mountTikTok(box) {
    if (!C.tiktokLive || !C.tiktokHandle || box.getAttribute("data-mounted")) return;
    box.setAttribute("data-mounted", "1");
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
  }
  var ttBoxes = document.querySelectorAll("[data-tiktok]");
  if ("IntersectionObserver" in window) {
    var tto = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { mountTikTok(e.target); tto.unobserve(e.target); } });
    }, { rootMargin: "600px 0px" });
    ttBoxes.forEach(function (b) { tto.observe(b); });
  } else ttBoxes.forEach(mountTikTok);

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
    box.hidden = false;
    document.querySelectorAll("[data-listen]").forEach(function (l) { l.hidden = false; });
    if (sp) box.appendChild(frame("https://open.spotify.com/embed/playlist/" + sp[1] + "?utm_source=generator&theme=0", 380, "Playlist du mois sur Spotify"));
    if (am) box.appendChild(frame("https://embed.music.apple.com/" + am[1].split("?")[0], 450, "Playlist du mois sur Apple Music"));
  });

  /* Vidéos Instagram (micro-trottoirs) : le reel s'affiche dans la carte et se lit sur place */
  var reelBoxes = document.querySelectorAll("[data-reel-inline]");
  function mountReel(box) {
    if (box.getAttribute("data-mounted")) return;
    box.setAttribute("data-mounted", "1");
    var holder = box.querySelector(".reel-holder");
    var bq = document.createElement("blockquote");
    bq.className = "instagram-media";
    bq.setAttribute("data-instgrm-permalink", box.getAttribute("data-reel-inline"));
    bq.setAttribute("data-instgrm-version", "14");
    box.appendChild(bq);
    if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
    else loadScript("https://www.instagram.com/embed.js");
    var tries = 0, t = setInterval(function () {
      tries++;
      if (window.instgrm && window.instgrm.Embeds && tries === 2) window.instgrm.Embeds.process();
      var f = box.querySelector("iframe");
      if (f) {
        f.addEventListener("load", function () { box.classList.add("is-ready"); if (holder) holder.remove(); });
        setTimeout(function () { box.classList.add("is-ready"); if (holder && holder.parentNode) holder.remove(); }, 2500);
        clearInterval(t);
      } else if (tries > 30) {
        bq.remove(); clearInterval(t);
        var hint = holder && holder.querySelector(".reel-hint");
        if (hint) hint.textContent = "Regarder sur Instagram";
      }
    }, 400);
  }
  if (reelBoxes.length) {
    if ("IntersectionObserver" in window) {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { mountReel(en.target); rio.unobserve(en.target); } });
      }, { rootMargin: "400px 0px" });
      reelBoxes.forEach(function (b) { rio.observe(b); });
    } else reelBoxes.forEach(mountReel);
  }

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
