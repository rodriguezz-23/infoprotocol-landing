/*
 * WEBINAR: todo lo que se cambia de un webinar a otro.
 */
window.WEBINAR = {
  // Fecha y hora con el huso de España (+01:00 en invierno, +02:00 en verano).
  // Ejemplo: "2027-01-14T19:00:00+01:00". Vacío = "Fecha por confirmar".
  date: "",

  // ID del vídeo de Wistia que explica qué pasa al registrarse. Vacío = no se muestra.
  videoId: "",

  // Webhook de Zapier SOLO para registros del webinar.
  // Vacío = en infoprotocol.io el formulario avisa de que el registro no está abierto.
  webhook: "",

  // Enlace de invitación al grupo de WhatsApp (página de después del registro).
  whatsappUrl: "",

  // Píxel de Meta. Solo se carga en infoprotocol.io y si aceptan las cookies.
  metaPixelId: "1510463840973579",

  // Capturas de alumnos (/assets/cases/). Solo las que no enseñan importes.
  proofs: ["samuel-1cliente", "saul-1cliente", "nahuel-1cliente", "saul-victoria",
           "mario-contrato", "eyuel-3cliente", "nahuel-2fichaje", "nahuel-otro"],
};
