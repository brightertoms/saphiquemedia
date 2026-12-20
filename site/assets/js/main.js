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
  var io = null;
  function observeReveal(els) {
    els.forEach(function (el) { if (io) io.observe(el); else el.classList.add("is-in"); });
  }
  if ("IntersectionObserver" in window && !reduce.matches) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          if (en.target.classList.contains("deck")) en.target.classList.add("is-playing");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  }
  observeReveal(revealEls);

  /* Filtres (actus, films & séries) */
  function applyFilter(group, f) {
    var target = document.querySelector(group.getAttribute("data-filters"));
    if (!target) return;
    target.querySelectorAll("[data-cat]").forEach(function (item) {
      var cats = item.getAttribute("data-cat").split(" ");
      item.classList.toggle("is-hidden", f !== "tout" && cats.indexOf(f) === -1);
    });
    var empty = target.parentNode.querySelector("[data-empty]");
    if (empty) empty.classList.toggle("is-hidden", !!target.querySelector("[data-cat]:not(.is-hidden)"));
  }
  function reapplyFilters() {
    document.querySelectorAll("[data-filters]").forEach(function (group) {
      var on = group.querySelector('.chip[aria-pressed="true"]');
      applyFilter(group, on ? on.getAttribute("data-filter") : "tout");
    });
  }
  document.querySelectorAll("[data-filters]").forEach(function (group) {
    var target = document.querySelector(group.getAttribute("data-filters"));
    if (!target) return;
    var chips = group.querySelectorAll(".chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var f = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
        applyFilter(group, f);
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

  function applySettings() {
  /* Instagram : le post choisi dans les réglages */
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

  }

  /* Vidéos Instagram (micro-trottoirs) : le reel s'affiche dans la carte et se lit sur place */
  var rio = null;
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
  function observeReels(root) {
    var boxes = (root || document).querySelectorAll("[data-reel-inline]:not([data-mounted])");
    if (!boxes.length) return;
    if (!("IntersectionObserver" in window)) { boxes.forEach(mountReel); return; }
    if (!rio) rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { mountReel(en.target); rio.unobserve(en.target); } });
    }, { rootMargin: "400px 0px" });
    boxes.forEach(function (b) { rio.observe(b); });
  }
  observeReels();

  /* Newsletter */
  document.querySelectorAll("[data-newsletter]").forEach(function (form) {
    var msg = form.parentNode.querySelector(".nl-msg");
    form.addEventListener("submit", function (e) {
      if (C.newsletterAction) { form.action = C.newsletterAction; form.method = "post"; return; }
      e.preventDefault();
      if (C.newsletterLink) {
        var mail = (form.querySelector("input[type=email]") || {}).value || "";
        var base = C.newsletterLink.replace(/\/+$/, "");
        if (!/\/subscribe/.test(base)) base += "/subscribe";
        window.open(base + (mail ? "?email=" + encodeURIComponent(mail) : ""), "_blank", "noopener");
        if (msg) msg.textContent = "Merci ! Termine ton inscription dans la page qui vient de s’ouvrir.";
        return;
      }
      if (msg) msg.textContent = "Les inscriptions ouvrent très bientôt. En attendant, rejoins-nous sur Instagram !";
    });
  });

  /* Contenus modifiables (Pages CMS) : content/reglages.json et content/articles.json */
  var ICON_IG = "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.3\" cy=\"6.7\" r=\"1.1\" fill=\"currentColor\" stroke=\"none\"/></svg>";
  var ICON_PLAY = "<svg width=\"18\" height=\"20\" viewBox=\"0 0 18 20\" aria-hidden=\"true\"><path d=\"M2 2l14 8-14 8z\" fill=\"#7D1640\"/></svg>";
  var PAL = [["#9C3A63","#fff"],["#E59BC4","#3A0716"],["#C98AA0","#3A0716"],["#D2283A","#fff"],["#5D6F9A","#fff"],["#B5485C","#fff"],["#B8735A","#fff"]];
  var ROT = ["-2deg","1.5deg","-1deg","2deg","-1.5deg","1deg"];
  var MOIS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function slugify(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70); }
  function frDate(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ""); return m ? (+m[3]) + " " + MOIS[+m[2] - 1] + " " + m[1] : ""; }
  function imgPath(p) { p = String(p || ""); var i = p.indexOf("img/"); return i >= 0 ? p.slice(i) : p.replace(/^\/+/, ""); }
  function hrefOf(a) {
    if (a.type === "video" && a.video) return a.video;
    if (a.type === "lien" && a.lien) return a.lien;
    return "article.html?a=" + slugify(a.titre);
  }
  function cardHTML(a, i, d) {
    var pal = PAL[i % PAL.length], r = ROT[i % ROT.length];
    var rub = a.rubriques || [], cat = esc(rub.join(" "));
    var tag = esc(a.etiquette || rub[0] || ""), title = esc(a.titre), txt = a.resume ? "<p>" + esc(a.resume) + "</p>" : "";
    if (a.type === "video" && a.video) {
      var u = esc(a.video);
      return '<article class="card" data-cat="' + cat + '" style="--d:' + d + 'ms"><div class="polaroid reel-card" style="--r:' + r + '">' +
        '<div class="reel-inline" data-reel-inline="' + u + '"><a class="reel-holder" href="' + u + '" target="_blank" rel="noopener" aria-label="Voir la vidéo sur Instagram">' +
        '<span class="reel-ig">' + ICON_IG + '</span><span class="play">' + ICON_PLAY + '</span><span class="reel-hint">La vidéo se charge…</span></a></div></div>' +
        '<span class="card-tag">' + tag + '</span><h3>' + title + '</h3>' + txt +
        '<a class="reel-link" href="' + u + '" target="_blank" rel="noopener">' + ICON_IG + 'Voir sur Instagram</a></article>';
    }
    var href = hrefOf(a), ext = /^https?:/.test(href);
    var date = frDate(a.date) ? '<span class="date">' + frDate(a.date) + '</span>' : "";
    var extl = ext ? (/instagram\.com/.test(href) ? '<span class="ext">' + ICON_IG + 'À lire sur Instagram</span>' : '<span class="ext">Lire l’article ↗</span>') : "";
    var img = imgPath(a.image);
    return '<a class="card" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ' data-cat="' + cat + '" style="--d:' + d + 'ms">' +
      '<div class="polaroid" style="--r:' + r + '"><div class="ph' + (img ? "" : " is-empty") + '" style="--slot:' + pal[0] + ';--slot-ink:' + pal[1] + '">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async">' : "") + '<span class="ph-label" aria-hidden="true">Photo à venir</span></div></div>' +
      '<span class="card-tag">' + tag + '</span><h3>' + title + '</h3>' + txt + date + extl + '</a>';
  }
  function renderArticles(list) {
    document.querySelectorAll("[data-articles]").forEach(function (box) {
      var mode = box.getAttribute("data-articles"), ex = box.getAttribute("data-exclude"), lim = +box.getAttribute("data-limit") || 999;
      var items = list.map(function (a, i) { return { a: a, i: i }; });
      if (mode === "home") items = items.filter(function (x) { return hrefOf(x.a) !== ex; });
      items = items.slice(0, lim);
      box.innerHTML = items.map(function (x, k) { return cardHTML(x.a, x.i, (k % 3) * 90); }).join("");
      box.querySelectorAll(".ph img").forEach(function (img) {
        img.addEventListener("error", function () { img.closest(".ph").classList.add("is-empty"); });
      });
      observeReels(box);
    });
    reapplyFilters();
  }
  function renderArticlePage(list) {
    var root = document.querySelector("[data-article-page]");
    if (!root) return;
    var slug = new URLSearchParams(location.search).get("a") || "";
    var a = null;
    list.forEach(function (x) { if (!a && slugify(x.titre) === slug) a = x; });
    function q(k) { return root.querySelector('[data-a="' + k + '"]'); }
    if (!a) { q("titre").textContent = "Article introuvable"; q("absent").hidden = false; return; }
    q("titre").textContent = a.titre;
    q("etiquette").textContent = a.etiquette || (a.rubriques || [])[0] || "";
    q("date").textContent = frDate(a.date);
    document.title = a.titre + " · Saphique Média";
    if (a.image) { q("image").src = imgPath(a.image); q("image").alt = a.titre; q("image-wrap").hidden = false; }
    if (a.resume) q("resume").textContent = a.resume; else q("resume").remove();
    q("contenu").innerHTML = a.contenu || "";
    if (a.video) {
      q("video").innerHTML = '<div class="polaroid reel-card" style="--r:1deg"><div class="reel-inline" data-reel-inline="' + esc(a.video) + '"><a class="reel-holder" href="' + esc(a.video) +
        '" target="_blank" rel="noopener"><span class="reel-ig">' + ICON_IG + '</span><span class="play">' + ICON_PLAY + '</span><span class="reel-hint">La vidéo se charge…</span></a></div></div>';
      observeReels(q("video"));
    }
  }
  function getJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  getJSON("content/reglages.json").then(function (r) {
    if (r.newsletter) C.newsletterLink = r.newsletter;
    if (r.spotify) C.spotifyPlaylist = r.spotify;
    if (r.apple_music) C.appleMusicPlaylist = r.apple_music;
    if (r.instagram_post) C.instagramPost = r.instagram_post;
    if (Array.isArray(r.titres) && r.titres.length) C.playlistTracks = r.titres.map(function (t) { return [t.artiste || "", t.titre || ""]; });
  }).catch(function () {}).then(applySettings);
  if (document.querySelector("[data-articles],[data-article-page]")) {
    getJSON("content/articles.json").then(function (list) {
      if (!Array.isArray(list)) return;
      renderArticles(list);
      renderArticlePage(list);
    }).catch(function () {
      var root = document.querySelector("[data-article-page] [data-a=absent]");
      if (root) root.hidden = false;
    });
  }

  /* Année du pied de page */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* ============================================================
   Le collage de l'accueil se manipule : on attrape les drapeaux,
   la note et la polaroid, on les pose ailleurs (comme sur un vrai
   carnet). Le doigt guide l'objet 1:1, puis un ressort le pose.
   ============================================================ */
(function () {
  "use strict";
  var art = document.querySelector(".hero-art");
  if (!art || !window.PointerEvent) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var items = [];
  art.querySelectorAll(".flag, .note, .polaroid").forEach(function (el) {
    // la grande polaroid ne se déplace qu'à la souris, pour ne jamais bloquer le défilement au doigt
    if (el.classList.contains("polaroid") && !fine.matches) return;
    items.push(el);
  });
  if (!items.length) return;

  var reset = document.createElement("button");
  reset.type = "button";
  reset.className = "collage-reset";
  reset.textContent = "remettre le collage en place";
  reset.hidden = true;
  art.appendChild(reset);

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  items.forEach(function (el) {
    el.classList.add("grab");
    var s = { x: 0, y: 0, vx: 0, vy: 0, tilt: 0, raf: 0, moved: false };
    el._collage = s;

    function paint() {
      el.style.translate = s.x.toFixed(1) + "px " + s.y.toFixed(1) + "px";
      el.style.rotate = s.tilt.toFixed(2) + "deg";
    }

    // ressort critique-amorti vers (tx, ty), lancé avec la vitesse du geste
    function springTo(tx, ty) {
      cancelAnimationFrame(s.raf);
      if (reduce.matches) { s.x = tx; s.y = ty; s.tilt = 0; paint(); return; }
      var k = 320, c = 30, last = performance.now();
      (function step(now) {
        var dt = Math.min(0.032, (now - last) / 1000); last = now;
        var ax = k * (tx - s.x) - c * s.vx, ay = k * (ty - s.y) - c * s.vy;
        s.vx += ax * dt; s.vy += ay * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        s.tilt += (0 - s.tilt) * Math.min(1, dt * 12);
        paint();
        if (Math.abs(tx - s.x) + Math.abs(ty - s.y) + Math.abs(s.vx) / 60 + Math.abs(s.vy) / 60 + Math.abs(s.tilt) > 0.15) s.raf = requestAnimationFrame(step);
        else { s.x = tx; s.y = ty; s.vx = s.vy = 0; s.tilt = 0; paint(); }
      })(last);
    }
    el._springTo = springTo;

    var start = null;
    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      cancelAnimationFrame(s.raf);
      el.classList.remove("settle"); // l'animation d'arrivée ne doit plus reprendre la main
      el.style.animation = "none"; el.style.opacity = "1";
      var a = art.getBoundingClientRect(), r = el.getBoundingClientRect();
      start = { px: e.clientX, py: e.clientY, x: s.x, y: s.y, t: performance.now(),
        // limites : l'objet reste dans le collage (avec un peu d'élasticité au-delà)
        minX: s.x + (a.left - 12) - r.left, maxX: s.x + (a.right + 12) - r.right,
        minY: s.y + (a.top - 12) - r.top, maxY: s.y + (a.bottom + 12) - r.bottom };
      s.moved = false; s.vx = s.vy = 0;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
    });
    el.addEventListener("pointermove", function (e) {
      if (!start) return;
      var dx = e.clientX - start.px, dy = e.clientY - start.py;
      if (!s.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      s.moved = true;
      var nx = start.x + dx, ny = start.y + dy;
      // élastique : au-delà du bord, l'objet ne suit plus qu'à 20 %
      if (nx < start.minX) nx = start.minX + (nx - start.minX) * 0.2;
      if (nx > start.maxX) nx = start.maxX + (nx - start.maxX) * 0.2;
      if (ny < start.minY) ny = start.minY + (ny - start.minY) * 0.2;
      if (ny > start.maxY) ny = start.maxY + (ny - start.maxY) * 0.2;
      var now = performance.now(), dt = Math.max(8, now - start.t) / 1000;
      s.vx = s.vx * 0.6 + ((nx - s.x) / dt) * 0.4; s.vy = s.vy * 0.6 + ((ny - s.y) / dt) * 0.4;
      start.t = now;
      s.x = nx; s.y = ny;
      s.tilt = clamp(s.vx / 90, -9, 9); // l'objet penche dans le sens du mouvement, comme du papier
      paint();
    });
    function end() {
      if (!start) return;
      var st = start; start = null;
      el.classList.remove("is-dragging");
      if (!s.moved) return;
      // il garde un peu d'élan, puis se pose dans le collage
      var tx = clamp(s.x + s.vx * 0.12, st.minX, st.maxX), ty = clamp(s.y + s.vy * 0.12, st.minY, st.maxY);
      springTo(tx, ty);
      reset.hidden = false;
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    // un glissé sur la polaroid ne doit pas ouvrir l'article
    el.addEventListener("click", function (e) { if (s.moved) { e.preventDefault(); s.moved = false; } }, true);
    el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  });

  reset.addEventListener("click", function () {
    items.forEach(function (el) { el._springTo(0, 0); });
    reset.hidden = true;
  });
})();

/* Article : une bande de washi tape se déroule en haut de l'écran pendant la lecture */
(function () {
  "use strict";
  var art = document.querySelector("article .art-title");
  if (!art) return;
  var tape = document.createElement("div");
  tape.className = "read-tape";
  tape.setAttribute("aria-hidden", "true");
  document.body.appendChild(tape);
  var ticking = false;
  function update() {
    ticking = false;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    tape.style.transform = "scaleX(" + (h > 0 ? Math.min(1, window.scrollY / h) : 0).toFixed(4) + ")";
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
