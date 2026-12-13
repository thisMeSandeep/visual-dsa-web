import type { ReactNode } from 'react';

/**
 * A page section in the site's editorial layout (Home's learning path, Practice, Settings): a
 * hairline rule, then on wide screens a pinned column on the left (an icon above a serif name, and
 * whatever the page adds under it; the topic page's reference sections have no icon) that stays in view while the section's content scrolls past
 * on the right. Below lg the header sits above the content, with the icon beside the name.
 */
export function PinnedSection({
  id,
  title,
  icon,
  aside,
  level = 'h2',
  children,
}: {
  /** The heading's id, which names the section and is a link target (`/#category-trees`). */
  id: string;
  title: string;
  /** The section's icon, already coloured; left out, the name stands alone. */
  icon?: ReactNode;
  /** Under the name: a blurb, a count, progress. */
  aside?: ReactNode;
  /** The heading's level: h3 when the sections sit under a heading of their own. */
  level?: 'h2' | 'h3';
  children: ReactNode;
}) {
  const Heading = level;
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t-hairline border-line py-10 md:py-12 lg:grid-cols-12 lg:gap-10"
    >
      <header className="flex flex-col gap-3 lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
        <div className="flex items-center gap-3 lg:flex-col lg:items-start">
          {icon}
          <Heading id={id} className="scroll-mt-24 font-serif text-title">
            {title}
          </Heading>
        </div>
        {aside}
      </header>
      {/* min-w-0: a wide table scrolls inside its box instead of stretching the page. */}
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </section>
  );
}
