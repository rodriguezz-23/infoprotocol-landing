/* Registro al webinar: fecha, formularios, cookies y píxel. */
(function () {
  "use strict";
  var W = window.WEBINAR, d = document;
  var live = /(^|\.)infoprotocol\.io$/.test(location.hostname);
  var all = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Bandera: el emoji del móvil o Mac (en iPhone, el de Apple).
     Windows no tiene emojis de banderas, así que ahí se queda el dibujo. ---------- */
  if (!/Windows/i.test(navigator.userAgent)) {
    all(".w-flag").forEach(function (svg) {
      var s = d.createElement("span");
      s.className = "w-emoji";
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", "Bandera de España");
      s.textContent = "\uD83C\uDDEA\uD83C\uDDF8";
      svg.replaceWith(s);
    });
  }

  /* ---------- Formularios: el mismo, repetido ---------- */
  var first = d.getElementById("registro");
  all("[data-form]").forEach(function (box) {
    var copy = first.cloneNode(true);
    copy.removeAttribute("id");
    box.appendChild(copy);
  });

  /* ---------- Fecha ---------- */
  all("[data-date]").forEach(function (el) { el.textContent = W.dateText; });

  /* ---------- Nombre: llega en la dirección (?nombre=) y se quita de ella antes de
     cargar el píxel, para no mandarle datos personales a Meta. ---------- */
  function firstName(t) {
    var n = (t || "").trim().split(/\s+/)[0].replace(/[^\p{L}'’-]/gu, "").slice(0, 20);
    return n.length < 2 ? "" : n.charAt(0).toLocaleUpperCase("es") + n.slice(1).toLocaleLowerCase("es");
  }
  function goThanks(nombre) {
    var n = firstName(nombre);
    location.href = "/confirmacion-webinar" + (n ? "?nombre=" + encodeURIComponent(n) : "");
  }
  var hi = d.querySelector("[data-saludo]");
  if (hi) {
    var u = new URL(location.href), n = firstName(u.searchParams.get("nombre"));
    try { if (n) sessionStorage.setItem("ip_nombre", n); else n = firstName(sessionStorage.getItem("ip_nombre")); } catch (e) {}
    if (u.searchParams.has("nombre")) {
      u.searchParams.delete("nombre");
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    }
    if (n) hi.textContent = n + ", te falta";
  }

  /* ---------- Píxel: solo con cookies aceptadas y en el dominio real ---------- */
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function loadPixel() {
    if (!live || !W.metaPixelId || window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,"script","https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", W.metaPixelId);
    window.fbq("track", "PageView");
  }
  var ck = d.getElementById("cookies");
  if (get("ip_cookies") === "si") loadPixel();
  if (ck) {
    ck.hidden = !!get("ip_cookies");
    ck.addEventListener("click", function (e) {
      var v = e.target.getAttribute("data-ck");
      if (!v) return;
      set("ip_cookies", v);
      ck.hidden = true;
      if (v === "si") loadPixel();
    });
  }
  all("[data-ck-reset]").forEach(function (b) {
    b.addEventListener("click", function () {
      try { localStorage.removeItem("ip_cookies"); } catch (e) {}
      if (ck) ck.hidden = false;
    });
  });

  /* ---------- Vídeo ---------- */
  var vid = d.getElementById("video") || d.querySelector("[data-video]");
  var videoId = vid && W[vid.getAttribute("data-video") || "videoId"];
  if (vid) {
    if (videoId) {
      ["https://fast.wistia.com/player.js", "https://fast.wistia.com/embed/" + videoId + ".js"].forEach(function (src, i) {
        var s = d.createElement("script"); s.src = src; s.async = true; if (i) s.type = "module"; d.head.appendChild(s);
      });
      var p = d.createElement("wistia-player");
      p.setAttribute("media-id", videoId); p.setAttribute("aspect", "1.7777777777777777");
      vid.textContent = ""; vid.appendChild(p); vid.hidden = false;
    } else if (vid.id === "video") {
      // Sin vídeo todavía: solo el recuadro del reproductor.
      vid.classList.add("w-video--empty");
      vid.innerHTML = '<span class="w-video__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3.5v17L20 12z"/></svg></span>';
      vid.hidden = false;
    }
  }

  /* ---------- Procedencia (UTM) ---------- */
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
  var q = new URLSearchParams(location.search);

  /* ---------- Envío ---------- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  all("form.w-form").forEach(function (form) {
    var el = form.elements, fail = form.querySelector(".w-form__fail"), btn = form.querySelector("button");
    var label = btn.innerHTML, flag = form.querySelector(".wf__flag"), es = flag.innerHTML;
    el.prefijo.addEventListener("change", function () {
      var o = el.prefijo.options[el.prefijo.selectedIndex];
      if (o.value === "+34") flag.innerHTML = es; else flag.textContent = o.text.split(" ")[0];
      form.querySelector(".wf__code").textContent = o.value.trim();
    });
    function mark(name, ok) {
      el[name].closest(".wf").classList.toggle("is-bad", !ok);
      el[name].setAttribute("aria-invalid", ok ? "false" : "true");
      return ok;
    }
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".wf");
      if (f) { f.classList.remove("is-bad"); e.target.removeAttribute("aria-invalid"); }
      fail.textContent = "";
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var nombre = el.nombre.value.trim().replace(/\s+/g, " ");
      var num = el.telefono.value.replace(/\D/g, "");
      var email = el.email.value.trim().toLowerCase();
      var ok = [mark("nombre", nombre.length >= 2), mark("telefono", num.length >= 6 && num.length <= 15), mark("email", emailRe.test(email))].every(Boolean);
      if (!ok) {
        form.querySelector(".is-bad input").focus();
        return;
      }
      if (!W.webhook) {
        // Vista previa: deja probar el recorrido sin enviar nada.
        if (!live) goThanks(nombre);
        else fail.textContent = "El registro todavía no está abierto. Vuelve en unos días.";
        return;
      }
      var id = newId(), prefijo = el.prefijo.value.trim();
      var body = new URLSearchParams({
        event_id: id, origen: "webinar", fecha_webinar: W.date, nombre: nombre, telefono: prefijo + num,
        prefijo: prefijo, numero: num, email: email, acepta_privacidad: "si", url: location.href,
        referrer: d.referrer || "", fecha: new Date().toISOString()
      });
      KEYS.forEach(function (k) { if (q.get(k)) body.append(k, q.get(k)); });
      btn.disabled = true;
      btn.textContent = "Reservando tu plaza…";
      var finished = false;
      function done() {
        if (finished) return;
        finished = true;
        if (window.fbq) window.fbq("track", "Lead", { content_name: "Registro webinar" }, { eventID: id });
        setTimeout(function () { goThanks(nombre); }, window.fbq ? 400 : 0);
      }
      fetch(W.webhook, { method: "POST", mode: "no-cors", body: body, keepalive: true }).then(done, function () {
        if (finished) return;
        finished = true;
        btn.disabled = false; btn.innerHTML = label;
        fail.textContent = "No se ha podido enviar. Revisa tu conexión y vuelve a intentarlo.";
      });
      setTimeout(done, 6000);
    });
  });
  // Al volver atrás en el navegador, el botón vuelve a estar activo.
  window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });

  /* ---------- Carrusel de casos de éxito: dos filas en movimiento ---------- */
  var pr = d.getElementById("proofs");
  if (pr) {
    var list = W.proofs || [], half = Math.ceil(list.length / 2);
    var cards = function (row, copy) {
      return row.map(function (l) {
        return '<div class="proof"' + (copy ? ' aria-hidden="true"' : "") + ">" + l.map(function (n) {
          return '<img src="/assets/cases/' + n + '.jpg" alt="' + (copy ? "" : "Mensaje de un alumno en Discord") + '" loading="lazy" decoding="async">';
        }).join("") + "</div>";
      }).join("");
    };
    pr.innerHTML = [list.slice(0, half), list.slice(half)].map(function (row, r) {
      return '<div class="proofs__row' + (r ? " proofs__row--rev" : "") + '"><div class="proofs__track">' + cards(row) + cards(row, true) + "</div></div>";
    }).join("");
  }

  /* ---------- Página de después del registro ---------- */
  all("[data-wa]").forEach(function (a) {
    if (W.whatsappUrl) a.href = W.whatsappUrl;
    else if (live) a.hidden = true;
  });
  if (!W.whatsappUrl && !live) all("[data-wa-draft]").forEach(function (p) { p.hidden = false; });
  // Testimonios: YouTube solo se carga al pulsar, para que la página abra rápido.
  all("[data-yt]").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = d.createElement("iframe"), box = d.createElement("div");
      f.src = "https://www.youtube-nocookie.com/embed/" + b.getAttribute("data-yt") + "?autoplay=1&rel=0&playsinline=1";
      f.title = b.getAttribute("aria-label");
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      box.className = "pr-yt";
      box.appendChild(f);
      b.replaceWith(box);
    });
  });
  var y = d.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
