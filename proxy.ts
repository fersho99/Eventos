import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifyTicket, type SessionTicket } from "@/lib/auth/token";

/**
 * Protección de rutas (proxy.ts, sucesor de middleware en Next.js 16).
 * Bloquea secciones por rol leyendo la cookie de sesión firmada.
 * Sin sesión válida -> /login; rol incorrecto -> la sección de su rol.
 */

const ROLE_PATHS: Record<string, string> = {
  usuario: "/usuario",
  proveedor: "/proveedor",
  admin: "/admin",
};

function readTicket(request: NextRequest): SessionTicket | null {
  const raw = request.cookies.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionTicket;
  } catch {
    try {
      return JSON.parse(decodeURIComponent(raw)) as SessionTicket;
    } catch {
      return null;
    }
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /reservar exige sesión válida de cualquier rol.
  if (pathname.startsWith("/reservar")) {
    const ticket = await verifyTicket(readTicket(request));
    if (!ticket) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const segment = pathname.split("/")[1];
  const requiredRole = segment && segment in ROLE_PATHS ? segment : null;
  if (!requiredRole) return NextResponse.next();

  const ticket = await verifyTicket(readTicket(request));
  if (!ticket) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (ticket.rol !== requiredRole) {
    return NextResponse.redirect(new URL(ROLE_PATHS[ticket.rol] ?? "/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/usuario/:path*", "/proveedor/:path*", "/admin/:path*", "/reservar/:path*"],
};