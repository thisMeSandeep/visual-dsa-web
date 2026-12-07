import Link from 'next/link';

import type { TopicCategory } from '@/content/schema';

import { Icon } from './icon';
import { ProgressBar } from './progress-bar';
import { TopicArt } from './topic-art';

export type QuizCardProps = {
  topicId: string;
  title: string;
  glyph: string;
  category: TopicCategory;
  /** Questions in the quiz. */
  questions: number;
  /** The best finished attempt, if any. */
  score?: { best: number; total: number } | undefined;
  href: string;
};

const questionCount = (count: number) => `${count} ${count === 1 ? 'question' : 'questions'}`;

/**
 * Practice's quiz card, a compact row: a small drawing of the topic (Home shows it large), the
 * title, then the question count until tried, and the best score as a bar after. A perfect score
 * turns the bar and its tick green.
 */
export function QuizCard({
  topicId,
  title,
  glyph,
  category,
  questions,
  score,
  href,
}: QuizCardProps) {
  const label = `${title} quiz, ${questionCount(questions)}, ${
    score ? `best score ${score.best} of ${score.total}` : 'not tried yet'
  }`;
  const perfect = score !== undefined && score.best === score.total;
  return (
    <Link
      href={href}
      aria-label={label}
      className="pressable tint flex h-full items-center gap-3 rounded-xl border-hairline border-line bg-surface-raised p-2.5 hover:border-line-strong"
    >
      <div className="aspect-8/5 w-24 shrink-0 rounded-lg bg-background p-1.5">
        <TopicArt topicId={topicId} category={category} glyph={glyph} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pr-1">
        <span className="text-body-sm font-bold text-ink">{title}</span>
        {score ? (
          <span className="flex items-center gap-2 text-label text-muted">
            <ProgressBar
              value={score.best / score.total}
              tone={perfect ? 'success' : 'primary'}
              className="flex-1"
            />
            <Icon name="done" size="xs" tone={perfect ? 'success' : 'muted'} />
            <span className="font-mono text-index text-ink tabular-nums">
              {score.best}/{score.total}
            </span>
          </span>
        ) : (
          <span className="text-label text-muted">{questionCount(questions)}</span>
        )}
      </div>
    </Link>
  );
}
