/* Página de confirmación (después de reservar en Calendly). */
(function () {
  "use strict";
  var data = window.SITE;

  /* Píxel de Meta: PageView */
  if (data.metaPixelId) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,"script","https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", data.metaPixelId);
    window.fbq("track", "PageView");
  }

  /* Casos de éxito: las mismas dos filas en movimiento de la página principal */
  var proofs = data.proofs || [];
  function card(list, hidden) {
    var imgs = list.map(function (n) {
      return '<img src="/assets/cases/' + n + '.jpg" alt="' + (hidden ? "" : "Resultado de un alumno") + '" loading="lazy" decoding="async">';
    }).join("");
    return '<div class="proof"' + (hidden ? ' aria-hidden="true"' : "") + ">" + imgs + "</div>";
  }
  var half = Math.ceil(proofs.length / 2);
  document.getElementById("proofs").innerHTML = [proofs.slice(0, half), proofs.slice(half)].map(function (row, r) {
    var set = row.map(function (l) { return card(l, false); }).join("");
    var copy = row.map(function (l) { return card(l, true); }).join("");
    return '<div class="proofs__row' + (r ? " proofs__row--rev" : "") + '"><div class="proofs__track">' + set + copy + "</div></div>";
  }).join("");

  document.getElementById("year").textContent = new Date().getFullYear();
})();
