import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center">
        <SearchX className="mx-auto h-12 w-12 text-on-surface-variant" aria-hidden="true" />
        <h1 className="mt-4 font-display text-headline-lg text-on-surface">
          Página no encontrada
        </h1>
        <p className="mt-2 font-sans text-body-md text-on-surface-variant">
          La página que buscas no existe o ya fue movida.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}