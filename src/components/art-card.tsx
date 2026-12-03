import Link from 'next/link';
import type { ReactNode } from 'react';

import type { TopicCategory } from '@/content/schema';

import { TopicArt } from './topic-art';

export type ArtCardProps = {
  topicId: string;
  title: string;
  glyph: string;
  category: TopicCategory;
  /** Where the card goes. The whole card is one link. */
  href: string;
  /** What the link reads as, since its status line alone can be cryptic ("3/6"). */
  label: string;
  /** The line under the title: progress on Home, a score on Practice. */
  children: ReactNode;
};

/** A topic's drawing above its title and a status line. Home's and Practice's cards. */
export function ArtCard({ topicId, title, glyph, category, href, label, children }: ArtCardProps) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="pressable tint flex flex-col overflow-hidden rounded-xl border-hairline border-line bg-surface"
    >
      <div className="aspect-8/5 p-3">
        <TopicArt topicId={topicId} category={category} glyph={glyph} />
      </div>
      <div className="flex flex-col gap-2 border-t-hairline border-line bg-surface-raised px-3.5 pt-3 pb-3.5">
        <span className="line-clamp-2 min-h-13 text-body font-bold">{title}</span>
        <span className="flex h-4.5 items-center gap-2 text-label text-muted">{children}</span>
      </div>
    </Link>
  );
}
