"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Error Boundary global (App Router). Atrapa errores de render para que la
 * aplicación nunca se rompa visualmente y ofrece recarga o regreso al inicio.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("GlobalError:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center">
        <h1 className="font-display text-headline-lg text-on-surface">Algo salió mal</h1>
        <p className="mt-2 font-sans text-body-md text-on-surface-variant">
          Ocurrió un error inesperado. Intenta de nuevo; si persiste, vuelve al
          inicio.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-primary px-5 py-2.5 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-2.5 font-sans text-label-md font-medium text-on-surface transition-colors hover:bg-surface-container-low"
          >
            Ir al inicio
          </Link>
        </div>
        {error.digest ? (
          <p className="mt-4 font-mono text-label-sm text-on-surface-muted">
            Código: {error.digest}
          </p>
        ) : null}
      </div>
    </div>
  );
}