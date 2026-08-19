"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth/use-auth";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ROLE_LABEL: Record<string, string> = {
  usuario: "Mi cuenta",
  proveedor: "Mis servicios",
  admin: "Panel admin",
};

export function UserMenu({ className }: { className?: string }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        close();
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  if (!user) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Link
          href="/login"
          className="rounded-full px-3 py-2 font-sans text-label-md text-on-surface transition-colors hover:bg-surface-container cursor-pointer"
        >
          Inicia sesión
        </Link>
        <Link
          href="/registro"
          className="rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-sans text-label-md font-medium text-on-surface transition-colors hover:bg-surface-container-low cursor-pointer"
        >
          Regístrate
        </Link>
      </div>
    );
  }

  const dashboardHref = `/${user.rol}`;
  const initial = user.nombre.trim().charAt(0).toUpperCase();

  return (
    <div ref={menuRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="user-menu-dropdown"
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest py-1.5 pl-1.5 pr-3 transition-colors hover:bg-surface-container-low cursor-pointer"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-label-md font-bold text-on-primary">
          {initial}
        </span>
        <span className="hidden max-w-28 truncate font-sans text-label-md text-on-surface sm:block">
          {user.nombre.split(" ")[0]}
        </span>
        <ChevronDown
          className={cn("h-4 w-4 text-on-surface-muted transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id="user-menu-dropdown"
          role="menu"
          aria-label="Menú de usuario"
          className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-outline-variant bg-surface-container-lowest p-2 shadow-lg"
        >
          <div className="border-b border-outline-variant px-3 pb-3 pt-2">
            <p className="truncate font-sans text-label-md font-semibold text-on-surface">
              {user.nombre}
            </p>
            <p className="truncate font-sans text-label-sm text-on-surface-muted">{user.email}</p>
            <div className="mt-2">
              <Badge tone="primary">{ROLE_LABEL[user.rol] ?? user.rol}</Badge>
            </div>
          </div>
          <Link
            href={dashboardHref}
            role="menuitem"
            onClick={close}
            className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 font-sans text-label-md text-on-surface transition-colors hover:bg-surface-container cursor-pointer"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            Ir a {ROLE_LABEL[user.rol] ?? "mi cuenta"}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              logout();
              router.push("/");
            }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 font-sans text-label-md text-error transition-colors hover:bg-error-container cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      ) : null}
    </div>
  );
}