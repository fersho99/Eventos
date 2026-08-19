import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description:
    "Términos y condiciones de uso de la plataforma FiestaExpert para la reserva de servicios para eventos.",
};

export default function TerminosPage() {
  return (
    <LegalPage
      title="Términos y condiciones de uso"
      updatedAt="1 de julio de 2026"
      intro={
        <p>
          Estos términos regulan el acceso y uso de la plataforma FiestaExpert,
          que conecta a organizadores de eventos con proveedores de salones,
          sonido y servicios. Al utilizar la plataforma aceptas estos términos
          en su totalidad.
        </p>
      }
      sections={[
        {
          title: "1. Descripción del servicio",
          body: (
            <p>
              FiestaExpert es un directorio y sistema de reservas que permite a
              los usuarios buscar proveedores, comparar precios y calificaciones
              y generar solicitudes de reserva. La plataforma actúa como
              intermediaria tecnológica; la contratación final del servicio se
              realiza directamente entre el organizador y el proveedor.
            </p>
          ),
        },
        {
          title: "2. Cuentas de usuario",
          body: (
            <p>
              Para reservar o publicar servicios debes crear una cuenta con
              información veraz. Eres responsable de mantener la confidencialidad
              de tu acceso y de todas las actividades que ocurran con tu cuenta.
              Podemos suspender cuentas que infrinjan estos términos o la ley
              aplicable.
            </p>
          ),
        },
        {
          title: "3. Responsabilidades del proveedor",
          body: (
            <p>
              Los proveedores se comprometen a describir sus servicios de forma
              veraz, respetar los precios publicados y cumplir los compromisos
              adquiridos en las reservas confirmadas. FiestaExpert puede retirar
              publicaciones que incumplan esta obligación.
            </p>
          ),
        },
        {
          title: "4. Pagos y cancelaciones",
          body: (
            <p>
              Las condiciones de pago y cancelación se acuerdan entre el
              organizador y el proveedor al confirmar cada reserva. Recomendamos
              documentar por escrito el alcance del servicio, montos y fechas
              antes del evento.
            </p>
          ),
        },
        {
          title: "5. Limitación de responsabilidad",
          body: (
            <p>
              La plataforma no es responsable por la ejecución de los servicios,
              ni por daños derivados de la relación entre organizadores y
              proveedores. En la medida máxima permitida por la ley, la
              responsabilidad de FiestaExpert se limita a las comisiones
              efectivamente cobradas por el uso del servicio.
            </p>
          ),
        },
        {
          title: "6. Cambios a estos términos",
          body: (
            <p>
              Podemos actualizar estos términos cuando sea necesario. Las
              modificaciones se publicarán en esta página con su fecha de
              vigencia. El uso continuado de la plataforma tras un cambio
              implica su aceptación.
            </p>
          ),
        },
      ]}
    />
  );
}