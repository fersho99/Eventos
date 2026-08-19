import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarCheck, Search, Sparkles } from "lucide-react";
import { HomeClient } from "@/components/home/home-client";
import { PropertyGridSkeleton } from "@/components/property/property-grid";

export const metadata: Metadata = {
  title: "FiestaExpert - Reserva salones, sonido y animadores",
  description:
    "Encuentra salones, equipos de sonido y animadores profesionales cerca de ti. Busca, compara y reserva tu evento en solo tres clics.",
};

const STEPS = [
  {
    icon: Search,
    title: "1. Busca",
    text: "Escribe lo que necesitas: un salón, sonido o un animador. Usa los filtros para afinar los resultados.",
  },
  {
    icon: Sparkles,
    title: "2. Compara",
    text: "Revisa fotos, precios y calificaciones reales de otros clientes para elegir con confianza.",
  },
  {
    icon: CalendarCheck,
    title: "3. Reserva",
    text: "Selecciona fecha y horario, confirma tu reserva y recibe tu confirmación al instante.",
  },
];

export default function HomePage() {
  return (
    <>
      <div className="container-page flex flex-col gap-12 pb-16 md:gap-16">
        <Suspense
          fallback={
            <>
              <section className="py-8 md:py-12">
                <div className="mb-6 flex max-w-3xl flex-col gap-3">
                  <div className="h-12 w-11/12 animate-pulse rounded-xl bg-surface-container-high" />
                  <div className="h-6 w-2/3 animate-pulse rounded-xl bg-surface-container-high" />
                </div>
              </section>
              <section className="scroll-mt-24">
                <div className="mb-6 flex flex-col gap-2">
                  <div className="h-8 w-56 animate-pulse rounded-lg bg-surface-container-high" />
                  <div className="h-5 w-72 animate-pulse rounded-lg bg-surface-container-high" />
                </div>
                <PropertyGridSkeleton count={8} />
              </section>
            </>
          }
        >
          <HomeClient />
        </Suspense>

        <section id="como-funciona" aria-labelledby="como-funciona-title" className="scroll-mt-24">
          <h2 id="como-funciona-title" className="mb-8 font-display text-headline-lg text-on-surface">
            ¿Cómo funciona?
          </h2>
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.title}
                className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6"
              >
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container">
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-body-lg font-semibold text-on-surface">
                  {step.title}
                </h3>
                <p className="mt-1 font-sans text-body-md text-on-surface-variant">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}