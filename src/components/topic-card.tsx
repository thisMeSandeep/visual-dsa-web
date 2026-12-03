import Link from 'next/link';

import type { TopicCategory } from '@/content/schema';
import type { TopicStatus } from '@/hooks/use-topic-status';

import { Icon } from './icon';
import { ProgressBar } from './progress-bar';
import { TopicArt } from './topic-art';
import { CATEGORY_SOFT_CLASS } from './topic-glyph';

export type TopicCardProps = {
  topicId: string;
  title: string;
  /** One sentence about the topic. */
  summary: string;
  /** e.g. "6 chapters" */
  subtitle: string;
  glyph: string;
  category: TopicCategory;
  status: TopicStatus;
  href: string;
  /** Art beside the text (a short category's row), rather than above it. */
  wide?: boolean;
};

const statusText = (status: TopicStatus) =>
  status.kind === 'done' ? 'completed' : `${status.done} of ${status.total} chapters done`;

/**
 * Home's topic card: frosted over the meadow, the topic's drawing, its title and summary, then
 * the chapter count until started, progress after, and "Completed" at the end.
 */
export function TopicCard({
  topicId,
  title,
  summary,
  subtitle,
  glyph,
  category,
  status,
  href,
  wide = false,
}: TopicCardProps) {
  const started = status.kind === 'progress' && (status.done > 0 || status.current === true);
  return (
    <Link
      href={href}
      aria-label={`${title}, ${subtitle}, ${statusText(status)}`}
      className={`frost group flex h-full gap-4 rounded-xl border-hairline border-line p-3 transition duration-press hover:-translate-y-0.5 hover:border-line-strong ${
        wide ? 'flex-col sm:flex-row sm:items-center' : 'flex-col'
      }`}
    >
      <div
        className={`aspect-8/5 shrink-0 rounded-lg p-2 ${CATEGORY_SOFT_CLASS[category]} ${wide ? 'sm:w-48' : ''}`}
      >
        <TopicArt topicId={topicId} category={category} glyph={glyph} />
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1 pb-1">
        <span className="text-body font-bold">{title}</span>
        <span className="line-clamp-2 text-label text-muted">{summary}</span>
        <span className="mt-auto flex h-4.5 items-center gap-2 pt-3 text-label text-muted">
          {status.kind === 'done' ? (
            <>
              <Icon name="done" size="xs" tone="success" />
              <span className="text-success-ink">Completed</span>
            </>
          ) : started ? (
            <>
              <ProgressBar value={status.done / status.total} className="flex-1" />
              <span className="font-mono text-index tabular-nums">
                {status.done}/{status.total}
              </span>
            </>
          ) : (
            subtitle
          )}
        </span>
      </div>
    </Link>
  );
}
