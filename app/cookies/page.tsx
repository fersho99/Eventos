import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { ConsentControls } from "@/components/cookies/consent-controls";

export const metadata: Metadata = {
  title: "Política de cookies",
  description:
    "Política de cookies de FiestaExpert: qué cookies usamos y cómo puedes controlar tu consentimiento.",
};

export default function CookiesPage() {
  return (
    <LegalPage
      title="Política de cookies"
      updatedAt="1 de julio de 2026"
      intro={
        <p>
          FiestaExpert usa cookies y almacenamiento local para que la plataforma
          funcione correctamente. Esta política explica qué tipos de cookies
          utilizamos y cómo controlarlas.
        </p>
      }
      sections={[
        {
          title: "1. Cookies esenciales",
          body: (
            <p>
              Son necesarias para el funcionamiento básico: recordar tu sesión,
              tu preferencia de tema (claro u oscuro) y tu consentimiento de
              cookies. No requieren tu autorización previa.
            </p>
          ),
        },
        {
          title: "2. Cookies no esenciales",
          body: (
            <p>
              Incluyen cookies de analítica y personalización. Solo se activan si
              nos das tu consentimiento explícito. En esta versión demo no se
              cargan scripts de terceros, pero la arquitectura mantiene este
              bloqueo hasta que autorices su uso.
            </p>
          ),
        },
        {
          title: "3. Cómo gestionar tus preferencias",
          body: (
            <p>
              Puedes aceptar todas las cookies o solo las esenciales en el aviso
              que aparece al entrar. También puedes ajustar tu elección con el
              panel inferior o desde la configuración de tu navegador.
            </p>
          ),
        },
      ]}
    >
      <ConsentControls />
    </LegalPage>
  );
}