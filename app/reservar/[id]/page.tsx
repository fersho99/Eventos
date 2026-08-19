import type { Metadata } from "next";
import { ReserveForm } from "@/components/reserve/reserve-form";

export const metadata: Metadata = {
  title: "Reserva tu fecha",
  description: "Selecciona fecha, horario y servicios adicionales para confirmar tu reserva.",
};

export default async function ReservarPage({ params }: PageProps<"/reservar/[id]">) {
  const { id } = await params;
  return (
    <div className="container-page py-10">
      <ReserveForm serviceId={id} />
    </div>
  );
}