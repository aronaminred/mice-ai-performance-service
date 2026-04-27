import type { ReactNode } from "react";

type PageSectionProps = {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
};

export function PageSection({
  eyebrow,
  title,
  description,
  children,
}: PageSectionProps) {
  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
          {eyebrow}
        </p>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">{title}</h1>
          <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
