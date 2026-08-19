"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Minus, Plus, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const MIN_GUESTS = 1;
const MAX_GUESTS = 5000;
const STEP = 5;

export function GuestCounter({
  value,
  onChange,
  className,
  compact = false,
}: {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  className?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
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

  function step(delta: number) {
    const current = value ?? MIN_GUESTS - STEP;
    const next = Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, current + delta));
    onChange(next);
  }

  const label = value ? `${value} invitado${value === 1 ? "" : "s"}` : "Invitados";

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "flex w-full items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-left font-sans text-body-md text-on-surface transition-colors cursor-pointer hover:border-outline",
          compact && "py-1.5",
          className
        )}
      >
        <Users className="h-4 w-4 shrink-0 text-on-surface-muted" aria-hidden="true" />
        <span className={cn("flex-1 truncate", !value && "text-on-surface-muted")}>{label}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-on-surface-muted" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Número de invitados"
          className="absolute left-0 top-full z-50 mt-2 w-56 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4 shadow-lg"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-sans text-body-md font-medium text-on-surface">Invitados</p>
              <p className="font-sans text-label-sm text-on-surface-muted">Número estimado</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => step(-STEP)}
                disabled={!value}
                aria-label="Reducir número de invitados"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-outline-variant text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="w-6 text-center font-sans text-body-md font-semibold text-on-surface" aria-live="polite">
                {value ?? 0}
              </span>
              <button
                type="button"
                onClick={() => step(STEP)}
                disabled={value === MAX_GUESTS}
                aria-label="Aumentar número de invitados"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-outline-variant text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="mt-4 flex justify-between border-t border-outline-variant pt-3">
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="font-sans text-label-md font-medium text-on-surface-variant underline-offset-4 hover:underline cursor-pointer"
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-primary px-4 py-1.5 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
            >
              Listo
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
