"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { Amenidad, SearchParams } from "@/types";
import { searchSchema, type SearchInput } from "@/lib/validations";
import { searchServices } from "@/lib/store/db";
import { useStoreVersion } from "@/lib/store/events";
import { EmptyResults, PropertyGrid } from "@/components/property/property-grid";

function parseSearchParams(params: URLSearchParams): SearchInput {
  const raw: SearchParams = {
    q: params.get("q") ?? "",
    tipo: (params.get("tipo") as SearchParams["tipo"]) ?? "todos",
    ciudad: params.get("ciudad") ?? "",
    fecha: params.get("fecha") ?? "",
    invitados: params.get("invitados") ? Number(params.get("invitados")) : undefined,
    precioMin: params.get("precioMin") ? Number(params.get("precioMin")) : undefined,
    precioMax: params.get("precioMax") ? Number(params.get("precioMax")) : undefined,
    amenidades: (params.get("amenidades")?.split(",").filter(Boolean) as Amenidad[]) ?? [],
    orden: (params.get("orden") as SearchParams["orden"]) ?? "relevancia",
  };
  const result = searchSchema.safeParse(raw);
  return result.success ? result.data : searchSchema.parse({});
}

export function HomeClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useStoreVersion();
  const search = parseSearchParams(new URLSearchParams(searchParams.toString()));
  const services = searchServices(search);

  function resetSearch() {
    router.replace("/", { scroll: false });
  }

  const resultsLabel = `${services.length} ${
    services.length === 1 ? "resultado" : "resultados"
  }`;

  return (
    <>
      <section className="py-6 md:py-12">
        <div className="max-w-3xl">
          <h1 className="font-display text-headline-lg text-on-surface md:text-display-lg">
            Tu evento perfecto empieza aquí
          </h1>
          <p className="mt-2 max-w-xl font-sans text-body-md text-on-surface-variant md:mt-3 md:text-body-lg">
            Salones, jardines, sonido y animadores cerca de ti. Busca, compara y
            reserva en solo tres clics.
          </p>
        </div>
      </section>

      <section id="explorar" className="scroll-mt-24">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-headline-lg text-on-surface">Explora servicios</h2>
            <p className="font-sans text-body-md text-on-surface-variant">
              Encuentra el espacio o proveedor perfecto para tu evento.
            </p>
          </div>
          <p className="font-sans text-label-md text-on-surface-variant" aria-live="polite">
            {resultsLabel}
          </p>
        </div>

        {services.length === 0 ? (
          <EmptyResults onReset={resetSearch} />
        ) : (
          <PropertyGrid services={services} />
        )}
      </section>
    </>
  );
}