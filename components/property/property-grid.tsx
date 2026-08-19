import type { Service } from "@/types";
import { SearchX } from "lucide-react";
import { PropertyCard } from "./property-card";
import { Skeleton } from "@/components/ui/badge";

export function PropertyGrid({
  services,
  className,
}: {
  services: Service[];
  className?: string;
}) {
  return (
    <ul
      className={
        className ??
        "grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 xl:grid-cols-4"
      }
    >
      {services.map((service, index) => (
        <li key={service.id}>
          <PropertyCard service={service} priority={index < 4} />
        </li>
      ))}
    </ul>
  );
}

export function PropertyGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <li key={index}>
          <div className="flex flex-col gap-2">
            <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
            <Skeleton className="h-4 w-3/4 sm:h-5" />
            <Skeleton className="h-3 w-1/3 sm:h-4" />
            <Skeleton className="h-4 w-1/2 sm:h-5" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function EmptyResults({
  onReset,
}: {
  onReset?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-16 text-center">
      <SearchX className="h-10 w-10 text-on-surface-variant" aria-hidden="true" />
      <h2 className="font-display text-headline-md text-on-surface">
        No encontramos resultados
      </h2>
      <p className="max-w-md font-sans text-body-md text-on-surface-variant">
        Prueba con otro nombre, cambia el tipo de servicio o selecciona otra
        ciudad para ver más opciones.
      </p>
      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="mt-1 rounded-full bg-primary px-5 py-2.5 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
        >
          Limpiar búsqueda
        </button>
      ) : null}
    </div>
  );
}

export function ResultsError({
  message = "Ocurrió un problema al cargar los servicios.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-error-container bg-error-container px-6 py-16 text-center">
      <h2 className="font-display text-headline-md text-on-error-container">
        Ups, algo salió mal
      </h2>
      <p className="max-w-md font-sans text-body-md text-on-error-container">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded-full bg-on-error-container px-5 py-2.5 font-sans text-label-md font-medium text-error-container transition-opacity hover:opacity-90 cursor-pointer"
        >
          Reintentar
        </button>
      ) : null}
    </div>
  );
}