import { z } from "zod";
import { AMENIDADES, PRICE_MODELS, RESERVATION_STATES, SERVICE_TYPES, USER_ROLES } from "@/types";

/**
 * Esquemas Zod compartidos por el cliente y (donde exista backend) el servidor.
 * Validación estricta de todos los formularios de la aplicación.
 */

export const loginSchema = z.object({
  email: z
    .string({ message: "Ingresa tu correo electrónico." })
    .trim()
    .toLowerCase()
    .min(1, "Ingresa tu correo electrónico.")
    .email("El correo no tiene un formato válido."),
  password: z
    .string({ message: "Ingresa tu contraseña." })
    .min(1, "Ingresa tu contraseña.")
    .min(6, "La contraseña debe tener al menos 6 caracteres."),
});

export const registerSchema = z.object({
  nombre: z
    .string({ message: "Ingresa tu nombre." })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(80, "El nombre no puede superar los 80 caracteres."),
  email: z
    .string({ message: "Ingresa tu correo electrónico." })
    .trim()
    .toLowerCase()
    .min(1, "Ingresa tu correo electrónico.")
    .email("El correo no tiene un formato válido."),
  password: z
    .string({ message: "Crea una contraseña." })
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .max(128, "La contraseña no puede superar los 128 caracteres."),
  rol: z.enum(USER_ROLES, {
    message: "Selecciona un rol válido.",
  }),
});

export const searchSchema = z.object({
  q: z.string().trim().max(100, "La búsqueda es demasiado larga.").optional().default(""),
  tipo: z.enum(["todos", ...SERVICE_TYPES]).optional().default("todos"),
  ciudad: z.string().trim().max(60).optional().default(""),
  fecha: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.")
    .optional()
    .or(z.literal(""))
    .default(""),
  invitados: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
    z
      .number()
      .int()
      .min(1, "Debe ser al menos 1 invitado.")
      .max(5000, "Cifra de invitados demasiado alta.")
      .optional()
  ),
  precioMin: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
    z.number().nonnegative().max(10_000_000).optional()
  ),
  precioMax: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
    z.number().positive().max(10_000_000).optional()
  ),
  amenidades: z.array(z.enum(AMENIDADES)).optional().default([]),
  orden: z
    .enum(["relevancia", "rating", "precio-asc", "precio-desc"])
    .optional()
    .default("relevancia"),
});

export const reservationSchema = z
  .object({
    serviceId: z.string().min(1, "Falta el servicio a reservar."),
    fecha: z.string().min(1, "Selecciona una fecha.").regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
    horario: z.string().min(1, "Selecciona un horario.").max(20, "Horario inválido."),
    extraIds: z.array(z.string()).default([]),
  })
  .refine((data) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = new Date(`${data.fecha}T00:00:00`);
    return chosen >= today;
  }, "La fecha no puede ser anterior a hoy.");

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Selecciona al menos 1 estrella.").max(5, "El rating máximo es 5."),
  comentario: z.string().trim().min(3, "Cuéntanos un poco más.").max(500, "El comentario no puede superar los 500 caracteres."),
});

export const serviceSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres.").max(80),
  tipo: z.enum(SERVICE_TYPES),
  descripcion: z.string().trim().min(10, "La descripción debe tener al menos 10 caracteres.").max(1000),
  ciudad: z.string().trim().min(2).max(60),
  precio: z.object({
    modelo: z.enum(PRICE_MODELS),
    base: z.coerce.number().positive("El precio debe ser mayor a 0.").max(10_000_000),
    horaExtra: z.coerce.number().nonnegative().optional(),
    paquete: z.string().trim().max(40).optional(),
    porPersona: z.boolean().optional(),
  }),
  extras: z
    .array(
      z.object({
        nombre: z.string().trim().min(2).max(60),
        descripcion: z.string().trim().max(200),
        precio: z.coerce.number().nonnegative(),
      })
    )
    .max(20),
});

export const reservationStateSchema = z.enum(RESERVATION_STATES);

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type ReservationInputZ = z.infer<typeof reservationSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;

/** Convierte el resultado de ZodError en un mapa campo -> mensaje. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
