import type {
  Extra,
  Reservation,
  ReservationInput,
  Review,
  SafeUser,
  SearchParams,
  Service,
  User,
} from "@/types";
import { normalizeText } from "@/lib/utils";
import { demoReservations, demoReviews, demoServices, demoUsers } from "./seed";
import { readArray, readRaw, removeRaw, saveArray, writeRaw } from "./storage";

/**
 * Capa de acceso a datos (DAO) desacoplada.
 * Hoy persiste en localStorage (como el prototipo); el resto de la aplicación
 * solo conoce estas funciones, por lo que migrar a un backend real no requiere
 * tocar componentes.
 */

const KEY_USERS = "fiestakexpert.users";
const KEY_SERVICES = "fiestakexpert.services";
const KEY_RESERVATIONS = "fiestakexpert.reservations";
const KEY_REVIEWS = "fiestakexpert.reviews";
const KEY_SEED_VERSION = "fiestakexpert.seedVersion";
const SEED_VERSION = 6;

function ensureSeed(): void {
  const version = readRaw(KEY_SEED_VERSION);
  if (version === String(SEED_VERSION)) return;

  const preserved = readArray<User>(KEY_USERS).filter(
    (u) => u && typeof u.id === "string" && !u.id.startsWith("demo-")
  );
  saveArray(KEY_USERS, [...demoUsers(), ...preserved]);
  saveArray(KEY_SERVICES, demoServices());
  saveArray(KEY_RESERVATIONS, demoReservations());
  saveArray(KEY_REVIEWS, demoReviews());
  writeRaw(KEY_SEED_VERSION, String(SEED_VERSION));
}

ensureSeed();

/* ---------- Lectura ---------- */

export function getUsers(): User[] {
  return readArray<User>(KEY_USERS);
}

export function getServices(): Service[] {
  return readArray<Service>(KEY_SERVICES);
}

export function getReservations(): Reservation[] {
  return readArray<Reservation>(KEY_RESERVATIONS);
}

export function getReviews(): Review[] {
  return readArray<Review>(KEY_REVIEWS);
}

export function getServiceById(id: string): Service | undefined {
  return getServices().find((s) => s.id === id);
}

export function getReservationById(id: string): Reservation | undefined {
  return getReservations().find((r) => r.id === id);
}

export function getServiceReviews(serviceId: string): Review[] {
  return getReviews().filter((r) => r.serviceId === serviceId);
}

export function getReservationsByUser(userId: string): Reservation[] {
  return getReservations()
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function getUserReservations(userId: string): Reservation[] {
  return getReservationsByUser(userId);
}

/* ---------- Búsqueda ---------- */

const TIPO_LABEL: Record<Service["tipo"], string> = {
  salon: "salones",
  jardin: "jardines",
  sonido: "sonido",
  servicio: "servicios",
};

export function searchServices(params: SearchParams): Service[] {
  const q = normalizeText(params.q ?? "");
  const ciudad = normalizeText(params.ciudad ?? "");
  const tipo = params.tipo ?? "todos";

  // Raíz singular para que búsquedas en plural ("jardines") coincidan
  // con el singular de los datos ("jardín").
  const qStem = q.endsWith("es") && q.length > 4 ? q.slice(0, -2) : q.endsWith("s") && q.length > 3 ? q.slice(0, -1) : q;

  const filtered = getServices().filter((service) => {
    if (tipo !== "todos" && service.tipo !== tipo) return false;
    if (ciudad && !normalizeText(service.ciudad).includes(ciudad)) return false;
    if (params.fecha && !isServiceAvailable(service.id, params.fecha)) return false;
    if (params.invitados && service.capacidad < params.invitados) return false;
    if (params.precioMin !== undefined && service.precio.base < params.precioMin) return false;
    if (params.precioMax !== undefined && service.precio.base > params.precioMax) return false;
    if (params.amenidades && params.amenidades.length > 0) {
      const hasAll = params.amenidades.every((a) => service.amenidades.includes(a));
      if (!hasAll) return false;
    }
    if (q) {
      const haystack = normalizeText(
        `${service.nombre} ${service.descripcion} ${TIPO_LABEL[service.tipo]}`
      );
      if (!haystack.includes(q) && !(qStem !== q && haystack.includes(qStem))) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  switch (params.orden ?? "relevancia") {
    case "rating":
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    case "precio-asc":
      sorted.sort((a, b) => a.precio.base - b.precio.base);
      break;
    case "precio-desc":
      sorted.sort((a, b) => b.precio.base - a.precio.base);
      break;
    case "relevancia":
    default:
      sorted.sort((a, b) => b.rating * Math.log1p(b.reviewsCount) - a.rating * Math.log1p(a.reviewsCount));
      break;
  }

  return sorted;
}

export function getOccupiedDates(serviceId: string): string[] {
  return getReservations()
    .filter((r) => r.serviceId === serviceId && r.estado !== "cancelada")
    .map((r) => r.fecha);
}

export function isServiceAvailable(serviceId: string, fecha: string): boolean {
  return !getOccupiedDates(serviceId).includes(fecha);
}

export function getAveragePriceByTipo(tipo: Service["tipo"]): number {
  const prices = getServices()
    .filter((s) => s.tipo === tipo)
    .map((s) => s.precio.base);
  if (prices.length === 0) return 0;
  return prices.reduce((sum, p) => sum + p, 0) / prices.length;
}

export function isBelowAveragePrice(service: Service): boolean {
  const average = getAveragePriceByTipo(service.tipo);
  return average > 0 && service.precio.base < average * 0.85;
}

export function getUniqueCiudades(): string[] {
  const set = new Set<string>();
  for (const service of getServices()) {
    set.add(service.ciudad);
  }
  return [...set].sort((a, b) => a.localeCompare(b, "es"));
}

/* ---------- Escritura (auth) ---------- */

function nextRegId(users: User[]): string {
  let max = 0;
  for (const u of users) {
    const match = /^reg-(\d+)$/.exec(u.id);
    if (match) max = Math.max(max, Number.parseInt(match[1], 10));
  }
  return `reg-${max + 1}`;
}

export interface AuthResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function registerUser(input: {
  nombre: string;
  email: string;
  password: string;
  rol: User["rol"];
}): AuthResult<SafeUser> {
  const users = getUsers();
  const email = input.email.trim().toLowerCase();

  if (users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: "El correo ya está registrado." };
  }

  const nuevo: User = {
    id: nextRegId(users),
    nombre: input.nombre.trim(),
    email,
    password: input.password,
    rol: input.rol,
    verificado: false,
    badges: [],
  };

  users.push(nuevo);
  saveArray(KEY_USERS, users);
  return { ok: true, data: toSafeUser(nuevo) };
}

export function loginUser(email: string, password: string): AuthResult<SafeUser> {
  const normalized = email.trim().toLowerCase();
  const user = getUsers().find(
    (u) => u.email.toLowerCase() === normalized && u.password === password
  );
  if (!user) return { ok: false, error: "Credenciales incorrectas." };
  return { ok: true, data: toSafeUser(user) };
}

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    verificado: user.verificado,
    badges: user.badges,
  };
}

/* ---------- Escritura (reservas y reseñas) ---------- */

export function createReservation(
  input: ReservationInput
): AuthResult<Reservation> {
  const service = getServiceById(input.serviceId);
  if (!service) return { ok: false, error: "El servicio no existe." };
  if (!isServiceAvailable(input.serviceId, input.fecha)) {
    return { ok: false, error: "Ese servicio ya no está disponible en la fecha elegida." };
  }

  const reservations = getReservations();
  const total = computeTotal(service, input.extraIds);

  const nueva: Reservation = {
    id: `res-${Date.now().toString(36)}`,
    serviceId: input.serviceId,
    userId: input.userId,
    fecha: input.fecha,
    horario: input.horario,
    estado: "pendiente",
    total,
    extras: input.extraIds,
  };

  reservations.push(nueva);
  saveArray(KEY_RESERVATIONS, reservations);
  return { ok: true, data: nueva };
}

export function setReservationState(
  id: string,
  estado: Reservation["estado"]
): Reservation | undefined {
  const reservations = getReservations();
  const index = reservations.findIndex((r) => r.id === id);
  if (index === -1) return undefined;
  reservations[index] = { ...reservations[index], estado };
  saveArray(KEY_RESERVATIONS, reservations);
  return reservations[index];
}

export function addReview(
  input: { serviceId: string; userId: string; rating: number; comentario: string }
): AuthResult<Review> {
  const reviews = getReviews();
  const review: Review = {
    id: `rev-${Date.now().toString(36)}`,
    serviceId: input.serviceId,
    userId: input.userId,
    rating: input.rating,
    comentario: input.comentario.trim(),
    fecha: new Date().toISOString().slice(0, 10),
  };
  reviews.push(review);
  saveArray(KEY_REVIEWS, reviews);
  return { ok: true, data: review };
}

/* ---------- Escritura (proveedor) ---------- */

export function createService(input: {
  nombre: string;
  tipo: Service["tipo"];
  descripcion: string;
  ciudad: string;
  precio: Service["precio"];
  extras: Extra[];
  providerName?: string;
}): Service {
  const services = getServices();
  const providerName = input.providerName?.trim() || "Proveedor FiestaExpert";
  const nuevo: Service = {
    id: `svc-${Date.now().toString(36)}`,
    nombre: input.nombre.trim(),
    tipo: input.tipo,
    descripcion: input.descripcion.trim(),
    ciudad: input.ciudad.trim(),
    precio: input.precio,
    fotos: [],
    extras: input.extras,
    rating: 0,
    reviewsCount: 0,
    proveedor: {
      nombre: providerName,
      iniciales: providerName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join(""),
      anioIngreso: new Date().getFullYear(),
      badges: [],
    },
    ratingDesglose: { limpieza: 0, puntualidad: 0, calidad: 0, comunicacion: 0 },
    ubicacion: { lat: 25.6866, lng: -100.3161 },
    trustBadges: [],
    capacidad: 100,
    amenidades: [],
  };
  services.push(nuevo);
  saveArray(KEY_SERVICES, services);
  return nuevo;
}

export function deleteService(id: string): void {
  saveArray(
    KEY_SERVICES,
    getServices().filter((s) => s.id !== id)
  );
}

/* ---------- Cálculo de precios ---------- */

export function computeTotal(service: Service, extraIds: string[]): number {
  const extrasTotal = service.extras
    .filter((e) => extraIds.includes(e.nombre))
    .reduce((sum, e) => sum + e.precio, 0);
  return service.precio.base + extrasTotal;
}

export function priceLabel(service: Service): string {
  const { modelo, base } = service.precio;
  if (modelo === "bloque") return `${base.toLocaleString("es-MX")} · bloque de 4 h`;
  if (modelo === "paquete") return `${base.toLocaleString("es-MX")} · paquete`;
  return `${base.toLocaleString("es-MX")} / hora`;
}

/* ---------- Mantenimiento ---------- */

export function resetDemo(): void {
  removeRaw(KEY_USERS);
  removeRaw(KEY_SERVICES);
  removeRaw(KEY_RESERVATIONS);
  removeRaw(KEY_REVIEWS);
  removeRaw(KEY_SEED_VERSION);
  ensureSeed();
}
