import type { TopicCategory } from '@/content/schema';
import type { TopicStatus } from '@/hooks/use-topic-progress';

import { ArtCard } from './art-card';
import { Icon } from './icon';
import { ProgressBar } from './progress-bar';

export type TopicCardProps = {
  topicId: string;
  title: string;
  /** e.g. "6 chapters" */
  subtitle: string;
  glyph: string;
  category: TopicCategory;
  status: TopicStatus;
  href: string;
};

const statusText = (status: TopicStatus) =>
  status.kind === 'done' ? 'completed' : `${status.done} of ${status.total} chapters done`;

/** Home's topic card: the subtitle until started, then progress, then "Completed". */
export function TopicCard({
  topicId,
  title,
  subtitle,
  glyph,
  category,
  status,
  href,
}: TopicCardProps) {
  const started = status.kind === 'progress' && (status.done > 0 || status.current === true);
  return (
    <ArtCard
      topicId={topicId}
      title={title}
      glyph={glyph}
      category={category}
      href={href}
      label={`${title}, ${subtitle}, ${statusText(status)}`}
    >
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
    </ArtCard>
  );
}
