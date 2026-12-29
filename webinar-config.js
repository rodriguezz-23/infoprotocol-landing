/*
 * WEBINAR: todo lo que se cambia de un webinar a otro.
 */
window.WEBINAR = {
  // Fecha y hora con el huso de España (+01:00 en invierno, +02:00 en verano).
  // Ejemplo: "2027-01-14T19:00:00+01:00". Se manda a Zapier con cada registro.
  date: "2027-01-21T19:00:00+01:00",

  // Texto de la fecha tal y como se ve en la web.
  dateText: "Jueves 21 de Enero | 19:00",

  // ID del vídeo de Wistia que explica qué pasa al registrarse. Vacío = solo se ve el recuadro.
  videoId: "",

  // ID del vídeo de Wistia de /confirmacion-webinar. Vacío = solo se ve el recuadro.
  videoConfirmacion: "",

  // Webhook de Zapier SOLO para registros del webinar.
  // Vacío = en infoprotocol.io el formulario avisa de que el registro no está abierto.
  webhook: "",

  // Enlace de invitación al grupo de WhatsApp (página de después del registro).
  whatsappUrl: "https://chat.whatsapp.com/BQuZNlJygzA4GXX8EMwTEZ",

  // Píxel de Meta. Solo se carga en infoprotocol.io y si aceptan las cookies.
  metaPixelId: "1510463840973579",

  // Carrusel de casos de éxito: capturas de /assets/cases/ (las cortas van juntas en una tarjeta).
  proofs: [
    ["samuel-1cliente"],
    ["nahuel-1cliente"],
    ["samuel-10k", "samuel-600"],
    ["saul-2cliente"],
    ["eyuel-3cliente"],
    ["nahuel-2fichaje"],
    ["samuel-adsense"],
    ["hugo-6k", "hugo-pif"],
    ["mario-contrato"],
    ["saul-1cliente"],
    ["nahuel-4k", "abde-8k", "abde-3k"],
    ["samuel-2cliente"],
    ["eyuel-5k", "eyuel-2cliente"],
    ["nahuel-otro"],
    ["samuel-zapier"],
    ["saul-victoria"],
  ]
};
