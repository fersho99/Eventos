"use client";

import { Users, CalendarCheck, Store, MessageSquare } from "lucide-react";
import { getReservations, getReviews, getServices, getUsers } from "@/lib/store/db";
import { useStoreVersion } from "@/lib/store/events";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

const STATE_TONE: Record<string, string> = {
  pendiente: "bg-secondary-container text-on-secondary-container",
  confirmada: "bg-success-container text-on-success-container",
  cancelada: "bg-error-container text-on-error-container",
};

const ROLE_LABEL: Record<string, string> = {
  usuario: "Cliente",
  proveedor: "Proveedor",
  admin: "Admin",
};

export function AdminDashboard() {
  useStoreVersion();

  const users = getUsers();
  const services = getServices();
  const reservations = getReservations();
  const reviews = getReviews();

  const stats = [
    { icon: Users, label: "Usuarios", value: users.length },
    { icon: Store, label: "Servicios", value: services.length },
    { icon: CalendarCheck, label: "Reservas", value: reservations.length },
    { icon: MessageSquare, label: "Reseñas", value: reviews.length },
  ];

  return (
    <DashboardShell
      title="Panel de administración"
      subtitle="Visión general de la plataforma FiestaExpert."
    >
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <li
            key={stat.label}
            className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5"
          >
            <stat.icon className="h-6 w-6 text-primary" aria-hidden="true" />
            <p className="mt-3 font-display text-headline-lg font-bold text-on-surface">
              {stat.value}
            </p>
            <p className="font-sans text-label-md text-on-surface-variant">{stat.label}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="admin-reservas">
          <h2 id="admin-reservas" className="mb-3 font-display text-headline-md text-on-surface">
            Reservas recientes
          </h2>
          <ul className="flex flex-col gap-3">
            {reservations.slice(0, 5).map((reservation) => (
              <li
                key={reservation.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
              >
                <div>
                  <p className="font-sans text-body-md font-medium text-on-surface">
                    {reservation.fecha} · {reservation.horario}
                  </p>
                  <p className="font-mono text-label-sm text-on-surface-muted">{reservation.id}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-sans text-label-sm font-semibold ${
                    STATE_TONE[reservation.estado] ?? "bg-surface-container-high text-on-surface"
                  }`}
                >
                  {reservation.estado}
                </span>
              </li>
            ))}
            {reservations.length === 0 ? (
              <p className="font-sans text-body-md text-on-surface-variant">Sin reservas aún.</p>
            ) : null}
          </ul>
        </section>

        <section aria-labelledby="admin-usuarios">
          <h2 id="admin-usuarios" className="mb-3 font-display text-headline-md text-on-surface">
            Usuarios
          </h2>
          <ul className="flex flex-col gap-3">
            {users.slice(0, 6).map((user) => (
              <li
                key={user.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
              >
                <div>
                  <p className="font-sans text-body-md font-medium text-on-surface">{user.nombre}</p>
                  <p className="font-sans text-label-sm text-on-surface-muted">{user.email}</p>
                </div>
                <span className="rounded-full bg-primary-container px-2.5 py-0.5 font-sans text-label-sm font-semibold text-on-primary-container">
                  {ROLE_LABEL[user.rol] ?? user.rol}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardShell>
  );
}