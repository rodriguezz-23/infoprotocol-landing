/*
 * INFOPROTOCOL: contenido editable de la landing.
 */
window.SITE = {
  // Calendario "Llamada de Acceso" de GoHighLevel (el del VSL), insertado en /clase.
  bookingUrl: "https://api.leadconnectorhq.com/widget/booking/wrdb0evoTHWzMTlwe0hc",

  // ID del Píxel de Meta (solo números). Vacío = el píxel no se carga.
  metaPixelId: "1510463840973579",

  // Webhook de Zapier que recibe los datos del opt-in.
  optinWebhook: "https://hooks.zapier.com/hooks/catch/29494294/45lrcix/",

  // Casos de éxito: capturas en /assets/cases/.
  // Cada tarjeta es una lista de capturas. Las capturas cortas (solo texto)
  // se agrupan en la misma tarjeta para que todas tengan el mismo tamaño.
  // La mitad de las tarjetas va en la fila de arriba y la otra mitad en la de abajo.
  proofs: [
    ["hugo-6k"],
    ["eyuel-5k"],
    ["samuel-10k"],
    ["samuel-1cliente"],
    ["nahuel-1cliente"],
    ["saul-2cliente"],
    ["samuel-zapier"],
    ["eyuel-3cliente"],
    ["leo-1cliente"],
    ["nahuel-2fichaje"],
    ["samuel-adsense"],
    ["nahuel-4k", "abde-8k", "abde-3k"],
    ["mario-contrato"],
    ["saul-1cliente"],
    ["eyuel-2cliente"],
    ["leo-2cliente"],
    ["hugo-pif", "samuel-600"],
    ["samuel-2cliente"],
    ["nahuel-otro"],
    ["saul-victoria"],
  ],

  // Landing principal y /clase: las capturas cortas van juntas en una tarjeta.
  proofsHome: [
    ["samuel-1cliente"],
    ["samuel-10k", "samuel-600"],
    ["eyuel-3cliente"],
    ["hugo-6k", "hugo-pif"],
    ["nahuel-1cliente"],
    ["samuel-adsense"],
    ["nahuel-4k", "abde-8k", "abde-3k"],
    ["mario-contrato"],
    ["leo-1cliente"],
    ["eyuel-5k", "eyuel-2cliente"],
    ["saul-2cliente"],
    ["nahuel-2fichaje"],
    ["samuel-2cliente"],
    ["leo-2cliente"],
    ["saul-1cliente"],
    ["samuel-zapier"],
    ["nahuel-otro"],
    ["saul-victoria"],
  ],
};
