import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Política de privacidad de FiestaExpert: qué datos recopilamos, cómo los usamos y tus derechos.",
};

export default function PrivacidadPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      updatedAt="1 de julio de 2026"
      intro={
        <p>
          En FiestaExpert nos tomamos en serio la privacidad de tus datos. Esta
          política explica qué información recopilamos, para qué la usamos y qué
          derechos tienes sobre ella.
        </p>
      }
      sections={[
        {
          title: "1. Datos que recopilamos",
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>Datos de cuenta: nombre, correo electrónico y rol.</li>
              <li>
                Datos de uso: servicios consultados, búsquedas y reservas realizadas.
              </li>
              <li>
                Datos técnicos: tipo de navegador, dispositivo y preferencia de tema,
                almacenados de forma local.
              </li>
            </ul>
          ),
        },
        {
          title: "2. Finalidad del tratamiento",
          body: (
            <p>
              Usamos tus datos para operar la plataforma, gestionar reservas,
              personalizar la experiencia y cumplir obligaciones legales. En ningún
              caso vendemos tus datos personales a terceros.
            </p>
          ),
        },
        {
          title: "3. Almacenamiento local",
          body: (
            <p>
              Esta versión demo guarda los datos en el almacenamiento local de tu
              navegador (localStorage) y en cookies. No se transmiten a servidores
              externos. Puedes borrarlos en cualquier momento desde la configuración
              de tu navegador.
            </p>
          ),
        },
        {
          title: "4. Tus derechos",
          body: (
            <p>
              Puedes solicitar el acceso, rectificación o eliminación de tus datos,
              así como la limitación u oposición a su tratamiento. Para ejercer
              estos derechos escríbenos a privacidad@fiestakexpert.com.
            </p>
          ),
        },
        {
          title: "5. Cambios a esta política",
          body: (
            <p>
              Notificaremos cualquier cambio material publicando la nueva versión
              en esta página con su fecha de vigencia.
            </p>
          ),
        },
      ]}
    />
  );
}