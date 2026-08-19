import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/role-gate";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Panel de administración",
  description: "Administra la plataforma FiestaExpert: usuarios, servicios y reservas.",
};

export default function AdminPage() {
  return (
    <RoleGate role="admin">
      <AdminDashboard />
    </RoleGate>
  );
}