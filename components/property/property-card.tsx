"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin, Star, TrendingDown } from "lucide-react";
import type { Service } from "@/types";
import { isBelowAveragePrice } from "@/lib/store/db";
import { Badge } from "@/components/ui/badge";
import { cn, formatPrice } from "@/lib/utils";

const TIPO_LABEL: Record<Service["tipo"], string> = {
  salon: "Salón",
  jardin: "Jardín",
  sonido: "Sonido",
  servicio: "Servicio",
};

function priceCaption(service: Service): string {
  const { modelo } = service.precio;
  if (modelo === "bloque") return "por bloque de 4 horas";
  if (modelo === "paquete") return "por paquete";
  return service.precio.porPersona ? "por persona / hora" : "por hora";
}

export function PropertyCard({
  service,
  priority = false,
  className,
}: {
  service: Service;
  priority?: boolean;
  className?: string;
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const photos = service.fotos.length > 0 ? service.fotos : ["/images/salon-las-palmas.svg"];
  const image = photos[photoIndex] ?? photos[0];
  const belowAverage = isBelowAveragePrice(service);

  function goTo(event: React.MouseEvent, index: number) {
    event.preventDefault();
    event.stopPropagation();
    setPhotoIndex(index);
  }

  function step(event: React.MouseEvent, delta: number) {
    event.preventDefault();
    event.stopPropagation();
    setPhotoIndex((prev) => (prev + delta + photos.length) % photos.length);
  }

  return (
    <Link
      href={`/propiedades/${service.id}`}
      className={cn(
        "group flex flex-col rounded-2xl focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        <Image
          src={image}
          alt={`Fotografía ${photoIndex + 1} de ${service.nombre}`}
          fill
          priority={priority}
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1 sm:left-3 sm:top-3">
          {service.trustBadges[0] ? (
            <Badge
              tone="neutral"
              className="max-w-[9.5rem] px-2 py-0.5 text-[11px] backdrop-blur-sm sm:max-w-none sm:px-2.5 sm:py-0.5 sm:text-label-sm"
            >
              <span className="truncate">{service.trustBadges[0]}</span>
            </Badge>
          ) : (
            <Badge tone="primary" className="px-2 py-0.5 text-[11px] backdrop-blur-sm sm:px-2.5 sm:py-0.5 sm:text-label-sm">
              {TIPO_LABEL[service.tipo]}
            </Badge>
          )}
          {belowAverage ? (
            <Badge tone="success" className="gap-1 px-2 py-0.5 text-[11px] backdrop-blur-sm sm:px-2.5 sm:py-0.5 sm:text-label-sm">
              <TrendingDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              Buen precio
            </Badge>
          ) : null}
        </div>
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-surface-container-lowest/90 px-2 py-0.5 font-sans text-[11px] font-semibold text-on-surface sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-label-sm">
          <Star className="h-3 w-3 fill-primary text-primary sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          <span>{service.rating.toFixed(1)}</span>
          <span className="hidden font-normal text-on-surface-muted sm:inline">
            ({service.reviewsCount})
          </span>
        </div>

        {photos.length > 1 ? (
          <>
            <button
              type="button"
              onClick={(e) => step(e, -1)}
              aria-label="Foto anterior"
              className="absolute left-1.5 top-1/2 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-surface-container-lowest cursor-pointer sm:flex"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => step(e, 1)}
              aria-label="Foto siguiente"
              className="absolute right-1.5 top-1/2 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/90 text-on-surface opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-surface-container-lowest cursor-pointer sm:flex"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/10 px-1.5 py-1 backdrop-blur-sm">
              {photos.map((photo, index) => (
                <button
                  key={photo + index}
                  type="button"
                  onClick={(e) => goTo(e, index)}
                  aria-label={`Ver fotografía ${index + 1}`}
                  aria-current={index === photoIndex}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-all cursor-pointer",
                    index === photoIndex ? "w-3 bg-white" : "bg-white/60"
                  )}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-0.5 px-0.5 pt-2 sm:gap-1 sm:pt-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-display text-label-lg font-semibold text-on-surface sm:text-body-lg">
            {service.nombre}
          </h3>
        </div>
        <p className="flex items-center gap-1 font-sans text-label-sm text-on-surface-variant">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{service.ciudad}</span>
        </p>
        <p className="mt-0.5 font-sans text-label-md text-on-surface sm:mt-1 sm:text-body-md">
          <span className="font-semibold">{formatPrice(service.precio.base)}</span>
          <span className="hidden text-on-surface-muted sm:inline"> {priceCaption(service)}</span>
        </p>
      </div>
    </Link>
  );
}
