/*
 * INFOPROTOCOL: contenido editable de la landing.
 */
window.SITE = {
  // Enlace de Calendly de Infoprotocol.
  bookingUrl: "https://calendly.com/infoprotocol/llamada-acceso",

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
};
