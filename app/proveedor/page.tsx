import type { Metadata } from "next";
import { RoleGate } from "@/components/dashboard/role-gate";
import { ProviderDashboard } from "@/components/proveedor/provider-dashboard";

export const metadata: Metadata = {
  title: "Mis servicios",
  description: "Publica y administra tus servicios para eventos en FiestaExpert.",
};

export default function ProveedorPage() {
  return (
    <RoleGate role="proveedor">
      <ProviderDashboard />
    </RoleGate>
  );
}