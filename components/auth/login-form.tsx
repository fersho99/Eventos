"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { useAuth } from "@/lib/auth/use-auth";
import { loginSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    const form = new FormData(event.currentTarget);
    const raw = {
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };

    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      const mapped: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        mapped[String(issue.path[0] ?? "form")] = issue.message;
      }
      setErrors(mapped);
      return;
    }

    setLoading(true);
    const result = await login(parsed.data.email, parsed.data.password);
    setLoading(false);

    if (!result.ok) {
      setFormError(result.error ?? "No se pudo iniciar sesión.");
      return;
    }

    const safeNext =
      next && next.startsWith("/") && !next.startsWith("//") ? next : null;
    router.push(safeNext ?? `/${roleFromStorage() ?? "usuario"}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {formError ? (
        <p role="alert" className="rounded-xl bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container">
          {formError}
        </p>
      ) : null}

      <Input
        name="email"
        type="email"
        label="Correo electrónico"
        placeholder="tu@correo.com"
        autoComplete="email"
        leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
        error={errors.email}
        required
      />
      <Input
        name="password"
        type="password"
        label="Contraseña"
        placeholder="••••••••"
        autoComplete="current-password"
        leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
        error={errors.password}
        required
      />

      <Button type="submit" size="lg" fullWidth loading={loading}>
        Iniciar sesión
      </Button>

      <p className="text-center font-sans text-label-md text-on-surface-variant">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-primary underline-offset-2 hover:underline">
          Crea una gratis
        </Link>
      </p>

      <div className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3">
        <p className="font-sans text-label-sm text-on-surface-variant">
          Cuentas demo: usuario@demo.com · proveedor@demo.com · admin@demo.com
        </p>
        <p className="font-sans text-label-sm text-on-surface-muted">Contraseña: demo123</p>
      </div>
    </form>
  );
}

function roleFromStorage(): string | null {
  try {
    const raw = window.localStorage.getItem("fiestakexpert.session");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { rol?: string };
    return parsed.rol ?? null;
  } catch {
    return null;
  }
}