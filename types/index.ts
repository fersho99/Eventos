export const USER_ROLES = ["usuario", "proveedor", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const SERVICE_TYPES = ["salon", "jardin", "sonido", "servicio"] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];

export const PRICE_MODELS = ["bloque", "paquete", "hora"] as const;

export type PriceModel = (typeof PRICE_MODELS)[number];

export const RESERVATION_STATES = ["pendiente", "confirmada", "cancelada"] as const;

export type ReservationState = (typeof RESERVATION_STATES)[number];

export const AMENIDADES = [
  "Estacionamiento",
  "Aire acondicionado",
  "Cocina equipada",
  "Terraza",
  "Alberca",
] as const;

export type Amenidad = (typeof AMENIDADES)[number];

export interface User {
  id: string;
  nombre: string;
  email: string;
  password: string;
  rol: UserRole;
  verificado: boolean;
  badges: string[];
}

export interface Extra {
  nombre: string;
  descripcion: string;
  precio: number;
}

export interface ServicePrice {
  modelo: PriceModel;
  base: number;
  horaExtra?: number;
  paquete?: string;
  porPersona?: boolean;
}

export interface ServiceProvider {
  nombre: string;
  iniciales: string;
  anioIngreso: number;
  badges: string[];
}

export interface RatingBreakdown {
  limpieza: number;
  puntualidad: number;
  calidad: number;
  comunicacion: number;
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Service {
  id: string;
  nombre: string;
  tipo: ServiceType;
  descripcion: string;
  ciudad: string;
  precio: ServicePrice;
  fotos: string[];
  extras: Extra[];
  rating: number;
  reviewsCount: number;
  proveedor: ServiceProvider;
  ratingDesglose: RatingBreakdown;
  ubicacion: GeoPoint;
  trustBadges: string[];
  capacidad: number;
  amenidades: Amenidad[];
}

export interface Reservation {
  id: string;
  serviceId: string;
  userId: string;
  fecha: string;
  horario: string;
  estado: ReservationState;
  total: number;
  extras: string[];
}

export interface Review {
  id: string;
  serviceId: string;
  userId: string;
  rating: number;
  comentario: string;
  fecha: string;
  tipoEvento?: string;
}

export interface SessionData {
  user: SafeUser;
  exp: number;
}

export type SafeUser = Omit<User, "password">;

export interface SearchParams {
  tipo?: ServiceType | "todos";
  ciudad?: string;
  q?: string;
  fecha?: string;
  invitados?: number;
  precioMin?: number;
  precioMax?: number;
  amenidades?: Amenidad[];
  orden?: "relevancia" | "rating" | "precio-asc" | "precio-desc";
}

export interface ReservationInput {
  serviceId: string;
  userId: string;
  fecha: string;
  horario: string;
  extraIds: string[];
}
