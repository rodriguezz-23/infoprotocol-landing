/*
 * WEBINAR: todo lo que se cambia de un webinar a otro.
 */
window.WEBINAR = {
  // Fecha y hora con el huso de España (+01:00 en invierno, +02:00 en verano).
  // Ejemplo: "2027-01-14T19:00:00+01:00". Se manda a Zapier con cada registro.
  date: "2027-01-21T19:00:00+01:00",

  // Texto de la fecha tal y como se ve en la web.
  dateText: "Jueves 21 de Enero | 7:00 PM",

  // ID del vídeo de Wistia que explica qué pasa al registrarse. Vacío = no se muestra.
  videoId: "",

  // Vídeo de prueba: solo se ve en las vistas previas, nunca en infoprotocol.io.
  demoVideoId: "qr5rl8t4j4",

  // Webhook de Zapier SOLO para registros del webinar.
  // Vacío = en infoprotocol.io el formulario avisa de que el registro no está abierto.
  webhook: "",

  // Enlace de invitación al grupo de WhatsApp (página de después del registro).
  whatsappUrl: "",

  // Píxel de Meta. Solo se carga en infoprotocol.io y si aceptan las cookies.
  metaPixelId: "1510463840973579",

};
