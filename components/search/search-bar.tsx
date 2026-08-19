"use client";

import { useId, useState, type FormEvent } from "react";
import { CalendarDays, Search } from "lucide-react";
import type { SearchParams } from "@/types";
import { searchSchema, type SearchInput } from "@/lib/validations";
import { getUniqueCiudades } from "@/lib/store/db";
import { cn, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { GuestCounter } from "@/components/search/guest-counter";
import { FiltersPanel, type FiltersValue } from "@/components/search/filters-panel";

const TIPO_OPTIONS = [
  { value: "todos", label: "Todos los servicios" },
  { value: "salon", label: "Salones" },
  { value: "jardin", label: "Jardines" },
  { value: "sonido", label: "Sonido" },
  { value: "servicio", label: "Servicios" },
];

export function SearchBar({
  value,
  onChange,
  variant = "full",
}: {
  value: SearchInput;
  onChange: (value: SearchInput) => void;
  variant?: "full" | "compact";
}) {
  const [error, setError] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const ciudades = getUniqueCiudades();
  const panelId = useId();
  const compact = variant === "compact";

  const ciudadOptions = [
    { value: "", label: "Cualquier lugar" },
    ...ciudades.map((ciudad) => ({ value: ciudad, label: ciudad })),
  ];

  function commit(patch: Partial<SearchInput>) {
    const result = searchSchema.safeParse({ ...value, ...patch });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Revisa los campos de búsqueda.");
      return;
    }
    setError(null);
    onChange(result.data);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = searchSchema.safeParse(value);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Revisa los campos de búsqueda.");
      return;
    }
    setError(null);
    onChange(result.data);
    setMobileOpen(false);
  }

  const fieldClass = compact ? "py-1.5" : undefined;

  const tipoLabel =
    value.tipo !== "todos"
      ? TIPO_OPTIONS.find((o) => o.value === value.tipo)?.label ?? "Cualquier tipo"
      : "Cualquier tipo";
  const ciudadLabel = value.ciudad || "Cualquier lugar";
  const fechaLabel = value.fecha ? formatDate(value.fecha) : "Cualquier fecha";
  const invitadosLabel = value.invitados ? `${value.invitados} invitados` : null;
  const pillLabel = ciudadLabel !== "Cualquier lugar" ? ciudadLabel : "Comienza a explorar";
  const pillSubtitle = [fechaLabel, tipoLabel, invitadosLabel].filter(Boolean).join(" · ");

  const filtersValue: FiltersValue = {
    precioMin: value.precioMin,
    precioMax: value.precioMax,
    amenidades: value.amenidades ?? [],
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm transition-all duration-300",
        compact ? "p-1 lg:rounded-full" : "p-2 md:p-3"
      )}
      aria-label="Buscar servicios para tu evento"
    >
      <button
        type="button"
        onClick={() => setMobileOpen((open) => !open)}
        aria-expanded={mobileOpen}
        aria-controls={panelId}
        className="flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-left cursor-pointer sm:hidden"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-on-surface">
          <Search className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-sans text-body-md font-medium text-on-surface">
            {pillLabel}
          </span>
          <span className="block truncate font-sans text-label-sm text-on-surface-muted">
            {pillSubtitle}
          </span>
        </span>
      </button>

      <div
        id={panelId}
        className={cn(
          "grid grid-cols-1 gap-1.5",
          mobileOpen ? "mt-2 grid" : "hidden",
          compact
            ? "xl:grid xl:mt-0 xl:grid-cols-[minmax(130px,160px)_minmax(140px,180px)_minmax(140px,170px)_minmax(0,1fr)_auto_auto]"
            : "sm:grid sm:mt-0 lg:grid-cols-[minmax(140px,180px)_minmax(150px,200px)_minmax(150px,190px)_minmax(0,1fr)_auto_auto]"
        )}
      >
        <Input
          type="date"
          value={value.fecha ?? ""}
          onChange={(e) => commit({ fecha: e.target.value })}
          min={new Date().toISOString().slice(0, 10)}
          aria-label="Fecha del evento"
          leftIcon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          className={fieldClass}
        />
        <Select
          value={value.tipo}
          onChange={(e) => commit({ tipo: e.target.value as SearchParams["tipo"] })}
          options={TIPO_OPTIONS}
          aria-label="Tipo de servicio"
          className={fieldClass}
        />
        <GuestCounter
          value={value.invitados}
          onChange={(invitados) => commit({ invitados })}
          compact={compact}
        />
        <Select
          value={value.ciudad}
          onChange={(e) => commit({ ciudad: e.target.value })}
          options={ciudadOptions}
          aria-label="Lugar"
          className={fieldClass}
        />
        <FiltersPanel
          value={filtersValue}
          onApply={(next) =>
            commit({ precioMin: next.precioMin, precioMax: next.precioMax, amenidades: next.amenidades })
          }
          compact={compact}
        />
        <Button type="submit" fullWidth className={compact ? "h-9" : "md:h-12"}>
          <Search className="h-4 w-4" aria-hidden="true" />
          Buscar
        </Button>
        {error ? (
          <p role="alert" className="font-sans text-label-sm text-error sm:col-span-full">
            {error}
          </p>
        ) : null}
        {mobileOpen ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="font-sans text-label-md font-medium text-on-surface-variant underline-offset-4 hover:underline cursor-pointer sm:hidden"
          >
            Cerrar búsqueda
          </button>
        ) : null}
      </div>
    </form>
  );
}
