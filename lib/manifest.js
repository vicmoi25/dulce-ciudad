/* Dulce Ciudad — datos de marca (IIFE, sin módulos).
   Cambia aquí el número de WhatsApp o el horario: el resto de la web lo lee de este archivo. */
(function () {
  "use strict";
  window.__BRAND__ = {
    name: "Dulce Ciudad",
    tagline: "Café & pastelería artesanal",
    whatsapp: "51902250328",          // formato internacional, sin "+" ni espacios
    waGreeting: "Hola Dulce Ciudad, quisiera hacer un pedido",
    phones: ["902 250 328", "903 449 805"],
    address: "Calle Cantuarias 262, Miraflores, Lima",
    // Horario en hora de Lima (UTC-5). Días: 0 = domingo … 6 = sábado. null = cerrado.
    hours: {
      0: null,
      1: [8, 0, 21, 30],
      2: [8, 0, 21, 30],
      3: [8, 0, 21, 30],
      4: [8, 0, 21, 30],
      5: [8, 0, 21, 30],
      6: [8, 0, 21, 30]
    },
    closeLabel: "9:30 p.m.",
    openLabel: "8:00 a.m."
  };
})();
