import { notifyStore } from "./events";

/**
 * Acceso seguro a localStorage con fallback en memoria.
 * Si el navegador bloquea el storage (file://, modo estricto, ventanas privadas),
 * la aplicación opera en memoria sin errores de consola.
 */

const memory = new Map<string, string>();
let storage: Storage | null = null;
let persistent = true;

try {
  storage = typeof window !== "undefined" ? window.localStorage : null;
} catch {
  storage = null;
  persistent = false;
}

function enterMemoryFallback(): void {
  persistent = false;
  storage = null;
}

export function readRaw(key: string): string | null {
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      enterMemoryFallback();
    }
  }
  return memory.has(key) ? memory.get(key)! : null;
}

export function writeRaw(key: string, value: string): void {
  if (storage) {
    try {
      storage.setItem(key, value);
    } catch {
      enterMemoryFallback();
    }
  } else {
    memory.set(key, value);
  }
  notifyStore();
}

export function removeRaw(key: string): void {
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      enterMemoryFallback();
    }
  } else {
    memory.delete(key);
  }
  notifyStore();
}

export function isPersistent(): boolean {
  return persistent;
}

export function readArray<T>(key: string): T[] {
  const raw = readRaw(key);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function saveArray<T>(key: string, items: T[]): void {
  writeRaw(key, JSON.stringify(items));
}