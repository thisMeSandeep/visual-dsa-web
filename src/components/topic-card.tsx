import Link from 'next/link';

import type { TopicCategory } from '@/content/schema';
import type { TopicStatus } from '@/hooks/use-topic-status';

import { Icon } from './icon';
import { ProgressBar } from './progress-bar';
import { TopicArt } from './topic-art';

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
 * Home's topic card: the topic's drawing on a neutral panel (its lines carry the category's
 * colour), its title and whole summary, then the chapter count until started, progress after,
 * and "Completed" at the end. A row on a phone (drawing beside the text), a column from sm.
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
      className={`pressable tint group flex h-full gap-4 rounded-xl border-hairline border-line bg-surface-raised p-3 hover:border-line-strong max-sm:items-center ${
        wide ? 'sm:items-center' : 'sm:flex-col'
      }`}
    >
      <div
        className={`aspect-8/5 shrink-0 rounded-lg bg-background p-2 max-sm:w-32 ${wide ? 'sm:w-48' : ''}`}
      >
        <TopicArt topicId={topicId} category={category} glyph={glyph} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:px-1 sm:pb-1">
        <span className="text-body font-bold">{title}</span>
        <span className="text-body-sm text-pretty text-ink-2">{summary}</span>
        <span className="mt-auto flex h-4.5 items-center gap-2 pt-2 text-label text-muted sm:pt-3">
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
