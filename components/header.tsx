"use client";

import { Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Globe,
  HelpCircle,
  LayoutGrid,
  Sparkles,
  TreePalm,
  Volume2,
} from "lucide-react";
import type { Amenidad, SearchParams } from "@/types";
import { searchSchema, type SearchInput } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { UserMenu } from "@/components/navbar/user-menu";
import { MobileNav } from "@/components/navbar/mobile-nav";
import { SearchBar } from "@/components/search/search-bar";

const SCROLL_THRESHOLD = 80;

interface ModuleDef {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  preset: Partial<SearchInput>;
}

const MODULES: ModuleDef[] = [
  { id: "todos", label: "Todo", icon: LayoutGrid, preset: { tipo: "todos", q: "" } },
  { id: "salones", label: "Salones", icon: Building2, preset: { tipo: "salon", q: "" } },
  { id: "jardines", label: "Jardines", icon: TreePalm, preset: { tipo: "jardin", q: "" } },
  { id: "experiencias", label: "Experiencias", icon: Sparkles, preset: { tipo: "servicio", q: "" } },
  { id: "sonidos", label: "Sonidos", icon: Volume2, preset: { tipo: "sonido", q: "" } },
];

function parseSearchParams(params: URLSearchParams): SearchInput {
  const raw: SearchParams = {
    q: params.get("q") ?? "",
    tipo: (params.get("tipo") as SearchParams["tipo"]) ?? "todos",
    ciudad: params.get("ciudad") ?? "",
    fecha: params.get("fecha") ?? "",
    invitados: params.get("invitados") ? Number(params.get("invitados")) : undefined,
    precioMin: params.get("precioMin") ? Number(params.get("precioMin")) : undefined,
    precioMax: params.get("precioMax") ? Number(params.get("precioMax")) : undefined,
    amenidades: (params.get("amenidades")?.split(",").filter(Boolean) as Amenidad[]) ?? [],
    orden: (params.get("orden") as SearchParams["orden"]) ?? "relevancia",
  };
  const result = searchSchema.safeParse(raw);
  return result.success ? result.data : searchSchema.parse({});
}

function toQuery(next: SearchInput): string {
  const sp = new URLSearchParams();
  if (next.q) sp.set("q", next.q);
  if (next.tipo && next.tipo !== "todos") sp.set("tipo", next.tipo);
  if (next.ciudad) sp.set("ciudad", next.ciudad);
  if (next.fecha) sp.set("fecha", next.fecha);
  if (next.invitados) sp.set("invitados", String(next.invitados));
  if (next.precioMin) sp.set("precioMin", String(next.precioMin));
  if (next.precioMax) sp.set("precioMax", String(next.precioMax));
  if (next.amenidades && next.amenidades.length > 0) sp.set("amenidades", next.amenidades.join(","));
  if (next.orden && next.orden !== "relevancia") sp.set("orden", next.orden);
  return sp.toString();
}

function activeModuleId(search: SearchInput): string {
  if (search.tipo === "sonido") return "sonidos";
  if (search.tipo === "servicio") return "experiencias";
  if (search.tipo === "jardin") return "jardines";
  if (search.tipo === "salon") return "salones";
  return "todos";
}

export function Header() {
  return (
    <Suspense fallback={<HeaderFallback />}>
      <HeaderInner />
    </Suspense>
  );
}

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:flex" />
          <UserMenu className="hidden sm:flex" />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

function HeaderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [compact, setCompact] = useState(false);
  const [popover, setPopover] = useState<"lang" | "help" | null>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const langButtonRef = useRef<HTMLButtonElement>(null);
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const lastOpenedRef = useRef<"lang" | "help" | null>(null);

  const search = parseSearchParams(new URLSearchParams(searchParams.toString()));
  const activeModule = activeModuleId(search);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setCompact(window.scrollY > SCROLL_THRESHOLD);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    requestAnimationFrame(onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!popover) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      const inside =
        langRef.current?.contains(target) || helpRef.current?.contains(target);
      if (!inside) setPopover(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPopover(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [popover]);

  useEffect(() => {
    if (popover) {
      lastOpenedRef.current = popover;
      const menu = popover === "lang" ? langRef.current : helpRef.current;
      const firstItem = menu?.querySelector<HTMLElement>("[role^='menuitem']");
      firstItem?.focus();
      return;
    }
    if (lastOpenedRef.current === "lang") langButtonRef.current?.focus();
    if (lastOpenedRef.current === "help") helpButtonRef.current?.focus();
    lastOpenedRef.current = null;
  }, [popover]);

  function commitSearch(next: SearchInput) {
    const qs = toQuery(next);
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  }

  function selectModule(module: ModuleDef) {
    setPopover(null);
    commitSearch({ ...search, ...module.preset });
  }

  const actionButtonClass =
    "flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors hover:bg-surface-container-low cursor-pointer";

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <div
        className={cn(
          "container-page transition-[padding] duration-300",
          compact ? "py-2" : "py-3"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <Logo className="shrink-0" />

          <div className="flex items-center gap-1 sm:gap-1.5">
            <Link
              href="/registro"
              className="hidden rounded-full px-3 py-2 font-sans text-label-md font-medium text-on-surface transition-colors hover:bg-surface-container lg:inline-flex cursor-pointer"
            >
              Conviértete en anfitrión
            </Link>

            <div ref={langRef} className="relative">
              <button
                ref={langButtonRef}
                type="button"
                onClick={() => setPopover(popover === "lang" ? null : "lang")}
                aria-expanded={popover === "lang"}
                aria-haspopup="menu"
                aria-label="Cambiar idioma"
                title="Idioma"
                className={actionButtonClass}
              >
                <Globe className="h-5 w-5" aria-hidden="true" />
              </button>
              {popover === "lang" ? (
                <div
                  role="menu"
                  aria-label="Seleccionar idioma"
                  className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-outline-variant bg-surface-container-lowest p-1 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked="true"
                    className="block w-full rounded-lg px-3 py-2 text-left font-sans text-label-md font-medium text-on-surface hover:bg-surface-container cursor-pointer"
                  >
                    Español
                  </button>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked="false"
                    onClick={() => setPopover(null)}
                    className="block w-full rounded-lg px-3 py-2 text-left font-sans text-label-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
                  >
                    English
                  </button>
                </div>
              ) : null}
            </div>

            <div ref={helpRef} className="relative">
              <button
                ref={helpButtonRef}
                type="button"
                onClick={() => setPopover(popover === "help" ? null : "help")}
                aria-expanded={popover === "help"}
                aria-haspopup="menu"
                aria-label="Centro de ayuda y opciones"
                title="Ayuda"
                className={actionButtonClass}
              >
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </button>
              {popover === "help" ? (
                <div
                  role="menu"
                  aria-label="Centro de ayuda y opciones"
                  className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-outline-variant bg-surface-container-lowest p-1.5 shadow-lg"
                >
                  <p className="px-3 py-2 font-sans text-label-sm text-on-surface-variant">
                    Centro de ayuda y opciones
                  </p>
                  <MenuLink href="/terminos" onClick={() => setPopover(null)}>
                    Términos y condiciones
                  </MenuLink>
                  <MenuLink href="/privacidad" onClick={() => setPopover(null)}>
                    Política de privacidad
                  </MenuLink>
                  <MenuLink href="/cookies" onClick={() => setPopover(null)}>
                    Política de cookies
                  </MenuLink>
                </div>
              ) : null}
            </div>

            <ThemeToggle className="hidden sm:flex" />
            <UserMenu className="hidden sm:flex" />
            <MobileNav />
          </div>
        </div>

        <nav
          aria-label="Categorías"
          className={cn(
            "mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 transition-all duration-300",
            compact ? "max-h-12" : "max-h-16"
          )}
        >
          {MODULES.map((module) => {
            const active = activeModule === module.id;
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => selectModule(module)}
                aria-pressed={active}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border transition-all duration-300 cursor-pointer",
                  compact ? "px-2.5 py-1" : "px-3.5 py-1.5",
                  active
                    ? "border-on-surface bg-surface-container-high text-on-surface"
                    : "border-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                )}
              >
                <module.icon
                  className={cn(
                    "shrink-0 transition-all duration-300",
                    compact ? "h-5 w-5" : "h-4 w-4"
                  )}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-all duration-300",
                    compact ? "w-0 opacity-0" : "w-auto opacity-100"
                  )}
                >
                  {module.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-3 transition-[margin] duration-300">
          <SearchBar
            value={search}
            onChange={commitSearch}
            variant={compact ? "compact" : "full"}
          />
        </div>
      </div>
    </header>
  );
}

function MenuLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      role="menuitem"
      className="block rounded-lg px-3 py-2 font-sans text-label-md text-on-surface transition-colors hover:bg-surface-container cursor-pointer"
    >
      {children}
    </Link>
  );
}