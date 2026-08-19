import { useId, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, options, className, id, ...props }: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;

  return (
    <div className="w-full">
      {label ? (
        <label
          htmlFor={selectId}
          className="mb-1.5 block font-sans text-label-sm text-on-surface-variant"
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "w-full appearance-none rounded-lg border bg-surface-container-lowest px-3.5 py-2.5 pr-9 font-sans text-body-md text-on-surface transition-colors cursor-pointer",
            error
              ? "border-error focus:border-error focus-visible:outline-error"
              : "border-outline-variant focus:border-primary focus-visible:outline-primary",
            className
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-muted"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 font-sans text-label-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}