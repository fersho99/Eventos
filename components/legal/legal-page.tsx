import type { ReactNode } from "react";

export interface LegalSection {
  title: string;
  body: ReactNode;
}

export function LegalPage({
  title,
  updatedAt,
  intro,
  sections,
  children,
}: {
  title: string;
  updatedAt: string;
  intro: ReactNode;
  sections: LegalSection[];
  children?: ReactNode;
}) {
  return (
    <div className="container-page max-w-3xl py-12">
      <p className="font-sans text-label-sm text-on-surface-variant">
        Última actualización: {updatedAt}
      </p>
      <h1 className="mt-2 font-display text-headline-lg text-on-surface">{title}</h1>
      <div className="mt-4 font-sans text-body-md text-on-surface-variant">{intro}</div>

      <div className="mt-8 flex flex-col gap-8">
        {sections.map((section, index) => (
          <section key={index} aria-labelledby={`legal-sec-${index}`}>
            <h2 id={`legal-sec-${index}`} className="font-display text-headline-md text-on-surface">
              {section.title}
            </h2>
            <div className="mt-2 font-sans text-body-md leading-7 text-on-surface-variant">
              {section.body}
            </div>
          </section>
        ))}
      </div>

      {children}

      <p className="mt-10 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-sans text-body-md text-on-surface-variant">
        ¿Tienes dudas sobre este documento? Escríbenos a{" "}
        <span className="font-semibold text-primary">legal@fiestakexpert.com</span>.
      </p>
    </div>
  );
}