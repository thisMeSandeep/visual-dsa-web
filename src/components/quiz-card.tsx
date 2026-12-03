import type { TopicCategory } from '@/content/schema';

import { ArtCard } from './art-card';
import { Icon } from './icon';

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

/** Practice's quiz card: the question count until tried, then the best score. */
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
  return (
    <ArtCard
      topicId={topicId}
      title={title}
      glyph={glyph}
      category={category}
      href={href}
      label={label}
    >
      {score ? (
        <>
          <Icon name="done" size="xs" tone={score.best === score.total ? 'success' : 'muted'} />
          <span className="font-mono text-index text-ink tabular-nums">
            {score.best}/{score.total}
          </span>
          best
        </>
      ) : (
        questionCount(questions)
      )}
    </ArtCard>
  );
}
