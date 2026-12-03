import type { ReactNode } from 'react';

/** A titled block on the dev showcase pages. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t-hairline border-line pt-8">
      <h2 className="text-headline font-bold">{title}</h2>
      {children}
    </section>
  );
}
