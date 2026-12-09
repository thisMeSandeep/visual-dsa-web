'use client';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { QuizCard } from '@/components/quiz-card';
import { TopicArt } from '@/components/topic-art';
import { config } from '@/config';
import { quizTitle } from '@/content/practice-sets';
import { getTopicMeta } from '@/content/registry';
import type { TopicMeta } from '@/content/schema';
import { useMounted } from '@/hooks/use-mounted';
import { useProgress } from '@/stores/progress';

import { nextUp, type NextUp } from './next-up';

export type QuizEntry = { topic: TopicMeta; questions: number };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
const quizHref = (topicId: string) => `/topic/${topicId}/practice`;

/** A quiz card whose best score fills in from saved progress after hydration. */
export function PracticeQuizCard({ entry }: { entry: QuizEntry }) {
  const mounted = useMounted();
  const score = useProgress((state) => state.topics[entry.topic.id]?.quiz);
  return (
    <QuizCard
      topicId={entry.topic.id}
      title={entry.topic.title}
      glyph={entry.topic.glyph}
      category={entry.topic.category}
      questions={entry.questions}
      score={mounted ? score : undefined}
      href={quizHref(entry.topic.id)}
    />
  );
}

/** "3 of 27 tried", after hydration: for every quiz, or one part's. */
export function QuizzesTried({ quizzes }: { quizzes: readonly QuizEntry[] }) {
  const mounted = useMounted();
  const topics = useProgress((state) => state.topics);
  const tried = mounted ? quizzes.filter((entry) => topics[entry.topic.id]?.quiz).length : 0;
  return (
    <p className="text-label text-muted">
      {tried} of {quizzes.length} tried
    </p>
  );
}

/**
 * The one thing to practise next, as the page's feature: what and why in the serif, a button to
 * start it, and the topic's drawing beside it on wider screens (the first of several when it's
 * revision across topics).
 */
export function NextUpCard({ quizzes }: { quizzes: readonly QuizEntry[] }) {
  const mounted = useMounted();
  const revise = useProgress((state) => state.revise);
  const topics = useProgress((state) => state.topics);
  const next = nextUp(
    mounted ? revise : [],
    quizzes.map((entry) => ({
      topicId: entry.topic.id,
      questions: entry.questions,
      score: mounted ? topics[entry.topic.id]?.quiz : undefined,
    })),
  );
  const { title, detail, action, glyphs } = describe(next);
  const [pictured] = glyphs;
  return (
    <section
      aria-labelledby="next-up"
      className="flex items-center gap-8 rounded-sheet border-hairline border-line bg-surface-raised p-5 sm:p-7"
    >
      <div className="flex flex-1 flex-col items-start gap-2">
        <p className="text-label font-medium text-mode-practice-ink">Next up</p>
        <h2 id="next-up" className="font-serif text-title text-balance">
          {title}
        </h2>
        <p className="max-w-prose text-body text-pretty text-ink-2">{detail}</p>
        {action ? (
          <Button
            label={action.label}
            icon="play"
            iconWeight="fill"
            size="lg"
            href={action.href}
            className="mt-3"
          />
        ) : null}
      </div>
      <div
        aria-hidden
        className="hidden aspect-8/5 w-72 shrink-0 items-center justify-center rounded-lg bg-background p-4 md:flex"
      >
        {pictured ? (
          <TopicArt topicId={pictured.id} category={pictured.category} glyph={pictured.glyph} />
        ) : (
          <Icon name="included" size="lg" weight="fill" tone="success" />
        )}
      </div>
    </section>
  );
}

/** The Next up card's words, its glyphs, and where its button goes. */
function describe(next: NextUp): {
  title: string;
  detail: string;
  action?: { label: string; href: string };
  glyphs: TopicMeta[];
} {
  const metas = (ids: readonly string[]) =>
    ids.flatMap((id) => {
      const meta = getTopicMeta(id);
      return meta ? [meta] : [];
    });
  switch (next.kind) {
    case 'revise': {
      // Topics and practice sets, by name; only the topics have drawings.
      const named = next.quizIds.flatMap((id) => {
        const title = quizTitle(id);
        return title ? [{ id, title }] : [];
      });
      const shown = named.slice(0, config.practice.revisePreviewCount);
      const more = named.length - shown.length;
      const names = shown.map((quiz) => quiz.title).join(', ');
      return {
        title: `Revise ${plural(next.count, 'missed question', 'missed questions')}`,
        detail: `From ${names}${more > 0 ? ` and ${more} more` : ''}.`,
        action: { label: 'Start revising', href: '/revise' },
        glyphs: metas(shown.map((quiz) => quiz.id)),
      };
    }
    case 'try': {
      const [meta] = metas([next.topicId]);
      return {
        title: `Try the ${meta?.title ?? ''} quiz`,
        detail: `${plural(next.questions, 'question', 'questions')} you haven’t tried yet.`,
        action: { label: 'Start the quiz', href: quizHref(next.topicId) },
        glyphs: meta ? [meta] : [],
      };
    }
    case 'improve': {
      const [meta] = metas([next.topicId]);
      return {
        title: `Beat your ${next.best}/${next.total} in ${meta?.title ?? ''}`,
        detail: 'Your lowest score so far. Missed questions go on your revise list.',
        action: { label: 'Try again', href: quizHref(next.topicId) },
        glyphs: meta ? [meta] : [],
      };
    }
    case 'all-perfect':
      return {
        title: 'Every quiz is perfect',
        detail: 'Retake any quiz below to keep it fresh.',
        glyphs: [],
      };
  }
}
