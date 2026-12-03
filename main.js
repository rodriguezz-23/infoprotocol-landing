(function () {
  "use strict";
  var data = window.SITE;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var initials = function (name) {
    return name.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
  };

  /* ---------- Casos de éxito: dos filas de capturas en movimiento ---------- */
  var proofs = data.proofs || [];
  function card(list, i, hidden) {
    var imgs = list.map(function (n) {
      return '<img src="/assets/cases/' + n + '.jpg" alt="' + (hidden ? "" : "Resultado de un alumno") + '" loading="lazy" decoding="async">';
    }).join("");
    return '<div class="proof"' + (hidden ? ' aria-hidden="true"' : "") + ">" + imgs + "</div>";
  }
  var half = Math.ceil(proofs.length / 2);
  $("proofs").innerHTML = [proofs.slice(0, half), proofs.slice(half)].map(function (row, r) {
    var off = r * half;
    var set = row.map(function (l, k) { return card(l, off + k, false); }).join("");
    var copy = row.map(function (l, k) { return card(l, off + k, true); }).join("");
    return '<div class="proofs__row' + (r ? " proofs__row--rev" : "") + '"><div class="proofs__track">' + set + copy + "</div></div>";
  }).join("");


  /* ---------- Animación al hacer scroll (el contenido nunca queda oculto) ---------- */
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.boundingClientRect.top > window.innerHeight * 0.72) e.target.classList.add("rise");
      });
    });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  }

  /* ---------- Detalles ligados al scroll ---------- */
  var frame = $("vslFrame"), cta = $("mobileCta"), book = $("book"), ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
    if (!reduced) {
      var fr = frame.parentElement.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - fr.top) / (vh * 0.75)));
      frame.style.setProperty("--vsl-scale", (0.95 + 0.05 * p).toFixed(4));
    }
    var b = book.getBoundingClientRect();
    cta.classList.toggle("is-on", window.scrollY > vh * 0.8 && (b.top > vh || b.bottom < 0));
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Brillo que sigue al cursor en las tarjetas ---------- */
  document.querySelectorAll(".spot").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- VSL ---------- */
  $("vslPlay").addEventListener("click", function () {
    if (data.vslEmbedUrl) {
      var f = document.createElement("iframe");
      f.src = data.vslEmbedUrl;
      f.title = "Vídeo de Infoprotocol";
      f.allow = "autoplay; fullscreen; picture-in-picture";
      f.allowFullscreen = true;
      frame.innerHTML = "";
      frame.appendChild(f);
    } else {
      book.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  });

  /* ---------- Calendly integrado ----------
     Solo el calendario (sin la ficha del evento) y sin scroll interno:
     el iframe crece a la altura que Calendly nos indica. */
  var cal = $("calendar"), calLoaded = false, calFrame;
  function calendlyUrl() {
    var u = data.bookingUrl;
    return u + (u.indexOf("?") === -1 ? "?" : "&") +
      "embed_domain=" + encodeURIComponent(location.host || "localhost") +
      "&embed_type=Inline&hide_event_type_details=1&hide_landing_page_details=1&hide_gdpr_banner=1";
  }
  function loadCalendar() {
    if (calLoaded) return;
    calLoaded = true;
    calFrame = document.createElement("iframe");
    calFrame.src = calendlyUrl();
    calFrame.title = "Reserva tu llamada";
    calFrame.setAttribute("scrolling", "no");
    calFrame.addEventListener("load", function () {
      var l = cal.querySelector(".booking__loading");
      if (l) l.remove();
    });
    cal.appendChild(calFrame);
  }
  window.addEventListener("message", function (e) {
    if (!calFrame || !/calendly\.com$/.test((e.origin || "").replace(/^https?:\/\//, ""))) return;
    var d = e.data;
    if (d && d.event === "calendly.page_height" && d.payload && d.payload.height) {
      var h = parseInt(d.payload.height, 10);
      if (h > 150) calFrame.style.height = h + "px";
    }
  });
  if ("IntersectionObserver" in window) {
    var calIo = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { loadCalendar(); calIo.disconnect(); }
    }, { rootMargin: "900px 0px" });
    calIo.observe(cal);
  } else {
    loadCalendar();
  }
  $("bookLink").href = data.bookingUrl;

  $("year").textContent = new Date().getFullYear();
})();
