import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "link";

type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary shadow-sm hover:bg-primary-container hover:text-on-primary-container focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
  secondary:
    "bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
  outline:
    "border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
  ghost:
    "bg-transparent text-on-surface hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
  danger:
    "bg-error text-on-error shadow-sm hover:bg-error-container hover:text-on-error-container focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
  link: "bg-transparent text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-label-sm gap-1.5",
  md: "h-11 px-5 text-label-md gap-2",
  lg: "h-12 px-6 text-label-md gap-2",
  icon: "h-10 w-10",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed select-none",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span className="sr-only">Cargando</span>
        </>
      ) : null}
      {children}
    </button>
  );
}