"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, User } from "lucide-react";
import { useAuth } from "@/lib/auth/use-auth";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const ROL_OPTIONS = [
  { value: "usuario", label: "Quiero reservar servicios" },
  { value: "proveedor", label: "Quiero ofrecer servicios" },
];

export function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    const form = new FormData(event.currentTarget);
    const raw: RegisterInput = {
      nombre: String(form.get("nombre") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      rol: (String(form.get("rol") ?? "usuario") as RegisterInput["rol"]),
    };

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      const mapped: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        mapped[String(issue.path[0] ?? "form")] = issue.message;
      }
      setErrors(mapped);
      return;
    }

    setLoading(true);
    const result = await register(parsed.data);
    setLoading(false);

    if (!result.ok) {
      setFormError(result.error ?? "No se pudo crear la cuenta.");
      return;
    }

    router.push(`/${parsed.data.rol}`);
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
        name="nombre"
        type="text"
        label="Nombre completo"
        placeholder="Ej. María García"
        autoComplete="name"
        leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
        error={errors.nombre}
        required
      />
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
        placeholder="Mínimo 6 caracteres"
        autoComplete="new-password"
        leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
        error={errors.password}
        hint="Mínimo 6 caracteres."
        required
      />
      <Select
        name="rol"
        label="¿Qué deseas hacer?"
        options={ROL_OPTIONS}
        error={errors.rol}
        defaultValue="usuario"
      />

      <Button type="submit" size="lg" fullWidth loading={loading}>
        Crear cuenta
      </Button>

      <p className="text-center font-sans text-label-md text-on-surface-variant">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-primary underline-offset-2 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}