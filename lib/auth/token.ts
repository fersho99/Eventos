import type { SafeUser, UserRole } from "@/types";

/**
 * Sesión demo con token firmado y expiración controlada.
 *
 * NOTA DE SEGURIDAD: al no existir backend real, la firma vive en el cliente
 * (localStorage + cookie). No es un mecanismo criptográficamente seguro frente
 * a un atacante con acceso al dispositivo; es una mitigación para demo. Cuando
 * se migre a backend, esta lógica se reemplaza por cookies HttpOnly + SameSite
 * generadas por el servidor sin cambiar el resto de la aplicación.
 */

/**
 * El secreto se resuelve de forma perezosa (no al cargar el módulo) para que
 * su ausencia falle solo cuando realmente se firma/verifica un ticket, no al
 * importar este archivo desde código que nunca toca sesiones (p. ej. durante
 * el build o el prerender de páginas públicas).
 */
function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET ?? process.env.NEXT_PUBLIC_SESSION_SECRET;
  if (envSecret) return envSecret;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET no está configurado. Defínelo antes de desplegar a producción."
    );
  }
  return "fiestakexpert-dev-secret-solo-local";
}

export const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutos

export const SESSION_COOKIE = "fe_session";

export interface SessionTicket {
  id: string;
  nombre: string;
  email: string;
  rol: UserRole;
  verificado: boolean;
  badges: string[];
  exp: number;
  sig: string;
}

async function digest(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function toTicket(user: SafeUser, exp: number, sig: string): SessionTicket {
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    verificado: user.verificado,
    badges: user.badges,
    exp,
    sig,
  };
}

/** Crea un ticket de sesión firmado con fecha de expiración. */
export async function createTicket(
  user: SafeUser,
  ttlMs: number = SESSION_TTL_MS
): Promise<SessionTicket> {
  const exp = Date.now() + ttlMs;
  const sig = await digest(`${user.id}|${user.rol}|${exp}|${getSessionSecret()}`);
  return toTicket(user, exp, sig);
}

/** Verifica firma y expiración. Devuelve el ticket válido o null. */
export async function verifyTicket(
  ticket: Pick<SessionTicket, "id" | "rol" | "exp" | "sig"> | null | undefined
): Promise<SessionTicket | null> {
  if (!ticket || !ticket.id || !ticket.rol || !ticket.exp || !ticket.sig) {
    return null;
  }
  if (ticket.exp < Date.now()) return null;
  const expected = await digest(
    `${ticket.id}|${ticket.rol}|${ticket.exp}|${getSessionSecret()}`
  );
  if (expected !== ticket.sig) return null;
  return ticket as SessionTicket;
}

/** Verificación síncrona de solo expiración (para estado inicial del UI). */
export function isExpired(ticket: Pick<SessionTicket, "exp"> | null | undefined): boolean {
  if (!ticket?.exp) return true;
  return ticket.exp < Date.now();
}
