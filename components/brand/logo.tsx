import Link from "next/link";
import { PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  link = true,
}: {
  className?: string;
  link?: boolean;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary">
        <PartyPopper className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="font-display text-headline-md font-bold tracking-tight text-primary">
        FiestaExpert
      </span>
    </span>
  );

  if (link) {
    return (
      <Link href="/" className="rounded-xl" aria-label="FiestaExpert - Inicio">
        {content}
      </Link>
    );
  }
  return content;
}