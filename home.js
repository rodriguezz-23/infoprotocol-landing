/* Landing principal (/), página de la clase (/clase) y confirmación de la llamada (/confirmacion). */
(function () {
  "use strict";
  var data = window.SITE, d = document, $ = function (id) { return d.getElementById(id); };
  var VIDEO = "qr5rl8t4j4";
  var live = /(^|\.)infoprotocol\.io$/.test(location.hostname);
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function all(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }

  // Los enlaces antiguos a infoprotocol.io/#book van al calendario.
  if ($("acceso") && location.hash === "#book") { location.replace("/clase" + location.search + "#agenda"); return; }

  /* ---------- Procedencia (UTM, fbclid...) ---------- */
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
  (function () {
    var p = new URLSearchParams(location.search), src = {}, any = false;
    KEYS.forEach(function (k) { if (p.get(k)) { src[k] = p.get(k); any = true; } });
    if (any) store("ip_src", src);
  })();
  function source() { return read("ip_src") || {}; }
  // Los UTM viajan de página en página: / -> /clase -> /confirmacion.
  function goTo(path) {
    var s = source(), p = new URLSearchParams();
    KEYS.forEach(function (k) { if (s[k]) p.set(k, s[k]); });
    var q = p.toString();
    location.href = path + (q ? "?" + q : "");
  }

  /* ---------- Nombre en /confirmacion: "Rodrigo, sigue estos 3 pasos..." ----------
     Sale del formulario de la home. Si llega en la dirección (redirección de Calendly o GHL)
     se usa ese y se borra de ella antes de cargar el píxel, para no mandarle datos a Meta. */
  (function () {
    var u = new URL(location.href), name = "";
    ["nombre", "invitee_first_name", "first_name", "invitee_full_name", "full_name", "name"].forEach(function (k) {
      if (!name) name = (u.searchParams.get(k) || "").trim();
    });
    var had = false;
    ["nombre", "invitee_first_name", "invitee_last_name", "first_name", "last_name", "invitee_full_name", "full_name", "name",
      "invitee_email", "email", "phone", "text_reminder_number"].forEach(function (k) {
      if (u.searchParams.has(k)) { u.searchParams.delete(k); had = true; }
    });
    if (had) history.replaceState(null, "", u.pathname + u.search + u.hash);
    var hi = d.querySelector("[data-saludo]"), lead = read("ip_lead");
    if (!hi) return;
    name = (name || (lead && lead.nombre) || "").trim().split(/\s+/)[0].replace(/[^\p{L}'’-]/gu, "").slice(0, 20);
    if (name.length > 1) hi.textContent = name.charAt(0).toLocaleUpperCase("es") + name.slice(1).toLocaleLowerCase("es") + ", sigue";
  })();

  /* ---------- Píxel de Meta (solo en infoprotocol.io) ---------- */
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function track(name, params, id) { if (window.fbq) window.fbq("track", name, params || {}, { eventID: id || newId() }); }
  if (data.metaPixelId && live) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,"script","https://connect.facebook.net/en_US/fbevents.js");
    var saved = read("ip_lead");
    window.fbq("init", data.metaPixelId, saved ? { em: saved.email } : {});
    track("PageView");
  }

  /* ---------- Casos de éxito: una fila (o dos con data-filas="2") en movimiento ---------- */
  var list = data.proofsHome || [], box = $("proofs");
  function cards(row, copy) {
    return row.map(function (l) {
      return '<div class="proof"' + (copy ? ' aria-hidden="true"' : "") + ">" + l.map(function (n) {
        return '<img src="/assets/cases/' + n + '.jpg" alt="' + (copy ? "" : "Mensaje de un alumno en Discord") + '" loading="lazy" decoding="async">';
      }).join("") + "</div>";
    }).join("");
  }
  if (box) {
    var half = Math.ceil(list.length / 2);
    box.innerHTML = (box.getAttribute("data-filas") === "2" ? [list.slice(0, half), list.slice(half)] : [list]).map(function (row, r) {
      return '<div class="proofs__row' + (r ? " proofs__row--rev" : "") + '"><div class="proofs__track" style="animation-duration:' + row.length * 8 + 's">' + cards(row) + cards(row, true) + "</div></div>";
    }).join("");
  }

  /* ---------- Vídeo de Wistia ---------- */
  function player(box, attrs) {
    ["https://fast.wistia.com/player.js", "https://fast.wistia.com/embed/" + VIDEO + ".js"].forEach(function (src, i) {
      var s = d.createElement("script"); s.src = src; s.async = true; if (i) s.type = "module"; d.head.appendChild(s);
    });
    var p = d.createElement("wistia-player");
    attrs["media-id"] = VIDEO; attrs.aspect = "1.7777777777777777";
    Object.keys(attrs).forEach(function (k) { p.setAttribute(k, attrs[k]); });
    box.insertBefore(p, box.querySelector("button"));
  }

  /* ---------- / : vista previa sin sonido y ventana de acceso ---------- */
  var pop = $("acceso");
  if (pop) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) window.addEventListener("load", function () {
      player($("preview"), {
        autoplay: "true", muted: "true", "silent-autoplay": "allow", "end-video-behavior": "loop",
        "controls-visible-on-load": "false", "big-play-button": "false", "play-bar-control": "false", "play-pause-control": "false",
        "volume-control": "false", "fullscreen-control": "false", "settings-control": "false", "playback-rate-control": "false",
        "plays-inline": "true", "do-not-track": "true", "aria-hidden": "true", tabindex: "-1"
      });
    });
    var form = $("accesoForm"), el = form.elements, btn = form.querySelector('[type="submit"]'), label = btn.innerHTML;
    all("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        // Quien ya dejó sus datos entra directo a la clase.
        if (read("ip_lead")) { goTo("/clase"); return; }
        d.documentElement.classList.add("is-pop");
        pop.showModal();
        el.nombre.focus();
      });
    });
    pop.addEventListener("close", function () { d.documentElement.classList.remove("is-pop"); });
    pop.addEventListener("mousedown", function (e) { if (e.target === pop) pop.close(); });
    form.querySelector("[data-close]").addEventListener("click", function () { pop.close(); });

    // Bandera y prefijo. Windows no tiene emojis de banderas: ahí se queda el dibujo de la española.
    var flag = form.querySelector(".wf__flag");
    if (!/Windows/i.test(navigator.userAgent)) flag.innerHTML = '<span class="w-emoji">\uD83C\uDDEA\uD83C\uDDF8</span>';
    var es = flag.innerHTML;
    el.prefijo.addEventListener("change", function () {
      var o = el.prefijo.options[el.prefijo.selectedIndex];
      if (o.value === "+34") flag.innerHTML = es; else flag.textContent = o.text.split(" ")[0];
      form.querySelector(".wf__code").textContent = o.value.trim();
    });

    var mark = function (name, ok) {
      el[name].closest(".wf").classList.toggle("is-bad", !ok);
      el[name].setAttribute("aria-invalid", ok ? "false" : "true");
      return ok;
    };
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".wf");
      if (f) { f.classList.remove("is-bad"); e.target.removeAttribute("aria-invalid"); }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var nombre = el.nombre.value.trim().replace(/\s+/g, " "), num = el.telefono.value.replace(/\D/g, "");
      var email = el.email.value.trim().toLowerCase(), prefijo = el.prefijo.value.trim();
      var ok = [
        mark("nombre", nombre.length >= 2), mark("email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)),
        mark("telefono", num.length >= 6 && num.length <= 15), mark("acepto", el.acepto.checked)
      ].every(Boolean);
      if (!ok) { form.querySelector(".is-bad input").focus(); return; }

      store("ip_lead", { nombre: nombre, telefono: prefijo + " " + num, email: email });
      btn.disabled = true;
      btn.textContent = "Accediendo…";
      var went = false;
      function go() { if (went) return; went = true; setTimeout(function () { goTo("/clase"); }, window.fbq ? 400 : 0); }
      // En la vista previa se prueba el recorrido sin mandar nada a Zapier.
      if (!live) { go(); return; }
      var id = newId(), src = source();
      track("Lead", { content_name: "Opt-in clase gratuita" }, id);
      var body = new URLSearchParams({
        event_id: id, nombre: nombre, telefono: prefijo + num, prefijo: prefijo, numero: num, email: email,
        acepta_privacidad: "si", url: location.href, referrer: d.referrer || "", fecha: new Date().toISOString()
      });
      Object.keys(src).forEach(function (k) { body.append(k, src[k]); });
      try { fetch(data.optinWebhook, { method: "POST", mode: "no-cors", body: body, keepalive: true }).then(go, go); } catch (err) { go(); }
      setTimeout(go, 2500);
    });
    // Al volver atrás en el navegador, el botón vuelve a estar activo.
    window.addEventListener("pageshow", function (e) { if (e.persisted) { btn.disabled = false; btn.innerHTML = label; if (pop.open) pop.close(); } });
  }

  /* ---------- /clase : vídeo y calendario ---------- */
  if ($("clase")) player($("clase"), {});
  var cal = $("calendar");
  if (cal) {
    // Datos del formulario y UTM, para no volver a pedirlos y saber de dónde viene cada llamada.
    var p = new URLSearchParams(), lead = read("ip_lead"), s = source(), frame, booked = false;
    if (lead) {
      var parts = lead.nombre.split(" ");
      p.set("full_name", lead.nombre); p.set("name", lead.nombre);
      p.set("first_name", parts[0]); if (parts[1]) p.set("last_name", parts.slice(1).join(" "));
      p.set("email", lead.email); p.set("phone", (lead.telefono || "").replace(/\s+/g, ""));
    }
    KEYS.forEach(function (k) { if (s[k]) p.set(k, s[k]); });
    var url = data.bookingUrl + (p.toString() ? "?" + p : "");
    $("bookLink").href = url;
    var load = function () {
      if (frame) return;
      frame = d.createElement("iframe");
      frame.src = url;
      frame.id = data.bookingUrl.split("/").pop() + "_clase";
      frame.title = "Reserva tu llamada";
      frame.allow = "payment";
      frame.setAttribute("scrolling", "no");
      frame.addEventListener("load", function () { var l = cal.querySelector(".booking__loading"); if (l) l.remove(); });
      cal.appendChild(frame);
      // Script de GoHighLevel: ajusta el alto del calendario y lleva a /confirmacion al reservar.
      var js = d.createElement("script"); js.src = "https://link.msgsndr.com/js/form_embed.js"; d.body.appendChild(js);
    };
    window.addEventListener("message", function (e) {
      if (!frame || e.source !== frame.contentWindow || booked) return;
      var m = typeof e.data === "string" ? e.data : JSON.stringify(e.data || "");
      if (m.indexOf("msgsndr-booking-complete") === -1) return;
      booked = true;
      track("Schedule", { content_name: "Llamada de acceso" });
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (x) { if (x[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: "900px 0px" });
      io.observe(cal);
    } else load();
  }
  if ($("year")) $("year").textContent = new Date().getFullYear();
})();
