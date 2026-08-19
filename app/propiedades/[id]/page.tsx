import type { Metadata } from "next";
import { PropertyDetail } from "@/components/property/property-detail";

export const metadata: Metadata = {
  title: "Detalle del servicio",
  description: "Consulta fotos, precios, servicios adicionales y reseñas del lugar o proveedor.",
};

export default async function PropiedadPage({ params }: PageProps<"/propiedades/[id]">) {
  const { id } = await params;
  return <PropertyDetail serviceId={id} />;
}