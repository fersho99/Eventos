import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/role-gate";
import { MyReservations } from "@/components/usuario/my-reservations";

export const metadata: Metadata = {
  title: "Mis reservas",
  description: "Consulta y gestiona tus reservas de FiestaExpert.",
};

export default function UsuarioPage() {
  return (
    <RoleGate role="usuario">
      <MyReservations />
    </RoleGate>
  );
}