"use client";

import { acceptAll, acceptEssential, getConsentSnapshot } from "@/lib/cookies";
import { useLocalSnapshot } from "@/lib/store/events";
import { Button } from "@/components/ui/button";

export function ConsentControls() {
  const consent = useLocalSnapshot(getConsentSnapshot, null);

  return (
    <div className="mt-6 rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
      <h2 className="font-display text-headline-md text-on-surface">Configura tu consentimiento</h2>
      <p className="mt-2 font-sans text-body-md text-on-surface-variant">
        Estado actual:{" "}
        <span className="font-semibold text-on-surface">
          {consent ? "consentimiento guardado" : "sin respuesta aún"}
        </span>
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button onClick={acceptAll}>Aceptar todas</Button>
        <Button variant="outline" onClick={acceptEssential}>
          Solo esenciales
        </Button>
      </div>
      {consent ? (
        <p className="mt-4 font-sans text-label-sm text-on-surface-muted" role="status">
          Tu elección quedó registrada en este navegador.
        </p>
      ) : null}
    </div>
  );
}