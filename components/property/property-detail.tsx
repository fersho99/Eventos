"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, Check, MapPin, ShieldCheck, Star, TrendingDown } from "lucide-react";
import type { RatingBreakdown, Service } from "@/types";
import { cn, formatDate, formatPrice } from "@/lib/utils";
import { getServiceById, getServiceReviews, isBelowAveragePrice } from "@/lib/store/db";
import { useStoreVersion } from "@/lib/store/events";
import { Badge } from "@/components/ui/badge";
import { CancellationPolicy } from "@/components/property/cancellation-policy";
import { LocationMap } from "@/components/property/location-map";

const RATING_CATEGORY_LABEL: Record<keyof RatingBreakdown, string> = {
  limpieza: "Limpieza",
  puntualidad: "Puntualidad",
  calidad: "Calidad del servicio",
  comunicacion: "Comunicación",
};

const TIPO_LABEL: Record<Service["tipo"], string> = {
  salon: "Salón",
  jardin: "Jardín",
  sonido: "Sonido",
  servicio: "Servicio",
};

function priceCaption(service: Service): string {
  const { modelo } = service.precio;
  if (modelo === "bloque") return "por bloque de 4 horas";
  if (modelo === "paquete") return `paquete ${service.precio.paquete ?? ""}`.trim();
  return service.precio.porPersona ? "por persona / hora" : "por hora";
}

export function PropertyDetail({ serviceId }: { serviceId: string }) {
  useStoreVersion();
  const service = getServiceById(serviceId) ?? null;
  const [activePhoto, setActivePhoto] = useState(0);

  if (!service) {
    notFound();
    return null;
  }

  const reviews = getServiceReviews(service.id);
  const photos = service.fotos.length > 0 ? service.fotos : ["/images/salon-las-palmas.svg"];
  const image = photos[Math.min(activePhoto, photos.length - 1)];
  const hasFreeExtras = service.extras.some((e) => e.precio === 0);
  const belowAverage = isBelowAveragePrice(service);

  return (
    <article className="container-page py-8">
      <Link
        href="/#explorar"
        className="mb-5 inline-flex items-center gap-1 font-sans text-label-md text-on-surface-variant transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver a resultados
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl">
            <Image
              src={image}
              alt={`Fotografía ${activePhoto + 1} de ${service.nombre}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </div>

          {photos.length > 1 ? (
            <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Galería de fotos">
              {photos.map((photo, index) => (
                <li key={photo} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActivePhoto(index)}
                    aria-current={index === activePhoto}
                    aria-label={`Ver fotografía ${index + 1} de ${service.nombre}`}
                    className={cn(
                      "relative block h-16 w-24 overflow-hidden rounded-xl border-2 transition-colors cursor-pointer",
                      index === activePhoto
                        ? "border-on-surface"
                        : "border-transparent hover:border-outline-variant"
                    )}
                  >
                    <Image
                      src={photo}
                      alt=""
                      aria-hidden="true"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{TIPO_LABEL[service.tipo]}</Badge>
              <p className="flex items-center gap-1 font-sans text-label-md text-on-surface-variant">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {service.ciudad}
              </p>
            </div>
            <h1 className="mt-3 font-display text-headline-lg text-on-surface">
              {service.nombre}
            </h1>
            <p className="mt-1 flex items-center gap-1 font-sans text-label-md text-on-surface-variant">
              <Star className="h-4 w-4 fill-primary text-primary" aria-hidden="true" />
              <span className="font-semibold text-on-surface">{service.rating.toFixed(1)}</span>
              <span>· {service.reviewsCount} reseñas</span>
              <span>· Hasta {service.capacidad} invitados</span>
            </p>
            {service.trustBadges.length > 0 || belowAverage ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {service.trustBadges.map((badge) => (
                  <li key={badge}>
                    <Badge tone="success" className="gap-1.5">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {badge}
                    </Badge>
                  </li>
                ))}
                {belowAverage ? (
                  <li>
                    <Badge tone="success" className="gap-1.5">
                      <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                      Buen precio
                    </Badge>
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>

          <section aria-labelledby="descripcion-title">
            <h2 id="descripcion-title" className="mb-2 font-display text-headline-md text-on-surface">
              Descripción
            </h2>
            <p className="font-sans text-body-md leading-7 text-on-surface-variant">
              {service.descripcion}
            </p>
          </section>

          {service.amenidades.length > 0 ? (
            <section aria-labelledby="amenidades-title">
              <h2 id="amenidades-title" className="mb-3 font-display text-headline-md text-on-surface">
                Lo que ofrece este lugar
              </h2>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {service.amenidades.map((amenidad) => (
                  <li
                    key={amenidad}
                    className="flex items-center gap-2 font-sans text-body-md text-on-surface-variant"
                  >
                    <Check className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
                    {amenidad}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {service.extras.length > 0 ? (
            <section aria-labelledby="extras-title">
              <h2 id="extras-title" className="mb-3 font-display text-headline-md text-on-surface">
                Servicios adicionales
              </h2>
              <ul className="flex flex-col gap-2">
                {service.extras.map((extra) => (
                  <li
                    key={extra.nombre}
                    className="flex items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
                  >
                    <div>
                      <p className="font-sans text-body-md font-medium text-on-surface">
                        {extra.nombre}
                      </p>
                      <p className="font-sans text-label-sm text-on-surface-muted">
                        {extra.descripcion}
                      </p>
                    </div>
                    <p className="shrink-0 font-sans text-label-md font-semibold text-on-surface">
                      {extra.precio === 0 ? "Incluido" : formatPrice(extra.precio)}
                    </p>
                  </li>
                ))}
              </ul>
              {hasFreeExtras ? (
                <p className="mt-2 font-sans text-label-sm text-on-surface-muted">
                  Los extras marcados como &quot;Incluido&quot; no tienen costo adicional.
                </p>
              ) : null}
            </section>
          ) : null}

          {reviews.length > 0 ? (
            <section aria-labelledby="calificacion-title">
              <h2 id="calificacion-title" className="mb-3 font-display text-headline-md text-on-surface">
                Calificación detallada
              </h2>
              <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {(Object.keys(RATING_CATEGORY_LABEL) as (keyof RatingBreakdown)[]).map((key) => (
                  <div key={key} className="flex items-center gap-3">
                    <dt className="w-36 shrink-0 font-sans text-label-md text-on-surface-variant">
                      {RATING_CATEGORY_LABEL[key]}
                    </dt>
                    <div
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high"
                      role="img"
                      aria-label={`${RATING_CATEGORY_LABEL[key]}: ${service.ratingDesglose[key].toFixed(1)} de 5`}
                    >
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(service.ratingDesglose[key] / 5) * 100}%` }}
                      />
                    </div>
                    <dd className="w-8 shrink-0 text-right font-sans text-label-md font-semibold text-on-surface">
                      {service.ratingDesglose[key].toFixed(1)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <section aria-labelledby="proveedor-title">
            <h2 id="proveedor-title" className="mb-3 font-display text-headline-md text-on-surface">
              Sobre el proveedor
            </h2>
            <div className="flex items-start gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-container font-display text-headline-sm font-semibold text-on-primary-container"
              >
                {service.proveedor.iniciales}
              </span>
              <div className="min-w-0">
                <p className="font-display text-body-lg font-semibold text-on-surface">
                  {service.proveedor.nombre}
                </p>
                <p className="font-sans text-label-sm text-on-surface-muted">
                  En FiestaExpert desde {service.proveedor.anioIngreso}
                </p>
                {service.proveedor.badges.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {service.proveedor.badges.map((badge) => (
                      <li key={badge}>
                        <Badge tone="neutral" className="gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {badge}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </section>

          <section aria-labelledby="resenas-title">
            <h2 id="resenas-title" className="mb-3 font-display text-headline-md text-on-surface">
              Reseñas de clientes
            </h2>
            {reviews.length === 0 ? (
              <p className="font-sans text-body-md text-on-surface-variant">
                Aún no hay reseñas para este servicio.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {reviews.map((review) => (
                  <li
                    key={review.id}
                    className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1" aria-label={`${review.rating} de 5 estrellas`}>
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className={`h-4 w-4 ${
                              index < review.rating
                                ? "fill-primary text-primary"
                                : "text-outline-variant"
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <time className="font-sans text-label-sm text-on-surface-muted">
                        {formatDate(review.fecha)}
                      </time>
                    </div>
                    {review.tipoEvento ? (
                      <Badge tone="neutral" className="mt-2">
                        {review.tipoEvento}
                      </Badge>
                    ) : null}
                    <p className="mt-2 font-sans text-body-md text-on-surface">
                      {review.comentario}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="ubicacion-title">
            <h2 id="ubicacion-title" className="mb-3 font-display text-headline-md text-on-surface">
              Dónde vas a estar
            </h2>
            <LocationMap point={service.ubicacion} label={service.nombre} />
            <p className="mt-2 flex items-center gap-1 font-sans text-label-sm text-on-surface-muted">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {service.ciudad}. La ubicación exacta se comparte al confirmar la reserva.
            </p>
          </section>

          <CancellationPolicy />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm">
            <div className="flex items-end justify-between">
              <p className="font-sans text-body-lg text-on-surface">
                <span className="text-headline-md font-semibold">
                  {formatPrice(service.precio.base)}
                </span>
                <span className="text-on-surface-variant"> {priceCaption(service)}</span>
              </p>
            </div>
            {belowAverage ? (
              <p className="mt-1 flex items-center gap-1 font-sans text-label-sm font-medium text-success">
                <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                Precio por debajo del promedio de la zona
              </p>
            ) : null}
            <p className="mt-2 font-sans text-label-sm text-on-surface-muted">
              Confirmación inmediata de disponibilidad.
            </p>
            <Link
              href={`/reservar/${service.id}`}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-primary px-6 font-sans text-label-md font-medium text-on-primary shadow-sm transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
            >
              Reservar ahora
            </Link>
            <p className="mt-3 text-center font-sans text-label-sm text-on-surface-muted">
              No pagarás nada hasta confirmar tu reserva.
            </p>
            <div className="mt-4 border-t border-outline-variant pt-4">
              <CancellationPolicy compact />
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}