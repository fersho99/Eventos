"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock, Star } from "lucide-react";
import { reservationSchema } from "@/lib/validations";
import { computeTotal, createReservation, getServiceById } from "@/lib/store/db";
import { useStoreVersion } from "@/lib/store/events";
import { formatDate, formatPrice } from "@/lib/utils";
import { useAuth } from "@/lib/auth/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { CancellationPolicy } from "@/components/property/cancellation-policy";

const HORARIOS = [
  "10:00 - 14:00",
  "12:00 - 16:00",
  "14:00 - 18:00",
  "16:00 - 20:00",
  "18:00 - 22:00",
  "20:00 - 24:00",
];

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

export function ReserveForm({ serviceId }: { serviceId: string }) {
  const { user } = useAuth();
  useStoreVersion();

  const [fecha, setFecha] = useState("");
  const [horario, setHorario] = useState("");
  const [extras, setExtras] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ id: string; total: number } | null>(null);

  const service = getServiceById(serviceId) ?? null;

  const total = service ? computeTotal(service, extras) : 0;

  if (!service) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-outline-variant p-8 text-center">
        <p className="font-sans text-body-md text-on-surface-variant">
          No encontramos el servicio que buscas.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block font-sans text-label-md font-semibold text-primary hover:underline"
        >
          Volver al inicio
        </Link>
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-14 w-14 text-success" aria-hidden="true" />
        <h1 className="mt-4 font-display text-headline-lg text-on-surface">
          ¡Reserva solicitada!
        </h1>
        <p className="mt-2 font-sans text-body-md text-on-surface-variant">
          Tu solicitud con folio{" "}
          <span className="font-semibold text-on-surface">{confirmation.id}</span> se
          registró correctamente. El proveedor la confirmará pronto.
        </p>
        <dl className="mx-auto mt-6 grid max-w-sm grid-cols-1 gap-3 text-left">
          <ResumeRow label="Servicio" value={service.nombre} />
          <ResumeRow label="Fecha" value={formatDate(fecha)} />
          <ResumeRow label="Horario" value={horario} />
          <ResumeRow label="Total estimado" value={formatPrice(confirmation.total)} />
        </dl>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href={`/usuario`}
            className="flex h-11 items-center justify-center rounded-full bg-primary px-6 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container cursor-pointer"
          >
            Ver mis reservas
          </Link>
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-6 font-sans text-label-md font-medium text-on-surface transition-colors hover:bg-surface-container-low cursor-pointer"
          >
            Seguir explorando
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
        <h1 className="font-display text-headline-lg text-on-surface">Necesitas iniciar sesión</h1>
        <p className="mt-2 font-sans text-body-md text-on-surface-variant">
          Para reservar <span className="font-semibold">{service.nombre}</span>, inicia
          sesión o crea tu cuenta. Es rápido y gratuito.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/login"
            className="flex h-11 items-center justify-center rounded-full bg-primary px-6 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container cursor-pointer"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/registro"
            className="flex h-11 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-6 font-sans text-label-md font-medium text-on-surface transition-colors hover:bg-surface-container-low cursor-pointer"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
    );
  }

  const paidExtras = service.extras.filter((e) => e.precio > 0);

  function toggleExtra(nombre: string) {
    setExtras((prev) =>
      prev.includes(nombre) ? prev.filter((e) => e !== nombre) : [...prev, nombre]
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors({});
    if (!user) return;
    const parsed = reservationSchema.safeParse({
      serviceId,
      fecha,
      horario,
      extraIds: extras,
    });
    if (!parsed.success) {
      const mapped: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        mapped[String(issue.path[0] ?? "form")] = issue.message;
      }
      setErrors(mapped);
      return;
    }

    setSubmitting(true);
    const result = createReservation({
      serviceId: parsed.data.serviceId,
      userId: user.id,
      fecha: parsed.data.fecha,
      horario: parsed.data.horario,
      extraIds: parsed.data.extraIds,
    });
    setSubmitting(false);

    if (!result.ok || !result.data) {
      setErrors({ form: result.error ?? "No se pudo completar la reserva." });
      return;
    }
    setConfirmation({ id: result.data.id, total: result.data.total });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/propiedades/${service.id}`}
        className="mb-5 inline-flex items-center gap-1 font-sans text-label-md text-on-surface-variant transition-colors hover:text-primary"
      >
        Volver al servicio
      </Link>

      <div className="mb-6">
        <Badge tone="primary">Paso 1 de 1</Badge>
        <h1 className="mt-2 font-display text-headline-lg text-on-surface">Reserva tu fecha</h1>
        <p className="mt-1 font-sans text-body-md text-on-surface-variant">
          Elige cuándo y confirma tu reserva en un solo paso.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="flex flex-col gap-6 rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm">
          <section aria-labelledby="detalle-servicio">
            <h2 id="detalle-servicio" className="font-display text-headline-md text-on-surface">
              {service.nombre}
            </h2>
            <p className="mt-1 flex items-center gap-1 font-sans text-label-md text-on-surface-variant">
              <Star className="h-4 w-4 fill-primary text-primary" aria-hidden="true" />
              {service.rating.toFixed(1)} · {service.ciudad}
            </p>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              type="date"
              label="Fecha del evento"
              value={fecha}
              min={todayIso()}
              onChange={(e) => setFecha(e.target.value)}
              leftIcon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
              error={errors.fecha}
              required
            />
            <Select
              label="Horario"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              options={[{ value: "", label: "Selecciona un horario" }, ...HORARIOS.map((h) => ({ value: h, label: h }))]}
              error={errors.horario}
              required
            />
          </div>

          {paidExtras.length > 0 ? (
            <fieldset>
              <legend className="mb-3 font-display text-label-md font-semibold text-on-surface">
                Servicios adicionales (opcional)
              </legend>
              <ul className="flex flex-col gap-2">
                {paidExtras.map((extra) => (
                  <li key={extra.nombre}>
                    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-outline-variant px-4 py-3 has-[:checked]:border-primary has-[:checked]:bg-primary-container/10">
                      <span className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={extras.includes(extra.nombre)}
                          onChange={() => toggleExtra(extra.nombre)}
                          className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                        />
                        <span>
                          <span className="block font-sans text-body-md font-medium text-on-surface">
                            {extra.nombre}
                          </span>
                          <span className="block font-sans text-label-sm text-on-surface-muted">
                            {extra.descripcion}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 font-sans text-label-md font-semibold text-on-surface">
                        +{formatPrice(extra.precio)}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          ) : null}

          {errors.form ? (
            <p role="alert" className="rounded-xl bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container">
              {errors.form}
            </p>
          ) : null}

          <Button type="submit" size="lg" fullWidth loading={submitting}>
            Confirmar reserva
          </Button>
        </div>

        <aside className="h-fit rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="font-display text-headline-md text-on-surface">Resumen</h2>
          <dl className="mt-4 flex flex-col gap-3">
            <ResumeRow label="Servicio" value={service.nombre} />
            <ResumeRow
              label="Precio base"
              value={formatPrice(service.precio.base)}
            />
            {extras.length > 0 ? (
              <ResumeRow label={`Extras (${extras.length})`} value={formatPrice(total - service.precio.base)} />
            ) : null}
          </dl>
          <div className="mt-4 border-t border-outline-variant pt-4">
            <div className="flex items-center justify-between">
              <span className="font-sans text-body-md font-semibold text-on-surface">Total estimado</span>
              <span className="font-display text-headline-md font-bold text-on-surface">
                {formatPrice(total)}
              </span>
            </div>
            <p className="mt-2 flex items-center gap-1 font-sans text-label-sm text-on-surface-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              La confirmación llega en pocos minutos.
            </p>
          </div>
          <div className="mt-4 border-t border-outline-variant pt-4">
            <CancellationPolicy compact />
          </div>
        </aside>
      </form>
    </div>
  );
}

function ResumeRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="font-sans text-body-md text-on-surface-variant">{label}</dt>
      <dd className="text-right font-sans text-body-md font-medium text-on-surface">{value}</dd>
    </div>
  );
}