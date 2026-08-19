import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Crea tu cuenta",
  description: "Crea una cuenta en FiestaExpert para reservar o publicar servicios para eventos.",
};

export default function RegistroPage() {
  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Únete a FiestaExpert en menos de un minuto y empieza a organizar."
    >
      <RegisterForm />
    </AuthShell>
  );
}