import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const LEGAL_LINKS = [
  { href: "/terminos", label: "Términos y condiciones" },
  { href: "/privacidad", label: "Política de privacidad" },
  { href: "/cookies", label: "Política de cookies" },
];

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/#explorar", label: "Explorar" },
  { href: "/#como-funciona", label: "Cómo funciona" },
];

export function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest">
      <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 font-sans text-body-md text-on-surface-variant">
            La manera más fácil de encontrar y reservar salones, sonido y
            animadores para tus eventos.
          </p>
        </div>

        <nav aria-label="Navegación del pie de página">
          <h3 className="mb-3 font-display text-label-md font-semibold text-on-surface">
            Navegación
          </h3>
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-sans text-body-md text-on-surface-variant transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Información legal">
          <h3 className="mb-3 font-display text-label-md font-semibold text-on-surface">
            Legal
          </h3>
          <ul className="flex flex-col gap-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-sans text-body-md text-on-surface-variant transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-outline-variant">
        <div className="container-page flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-sans text-label-sm text-on-surface-muted">
            © {new Date().getFullYear()} FiestaExpert. Todos los derechos reservados.
          </p>
          <p className="font-sans text-label-sm text-on-surface-muted">
            Hecho para celebrar.
          </p>
        </div>
      </div>
    </footer>
  );
}