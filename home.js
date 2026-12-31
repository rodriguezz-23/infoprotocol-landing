/* Landing principal con la VSL (/), calendario (/llamada) y confirmación de la llamada (/confirmacion). */
(function () {
  "use strict";
  var data = window.SITE, d = document, $ = function (id) { return d.getElementById(id); };
  var VIDEO = "qr5rl8t4j4";
  var live = /(^|\.)infoprotocol\.io$/.test(location.hostname);
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function all(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }

  // Los enlaces antiguos a infoprotocol.io/#book van al calendario.
  if ($("vsl") && location.hash === "#book") { location.replace("/llamada" + location.search); return; }

  /* ---------- Procedencia (UTM, fbclid...) ---------- */
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
  (function () {
    var p = new URLSearchParams(location.search), src = {}, any = false;
    KEYS.forEach(function (k) { if (p.get(k)) { src[k] = p.get(k); any = true; } });
    if (any) store("ip_src", src);
  })();
  function source() { return read("ip_src") || {}; }
  // Los UTM viajan de página en página: / -> /llamada -> /confirmacion.
  function goTo(path) {
    var s = source(), p = new URLSearchParams();
    KEYS.forEach(function (k) { if (s[k]) p.set(k, s[k]); });
    var q = p.toString();
    location.href = path + (q ? "?" + q : "");
  }

  /* ---------- Nombre en /confirmacion: "Rodrigo, sigue estos 3 pasos..." ----------
     Sale del nombre que escriben en el calendario al reservar (ip_nombre, se guarda en /llamada). Si llega en la dirección (redirección de Calendly o GHL)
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
    name = (name || read("ip_nombre") || (lead && lead.nombre) || "").trim().split(/\s+/)[0].replace(/[^\p{L}'’-]/gu, "").slice(0, 20);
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

  /* ---------- / : la VSL desbloquea los botones ----------
     Cuenta hasta dónde se ha visto el vídeo sin saltos: adelantar no desbloquea.
     El avance se guarda, así que recargar la página no obliga a empezar de cero. */
  var vsl = $("vsl");
  if (vsl) {
    var KEY = "ip_vsl2_" + VIDEO, seen = read(KEY) || { t: 0, ok: false }, open = false, started = false;
    var unlock = function () {
      open = true;
      all("[data-call]").forEach(function (b) { b.classList.remove("is-locked"); b.removeAttribute("aria-disabled"); });
    };
    all("[data-call]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        if (open) goTo("/llamada"); else {
          vsl.scrollIntoView({ behavior: "smooth", block: "center" });
          vsl.classList.remove("is-hint"); void vsl.offsetWidth; vsl.classList.add("is-hint");
        }
      });
    });
    player(vsl, { "big-play-button": "false", "controls-visible-on-load": "false", "play-bar-control": "false", "playback-rate-control": "false", autoplay: "false", "silent-autoplay": "false", resumable: "false" });
    // Portada propia: al pulsarla desaparece y arranca el vídeo con sonido.
    $("vslPlay").addEventListener("click", function () {
      var v = vsl.querySelector("wistia-player"), cover = this;
      if (started) return;
      started = true;
      cover.classList.add("is-wait");
      var start = function () {
        cover.remove(); v.muted = false;
        var from = !seen.ok && seen.t > 5 ? seen.t : 0; // sigue donde lo dejó
        Promise.resolve(v.play()).catch(function () {}).then(function () {
          if (Math.abs((v.currentTime || 0) - from) > 3) v.currentTime = from;
          // Al saltar de punto, Wistia a veces se queda en pausa: se le vuelve a dar.
          var tries = 0, again = setInterval(function () {
            if (v.state === "playing" || ++tries > 4) clearInterval(again); else v.play();
          }, 400);
        });
      };
      if (typeof v.play === "function") start(); else customElements.whenDefined("wistia-player").then(start);
    });
    // La foto fija solo se ve mientras carga: después se deja ver la miniatura en bucle de Wistia.
    var loop = setInterval(function () {
      var v = vsl.querySelector("wistia-player");
      if (started) clearInterval(loop);
      else if (v.state === "beforeplay" && Number(v.duration) > 0) { clearInterval(loop); setTimeout(function () { vsl.classList.add("is-loop"); }, 700); }
    }, 300);
    // Cuenta atrás: baja mientras se ve el vídeo y se para si lo pausan.
    var shown, count = function (total) {
      var r = Math.max(0, Math.ceil(total - 1 - seen.t)), txt = Math.floor(r / 60) + ":" + ("0" + r % 60).slice(-2);
      if (txt !== shown) { shown = txt; all("[data-left]").forEach(function (n) { n.textContent = txt; }); }
    };
    if (seen.ok) unlock();
    else {
      if (seen.t) count(696.35); // duración de la VSL actual, hasta que Wistia da la real
      var w = vsl.querySelector("wistia-player"), born = Date.now(), saved = seen.t;
      var timer = setInterval(function () {
        var t = Number(w.currentTime) || 0, total = Number(w.duration) || 0;
        // Hasta que no le dan al play no cuenta nada, y si el vídeo arranca solo se para.
        if (!started) { if (w.state === "playing") w.pause(); t = 0; }
        if (t > seen.t && t - seen.t < 8) seen.t = t;
        if (total) count(total);
        if (total && seen.t >= total - 1) seen.ok = true;
        if (seen.ok || seen.t - saved > 5) { saved = seen.t; store(KEY, seen); }
        // Si el vídeo no llega a cargar (bloqueadores), el botón no se queda cerrado para siempre.
        if (seen.ok || (!total && Date.now() - born > 60000)) { clearInterval(timer); unlock(); }
      }, 500);
    }
  }

  /* ---------- /llamada : calendario ---------- */
  var cal = $("calendar");
  if (cal) {
    // Datos ya guardados (si los hay) y UTM, para saber de dónde viene cada llamada.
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
      frame.id = data.bookingUrl.split("/").pop() + "_llamada";
      frame.title = "Reserva tu llamada";
      frame.allow = "payment";
      frame.setAttribute("scrolling", "no");
      // El "Cargando" se queda hasta que el calendario avisa de su altura (o 8 s después de cargar, por si no avisa).
      var ready = function () { var l = cal.querySelector(".booking__loading"); if (!l) return; l.style.opacity = 0; setTimeout(function () { l.remove(); }, 250); };
      var loaded = false, sized = function () { return parseFloat(frame.style.height) > 400 && frame.style.visibility !== "hidden"; };
      frame.addEventListener("load", function () { loaded = true; if (sized()) ready(); setTimeout(ready, 8000); });
      new MutationObserver(function () { if (loaded && sized()) ready(); }).observe(frame, { attributes: true, attributeFilter: ["style"] });
      cal.appendChild(frame);
      // Script de GoHighLevel: ajusta el alto del calendario y lleva a /confirmacion al reservar.
      var js = d.createElement("script"); js.src = "https://link.msgsndr.com/js/form_embed.js"; d.body.appendChild(js);
    };
    // El calendario avisa con los datos del contacto antes de reservar: solo se guarda el nombre, para saludar en /confirmacion.
    var firstName = function (v, depth) {
      if (typeof v === "string" && /^\s*[\[{]/.test(v)) { try { v = JSON.parse(v); } catch (e) { return ""; } }
      if (!v || typeof v !== "object" || depth > 5) return "";
      var n = v.first_name || v.firstName || v.full_name || v.fullName;
      if (typeof n === "string" && n.trim()) return n.trim();
      return Object.keys(v).reduce(function (f, k) { return f || firstName(v[k], depth + 1); }, "");
    };
    window.addEventListener("message", function (e) {
      if (!frame || e.source !== frame.contentWindow || booked) return;
      var m = typeof e.data === "string" ? e.data : JSON.stringify(e.data || "");
      if (m.indexOf("set-sticky-contacts") !== -1 || m.indexOf("msgsndr-booking-complete") !== -1) {
        var n = firstName(e.data, 0);
        if (n) store("ip_nombre", n);
      }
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
