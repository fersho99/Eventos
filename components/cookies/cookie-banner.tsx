"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { acceptAll, acceptEssential, getConsentSnapshot } from "@/lib/cookies";
import { useLocalSnapshot } from "@/lib/store/events";
import { Button } from "@/components/ui/button";

export function CookieBanner() {
  const consent = useLocalSnapshot(getConsentSnapshot, null);
  const dialogRef = useRef<HTMLElement>(null);
  const visible = consent === null;

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <aside
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-label="Aviso de cookies"
      tabIndex={-1}
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-3xl rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-xl"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
          <Cookie className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex-1">
          <h2 className="font-display text-body-lg font-semibold text-on-surface">
            Usamos cookies para mejorar tu experiencia
          </h2>
          <p className="mt-1 font-sans text-body-md text-on-surface-variant">
            Las cookies esenciales son necesarias para que la página funcione.
            Las demás (analítica y personalización) solo se activan si nos das
            tu autorización. Consulta nuestra{" "}
            <Link href="/cookies" className="font-medium text-primary underline-offset-2 hover:underline">
              política de cookies
            </Link>
            .
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button onClick={acceptAll}>Aceptar todas</Button>
            <Button variant="outline" onClick={acceptEssential}>
              Solo esenciales
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}