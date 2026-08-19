"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/types";
import { useAuth } from "@/lib/auth/use-auth";
import { Skeleton } from "@/components/ui/badge";

/**
 * Protege una sección por rol. Si la sesión no existe o el rol no coincide,
 * redirige al destino correcto. Los efectos de redirección son el cinturón
 * de seguridad del cliente; proxy.ts aplica la misma regla en el servidor.
 */
export function RoleGate({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  const { user, status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }
    if (user && user.rol !== role) {
      router.replace(`/${user.rol}`);
    }
  }, [status, user, role, router]);

  if (!user || user.rol !== role) {
    return <DashboardSkeleton />;
  }

  return <>{children}</>;
}

export function DashboardSkeleton() {
  return (
    <div className="container-page py-10">
      <Skeleton className="h-8 w-64" />
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
      <Skeleton className="mt-6 h-72 w-full rounded-2xl" />
    </div>
  );
}