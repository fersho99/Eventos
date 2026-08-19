"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { AMENIDADES, type Amenidad } from "@/types";
import { cn, formatPrice } from "@/lib/utils";

export interface FiltersValue {
  precioMin?: number;
  precioMax?: number;
  amenidades: Amenidad[];
}

export function FiltersPanel({
  value,
  onApply,
  compact = false,
}: {
  value: FiltersValue;
  onApply: (value: FiltersValue) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FiltersValue>(value);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function toggleAmenidad(amenidad: Amenidad) {
    setDraft((prev) => ({
      ...prev,
      amenidades: prev.amenidades.includes(amenidad)
        ? prev.amenidades.filter((a) => a !== amenidad)
        : [...prev.amenidades, amenidad],
    }));
  }

  const activeCount =
    value.amenidades.length + (value.precioMin ? 1 : 0) + (value.precioMax ? 1 : 0);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setDraft(value);
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "flex h-11 items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 font-sans text-label-md font-medium text-on-surface transition-colors cursor-pointer hover:bg-surface-container-low",
          compact && "h-9"
        )}
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        Filtros
        {activeCount > 0 ? (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-on-primary">
            {activeCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Filtros avanzados"
          className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[90vw] rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-lg"
        >
          <div>
            <h3 className="font-display text-body-lg font-semibold text-on-surface">
              Rango de precio
            </h3>
            <div className="mt-3 flex items-center gap-3">
              <label className="flex-1">
                <span className="mb-1 block font-sans text-label-sm text-on-surface-variant">
                  Mínimo
                </span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={draft.precioMin ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      precioMin: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                  placeholder={formatPrice(0)}
                  className="h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 font-sans text-body-md text-on-surface"
                />
              </label>
              <span className="mt-5 text-on-surface-muted">–</span>
              <label className="flex-1">
                <span className="mb-1 block font-sans text-label-sm text-on-surface-variant">
                  Máximo
                </span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={draft.precioMax ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      precioMax: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                  placeholder={formatPrice(50000)}
                  className="h-10 w-full rounded-lg border border-outline-variant bg-surface px-3 font-sans text-body-md text-on-surface"
                />
              </label>
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className="font-display text-body-lg font-semibold text-on-surface">
              Amenidades
            </legend>
            <ul className="mt-3 flex flex-col gap-2">
              {AMENIDADES.map((amenidad) => (
                <li key={amenidad}>
                  <label className="flex cursor-pointer items-center gap-2 font-sans text-body-md text-on-surface">
                    <input
                      type="checkbox"
                      checked={draft.amenidades.includes(amenidad)}
                      onChange={() => toggleAmenidad(amenidad)}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    {amenidad}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          <div className="mt-5 flex justify-between border-t border-outline-variant pt-4">
            <button
              type="button"
              onClick={() => {
                const cleared: FiltersValue = { amenidades: [] };
                setDraft(cleared);
                onApply(cleared);
              }}
              className="font-sans text-label-md font-medium text-on-surface-variant underline-offset-4 hover:underline cursor-pointer"
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={() => {
                onApply(draft);
                setOpen(false);
              }}
              className="rounded-full bg-primary px-5 py-2 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
            >
              Aplicar filtros
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
