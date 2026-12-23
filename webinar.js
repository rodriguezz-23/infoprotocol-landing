/* Registro al webinar: fecha, formularios, cookies y píxel. */
(function () {
  "use strict";
  var W = window.WEBINAR, d = document;
  var live = /(^|\.)infoprotocol\.io$/.test(location.hostname);
  var all = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Formularios: el mismo, repetido ---------- */
  var tpl = d.getElementById("formTpl");
  all("[data-form]").forEach(function (box) { box.appendChild(tpl.content.cloneNode(true)); });

  /* ---------- Fecha ---------- */
  var when = W.date ? new Date(W.date) : null;
  var text = "Fecha por confirmar";
  if (when && !isNaN(when)) {
    var tz = { timeZone: "Europe/Madrid" };
    var day = when.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: tz.timeZone });
    var hour = when.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: tz.timeZone });
    text = day.charAt(0).toUpperCase() + day.slice(1) + " a las " + hour + " h (hora de España)";
  }
  all("[data-date]").forEach(function (el) { el.textContent = text; });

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
  var vid = d.getElementById("video");
  if (vid) {
    if (W.videoId) {
      ["https://fast.wistia.com/player.js", "https://fast.wistia.com/embed/" + W.videoId + ".js"].forEach(function (src, i) {
        var s = d.createElement("script"); s.src = src; s.async = true; if (i) s.type = "module"; d.head.appendChild(s);
      });
      var p = d.createElement("wistia-player");
      p.setAttribute("media-id", W.videoId); p.setAttribute("aspect", "1.7777777777777777");
      vid.appendChild(p); vid.hidden = false;
    } else if (!live) {
      vid.classList.add("w-video--draft");
      vid.textContent = "Aquí va el vídeo corto (solo se ve en la vista previa)";
      vid.hidden = false;
    }
  }

  /* ---------- Testimonios ---------- */
  var pr = d.getElementById("proofs");
  if (pr) {
    var row = function (hidden) {
      return W.proofs.map(function (n) {
        return '<div class="proof"' + (hidden ? ' aria-hidden="true"' : "") + '><img src="/assets/cases/' + n + '.jpg" alt="' +
          (hidden ? "" : "Mensaje de un alumno en la comunidad") + '" decoding="async"></div>';
      }).join("");
    };
    pr.innerHTML = '<div class="proofs__row"><div class="proofs__track">' + row(false) + row(true) + "</div></div>";
  }

  /* ---------- Procedencia (UTM) ---------- */
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
  var q = new URLSearchParams(location.search);

  /* ---------- Envío ---------- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  all("form.w-form").forEach(function (form) {
    var el = form.elements, fail = form.querySelector(".w-form__fail"), btn = form.querySelector("button");
    var errCheck = form.querySelector(".field__err--check"), label = btn.innerHTML;
    function mark(name, ok) {
      el[name].closest(".field").classList.toggle("is-bad", !ok);
      el[name].setAttribute("aria-invalid", ok ? "false" : "true");
      return ok;
    }
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".field");
      if (f) { f.classList.remove("is-bad"); e.target.removeAttribute("aria-invalid"); }
      if (e.target.name === "acepto") errCheck.classList.remove("is-on");
      fail.textContent = "";
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var nombre = el.nombre.value.trim().replace(/\s+/g, " ");
      var num = el.telefono.value.replace(/\D/g, "");
      var email = el.email.value.trim().toLowerCase();
      var ok = [mark("nombre", nombre.length >= 2), mark("telefono", num.length >= 6 && num.length <= 15), mark("email", emailRe.test(email))].every(Boolean);
      errCheck.classList.toggle("is-on", !el.acepto.checked);
      if (!ok || !el.acepto.checked) {
        (form.querySelector(".is-bad input") || el.acepto).focus();
        return;
      }
      if (!W.webhook) {
        // Vista previa: deja probar el recorrido sin enviar nada.
        if (!live) location.href = "/webinar-gracias";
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
        setTimeout(function () { location.href = "/webinar-gracias"; }, window.fbq ? 400 : 0);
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

  /* ---------- Página de después del registro ---------- */
  var wa = d.getElementById("whatsapp");
  if (wa) {
    if (W.whatsappUrl) { wa.href = W.whatsappUrl; wa.hidden = false; }
    else if (!live) { wa.hidden = false; wa.removeAttribute("href"); d.getElementById("waDraft").hidden = false; }
  }
  var y = d.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
