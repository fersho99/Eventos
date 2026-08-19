"use client";

import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import type { ReservationState } from "@/types";
import { getReservationsByUser, getServiceById, setReservationState } from "@/lib/store/db";
import { useStoreVersion } from "@/lib/store/events";
import { formatDate, formatPrice } from "@/lib/utils";
import { useAuth } from "@/lib/auth/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

const STATE_META: Record<ReservationState, { label: string; tone: "warning" | "success" | "error" }> = {
  pendiente: { label: "Pendiente", tone: "warning" },
  confirmada: { label: "Confirmada", tone: "success" },
  cancelada: { label: "Cancelada", tone: "error" },
};

export function MyReservations() {
  const { user } = useAuth();
  useStoreVersion();

  const reservations = user ? getReservationsByUser(user.id) : [];

  function cancel(id: string) {
    if (!user) return;
    setReservationState(id, "cancelada");
  }

  return (
    <DashboardShell
      title="Mis reservas"
      subtitle="Consulta el estado y gestiona tus reservaciones."
    >
      {reservations.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-16 text-center">
          <h2 className="font-display text-headline-md text-on-surface">
            Aún no tienes reservas
          </h2>
          <p className="max-w-md font-sans text-body-md text-on-surface-variant">
            Explora los servicios disponibles y reserva tu primer evento en menos
            de un minuto.
          </p>
          <Link
            href="/#explorar"
            className="mt-1 rounded-full bg-primary px-5 py-2.5 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
          >
            Explorar servicios
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {reservations.map((reservation) => {
            const service = getServiceById(reservation.serviceId);
            const meta = STATE_META[reservation.estado];
            return (
              <li
                key={reservation.id}
                className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-body-lg font-semibold text-on-surface">
                      {service?.nombre ?? "Servicio eliminado"}
                    </h2>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-label-md text-on-surface-variant">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                      {formatDate(reservation.fecha)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      {reservation.horario}
                    </span>
                    {service ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        {service.ciudad}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-2 font-sans text-body-md text-on-surface">
                    Folio: <span className="font-mono text-label-md">{reservation.id}</span>
                    <span className="ml-3 font-semibold">{formatPrice(reservation.total)}</span>
                  </p>
                </div>
                {reservation.estado !== "cancelada" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => cancel(reservation.id)}
                  >
                    Cancelar reserva
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </DashboardShell>
  );
}