import type { ReactNode } from "react";

export function DashboardShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-headline-lg text-on-surface">{title}</h1>
          <p className="mt-1 font-sans text-body-md text-on-surface-variant">{subtitle}</p>
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}