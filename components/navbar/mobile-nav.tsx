"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/lib/auth/use-auth";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/#explorar", label: "Explorar" },
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/registro", label: "Conviértete en anfitrión" },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container cursor-pointer"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Menu className="h-6 w-6" aria-hidden="true" />
        )}
      </button>

      {open ? (
        <nav
          id="mobile-nav-panel"
          aria-label="Navegación móvil"
          className="absolute inset-x-0 top-full z-50 border-b border-outline-variant bg-surface-container-lowest px-4 py-4 shadow-lg"
        >
          <ul className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 font-sans text-body-md text-on-surface transition-colors hover:bg-surface-container cursor-pointer"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-outline-variant pt-3">
            {user ? (
              <Link
                href={`/${user.rol}`}
                onClick={() => setOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-full bg-primary px-5 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
              >
                Ir a mi cuenta
              </Link>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex h-11 w-full items-center justify-center rounded-full bg-primary px-5 font-sans text-label-md font-medium text-on-primary transition-colors hover:bg-primary-container hover:text-on-primary-container cursor-pointer"
                >
                  Inicia sesión
                </Link>
                <Link
                  href="/registro"
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex h-11 w-full items-center justify-center rounded-full border border-outline-variant",
                    "bg-surface-container-lowest px-5 font-sans text-label-md font-medium text-on-surface",
                    "transition-colors hover:bg-surface-container-low cursor-pointer"
                  )}
                >
                  Crea tu cuenta
                </Link>
              </div>
            )}
          </div>
        </nav>
      ) : null}
    </div>
  );
}