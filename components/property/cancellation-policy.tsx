import { ShieldCheck } from "lucide-react";

export const CANCELLATION_POLICY_POINTS = [
  "Cancelación gratuita hasta 7 días antes del evento.",
  "Entre 7 y 3 días antes, se retiene el 50% del anticipo.",
  "A menos de 3 días del evento, el anticipo no es reembolsable.",
];

export function CancellationPolicy({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="flex items-start gap-2 font-sans text-label-sm text-on-surface-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-on-surface-muted" aria-hidden="true" />
        Cancelación gratuita hasta 7 días antes del evento.
      </p>
    );
  }

  return (
    <section aria-labelledby="cancelacion-title">
      <h2 id="cancelacion-title" className="mb-3 font-display text-headline-md text-on-surface">
        Política de cancelación
      </h2>
      <ul className="flex flex-col gap-2">
        {CANCELLATION_POLICY_POINTS.map((point) => (
          <li
            key={point}
            className="flex items-start gap-2 font-sans text-body-md text-on-surface-variant"
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
    </section>
  );
}
