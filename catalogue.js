(function () {
  "use strict";
  const S = window.SITE, $ = (selector, root = document) => root.querySelector(selector);
  const gallery = ASSETS.gallery;
  const C = {
    title: "Wedding Inspiration",
    intro: Object.values(gallery).every(p=>p.stock) ? 'These stock photographs illustrate wedding ideas and do not show Palm Greens Lawn.' : Object.values(gallery).some(p=>p.stock) ? 'Stock images illustrate styling ideas. Venue photographs are labelled Palm Greens Lawn.' : 'Photographs of Palm Greens Lawn, Lucknow.',
    groups: [
      {id:"lawn", name:"The Lawn", desc:"From the entrance to the open-air seating and evening lights.", photos:[gallery.gateway,gallery.lawn,gallery.seats,gallery.dining,gallery.walkway,gallery.garden,gallery.couple,gallery.table]},
      {id:"indoor", name:"Stage & Décor", desc:"Floral stages, reception lighting and details from family celebrations.", photos:[gallery.hall,gallery.stage,gallery.mandap,gallery.aisle,gallery.mehndi,gallery.wedding,gallery.ceremony,gallery.bouquet]}
    ]
  };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); };
  if (!S || !C || !C.groups) { $("#cSections").innerHTML = "<p class='cempty'>Catalogue not configured.</p>"; return; }
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var gridVisibleCount = function (g) { return g.photos.length; };
  var total = C.groups.reduce(function (n, g) { return n + gridVisibleCount(g); }, 0);

  // ---- header / heading ----
  $("#cEyebrow").textContent = S.brand; $("#cTitle").textContent = C.title || "Explore Our Venue"; $("#cIntro").textContent = C.intro || "";
  document.title = (C.title || "Explore Our Venue") + " | " + S.brand;

  var hh = function () { document.documentElement.style.setProperty("--chh", $("#chdr").offsetHeight + "px"); }; hh(); addEventListener("resize", hh);

  // ---- filter + sections ----
  $("#cFilter").innerHTML = '<div class="cf-in"><button type="button" data-f="all" aria-pressed="true">All <em>' + total + '</em></button>' +
    C.groups.map(function (g) { return '<button type="button" data-f="' + esc(g.id) + '" aria-pressed="false">' + esc(g.name) + " <em>" + gridVisibleCount(g) + "</em></button>"; }).join("") + "</div>";
  const venueSummary = g => "<p class=\"summary\">" + esc(g.desc) + "</p>";
  $("#cSections").innerHTML = C.groups.map(function (g, gi) {
    return '<section class="cgrp" id="' + esc(g.id) + '" data-g="' + esc(g.id) + '"><div class="cgrp-h"><small>' + String(gi + 1).padStart(2, "0") + "</small><h2>" + esc(g.name) + "</h2><span>" + gridVisibleCount(g) + ' photographs</span></div>' + venueSummary(g) + '<div class="cgrid">' +
      g.photos.map(function (p, i) {
        var alt = p.alt || g.name + " \u2013 photo " + String(i + 1).padStart(2, "0");
        return '<button type="button" class="ct" style="--i:' + (i % 3) + '" data-alt="' + esc(alt) + '" data-src="' + esc(p.src) + '" aria-label="View larger: ' + esc(alt) + '"><figure class="ph" data-ph="' + esc(p.src) + '"><img src="' + esc(p.src) + '" alt="' + esc(alt) + '" width="' + p.width + '" height="' + p.height + '" loading="lazy" decoding="async" onerror="this.remove()"></figure><span class="ct-n">' + (p.stock ? "Inspiration" : "Palm Greens Lawn") + "</span></button>";
      }).join("") + "</div></section>";
  }).join("");

  document.querySelectorAll(".ct img").forEach(img => {img.style.filter = Object.values(gallery).find(p => p.src === img.getAttribute("src")).grade;});
  var secs = [].slice.call(document.querySelectorAll(".cgrp")), fbs = [].slice.call(document.querySelectorAll("[data-f]"));
  var io = "IntersectionObserver" in window && !still ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: "0px 0px -4% 0px" }) : null;
  var observe = function () { [].slice.call(document.querySelectorAll(".cgrp:not([hidden]) .ct:not(.in)")).forEach(function (t) { io ? io.observe(t) : t.classList.add("in"); }); };
  var apply = function (f, scroll) {
    if (!secs.some(function (s) { return s.dataset.g === f; })) f = "all";
    secs.forEach(function (s) { var show = f === "all" || s.dataset.g === f; s.hidden = !show; });
    fbs.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.f === f); });
    if (scroll) history.replaceState(null, "", f === "all" ? location.pathname + location.search : "#" + f);
    observe();
    if (scroll) { var t = $("#cSections").getBoundingClientRect().top + scrollY - (document.querySelector(".chdr").offsetHeight + document.querySelector(".cfilter").offsetHeight); if (scrollY > t) scrollTo({ top: Math.max(0, t), behavior: still ? "auto" : "smooth" }); }
  };
  $("#cFilter").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (b) apply(b.dataset.f, true); });
  addEventListener("hashchange", function () { apply(location.hash.slice(1) || "all", true); });
  apply(location.hash.slice(1) || "all", false);

})();
