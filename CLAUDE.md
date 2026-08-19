@AGENTS.md

# FiestaExpert — convenciones del proyecto

Marketplace de servicios para eventos (salones, sonido, animadores) inspirado en Airbnb. Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind v4.

## Arquitectura

- No hay backend real: todo el estado (usuarios, servicios, reservas, reseñas) vive en `localStorage` a través de `lib/store/db.ts` (DAO sobre arrays) y `lib/store/storage.ts` (wrapper seguro con fallback en memoria). `lib/store/seed.ts` siembra datos demo; `lib/store/events.ts` expone `useStoreVersion()` para que los componentes cliente se re-rendericen cuando cambian los datos.
- Cada ruta de `app/` es un server component mínimo que delega en un client component de `components/` (patrón server-page → client-component). Mantener esa separación al añadir rutas.
- `proxy.ts` (sucesor de `middleware.ts` en Next 16) protege `/usuario`, `/proveedor`, `/admin` y `/reservar` verificando la cookie `fe_session` server-side. `components/dashboard/role-gate.tsx` es la validación equivalente en cliente (cinturón de seguridad adicional, no sustituto).
- La sesión es un ticket firmado con SHA-256 (`lib/auth/token.ts`), no un JWT real. Se persiste en `localStorage` como fuente de verdad y se espeja en una cookie `SameSite=Strict` (+ `Secure` en https) solo para que `proxy.ts` pueda leerla; no puede ser `HttpOnly` porque no hay servidor de auth. `SESSION_SECRET` es obligatorio en producción (falla al iniciar si falta); en desarrollo usa un valor por defecto local.

## Validación

- Todo formulario usa un esquema Zod de `lib/validations.ts` tanto para validar en el cliente como para tipar los datos (`z.infer`). `fieldErrors()` convierte un `ZodError` en un mapa `campo -> mensaje` para pintarlo en los componentes de `components/ui/`.
- `components/ui/input.tsx` y `select.tsx` ya conectan `error` con `aria-invalid` + `aria-describedby`; reutilizarlos en vez de inputs sueltos.

## Diseño

- Tokens de color en `app/globals.css` (Tailwind v4 CSS-first, sin `tailwind.config.*`), siguiendo la nomenclatura de Material 3 (`surface`, `surface-container-*`, `primary`/`on-primary`, etc.) con paletas separadas para claro y oscuro. Cambiar colores ahí, no con valores sueltos en componentes.
- Tipografía: Inter (`--font-inter`, cuerpo) y Montserrat (`--font-montserrat`, títulos vía `font-display`), autohospedadas con `next/font/google`.
- Iconografía: `lucide-react` exclusivamente.

## Accesibilidad

- Objetivo WCAG 2.1 AA. Los menús desplegables (popovers de idioma/ayuda en `header.tsx`) mueven el foco al abrir y lo devuelven al botón disparador al cerrar; seguir ese patrón en menús nuevos.
- Toda imagen decorativa lleva `alt=""` + `aria-hidden`; toda imagen informativa lleva `alt` descriptivo.

## Legacy

Las carpetas en la raíz del repo (`admin/`, `proveedor/`, `usuario/`, `shared/`, `backups/`) son un prototipo estático anterior, no conectado a `next-app`. No editar salvo que se pida explícitamente.
