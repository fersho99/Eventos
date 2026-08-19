import type { SafeUser } from "@/types";
import { readRaw, removeRaw, writeRaw } from "@/lib/store/storage";
import { createTicket, isExpired, SESSION_COOKIE, SESSION_TTL_MS, type SessionTicket } from "./token";

/**
 * Persistencia de la sesión en el cliente: localStorage como fuente de verdad
 * para el UI y cookie espejo para la protección de rutas en proxy.ts.
 * Solo debe importarse desde código de cliente.
 */

const KEY_SESSION = "fiestakexpert.session";

export function readSessionSync(): SessionTicket | null {
  const raw = readRaw(KEY_SESSION);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SessionTicket;
    if (!parsed.id || !parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

/* Snapshot cacheado para useSyncExternalStore (identidad estable y no caducada). */

let sessionCache: { raw: string; value: SessionTicket | null } = {
  raw: "",
  value: null,
};

export function getSessionSnapshot(): SessionTicket | null {
  const value = readSessionSync();
  const effective = value && !isExpired(value) ? value : null;
  const raw = JSON.stringify(effective);
  if (raw !== sessionCache.raw) {
    sessionCache = { raw, value: effective };
  }
  return sessionCache.value;
}

export function persistSession(session: SessionTicket): void {
  writeRaw(KEY_SESSION, JSON.stringify(session));
  writeSessionCookie(session);
}

export async function startSession(user: SafeUser): Promise<SessionTicket> {
  const ticket = await createTicket(user, SESSION_TTL_MS);
  persistSession(ticket);
  return ticket;
}

export function clearSession(): void {
  removeRaw(KEY_SESSION);
  clearSessionCookie();
}

function writeSessionCookie(ticket: SessionTicket): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const value = encodeURIComponent(JSON.stringify(ticket));
  document.cookie = `${SESSION_COOKIE}=${value}; Path=/; Max-Age=${SESSION_TTL_MS / 1000}; SameSite=Strict${secure}`;
}

export function clearSessionCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Strict`;
}
