(function () {
  "use strict";
  var data = window.SITE;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Píxel de Meta ----------
     PageView al entrar, Lead al enviar el opt-in y Schedule al reservar
     en Calendly. Cada evento lleva un event_id para poder deduplicarlo
     si más adelante se envía también por la API de conversiones. */
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function track(name, params, id) {
    if (window.fbq) window.fbq("track", name, params || {}, { eventID: id || newId() });
  }
  if (data.metaPixelId) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,"script","https://connect.facebook.net/en_US/fbevents.js");
    var savedLead = (function () { try { return JSON.parse(localStorage.getItem("ip_lead")); } catch (e) { return null; } })();
    window.fbq("init", data.metaPixelId, savedLead ? { em: savedLead.email } : {});
    track("PageView");
  }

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
  var cta = $("mobileCta"), book = $("book"), ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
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

  /* ---------- Calendly integrado ----------
     Solo el calendario (sin la ficha del evento) y sin scroll interno:
     el iframe crece a la altura que Calendly nos indica. */
  var cal = $("calendar"), calLoaded = false, calFrame;
  function calendlyUrl() {
    var u = data.bookingUrl;
    return u + (u.indexOf("?") === -1 ? "?" : "&") +
      "embed_domain=" + encodeURIComponent(location.host || "localhost") +
      "&embed_type=Inline&hide_event_type_details=1&hide_landing_page_details=1&hide_gdpr_banner=1" +
      "&background_color=0d0d0d&text_color=ffffff&primary_color=ffd000" + prefill();
  }
  // Rellena el nombre y el correo del opt-in y pasa los UTM a Calendly.
  function prefill() {
    var q = "", lead = getLead(), src = getSource();
    if (lead) {
      q += "&name=" + encodeURIComponent(lead.nombre) + "&email=" + encodeURIComponent(lead.email);
    }
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) {
      if (src[k]) q += "&" + k + "=" + encodeURIComponent(src[k]);
    });
    return q;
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
    if (d && d.event === "calendly.event_scheduled") {
      track("Schedule", { content_name: "Llamada de acceso" });
      // Lleva a la página de confirmación (pequeña pausa para que salga el evento del píxel).
      setTimeout(function () { location.href = "/confirmacion"; }, 600);
    }
    if (d && d.event === "calendly.page_height" && d.payload && d.payload.height) {
      var h = parseInt(d.payload.height, 10);
      if (h > 150) calFrame.style.height = h + "px";
    }
  });
  function startCalendar() {
    $("bookLink").href = data.bookingUrl + (data.bookingUrl.indexOf("?") === -1 ? "?" : "&") + prefill().slice(1);
    if ("IntersectionObserver" in window) {
      var calIo = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { loadCalendar(); calIo.disconnect(); }
      }, { rootMargin: "900px 0px" });
      calIo.observe(cal);
    } else {
      loadCalendar();
    }
  }

  /* ---------- Opt-in ----------
     La landing se puede ver libremente. El vídeo solo se ve después de
     dejar nombre, teléfono y correo: al pulsar play se abre el opt-in.
     Los datos van al webhook de Zapier y se guardan en el navegador para
     no volver a pedirlos. */
  var root = document.documentElement;
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function getLead() { return read("ip_lead"); }
  function getSource() { return read("ip_src") || {}; }

  // Guarda la procedencia (UTM, fbclid...) de la primera visita con parámetros.
  (function () {
    var p = new URLSearchParams(location.search), src = {}, any = false;
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"].forEach(function (k) {
      if (p.get(k)) { src[k] = p.get(k); any = true; }
    });
    if (any) store("ip_src", src);
  })();

  var optin = $("optin"), form = $("optinForm"), cover = $("vslCover"), lastFocus;
  var behind = [document.querySelector("main"), document.querySelector("footer"), cta];
  function setInert(on) {
    behind.forEach(function (el) {
      if (!el) return;
      if (on) { el.setAttribute("inert", ""); el.setAttribute("aria-hidden", "true"); }
      else { el.removeAttribute("inert"); el.removeAttribute("aria-hidden"); }
    });
  }

  // Cambia la portada por el reproductor de Wistia.
  function showVideo(play) {
    var frame = $("vslFrame");
    if (frame.querySelector("wistia-player")) return;
    var pl = document.createElement("wistia-player");
    pl.setAttribute("media-id", "qr5rl8t4j4");
    pl.setAttribute("aspect", "1.7777777777777777");
    frame.appendChild(pl);
    if (cover) cover.remove();
    if (play) {
      // Arranca con sonido en cuanto el reproductor esté listo
      // (el clic en "Ver la clase gratis" cuenta como gesto del usuario).
      var started = false;
      function go() {
        if (started) return;
        try { pl.muted = false; var r = pl.play(); started = true; if (r && r.catch) r.catch(function () {}); } catch (e) {}
      }
      pl.addEventListener("api-ready", go);
      pl.addEventListener("loaded-media-data", go);
    }
  }

  function openOptin() {
    lastFocus = document.activeElement;
    root.classList.add("optin-open");
    setInert(true);
    setTimeout(function () { var f = form.querySelector("input"); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function closeOptin(after) {
    optin.classList.add("is-leaving");
    setTimeout(function () {
      root.classList.remove("optin-open");
      optin.classList.remove("is-leaving");
      setInert(false);
      if (after) after(); else if (lastFocus) lastFocus.focus({ preventScroll: true });
    }, 300);
  }

  if (getLead()) showVideo(false);
  if (cover) cover.addEventListener("click", function () {
    if (getLead()) showVideo(true); else openOptin();
  });
  $("optinClose").addEventListener("click", function () { closeOptin(); });
  optin.addEventListener("click", function (e) { if (e.target === optin) closeOptin(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("optin-open")) closeOptin();
  });
  startCalendar();

  function unlock() {
    closeOptin(function () {
      showVideo(true);
      // Si el calendario ya estaba cargado, se recarga con el nombre y el correo.
      if (calFrame) calFrame.src = calendlyUrl();
      $("bookLink").href = data.bookingUrl + (data.bookingUrl.indexOf("?") === -1 ? "?" : "&") + prefill().slice(1);
    });
  }

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function check(name, ok) {
    var field = form.elements[name].closest(".field");
    if (field) field.classList.toggle("is-bad", !ok);
    return ok;
  }
  form.addEventListener("input", function (e) {
    var f = e.target.closest(".field");
    if (f) f.classList.remove("is-bad");
    if (e.target.name === "acepto") form.querySelector(".field__err--check").classList.remove("is-on");
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var el = form.elements;
    var nombre = el.nombre.value.trim().replace(/\s+/g, " ");
    var digits = el.telefono.value.replace(/[^\d]/g, "");
    var email = el.email.value.trim().toLowerCase();
    var ok = [
      check("nombre", nombre.length >= 3 && /\s/.test(nombre)),
      check("telefono", digits.length >= 6 && digits.length <= 15),
      check("email", emailRe.test(email))
    ].every(Boolean);
    var acepto = el.acepto.checked;
    form.querySelector(".field__err--check").classList.toggle("is-on", !acepto);
    if (!ok || !acepto) {
      var bad = form.querySelector(".is-bad input") || (!acepto && el.acepto);
      if (bad) bad.focus();
      return;
    }

    var prefijo = el.prefijo.value.trim();
    var lead = { nombre: nombre, telefono: prefijo + " " + digits, email: email };
    var src = getSource();
    var leadId = newId();
    track("Lead", { content_name: "Opt-in clase gratuita" }, leadId);
    var body = new URLSearchParams({
      event_id: leadId,
      nombre: nombre,
      telefono: prefijo + digits,
      prefijo: prefijo,
      numero: digits,
      email: email,
      acepta_privacidad: "si",
      url: location.href,
      referrer: document.referrer || "",
      fecha: new Date().toISOString()
    });
    Object.keys(src).forEach(function (k) { body.append(k, src[k]); });

    var btn = form.querySelector(".optin__btn");
    btn.disabled = true;
    btn.firstChild.nodeValue = "Accediendo… ";
    store("ip_lead", lead);

    // Envío "simple" (sin preflight CORS) para que Zapier lo acepte desde el navegador.
    var sent = false;
    function done() { if (sent) return; sent = true; unlock(); }
    try {
      fetch(data.optinWebhook, { method: "POST", mode: "no-cors", body: body, keepalive: true })
        .then(done, done);
    } catch (err) { done(); }
    setTimeout(done, 2500);
  });

  $("year").textContent = new Date().getFullYear();
})();
