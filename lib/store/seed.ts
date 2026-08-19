import type { Reservation, Review, Service, User } from "@/types";

/**
 * Datos demo de FiestaExpert (portados y enriquecidos del prototipo).
 * Credenciales demo: usuario@demo.com / proveedor@demo.com / admin@demo.com
 * con contraseña "demo123" para los tres roles.
 */

export function demoUsers(): User[] {
  return [
    {
      id: "demo-usuario",
      nombre: "Alejandro Mendoza",
      email: "usuario@demo.com",
      password: "demo123",
      rol: "usuario",
      verificado: true,
      badges: ["identidad-verificada"],
    },
    {
      id: "demo-proveedor",
      nombre: "Juan Hernández",
      email: "proveedor@demo.com",
      password: "demo123",
      rol: "proveedor",
      verificado: true,
      badges: ["identidad-verificada"],
    },
    {
      id: "demo-admin",
      nombre: "Administrador Demo",
      email: "admin@demo.com",
      password: "demo123",
      rol: "admin",
      verificado: true,
      badges: [],
    },
  ];
}

export function demoServices(): Service[] {
  return [
    {
      id: "demo-salon-1",
      nombre: "Salón Las Palmas",
      tipo: "salon",
      descripcion:
        "Salón con capacidad para 150 personas, jardín interior y cocina equipada. Ideal para bodas, XV años y eventos empresariales.",
      ciudad: "Monterrey",
      precio: { modelo: "bloque", base: 8000, horaExtra: 1500 },
      fotos: [
        "/images/salon-las-palmas.svg",
        "/images/salon-miraluz.svg",
        "/images/jardin-encinos.svg",
      ],
      extras: [
        {
          nombre: "Mantelería premium",
          descripcion: "Incluida con el bloque base",
          precio: 0,
        },
        {
          nombre: "Iluminación ambiental",
          descripcion: "Montaje de luces LED",
          precio: 1800,
        },
      ],
      rating: 4.8,
      reviewsCount: 32,
      proveedor: {
        nombre: "Juan Hernández",
        iniciales: "JH",
        anioIngreso: 2021,
        badges: ["Proveedor superior", "Respuesta rápida"],
      },
      ratingDesglose: { limpieza: 4.9, puntualidad: 4.7, calidad: 4.8, comunicacion: 4.8 },
      ubicacion: { lat: 25.6866, lng: -100.3161 },
      trustBadges: ["Favorito entre organizadores"],
      capacidad: 150,
      amenidades: ["Estacionamiento", "Cocina equipada", "Terraza"],
    },
    {
      id: "demo-salon-2",
      nombre: "Espacio Industrial Miraluz",
      tipo: "salon",
      descripcion:
        "Espacio de estilo industrial con techos altos y ventanales. Perfecto para lanzamientos, ferias y conciertos íntimos.",
      ciudad: "Monterrey",
      precio: { modelo: "bloque", base: 12500, horaExtra: 2000 },
      fotos: [
        "/images/salon-miraluz.svg",
        "/images/salon-las-palmas.svg",
        "/images/sonido-fullsound.svg",
      ],
      extras: [
        {
          nombre: "Sonido incluido",
          descripcion: "Equipo básico de sonido",
          precio: 0,
        },
      ],
      rating: 4.6,
      reviewsCount: 21,
      proveedor: {
        nombre: "Miraluz Eventos",
        iniciales: "ME",
        anioIngreso: 2022,
        badges: ["Identidad verificada"],
      },
      ratingDesglose: { limpieza: 4.5, puntualidad: 4.6, calidad: 4.7, comunicacion: 4.5 },
      ubicacion: { lat: 25.6714, lng: -100.309 },
      trustBadges: ["Alta demanda esta temporada"],
      capacidad: 220,
      amenidades: ["Estacionamiento", "Aire acondicionado"],
    },
    {
      id: "demo-salon-3",
      nombre: "Jardín Los Encinos",
      tipo: "jardin",
      descripcion:
        "Jardín privado con área de ceremonia al aire libre, ideal para bodas campestres con hasta 250 invitados.",
      ciudad: "Guadalupe",
      precio: { modelo: "bloque", base: 35000, horaExtra: 3500 },
      fotos: [
        "/images/jardin-encinos.svg",
        "/images/salon-las-palmas.svg",
        "/images/salon-miraluz.svg",
      ],
      extras: [
        {
          nombre: "Jardín privado",
          descripcion: "Área exclusiva para ceremonia",
          precio: 0,
        },
        {
          nombre: "Coordinador de evento",
          descripcion: "Acompañamiento durante el bloque",
          precio: 2500,
        },
      ],
      rating: 4.9,
      reviewsCount: 45,
      proveedor: {
        nombre: "Familia Encinos",
        iniciales: "FE",
        anioIngreso: 2019,
        badges: ["Proveedor superior", "En el 5% mejor calificado"],
      },
      ratingDesglose: { limpieza: 5.0, puntualidad: 4.8, calidad: 4.9, comunicacion: 4.9 },
      ubicacion: { lat: 25.6774, lng: -100.2597 },
      trustBadges: ["Favorito entre organizadores", "Alta demanda esta temporada"],
      capacidad: 250,
      amenidades: ["Estacionamiento", "Terraza", "Alberca"],
    },
    {
      id: "demo-sonido-1",
      nombre: "Sonido Profesional FullSound",
      tipo: "sonido",
      descripcion:
        "Equipo de sonido profesional con bocinas activas, mezcladora y operador incluido. Cobertura para hasta 300 personas.",
      ciudad: "San Nicolás",
      precio: { modelo: "paquete", paquete: "Básico", base: 5000 },
      fotos: ["/images/sonido-fullsound.svg", "/images/animador.svg"],
      extras: [],
      rating: 4.4,
      reviewsCount: 17,
      proveedor: {
        nombre: "FullSound Audio",
        iniciales: "FS",
        anioIngreso: 2023,
        badges: ["Identidad verificada"],
      },
      ratingDesglose: { limpieza: 4.3, puntualidad: 4.5, calidad: 4.5, comunicacion: 4.2 },
      ubicacion: { lat: 25.7418, lng: -100.2846 },
      trustBadges: [],
      capacidad: 300,
      amenidades: [],
    },
    {
      id: "demo-servicio-1",
      nombre: "Animador Profesional",
      tipo: "servicio",
      descripcion:
        "Animador con experiencia en eventos infantiles y corporativos. Juegos, dinámicas y control de grupo para que tu evento fluya.",
      ciudad: "Monterrey",
      precio: { modelo: "hora", base: 250, porPersona: true },
      fotos: ["/images/animador.svg", "/images/sonido-fullsound.svg"],
      extras: [],
      rating: 4.7,
      reviewsCount: 28,
      proveedor: {
        nombre: "Carlos Reyes",
        iniciales: "CR",
        anioIngreso: 2020,
        badges: ["Respuesta rápida"],
      },
      ratingDesglose: { limpieza: 4.6, puntualidad: 4.9, calidad: 4.7, comunicacion: 4.8 },
      ubicacion: { lat: 25.6595, lng: -100.3673 },
      trustBadges: ["Favorito entre organizadores"],
      capacidad: 200,
      amenidades: [],
    },
  ];
}

export function demoReservations(): Reservation[] {
  return [
    {
      id: "demo-res-1",
      serviceId: "demo-salon-1",
      userId: "demo-usuario",
      fecha: "2026-12-15",
      horario: "18:00 - 22:00",
      estado: "confirmada",
      total: 12450,
      extras: ["Iluminación ambiental"],
    },
  ];
}

export function demoReviews(): Review[] {
  return [
    {
      id: "demo-rev-1",
      serviceId: "demo-salon-1",
      userId: "demo-usuario",
      rating: 5,
      comentario: "Excelente espacio, el servicio superó las expectativas.",
      fecha: "2026-11-20",
      tipoEvento: "Boda",
    },
    {
      id: "demo-rev-2",
      serviceId: "demo-sonido-1",
      userId: "demo-usuario",
      rating: 4,
      comentario: "Buen equipo de sonido, puntuales en la instalación.",
      fecha: "2026-11-25",
      tipoEvento: "Evento corporativo",
    },
    {
      id: "demo-rev-3",
      serviceId: "demo-salon-3",
      userId: "demo-usuario",
      rating: 5,
      comentario: "El jardín es aún más bonito en persona, quedamos encantados.",
      fecha: "2026-10-02",
      tipoEvento: "XV años",
    },
  ];
}
