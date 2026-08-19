"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import type { SafeUser, UserRole } from "@/types";
import { loginSchema, registerSchema, type RegisterInput } from "@/lib/validations";
import { loginUser, registerUser } from "@/lib/store/db";
import { useLocalSnapshot } from "@/lib/store/events";
import {
  clearSession,
  getSessionSnapshot,
  persistSession,
  readSessionSync,
  startSession,
} from "./client";
import { isExpired, verifyTicket, type SessionTicket } from "./token";

type AuthStatus = "authenticated" | "unauthenticated";

interface AuthContextValue {
  status: AuthStatus;
  user: SafeUser | null;
  ticket: SessionTicket | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (input: RegisterInput) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * La sesión vive en localStorage (fuente de verdad reactiva). Cualquier cambio
 * de sesión (login, registro, logout, expiración) notifica al store y el
 * provider se re-renderiza automáticamente.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const ticket = useLocalSnapshot<SessionTicket | null>(getSessionSnapshot, null);

  useEffect(() => {
    let cancelled = false;
    async function validate() {
      const current = readSessionSync();
      if (!current || isExpired(current)) {
        if (!cancelled) clearSession();
        return;
      }
      const verified = await verifyTicket(current);
      if (cancelled) return;
      if (!verified) {
        clearSession();
        return;
      }
      persistSession(verified);
    }
    void validate();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
    }
    const result = loginUser(parsed.data.email, parsed.data.password);
    if (!result.ok || !result.data) {
      return { ok: false, error: result.error ?? "No se pudo iniciar sesión." };
    }
    await startSession(result.data);
    return { ok: true };
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
    }
    const result = registerUser(parsed.data);
    if (!result.ok || !result.data) {
      return { ok: false, error: result.error ?? "No se pudo crear la cuenta." };
    }
    await startSession(result.data);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: ticket ? "authenticated" : "unauthenticated",
      user: ticket,
      ticket,
      login,
      register,
      logout,
    }),
    [ticket, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>.");
  }
  return ctx;
}

export function isUserRole(value: string | null | undefined): value is UserRole {
  return value === "usuario" || value === "proveedor" || value === "admin";
}