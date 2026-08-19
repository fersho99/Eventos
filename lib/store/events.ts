import { useSyncExternalStore } from "react";

/**
 * Bus de eventos del store en cliente.
 * Cada escritura a localStorage notifica a los suscriptores; los componentes
 * reaccionan mediante useStoreVersion(). Evita el patrón "mounted" y los
 * re-renders en cascada, y es seguro para SSR (la versión comienza en 0).
 */

type Listener = () => void;

const listeners = new Set<Listener>();
let version = 0;

export function subscribeStore(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyStore(): void {
  version += 1;
  for (const listener of listeners) listener();
}

export function getStoreVersion(): number {
  return version;
}

export function useStoreVersion(): number {
  return useSyncExternalStore(subscribeStore, getStoreVersion, getStoreVersion);
}

/**
 * useSyncExternalStore para valores derivados de localStorage con caché
 * de snapshots (evita identidades nuevas en cada llamada).
 */
export function useLocalSnapshot<T>(get: () => T, server: T): T {
  return useSyncExternalStore(subscribeStore, get, () => server);
}