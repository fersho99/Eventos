import { readRaw, writeRaw } from "@/lib/store/storage";

/**
 * Gestión del consentimiento de cookies.
 * Las cookies esenciales (sesión, tema) se usan siempre; las no esenciales
 * (analítica, personalización) quedan bloqueadas hasta que el usuario da su
 * consentimiento. Estado guardado con versión para futuras actualizaciones.
 */

export interface CookieConsent {
  essential: boolean;
  analytics: boolean;
  personalization: boolean;
  version: number;
}

export const CONSENT_KEY = "fiestakexpert.consent";
export const CONSENT_VERSION = 1;

export function defaultConsent(): CookieConsent {
  return {
    essential: true,
    analytics: false,
    personalization: false,
    version: CONSENT_VERSION,
  };
}

export function readConsent(): CookieConsent | null {
  const raw = readRaw(CONSENT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CookieConsent;
    if (parsed.version !== CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeConsent(consent: CookieConsent): void {
  writeRaw(CONSENT_KEY, JSON.stringify(consent));
}

/** Acepta todo: permite todas las cookies no esenciales. */
export function acceptAll(): CookieConsent {
  const consent: CookieConsent = {
    essential: true,
    analytics: true,
    personalization: true,
    version: CONSENT_VERSION,
  };
  writeConsent(consent);
  return consent;
}

/** Solo esenciales: bloquea analítica y personalización. */
export function acceptEssential(): CookieConsent {
  const consent = defaultConsent();
  writeConsent(consent);
  return consent;
}

export function isAnalyticsAllowed(consent: CookieConsent | null): boolean {
  return consent?.analytics === true;
}

/* Snapshot cacheado para useSyncExternalStore (identidad estable). */

let consentCache: { raw: string; value: CookieConsent | null } = {
  raw: "",
  value: null,
};

export function getConsentSnapshot(): CookieConsent | null {
  const value = readConsent();
  const raw = JSON.stringify(value);
  if (raw !== consentCache.raw) {
    consentCache = { raw, value };
  }
  return consentCache.value;
}